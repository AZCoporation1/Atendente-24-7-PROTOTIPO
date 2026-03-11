-- ============================================================
-- X15 AI Atendimento — Complete Database Migration
-- Run this in the Supabase SQL Editor (Step 1 of 2)
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. business_profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS business_profiles (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug          TEXT UNIQUE NOT NULL,
  business_name TEXT NOT NULL,
  display_name  TEXT NOT NULL,
  city          TEXT,
  state         TEXT,
  address       TEXT,
  neighborhood  TEXT,
  min_order_value NUMERIC(10,2) DEFAULT 0,
  lunch_days    TEXT,
  lunch_hours   TEXT,
  dinner_days   TEXT,
  dinner_hours  TEXT,
  family_space  BOOLEAN DEFAULT false,
  kids_area     BOOLEAN DEFAULT false,
  delivery_notes TEXT,
  escalation_notes TEXT,
  brand_primary   TEXT DEFAULT '#f97316',
  brand_secondary TEXT DEFAULT '#1a1a22',
  brand_accent    TEXT DEFAULT '#f59e0b',
  logo_url      TEXT,
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. menu_categories
-- ============================================================
CREATE TABLE IF NOT EXISTS menu_categories (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, slug)
);

-- ============================================================
-- 3. menu_items
-- ============================================================
CREATE TABLE IF NOT EXISTS menu_items (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id   UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  category_id   UUID NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  ingredients   JSONB DEFAULT '[]',
  price         NUMERIC(10,2) NOT NULL DEFAULT 0,
  is_available  BOOLEAN DEFAULT true,
  is_seasonal   BOOLEAN DEFAULT false,
  season_label  TEXT,
  image_url     TEXT,
  sort_order    INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, slug)
);

-- ============================================================
-- 4. menu_addon_groups
-- ============================================================
CREATE TABLE IF NOT EXISTS menu_addon_groups (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL,
  description TEXT,
  is_required BOOLEAN DEFAULT false,
  min_select  INT DEFAULT 0,
  max_select  INT DEFAULT 1,
  sort_order  INT DEFAULT 0,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, slug)
);

-- ============================================================
-- 5. menu_addon_options
-- ============================================================
CREATE TABLE IF NOT EXISTS menu_addon_options (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id    UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  addon_group_id UUID NOT NULL REFERENCES menu_addon_groups(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  description    TEXT,
  price          NUMERIC(10,2) DEFAULT 0,
  is_active      BOOLEAN DEFAULT true,
  sort_order     INT DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. item_addon_bindings
-- ============================================================
CREATE TABLE IF NOT EXISTS item_addon_bindings (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id    UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  menu_item_id   UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  addon_group_id UUID NOT NULL REFERENCES menu_addon_groups(id) ON DELETE CASCADE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(menu_item_id, addon_group_id)
);

-- ============================================================
-- 7. agent_configs
-- ============================================================
CREATE TABLE IF NOT EXISTS agent_configs (
  id                  UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id         UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  config_name         TEXT NOT NULL,
  system_prompt       TEXT DEFAULT '',
  persona_prompt      TEXT DEFAULT '',
  sales_prompt        TEXT DEFAULT '',
  followup_prompt     TEXT DEFAULT '',
  guardrails_prompt   TEXT DEFAULT '',
  missing_info_policy TEXT DEFAULT '',
  tone                TEXT DEFAULT '',
  active_version      INT DEFAULT 1,
  is_active           BOOLEAN DEFAULT true,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, config_name)
);

-- ============================================================
-- 8. agent_prompt_versions
-- ============================================================
CREATE TABLE IF NOT EXISTS agent_prompt_versions (
  id             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id    UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  version_number INT NOT NULL,
  full_prompt    TEXT NOT NULL,
  change_notes   TEXT DEFAULT '',
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, version_number)
);

-- ============================================================
-- 9. conversations
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
  id                      UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id             UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  session_name            TEXT NOT NULL DEFAULT 'demo',
  customer_name           TEXT,
  customer_phone          TEXT,
  channel                 TEXT DEFAULT 'demo-web',
  status                  TEXT DEFAULT 'active',
  current_intent          TEXT,
  last_user_message_at    TIMESTAMPTZ,
  last_agent_message_at   TIMESTAMPTZ,
  followup_state          TEXT DEFAULT 'idle',
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 10. messages
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id                  UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id     UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role                TEXT NOT NULL DEFAULT 'user',
  message_type        TEXT DEFAULT 'text',
  content             TEXT DEFAULT '',
  transcript          TEXT,
  media_url           TEXT,
  extracted_json      JSONB,
  token_usage         JSONB,
  chunk_index         INT DEFAULT 0,
  grouped_response_id UUID,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 11. orders
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id                UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id   UUID REFERENCES conversations(id) ON DELETE SET NULL,
  business_id       UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  order_status      TEXT DEFAULT 'draft',
  customer_name     TEXT,
  fulfillment_type  TEXT,
  address_text      TEXT,
  payment_method    TEXT,
  needs_change      BOOLEAN DEFAULT false,
  change_for        NUMERIC(10,2),
  subtotal          NUMERIC(10,2) DEFAULT 0,
  delivery_fee      NUMERIC(10,2),
  total             NUMERIC(10,2) DEFAULT 0,
  notes             TEXT,
  eta_mode          TEXT DEFAULT 'demo',
  eta_minutes       INT,
  demo_order_number TEXT,
  confirmed_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 12. order_items
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id    UUID REFERENCES menu_items(id) ON DELETE SET NULL,
  item_name       TEXT NOT NULL,
  unit_price      NUMERIC(10,2) NOT NULL DEFAULT 0,
  quantity        INT NOT NULL DEFAULT 1,
  line_total      NUMERIC(10,2) NOT NULL DEFAULT 0,
  notes           TEXT,
  selected_addons JSONB,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. followup_jobs
-- ============================================================
CREATE TABLE IF NOT EXISTS followup_jobs (
  id               UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id  UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  business_id      UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  due_at           TIMESTAMPTZ NOT NULL,
  status           TEXT DEFAULT 'pending',
  prompt_context   TEXT,
  sent_message_id  UUID,
  canceled_reason  TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 14. admin_settings
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_settings (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id   UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  setting_key   TEXT NOT NULL,
  setting_value JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, setting_key)
);

-- ============================================================
-- 15. audit_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  actor       TEXT NOT NULL DEFAULT 'system',
  action      TEXT NOT NULL,
  payload     JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 16. ui_preferences
-- ============================================================
CREATE TABLE IF NOT EXISTS ui_preferences (
  id                     UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id            UUID UNIQUE NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  wallpaper_url          TEXT,
  border_radius          TEXT DEFAULT '16px',
  density                TEXT DEFAULT 'comfortable',
  show_order_inspector   BOOLEAN DEFAULT true,
  show_typing_indicator  BOOLEAN DEFAULT true,
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 17. demo_runtime_settings
-- ============================================================
CREATE TABLE IF NOT EXISTS demo_runtime_settings (
  id                             UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id                    UUID UNIQUE NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  eta_mode                       TEXT DEFAULT 'demo',
  allowed_eta_values             JSONB DEFAULT '[30, 40, 50]',
  default_eta_minutes            INT DEFAULT 40,
  randomize_demo_eta             BOOLEAN DEFAULT true,
  followup_seconds               INT DEFAULT 30,
  max_followups_per_conversation INT DEFAULT 2,
  message_max_chars              INT DEFAULT 200,
  created_at                     TIMESTAMPTZ DEFAULT NOW(),
  updated_at                     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_menu_categories_business ON menu_categories(business_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_business ON menu_items(business_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON menu_items(is_available);
CREATE INDEX IF NOT EXISTS idx_menu_addon_groups_business ON menu_addon_groups(business_id);
CREATE INDEX IF NOT EXISTS idx_menu_addon_options_group ON menu_addon_options(addon_group_id);
CREATE INDEX IF NOT EXISTS idx_item_addon_bindings_item ON item_addon_bindings(menu_item_id);
CREATE INDEX IF NOT EXISTS idx_agent_configs_business ON agent_configs(business_id);
CREATE INDEX IF NOT EXISTS idx_conversations_business ON conversations(business_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_business ON orders(business_id);
CREATE INDEX IF NOT EXISTS idx_orders_conversation ON orders(conversation_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_followup_jobs_conversation ON followup_jobs(conversation_id);
CREATE INDEX IF NOT EXISTS idx_followup_jobs_status ON followup_jobs(status);
CREATE INDEX IF NOT EXISTS idx_followup_jobs_due ON followup_jobs(due_at);
CREATE INDEX IF NOT EXISTS idx_admin_settings_business ON admin_settings(business_id);
CREATE INDEX IF NOT EXISTS idx_admin_settings_key ON admin_settings(business_id, setting_key);
CREATE INDEX IF NOT EXISTS idx_audit_logs_business ON audit_logs(business_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_addon_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_addon_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_addon_bindings ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_prompt_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE followup_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ui_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE demo_runtime_settings ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ for demo-facing tables (menu, business, categories)
CREATE POLICY "public_read_business" ON business_profiles
  FOR SELECT USING (is_active = true);

CREATE POLICY "public_read_categories" ON menu_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "public_read_items" ON menu_items
  FOR SELECT USING (is_available = true);

CREATE POLICY "public_read_addon_groups" ON menu_addon_groups
  FOR SELECT USING (is_active = true);

CREATE POLICY "public_read_addon_options" ON menu_addon_options
  FOR SELECT USING (is_active = true);

CREATE POLICY "public_read_addon_bindings" ON item_addon_bindings
  FOR SELECT USING (true);

CREATE POLICY "public_read_ui_prefs" ON ui_preferences
  FOR SELECT USING (true);

CREATE POLICY "public_read_demo_runtime" ON demo_runtime_settings
  FOR SELECT USING (true);

-- BACKEND WRITE for all tables (via anon key for demo — in production, use service role)
CREATE POLICY "backend_write_business" ON business_profiles
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_categories" ON menu_categories
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_items" ON menu_items
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_addon_groups" ON menu_addon_groups
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_addon_options" ON menu_addon_options
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_addon_bindings" ON item_addon_bindings
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_agent_configs" ON agent_configs
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_prompt_versions" ON agent_prompt_versions
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_conversations" ON conversations
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_messages" ON messages
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_orders" ON orders
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_order_items" ON order_items
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_followup_jobs" ON followup_jobs
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_admin_settings" ON admin_settings
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_audit_logs" ON audit_logs
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_ui_prefs" ON ui_preferences
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "backend_write_demo_runtime" ON demo_runtime_settings
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- 1. Compute order total
CREATE OR REPLACE FUNCTION function_compute_order_total(p_order_id UUID)
RETURNS NUMERIC AS $$
DECLARE
  v_subtotal NUMERIC;
  v_delivery_fee NUMERIC;
  v_total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(line_total), 0) INTO v_subtotal
  FROM order_items WHERE order_id = p_order_id;

  SELECT COALESCE(delivery_fee, 0) INTO v_delivery_fee
  FROM orders WHERE id = p_order_id;

  v_total := v_subtotal + v_delivery_fee;

  UPDATE orders
  SET subtotal = v_subtotal, total = v_total, updated_at = NOW()
  WHERE id = p_order_id;

  RETURN v_total;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Cancel pending followups
CREATE OR REPLACE FUNCTION function_cancel_pending_followups(p_conversation_id UUID)
RETURNS INT AS $$
DECLARE
  v_count INT;
BEGIN
  UPDATE followup_jobs
  SET status = 'canceled', canceled_reason = 'new_message', updated_at = NOW()
  WHERE conversation_id = p_conversation_id AND status = 'pending';
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Schedule followup
CREATE OR REPLACE FUNCTION function_schedule_followup(
  p_conversation_id UUID,
  p_due_at TIMESTAMPTZ,
  p_prompt_context TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_business_id UUID;
  v_job_id UUID;
BEGIN
  SELECT business_id INTO v_business_id FROM conversations WHERE id = p_conversation_id;

  INSERT INTO followup_jobs (conversation_id, business_id, due_at, status, prompt_context)
  VALUES (p_conversation_id, v_business_id, p_due_at, 'pending', p_prompt_context)
  RETURNING id INTO v_job_id;

  RETURN v_job_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Get active agent config
CREATE OR REPLACE FUNCTION function_get_active_agent_config(p_business_slug TEXT)
RETURNS TABLE(
  config_id UUID,
  config_name TEXT,
  system_prompt TEXT,
  persona_prompt TEXT,
  sales_prompt TEXT,
  followup_prompt TEXT,
  guardrails_prompt TEXT,
  missing_info_policy TEXT,
  tone TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT ac.id, ac.config_name, ac.system_prompt, ac.persona_prompt,
         ac.sales_prompt, ac.followup_prompt, ac.guardrails_prompt,
         ac.missing_info_policy, ac.tone
  FROM agent_configs ac
  JOIN business_profiles bp ON bp.id = ac.business_id
  WHERE bp.slug = p_business_slug AND ac.is_active = true
  ORDER BY ac.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Get menu snapshot
CREATE OR REPLACE FUNCTION function_get_menu_snapshot(p_business_slug TEXT)
RETURNS TABLE(
  category_name TEXT,
  category_slug TEXT,
  category_order INT,
  item_name TEXT,
  item_slug TEXT,
  item_description TEXT,
  item_ingredients JSONB,
  item_price NUMERIC,
  item_is_seasonal BOOLEAN,
  item_season_label TEXT,
  item_order INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT mc.name, mc.slug, mc.sort_order,
         mi.name, mi.slug, mi.description, mi.ingredients,
         mi.price, mi.is_seasonal, mi.season_label, mi.sort_order
  FROM menu_items mi
  JOIN menu_categories mc ON mc.id = mi.category_id
  JOIN business_profiles bp ON bp.id = mi.business_id
  WHERE bp.slug = p_business_slug
    AND mi.is_available = true
    AND mc.is_active = true
    AND bp.is_active = true
  ORDER BY mc.sort_order, mi.sort_order;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Generate demo order number
CREATE OR REPLACE FUNCTION function_generate_demo_order_number(p_business_slug TEXT)
RETURNS TEXT AS $$
DECLARE
  v_business_id UUID;
  v_count INT;
  v_number TEXT;
BEGIN
  SELECT id INTO v_business_id FROM business_profiles WHERE slug = p_business_slug;

  SELECT COUNT(*) + 1001 INTO v_count FROM orders WHERE business_id = v_business_id;

  v_number := 'X15-' || LPAD(v_count::TEXT, 4, '0');
  RETURN v_number;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Pick demo ETA
CREATE OR REPLACE FUNCTION function_pick_demo_eta(p_business_slug TEXT)
RETURNS INT AS $$
DECLARE
  v_settings demo_runtime_settings%ROWTYPE;
  v_values JSONB;
  v_idx INT;
BEGIN
  SELECT drs.* INTO v_settings
  FROM demo_runtime_settings drs
  JOIN business_profiles bp ON bp.id = drs.business_id
  WHERE bp.slug = p_business_slug;

  IF NOT FOUND THEN
    RETURN 40;
  END IF;

  IF v_settings.randomize_demo_eta THEN
    v_values := v_settings.allowed_eta_values;
    v_idx := floor(random() * jsonb_array_length(v_values))::INT;
    RETURN (v_values->v_idx)::INT;
  ELSE
    RETURN v_settings.default_eta_minutes;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- STORAGE BUCKETS (run via Supabase Dashboard > Storage)
-- Note: Storage buckets cannot be created via SQL directly.
-- Create these manually:
--   1. x15-media-private (private)
--   2. x15-media-public  (public)
-- ============================================================
