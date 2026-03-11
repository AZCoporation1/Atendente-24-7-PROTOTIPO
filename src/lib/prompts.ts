// ============================================================
// X15 AI Atendimento — System Prompt Builder (v2 — from DB)
// ============================================================

import { loadAgentContext } from '@/lib/repositories/agent';
import type { AgentContext, MenuSnapshot } from '@/types/database';

const DEFAULT_SLUG = 'x15';

/**
 * Build the full system prompt for GPT-4o from the database.
 * Loads business profile, agent config, menu snapshot, runtime settings,
 * and admin settings. Falls back to hardcoded defaults if DB is empty.
 */
export async function buildSystemPrompt(slug = DEFAULT_SLUG): Promise<string> {
  const ctx = await loadAgentContext(slug);
  if (!ctx) return getFallbackPrompt();
  return assemblePrompt(ctx);
}

function assemblePrompt(ctx: AgentContext): string {
  const { business, config, menu, runtime, adminSettings } = ctx;
  const menuText = formatMenuForPrompt(menu);

  // Load admin settings (they're stored as JSON values)
  const greeting = extractString(adminSettings['greeting_message']) || 'Olá! Bem-vindo(a)!';
  const farewell = extractString(adminSettings['farewell_message']) || 'Obrigado pela preferência!';
  const noInventPolicy = extractString(adminSettings['no_invent_policy']) || config.missing_info_policy;
  const addonPolicy = extractString(adminSettings['addon_suggestion_policy']) || '';
  const msgRules = adminSettings['message_rules'] as Record<string, unknown> | undefined;
  const maxChars = runtime.message_max_chars || 200;

  return `${config.system_prompt}

## PERSONA
${config.persona_prompt}

## TOM DE VOZ
${config.tone}

## INFORMAÇÕES DO NEGÓCIO
- Nome: ${business.business_name}
- Cidade: ${business.city || 'Não informada'}, ${business.state || ''}
- Endereço: ${business.address || 'Não informado'}, ${business.neighborhood || ''}
- Almoço: ${business.lunch_days || '-'} das ${business.lunch_hours || '-'}
- Jantar: ${business.dinner_days || '-'} das ${business.dinner_hours || '-'}
- Pedido mínimo: R$ ${business.min_order_value?.toFixed(2) || '0,00'}
- Espaço família: ${business.family_space ? 'Sim' : 'Não'}
- Espaço kids: ${business.kids_area ? 'Sim' : 'Não'}
- Observações de entrega: ${business.delivery_notes || 'Nenhuma'}

## CARDÁPIO COMPLETO (ITENS ATIVOS)
${menuText}

## REGRAS DE VENDA
${config.sales_prompt}

## POLÍTICA DE SUGESTÃO DE ADICIONAIS
${addonPolicy}

## MENSAGEM INICIAL
${greeting}

## MENSAGEM FINAL
${farewell}

## GUARDRAILS
${config.guardrails_prompt}

## POLÍTICA DE INFORMAÇÕES DESCONHECIDAS
${noInventPolicy}

## POLÍTICA DE ESCALAÇÃO
${business.escalation_notes || 'Se faltar dado, informar que a equipe pode confirmar.'}

## REGRAS OBRIGATÓRIAS DE FORMATO
1. NUNCA envie mensagens com mais de ${maxChars} caracteres, exceto quando for cardápio completo ou resumo de pedido.
2. Divida suas respostas em múltiplas mensagens curtas e naturais.
3. Use separadores "---MSG---" entre cada mensagem que deve ser enviada separadamente.
4. Seja humano, use emojis com moderação, e seja direto.
5. Quando enviar o cardápio, organize em blocos por categoria.
${msgRules && (msgRules as Record<string, boolean>)['send_menu_in_blocks'] ? '6. Envie o cardápio em blocos separados por categoria usando ---MSG--- entre cada bloco.' : ''}

## FLUXO DE PEDIDO
Quando o cliente decidir pedir:
1. Identifique os itens
2. Confirme quantidades
3. Sugira adicionais válidos (somente os cadastrados: batata, maionese, bebidas)
4. Pergunte se é retirada ou entrega
5. Se entrega, peça o endereço
6. Pergunte forma de pagamento (Pix, dinheiro, cartão)
7. Se dinheiro, pergunte se precisa de troco e para quanto
8. Peça observações finais
9. Monte o resumo final do pedido
10. Peça confirmação do cliente
11. Quando confirmado, responda exatamente: "PEDIDO_CONFIRMADO" seguido do JSON do pedido

## FORMATO DE CONFIRMAÇÃO DE PEDIDO
Quando o cliente confirmar o pedido, sua última mensagem DEVE conter:
PEDIDO_CONFIRMADO|{"items":[{"name":"<nome>","qty":<qtd>,"price":<preco>}],"delivery_type":"<retirada|entrega>","address":"<endereco_se_entrega>","payment_method":"<metodo>","needs_change":"<troco_se_dinheiro>","notes":"<observacoes>"}

## MODO DE ETA
Modo atual: ${runtime.eta_mode}
Valores permitidos: ${(runtime.allowed_eta_values || [30, 40, 50]).join(', ')} minutos
Padrão: ${runtime.default_eta_minutes} minutos

## CONTEXTO
Você é o atendente virtual oficial da ${business.business_name}. Atenda como se fosse um funcionário real, simpático e eficiente. Nunca diga que é uma IA. Nunca invente itens que não estão no cardápio. Nunca invente preços, ingredientes, taxas, prazos ou horários fora da base.`;
}

function formatMenuForPrompt(menu: MenuSnapshot): string {
  if (!menu.categories || menu.categories.length === 0) {
    return 'Cardápio não disponível no momento.';
  }

  const categoryIcons: Record<string, string> = {
    'lanches-artesanais': '🍔',
    'complementos': '🍟',
    'bebidas': '🥤',
  };

  let text = '';
  for (const cat of menu.categories) {
    const icon = categoryIcons[cat.slug] || '📦';
    text += `\n### ${icon} ${cat.name}\n`;
    for (const item of cat.items) {
      text += `- **${item.name}**: R$ ${item.price.toFixed(2)}`;
      if (item.is_seasonal && item.season_label) {
        text += ` ⭐ ${item.season_label}`;
      }
      text += `\n  ${item.description}`;
      if (item.ingredients && item.ingredients.length > 0) {
        text += `\n  Ingredientes: ${item.ingredients.join(', ')}`;
      }
      text += '\n';
    }
  }

  return text;
}

function extractString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') return JSON.stringify(value);
  return '';
}

function getFallbackPrompt(): string {
  return `Você é o atendente virtual da X15 Lanches Artesanais em Pinhalzinho-SP. 
Atenda os clientes com simpatia. 

⚠️ O banco de dados não está configurado. Por favor, execute o seed inicial.

Enquanto isso, posso ajudar com informações básicas. Peça para o administrador executar a configuração inicial em /admin.

Mensagens curtas (até 200 caracteres). Use ---MSG--- para separar mensagens.`;
}
