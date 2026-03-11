# 🍔 X15 AI Atendimento

> Atendente IA 24h para a X15 Lanches Artesanais — Protótipo Premium

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Supabase](https://img.shields.io/badge/Supabase-DB-green)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-purple)

---

## 📋 Visão Geral

Sistema de **atendimento automatizado** por IA que simula um atendente humano da X15 Lanches Artesanais via interface estilo WhatsApp. Inclui:

- 💬 Chat estilo WhatsApp com IA humanizada
- 🛒 Motor de pedidos com carrinho, adicionais e confirmação
- 📋 Cardápio dinâmico carregado do banco de dados
- 🎯 Quick actions e atalhos de conversa
- 📊 Painel administrativo completo (9 seções)
- 🔄 Follow-up automático para clientes silenciosos
- 🎤 Entrada de voz e imagem
- 📱 Responsivo — funciona em desktop e mobile

---

## ⚡ Setup Rápido

### 1. Clone e Instale

```bash
git clone <repo-url>
cd x15-ai-atendimento
npm install
```

### 2. Configure o Ambiente

```bash
cp .env.example .env.local
```

Edite `.env.local` com suas credenciais:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Chave anônima do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | ⚠️ | Chave de serviço (server-side only) |
| `OPENAI_API_KEY` | ⚠️ | Chave da API OpenAI |
| `OPENAI_MODEL` | ❌ | Modelo (padrão: `gpt-4o`) |
| `APP_BASE_URL` | ❌ | URL da aplicação |
| `ADMIN_PASSCODE` | ❌ | Senha do painel admin |
| `DEMO_MODE` | ❌ | `true` (padrão) ou `false` |
| `FOLLOWUP_FALLBACK_ENABLED` | ❌ | `true` (padrão) ou `false` |

### 3. Configure o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o SQL de criação das tabelas (veja seção abaixo)
3. Execute o SQL de seed com dados da X15
4. Copie as chaves de **Settings > API**

### 4. Rode Local

```bash
npm run dev
```

Acesse:
- **Demo**: [http://localhost:3000/demo](http://localhost:3000/demo)
- **Admin**: [http://localhost:3000/admin](http://localhost:3000/admin)
- **Health**: [http://localhost:3000/api/debug/health](http://localhost:3000/api/debug/health)

---

## 🚀 Deploy na Vercel

### 1. Conecte o Repositório

```bash
npx vercel
```

### 2. Configure as Variáveis de Ambiente

No dashboard da Vercel → **Settings → Environment Variables**:

```
NEXT_PUBLIC_SUPABASE_URL = https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJ...
SUPABASE_SERVICE_ROLE_KEY = eyJ...
OPENAI_API_KEY = sk-proj-...
OPENAI_MODEL = gpt-4o
DEMO_MODE = true
FOLLOWUP_FALLBACK_ENABLED = true
```

### 3. Deploy

```bash
npx vercel --prod
```

### 4. Adicionar a OpenAI Key Depois

Se quiser publicar sem a IA primeiro:
1. Deixe `OPENAI_API_KEY` vazia
2. O sistema funcionará em **modo degradado** — mostra mensagem de configuração
3. Quando tiver a key, adicione em **Vercel → Settings → Environment Variables**
4. Faça redeploy: `npx vercel --prod`

---

## 🛠️ Guias de Uso

### Painel Admin (`/admin`)

| Seção | O que faz |
|---|---|
| **Dashboard** | Estatísticas de conversas, pedidos e follow-ups |
| **Prompt do Agente** | Edite os 5 prompts da IA (system, persona, vendas, follow-up, guardrails) |
| **Cardápio** | Adicione, edite e desative itens do cardápio |
| **Adicionais** | Gerencie complementos extras (batata, maionese, etc.) |
| **Perfil X15** | Edite nome, endereço, horários e informações do negócio |
| **Conversas** | Visualize histórico de conversas |
| **Pedidos** | Inspecione pedidos gerados na demo |
| **Runtime** | Ajuste ETA, max caracteres, tempo de follow-up |
| **Simulador** | Teste cenários prontos (pedir lanche, ver cardápio, etc.) |

### Editar Prompt da IA

1. Acesse `/admin` → **Prompt do Agente**
2. Selecione a aba (system, persona, vendas, follow-up, guardrails)
3. Edite o texto
4. Clique **Salvar**
5. A mudança entra em vigor **imediatamente** (sem rebuild)

### Editar Cardápio

1. Acesse `/admin` → **Cardápio**
2. Para adicionar: clique **Novo Item**, preencha e salve
3. Para editar: clique no ✏️ do item
4. Para desativar: clique no toggle (⏻) do item
5. Itens inativos não aparecem para o cliente

### Ajustar ETA da Demo

1. Acesse `/admin` → **Runtime**
2. Edite **ETA Padrão (min)** — padrão é 30
3. Ative **Randomizar ETA** para valores aleatórios (25–45 min)
4. Clique **Salvar**

---

## 🧪 Testes

```bash
# Rodar todos os testes
npm test

# Rodar em modo watch
npm run test:watch

# Ver cobertura
npm run test:coverage
```

### Testes Disponíveis

| Suite | Cobertura |
|---|---|
| `order-engine.test.ts` | Subtotal, missing fields, order patch, status transitions |
| `chunker.test.ts` | Split messages, menu content, clean GPT, typing delay |
| `env-and-utils.test.ts` | Env validation, feature flags, order number/ETA generation |

---

## 🔒 Segurança

- `OPENAI_API_KEY` — **nunca** exposta ao client (server-side only)
- `SUPABASE_SERVICE_ROLE_KEY` — **nunca** exposta ao client
- Todas as chamadas à OpenAI passam por API routes (`/api/chat`)
- Healthcheck não expõe valores das chaves, apenas status
- Fallback gracioso se a IA ficar indisponível

---

## 🔧 Troubleshooting

| Problema | Solução |
|---|---|
| `OPENAI_API_KEY não configurada` | Configure em `.env.local` ou nas env vars da Vercel |
| Chat não responde | Verifique `/api/debug/health` — mostra status de cada serviço |
| Cardápio vazio | Verifique se as tabelas do Supabase foram populadas com seed |
| Build falha | Rode `npm run build` local e verifique os erros |
| Admin não carrega dados | Confirme que `NEXT_PUBLIC_SUPABASE_URL` está correta |
| Follow-up não dispara | Verifique `FOLLOWUP_FALLBACK_ENABLED=true` nas env vars |
| ETA não aparece | Verifique **Runtime** no admin — ETA padrão deve ser > 0 |
| Interface feia / sem estilos | Verifique se Tailwind está instalado: `npm list tailwindcss` |

---

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── admin/         → Painel admin (9 seções)
│   ├── demo/          → Chat demo (WhatsApp-style)
│   ├── api/
│   │   ├── chat/      → Motor de conversa
│   │   ├── admin/     → APIs do admin
│   │   └── debug/     → Healthcheck
│   └── globals.css    → Design system premium
├── components/
│   └── chat/          → MessageBubble, ChatInput, QuickActions, etc.
├── lib/
│   ├── engine/        → Motor conversacional + order engine
│   ├── repositories/  → Acesso ao Supabase
│   ├── env.ts         → Validação de ambiente
│   ├── openai.ts      → Client OpenAI (hardened)
│   └── supabase/      → Client Supabase (hardened)
├── types/             → TypeScript definitions
└── tests/             → Unit + integration tests
```

---

## 📄 Licença

Projeto proprietário — X15 Lanches Artesanais © 2024
