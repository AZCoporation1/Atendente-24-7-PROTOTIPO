// ============================================================
// X15 — Menu Repository
// ============================================================

import { createServerSupabase } from '@/lib/supabase/server';
import type { DbMenuItem, MenuCategory, MenuAddonGroup, MenuSnapshot } from '@/types/database';

export async function getMenuCategories(businessId: string): Promise<MenuCategory[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('menu_categories')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('sort_order');
  return (data || []) as MenuCategory[];
}

export async function getAllMenuCategories(businessId: string): Promise<MenuCategory[]> {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('menu_categories')
    .select('*')
    .eq('business_id', businessId)
    .order('sort_order');
  return (data || []) as MenuCategory[];
}

export async function getMenuItems(businessId: string, onlyAvailable = true): Promise<DbMenuItem[]> {
  const supabase = createServerSupabase();
  let query = supabase
    .from('menu_items')
    .select('*, category:menu_categories(*)')
    .eq('business_id', businessId)
    .order('sort_order');
  if (onlyAvailable) query = query.eq('is_available', true);
  const { data } = await query;
  return (data || []) as DbMenuItem[];
}

export async function getMenuSnapshot(businessId: string): Promise<MenuSnapshot> {
  const categories = await getMenuCategories(businessId);
  const items = await getMenuItems(businessId, true);

  const snapshot: MenuSnapshot = {
    categories: categories.map((cat) => ({
      name: cat.name,
      slug: cat.slug,
      sort_order: cat.sort_order,
      items: items
        .filter((item) => item.category_id === cat.id)
        .map((item) => ({
          name: item.name,
          slug: item.slug,
          description: item.description,
          ingredients: item.ingredients || [],
          price: item.price,
          is_seasonal: item.is_seasonal,
          season_label: item.season_label,
        })),
    })),
  };

  return snapshot;
}

export async function getAddonGroupsForItem(itemId: string): Promise<MenuAddonGroup[]> {
  const supabase = createServerSupabase();
  const { data: bindings } = await supabase
    .from('item_addon_bindings')
    .select('addon_group_id')
    .eq('menu_item_id', itemId);

  if (!bindings || bindings.length === 0) return [];

  const groupIds = bindings.map((b: { addon_group_id: string }) => b.addon_group_id);
  const { data: groups } = await supabase
    .from('menu_addon_groups')
    .select('*, options:menu_addon_options(*)')
    .in('id', groupIds)
    .eq('is_active', true)
    .order('sort_order');

  return (groups || []) as MenuAddonGroup[];
}

export async function upsertMenuItem(businessId: string, item: Partial<DbMenuItem>): Promise<string | null> {
  const supabase = createServerSupabase();
  if (item.id) {
    const { error } = await supabase
      .from('menu_items')
      .update({ ...item, updated_at: new Date().toISOString() })
      .eq('id', item.id);
    return error ? null : item.id;
  } else {
    const { data, error } = await supabase
      .from('menu_items')
      .insert({ ...item, business_id: businessId })
      .select('id')
      .single();
    return error ? null : data?.id;
  }
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase.from('menu_items').delete().eq('id', id);
  return !error;
}

export async function toggleMenuItemAvailability(id: string, available: boolean): Promise<boolean> {
  const supabase = createServerSupabase();
  const { error } = await supabase
    .from('menu_items')
    .update({ is_available: available, updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}
