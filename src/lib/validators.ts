// ============================================================
// X15 AI Atendimento — Zod Validators
// ============================================================

import { z } from 'zod';

// ----------------------------------------------------------
// Chat API
// ----------------------------------------------------------
export const chatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string().min(1),
  })),
  sessionId: z.string().optional(),
  businessSlug: z.string().default('x15'),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

// ----------------------------------------------------------
// Order Confirmation
// ----------------------------------------------------------
export const orderItemSchema = z.object({
  name: z.string().min(1),
  qty: z.number().int().positive(),
  price: z.number().nonnegative(),
  notes: z.string().optional(),
  addons: z.array(z.object({
    group_name: z.string(),
    option_name: z.string(),
    price: z.number().nonnegative(),
  })).optional(),
});

export const orderConfirmSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  delivery_type: z.enum(['retirada', 'entrega']),
  address: z.string().optional(),
  payment_method: z.string().min(1),
  needs_change: z.boolean().default(false),
  change_for: z.number().optional(),
  notes: z.string().optional(),
  customer_name: z.string().optional(),
  businessSlug: z.string().default('x15'),
  conversationId: z.string().optional(),
});
export type OrderConfirmRequest = z.infer<typeof orderConfirmSchema>;

// ----------------------------------------------------------
// Menu Item (Admin CRUD)
// ----------------------------------------------------------
export const menuItemSchema = z.object({
  id: z.string().uuid().optional(),
  business_id: z.string().uuid().optional(),
  category_id: z.string().uuid(),
  name: z.string().min(1).max(100),
  slug: z.string().optional(),
  description: z.string().default(''),
  ingredients: z.array(z.string()).default([]),
  price: z.number().nonnegative(),
  is_available: z.boolean().default(true),
  is_seasonal: z.boolean().default(false),
  season_label: z.string().nullable().optional(),
  image_url: z.string().url().nullable().optional(),
  sort_order: z.number().int().default(0),
});
export type MenuItemInput = z.infer<typeof menuItemSchema>;

// ----------------------------------------------------------
// Menu Category (Admin CRUD)
// ----------------------------------------------------------
export const menuCategorySchema = z.object({
  id: z.string().uuid().optional(),
  business_id: z.string().uuid().optional(),
  name: z.string().min(1).max(50),
  slug: z.string().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});
export type MenuCategoryInput = z.infer<typeof menuCategorySchema>;

// ----------------------------------------------------------
// Addon Group (Admin CRUD)
// ----------------------------------------------------------
export const addonGroupSchema = z.object({
  id: z.string().uuid().optional(),
  business_id: z.string().uuid().optional(),
  name: z.string().min(1),
  slug: z.string().optional(),
  description: z.string().nullable().optional(),
  is_required: z.boolean().default(false),
  min_select: z.number().int().min(0).default(0),
  max_select: z.number().int().min(1).default(1),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});
export type AddonGroupInput = z.infer<typeof addonGroupSchema>;

// ----------------------------------------------------------
// Admin Setting
// ----------------------------------------------------------
export const adminSettingSchema = z.object({
  setting_key: z.string().min(1),
  setting_value: z.unknown(),
});
export type AdminSettingInput = z.infer<typeof adminSettingSchema>;

// ----------------------------------------------------------
// Agent Config (Admin)
// ----------------------------------------------------------
export const agentConfigSchema = z.object({
  id: z.string().uuid().optional(),
  config_name: z.string().min(1),
  system_prompt: z.string().default(''),
  persona_prompt: z.string().default(''),
  sales_prompt: z.string().default(''),
  followup_prompt: z.string().default(''),
  guardrails_prompt: z.string().default(''),
  missing_info_policy: z.string().default(''),
  tone: z.string().default(''),
});
export type AgentConfigInput = z.infer<typeof agentConfigSchema>;

// ----------------------------------------------------------
// Demo Runtime Settings
// ----------------------------------------------------------
export const demoRuntimeSchema = z.object({
  eta_mode: z.enum(['demo', 'real']).default('demo'),
  allowed_eta_values: z.array(z.number().int().positive()).default([30, 40, 50]),
  default_eta_minutes: z.number().int().positive().default(40),
  randomize_demo_eta: z.boolean().default(true),
  followup_seconds: z.number().int().positive().default(30),
  max_followups_per_conversation: z.number().int().min(0).default(2),
  message_max_chars: z.number().int().positive().default(200),
});
export type DemoRuntimeInput = z.infer<typeof demoRuntimeSchema>;

// ----------------------------------------------------------
// Helpers
// ----------------------------------------------------------
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function validateOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Validation failed: ${errors}`);
  }
  return result.data;
}
