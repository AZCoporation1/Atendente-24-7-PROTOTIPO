// ============================================================
// X15 AI Atendimento — Database Types (mirrors Supabase schema)
// ============================================================

// ----------------------------------------------------------
// 1. business_profiles
// ----------------------------------------------------------
export interface BusinessProfile {
  id: string;
  slug: string;
  business_name: string;
  display_name: string;
  city: string | null;
  state: string | null;
  address: string | null;
  neighborhood: string | null;
  min_order_value: number;
  lunch_days: string | null;
  lunch_hours: string | null;
  dinner_days: string | null;
  dinner_hours: string | null;
  family_space: boolean;
  kids_area: boolean;
  delivery_notes: string | null;
  escalation_notes: string | null;
  brand_primary: string;
  brand_secondary: string;
  brand_accent: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 2. menu_categories
// ----------------------------------------------------------
export interface MenuCategory {
  id: string;
  business_id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 3. menu_items
// ----------------------------------------------------------
export interface DbMenuItem {
  id: string;
  business_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  ingredients: string[];
  price: number;
  is_available: boolean;
  is_seasonal: boolean;
  season_label: string | null;
  image_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // Joined fields (optional)
  category?: MenuCategory;
  addon_bindings?: ItemAddonBinding[];
}

// ----------------------------------------------------------
// 4. menu_addon_groups
// ----------------------------------------------------------
export interface MenuAddonGroup {
  id: string;
  business_id: string;
  name: string;
  slug: string;
  description: string | null;
  is_required: boolean;
  min_select: number;
  max_select: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  options?: MenuAddonOption[];
}

// ----------------------------------------------------------
// 5. menu_addon_options
// ----------------------------------------------------------
export interface MenuAddonOption {
  id: string;
  business_id: string;
  addon_group_id: string;
  name: string;
  description: string | null;
  price: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 6. item_addon_bindings
// ----------------------------------------------------------
export interface ItemAddonBinding {
  id: string;
  business_id: string;
  menu_item_id: string;
  addon_group_id: string;
  created_at: string;
  // Joined
  addon_group?: MenuAddonGroup;
}

// ----------------------------------------------------------
// 7. agent_configs
// ----------------------------------------------------------
export interface AgentConfig {
  id: string;
  business_id: string;
  config_name: string;
  system_prompt: string;
  persona_prompt: string;
  sales_prompt: string;
  followup_prompt: string;
  guardrails_prompt: string;
  missing_info_policy: string;
  tone: string;
  active_version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 8. agent_prompt_versions
// ----------------------------------------------------------
export interface AgentPromptVersion {
  id: string;
  business_id: string;
  version_number: number;
  full_prompt: string;
  change_notes: string;
  created_at: string;
}

// ----------------------------------------------------------
// 9. conversations
// ----------------------------------------------------------
export interface Conversation {
  id: string;
  business_id: string;
  session_name: string;
  customer_name: string | null;
  customer_phone: string | null;
  channel: string;
  status: 'active' | 'closed' | 'archived';
  current_intent: string | null;
  last_user_message_at: string | null;
  last_agent_message_at: string | null;
  followup_state: 'idle' | 'pending' | 'sent' | 'exhausted';
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 10. messages
// ----------------------------------------------------------
export interface DbMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  message_type: 'text' | 'audio' | 'image' | 'menu' | 'menu_cards' | 'order_summary' | 'order_confirmed' | 'system';
  content: string;
  transcript: string | null;
  media_url: string | null;
  extracted_json: Record<string, unknown> | null;
  token_usage: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | null;
  chunk_index: number;
  grouped_response_id: string | null;
  created_at: string;
}

// ----------------------------------------------------------
// 11. orders
// ----------------------------------------------------------
export interface DbOrder {
  id: string;
  conversation_id: string | null;
  business_id: string;
  order_status: 'draft' | 'pending' | 'confirmed' | 'simulated' | 'canceled';
  customer_name: string | null;
  fulfillment_type: 'retirada' | 'entrega' | null;
  address_text: string | null;
  payment_method: string | null;
  needs_change: boolean;
  change_for: number | null;
  subtotal: number;
  delivery_fee: number | null;
  total: number;
  notes: string | null;
  eta_mode: 'demo' | 'real';
  eta_minutes: number | null;
  demo_order_number: string | null;
  confirmed_at: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  items?: DbOrderItem[];
}

// ----------------------------------------------------------
// 12. order_items
// ----------------------------------------------------------
export interface DbOrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  notes: string | null;
  selected_addons: SelectedAddon[] | null;
  created_at: string;
}

export interface SelectedAddon {
  group_name: string;
  option_name: string;
  price: number;
}

// ----------------------------------------------------------
// 13. followup_jobs
// ----------------------------------------------------------
export interface FollowupJob {
  id: string;
  conversation_id: string;
  business_id: string;
  due_at: string;
  status: 'pending' | 'sent' | 'canceled' | 'failed';
  prompt_context: string | null;
  sent_message_id: string | null;
  canceled_reason: string | null;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 14. admin_settings
// ----------------------------------------------------------
export interface AdminSetting {
  id: string;
  business_id: string;
  setting_key: string;
  setting_value: unknown;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 15. audit_logs
// ----------------------------------------------------------
export interface AuditLog {
  id: string;
  business_id: string;
  actor: string;
  action: string;
  payload: Record<string, unknown>;
  created_at: string;
}

// ----------------------------------------------------------
// 16. ui_preferences
// ----------------------------------------------------------
export interface UiPreferences {
  id: string;
  business_id: string;
  wallpaper_url: string | null;
  border_radius: string;
  density: 'compact' | 'comfortable' | 'spacious';
  show_order_inspector: boolean;
  show_typing_indicator: boolean;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// 17. demo_runtime_settings
// ----------------------------------------------------------
export interface DemoRuntimeSettings {
  id: string;
  business_id: string;
  eta_mode: 'demo' | 'real';
  allowed_eta_values: number[];
  default_eta_minutes: number;
  randomize_demo_eta: boolean;
  followup_seconds: number;
  max_followups_per_conversation: number;
  message_max_chars: number;
  created_at: string;
  updated_at: string;
}

// ----------------------------------------------------------
// Composite / View Types
// ----------------------------------------------------------

/** Full menu snapshot grouped by category. Used by prompt builder. */
export interface MenuSnapshot {
  categories: Array<{
    name: string;
    slug: string;
    sort_order: number;
    items: Array<{
      name: string;
      slug: string;
      description: string;
      ingredients: string[];
      price: number;
      is_seasonal: boolean;
      season_label: string | null;
    }>;
  }>;
}

/** Agent context loaded from DB for a single request */
export interface AgentContext {
  business: BusinessProfile;
  config: AgentConfig;
  menu: MenuSnapshot;
  runtime: DemoRuntimeSettings;
  adminSettings: Record<string, unknown>;
}

/** Chat message for frontend state */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  type: DbMessage['message_type'];
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

/** API response from /api/chat */
export interface ChatApiResponse {
  messages: string[];
  type?: DbMessage['message_type'];
  metadata?: Record<string, unknown>;
}

/** Order confirmation response */
export interface OrderConfirmationResponse {
  orderNumber: string;
  etaMinutes: number;
  status: string;
  total: number;
  orderId: string | null;
}

/** Health check response */
export interface HealthCheckResponse {
  status: 'ok' | 'error';
  supabase: boolean;
  openai: boolean;
  timestamp: string;
  details?: string;
}
