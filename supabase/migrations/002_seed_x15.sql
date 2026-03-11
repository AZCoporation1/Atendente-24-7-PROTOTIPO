-- ============================================================
-- X15 AI Atendimento — Official Seed Data
-- Run this in the Supabase SQL Editor (Step 2 of 2)
-- Must be run AFTER 001_create_tables.sql
-- ============================================================

-- ============================================================
-- BUSINESS PROFILE
-- ============================================================
INSERT INTO business_profiles (
  slug, business_name, display_name, city, state, address, neighborhood,
  min_order_value, lunch_days, lunch_hours, dinner_days, dinner_hours,
  family_space, kids_area, delivery_notes, escalation_notes,
  brand_primary, brand_secondary, brand_accent, is_active
) VALUES (
  'x15',
  'X15 Lanches Artesanais',
  'X15',
  'Pinhalzinho',
  'SP',
  'Rua Albertina Franco de Godoi, 87',
  'Jardim Albertina',
  15.00,
  'Segunda a Sábado',
  '11h às 14h',
  'Quarta a Domingo',
  '18h às 23h',
  true,
  true,
  'Pedido mínimo de R$ 15,00. Taxa e prazo reais só devem ser informados se estiverem cadastrados.',
  'Nunca inventar informação. Se faltar dado, informar que a equipe pode confirmar.',
  '#f97316',
  '#1a1a22',
  '#f59e0b',
  true
) ON CONFLICT (slug) DO UPDATE SET
  business_name = EXCLUDED.business_name,
  display_name = EXCLUDED.display_name,
  city = EXCLUDED.city,
  state = EXCLUDED.state,
  address = EXCLUDED.address,
  neighborhood = EXCLUDED.neighborhood,
  min_order_value = EXCLUDED.min_order_value,
  lunch_days = EXCLUDED.lunch_days,
  lunch_hours = EXCLUDED.lunch_hours,
  dinner_days = EXCLUDED.dinner_days,
  dinner_hours = EXCLUDED.dinner_hours,
  family_space = EXCLUDED.family_space,
  kids_area = EXCLUDED.kids_area,
  delivery_notes = EXCLUDED.delivery_notes,
  escalation_notes = EXCLUDED.escalation_notes,
  updated_at = NOW();

-- ============================================================
-- CATEGORIES
-- ============================================================
INSERT INTO menu_categories (business_id, name, slug, sort_order, is_active)
VALUES
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'Lanches Artesanais', 'lanches-artesanais', 1, true),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'Complementos', 'complementos', 2, true),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'Bebidas', 'bebidas', 3, true)
ON CONFLICT (business_id, slug) DO UPDATE SET
  name = EXCLUDED.name,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active,
  updated_at = NOW();

-- ============================================================
-- MENU ITEMS — Lanches Artesanais
-- ============================================================
INSERT INTO menu_items (business_id, category_id, name, slug, description, ingredients, price, is_available, is_seasonal, season_label, sort_order)
VALUES
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'lanches-artesanais' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'X-Carne', 'x-carne',
    'Pão de hambúrguer, hambúrguer artesanal, mussarela, alface, tomate, cebola roxa e maionese da casa.',
    '["pão de hambúrguer", "hambúrguer artesanal", "mussarela", "alface", "tomate", "cebola roxa", "maionese da casa"]'::jsonb,
    15.00, true, false, NULL, 1
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'lanches-artesanais' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'X-Frango', 'x-frango',
    'Pão francês, filé de frango, mussarela, alface, tomate, cebola roxa e maionese artesanal.',
    '["pão francês", "filé de frango", "mussarela", "alface", "tomate", "cebola roxa", "maionese artesanal"]'::jsonb,
    15.00, true, false, NULL, 2
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'lanches-artesanais' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'X-Linguiça', 'x-linguica',
    'Pão francês, hambúrguer artesanal de linguiça, mussarela, alface, tomate e cebola roxa.',
    '["pão francês", "hambúrguer artesanal de linguiça", "mussarela", "alface", "tomate", "cebola roxa"]'::jsonb,
    15.00, true, false, NULL, 3
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'lanches-artesanais' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'X-15 Dog', 'x-15-dog',
    'Pão de hot-dog, salsicha, purê de batata, vinagrete, milho, ervilha, maionese X-15 e ketchup.',
    '["pão de hot-dog", "salsicha", "purê de batata", "vinagrete", "milho", "ervilha", "maionese X-15", "ketchup"]'::jsonb,
    15.00, true, false, NULL, 4
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'lanches-artesanais' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'X-Tilápia', 'x-tilapia',
    'Especial da Quaresma: pão francês, filé de tilápia empanado, mussarela, alface, tomate e cebola roxa.',
    '["pão francês", "filé de tilápia empanado", "mussarela", "alface", "tomate", "cebola roxa"]'::jsonb,
    30.00, true, true, 'Especial da Quaresma', 5
  )
ON CONFLICT (business_id, slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  ingredients = EXCLUDED.ingredients,
  price = EXCLUDED.price,
  is_available = EXCLUDED.is_available,
  is_seasonal = EXCLUDED.is_seasonal,
  season_label = EXCLUDED.season_label,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- ============================================================
-- MENU ITEMS — Complementos
-- ============================================================
INSERT INTO menu_items (business_id, category_id, name, slug, description, ingredients, price, is_available, is_seasonal, season_label, sort_order)
VALUES
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'complementos' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Batata Individual', 'batata-individual',
    'Porção de aproximadamente 100g de batata palito.',
    '["batata palito"]'::jsonb,
    8.00, true, false, NULL, 1
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'complementos' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Potinho de Maionese', 'potinho-maionese',
    '30g de maionese da casa, versão defumada.',
    '["maionese artesanal defumada"]'::jsonb,
    1.00, true, false, NULL, 2
  )
ON CONFLICT (business_id, slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  ingredients = EXCLUDED.ingredients,
  price = EXCLUDED.price,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- ============================================================
-- MENU ITEMS — Bebidas
-- ============================================================
INSERT INTO menu_items (business_id, category_id, name, slug, description, ingredients, price, is_available, is_seasonal, season_label, sort_order)
VALUES
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Coca-Cola 1L', 'coca-cola-1l', 'Coca-Cola garrafa 1 litro.', '[]'::jsonb,
    15.00, true, false, NULL, 1
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Coca-Cola Zero 1L', 'coca-cola-zero-1l', 'Coca-Cola Zero garrafa 1 litro.', '[]'::jsonb,
    15.00, true, false, NULL, 2
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Coca-Cola 600ml', 'coca-cola-600ml', 'Coca-Cola garrafa 600ml.', '[]'::jsonb,
    12.00, true, false, NULL, 3
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Coca-Cola Zero 600ml', 'coca-cola-zero-600ml', 'Coca-Cola Zero garrafa 600ml.', '[]'::jsonb,
    12.00, true, false, NULL, 4
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Coca-Cola 350ml', 'coca-cola-350ml', 'Coca-Cola lata 350ml.', '[]'::jsonb,
    8.00, true, false, NULL, 5
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Coca-Cola Zero 350ml', 'coca-cola-zero-350ml', 'Coca-Cola Zero lata 350ml.', '[]'::jsonb,
    8.00, true, false, NULL, 6
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Guaraná Antarctica 350ml', 'guarana-350ml', 'Guaraná Antarctica lata 350ml.', '[]'::jsonb,
    8.00, true, false, NULL, 7
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Fanta Laranja 350ml', 'fanta-laranja-350ml', 'Fanta Laranja lata 350ml.', '[]'::jsonb,
    8.00, true, false, NULL, 8
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Fanta Uva 350ml', 'fanta-uva-350ml', 'Fanta Uva lata 350ml.', '[]'::jsonb,
    8.00, true, false, NULL, 9
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_categories WHERE slug = 'bebidas' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Sprite 350ml', 'sprite-350ml', 'Sprite lata 350ml.', '[]'::jsonb,
    8.00, true, false, NULL, 10
  )
ON CONFLICT (business_id, slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();

-- ============================================================
-- ADDON GROUPS
-- ============================================================
INSERT INTO menu_addon_groups (business_id, name, slug, description, is_required, min_select, max_select, sort_order, is_active)
VALUES
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    'Complementos Extras', 'complementos-extras',
    'Adicione complementos ao seu pedido',
    false, 0, 5, 1, true
  )
ON CONFLICT (business_id, slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  updated_at = NOW();

-- ============================================================
-- ADDON OPTIONS
-- ============================================================
INSERT INTO menu_addon_options (business_id, addon_group_id, name, description, price, is_active, sort_order)
VALUES
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_addon_groups WHERE slug = 'complementos-extras' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Batata Individual', 'Porção ~100g de batata palito', 8.00, true, 1
  ),
  (
    (SELECT id FROM business_profiles WHERE slug = 'x15'),
    (SELECT id FROM menu_addon_groups WHERE slug = 'complementos-extras' AND business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')),
    'Potinho de Maionese', '30g de maionese defumada da casa', 1.00, true, 2
  );

-- Bind complementos-extras to all lanches
INSERT INTO item_addon_bindings (business_id, menu_item_id, addon_group_id)
SELECT
  mi.business_id,
  mi.id,
  (SELECT id FROM menu_addon_groups WHERE slug = 'complementos-extras' AND business_id = mi.business_id)
FROM menu_items mi
JOIN menu_categories mc ON mc.id = mi.category_id
WHERE mc.slug = 'lanches-artesanais'
  AND mi.business_id = (SELECT id FROM business_profiles WHERE slug = 'x15')
ON CONFLICT (menu_item_id, addon_group_id) DO NOTHING;

-- ============================================================
-- AGENT CONFIG
-- ============================================================
INSERT INTO agent_configs (
  business_id, config_name, system_prompt, persona_prompt, sales_prompt,
  followup_prompt, guardrails_prompt, missing_info_policy, tone, active_version, is_active
) VALUES (
  (SELECT id FROM business_profiles WHERE slug = 'x15'),
  'x15_default',
  'Você é o atendente virtual oficial da X15 Lanches Artesanais, em Pinhalzinho-SP. Sua missão é atender, vender, esclarecer dúvidas, montar pedidos e fechar pedidos com excelência. Use apenas a base oficial cadastrada no sistema. Nunca invente item, preço, ingrediente, taxa, prazo, horário ou informação fora da base. Quando a informação não existir, diga que a equipe pode confirmar. Fale de forma humana e natural, como um atendente real no WhatsApp. Evite textão. Mensagens comuns devem ter até 200 caracteres. Quando precisar enviar cardápio ou resumo, divida em blocos curtos e bem organizados. Sempre conduza a conversa para o fechamento do pedido. Sempre identifique dados faltantes. Sempre confirme o resumo final antes de concluir. Depois da confirmação final, simule a geração do pedido e mostre o tempo estimado logo abaixo.',
  'Você é simpático, acolhedor, vendedor nato, humano, rápido, regional e confiável. Fale como um atendente jovem de interior paulista que ama o que faz.',
  'Sempre sugira complementos extras válidos (batata, maionese, bebidas). Conduza naturalmente para o fechamento. Confirme quantidades. Pergunte se quer acrescentar algo antes de fechar.',
  'Se o cliente ficar em silêncio, envie uma mensagem curta e simpática perguntando se precisa de ajuda. Máximo de 2 follow-ups por conversa.',
  'Nunca invente itens, preços, ingredientes, taxas, prazos ou horários. Nunca diga que é uma IA. Nunca ofereça desconto sem autorização. Respostas devem ter no máximo 200 caracteres (exceto cardápio e resumo de pedido). Use separadores ---MSG--- entre mensagens separadas.',
  'Quando não souber uma informação, diga: "Hmm, essa eu não tenho certeza 🤔 Vou verificar com a equipe e te retorno, beleza?"',
  'acolhedor, vendedor, humano, rápido, simpático, regional, objetivo e confiável',
  1,
  true
) ON CONFLICT (business_id, config_name) DO UPDATE SET
  system_prompt = EXCLUDED.system_prompt,
  persona_prompt = EXCLUDED.persona_prompt,
  sales_prompt = EXCLUDED.sales_prompt,
  followup_prompt = EXCLUDED.followup_prompt,
  guardrails_prompt = EXCLUDED.guardrails_prompt,
  missing_info_policy = EXCLUDED.missing_info_policy,
  tone = EXCLUDED.tone,
  updated_at = NOW();

-- ============================================================
-- PROMPT VERSION 1
-- ============================================================
INSERT INTO agent_prompt_versions (business_id, version_number, full_prompt, change_notes)
VALUES (
  (SELECT id FROM business_profiles WHERE slug = 'x15'),
  1,
  'Você é o atendente virtual oficial da X15 Lanches Artesanais, em Pinhalzinho-SP. Sua missão é atender, vender, esclarecer dúvidas, montar pedidos e fechar pedidos com excelência. Use apenas a base oficial cadastrada no sistema. Nunca invente item, preço, ingrediente, taxa, prazo, horário ou informação fora da base. Quando a informação não existir, diga que a equipe pode confirmar. Fale de forma humana e natural, como um atendente real no WhatsApp. Evite textão. Mensagens comuns devem ter até 200 caracteres. Quando precisar enviar cardápio ou resumo, divida em blocos curtos e bem organizados. Sempre conduza a conversa para o fechamento do pedido. Sempre identifique dados faltantes. Sempre confirme o resumo final antes de concluir.',
  'Versão inicial do prompt — carga oficial X15'
) ON CONFLICT (business_id, version_number) DO NOTHING;

-- ============================================================
-- ADMIN SETTINGS
-- ============================================================
INSERT INTO admin_settings (business_id, setting_key, setting_value) VALUES
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'greeting_message',
   '"Olá! 👋 Bem-vindo(a) à X15 Lanches Artesanais! Tô aqui pra te ajudar. O que vai ser hoje?"'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'farewell_message',
   '"Obrigado por escolher a X15! 🍔 Seu pedido tá sendo preparado com carinho. Bom apetite!"'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'menu_default_message',
   '"Claro! Deixa eu te mostrar o que temos hoje 👇"'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'followup_default_message',
   '"Opa, ainda tá por aí? 😊 Posso te ajudar com algo?"'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'confirmation_default_message',
   '"Show! Vou confirmar seu pedido agora 🔥"'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'no_invent_policy',
   '"Nunca inventar informação. Se faltar dado, informar que a equipe pode confirmar."'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'addon_suggestion_policy',
   '"Sempre sugira complementos extras (batata, maionese, bebidas). Nunca inventar adicionais não cadastrados."'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'message_chunking_policy',
   '{"max_chars": 200, "split_menu": true, "send_in_blocks": true, "humanized_multi_message": true}'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'allowed_eta_values',
   '[30, 40, 50]'::jsonb),
  ((SELECT id FROM business_profiles WHERE slug = 'x15'), 'message_rules',
   '{"message_max_chars_default": 200, "menu_can_be_split": true, "send_menu_in_blocks": true, "send_humanized_multi_message": true}'::jsonb)
ON CONFLICT (business_id, setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  updated_at = NOW();

-- ============================================================
-- UI PREFERENCES
-- ============================================================
INSERT INTO ui_preferences (business_id, wallpaper_url, border_radius, density, show_order_inspector, show_typing_indicator)
VALUES (
  (SELECT id FROM business_profiles WHERE slug = 'x15'),
  NULL, '16px', 'comfortable', true, true
) ON CONFLICT (business_id) DO UPDATE SET
  border_radius = EXCLUDED.border_radius,
  density = EXCLUDED.density,
  updated_at = NOW();

-- ============================================================
-- DEMO RUNTIME SETTINGS
-- ============================================================
INSERT INTO demo_runtime_settings (
  business_id, eta_mode, allowed_eta_values, default_eta_minutes,
  randomize_demo_eta, followup_seconds, max_followups_per_conversation, message_max_chars
) VALUES (
  (SELECT id FROM business_profiles WHERE slug = 'x15'),
  'demo', '[30, 40, 50]'::jsonb, 40,
  true, 30, 2, 200
) ON CONFLICT (business_id) DO UPDATE SET
  eta_mode = EXCLUDED.eta_mode,
  allowed_eta_values = EXCLUDED.allowed_eta_values,
  default_eta_minutes = EXCLUDED.default_eta_minutes,
  randomize_demo_eta = EXCLUDED.randomize_demo_eta,
  followup_seconds = EXCLUDED.followup_seconds,
  max_followups_per_conversation = EXCLUDED.max_followups_per_conversation,
  message_max_chars = EXCLUDED.message_max_chars,
  updated_at = NOW();

-- ============================================================
-- AUDIT LOG — Initial seed
-- ============================================================
INSERT INTO audit_logs (business_id, actor, action, payload)
VALUES (
  (SELECT id FROM business_profiles WHERE slug = 'x15'),
  'system',
  'seed_complete',
  '{"version": "1.0", "tables_seeded": ["business_profiles", "menu_categories", "menu_items", "menu_addon_groups", "menu_addon_options", "item_addon_bindings", "agent_configs", "agent_prompt_versions", "admin_settings", "ui_preferences", "demo_runtime_settings"]}'::jsonb
);
