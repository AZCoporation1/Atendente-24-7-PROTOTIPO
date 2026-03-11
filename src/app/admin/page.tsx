'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, MessageSquare, FileText, UtensilsCrossed, Settings, Users, ShoppingCart,
  Zap, Play, Save, ChevronRight, ToggleRight, ToggleLeft, Plus, Edit3, Trash2,
  RefreshCw, Clock, TrendingUp, Activity, CheckCircle, AlertTriangle, Building2
} from 'lucide-react';

// Admin section type
type Section = 'dashboard' | 'prompts' | 'menu' | 'addons' | 'profile' | 'conversations' | 'orders' | 'runtime' | 'simulator';

interface MenuItem { id: string; name: string; slug: string; description: string; price: number; is_available: boolean; is_seasonal: boolean; season_label: string | null; category_id: string; sort_order: number; ingredients: string[]; }
interface Category { id: string; name: string; slug: string; sort_order: number; }
interface Order { id: string; demo_order_number: string; order_status: string; customer_name: string | null; total: number; created_at: string; order_items: Array<{ item_name: string; quantity: number; unit_price: number }>; fulfillment_type?: string; payment_method?: string; }

function formatCurrency(v: number | string): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(typeof v === 'string' ? parseFloat(v) : v);
}

const NAV_ITEMS: Array<{ key: Section; icon: React.ElementType; label: string }> = [
  { key: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { key: 'prompts', icon: FileText, label: 'Prompt do Agente' },
  { key: 'menu', icon: UtensilsCrossed, label: 'Cardápio' },
  { key: 'addons', icon: Plus, label: 'Adicionais' },
  { key: 'profile', icon: Building2, label: 'Perfil X15' },
  { key: 'conversations', icon: MessageSquare, label: 'Conversas' },
  { key: 'orders', icon: ShoppingCart, label: 'Pedidos' },
  { key: 'runtime', icon: Settings, label: 'Runtime' },
  { key: 'simulator', icon: Play, label: 'Simulador' },
];

export default function AdminPage() {
  const [section, setSection] = useState<Section>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col" style={{
        background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-subtle)'
      }}>
        <div className="px-5 py-5 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-extrabold"
            style={{ background: 'var(--accent-gradient)', color: '#fff' }}>X15</div>
          <div>
            <h1 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Admin Panel</h1>
            <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>X15 Lanches Artesanais</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button key={item.key} onClick={() => setSection(item.key)}
              className={`admin-nav-item w-full text-left ${section === item.key ? 'active' : ''}`}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="px-4 py-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <a href="/demo" target="_blank"
            className="btn btn-primary w-full text-center text-sm">
            <Play size={14} /> Abrir Demo
          </a>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-6xl mx-auto">
          {section === 'dashboard' && <DashboardSection />}
          {section === 'prompts' && <PromptsSection />}
          {section === 'menu' && <MenuSection />}
          {section === 'addons' && <AddonsSection />}
          {section === 'profile' && <ProfileSection />}
          {section === 'conversations' && <ConversationsSection />}
          {section === 'orders' && <OrdersSection />}
          {section === 'runtime' && <RuntimeSection />}
          {section === 'simulator' && <SimulatorSection />}
        </div>
      </main>
    </div>
  );
}

// ============================================================
// 1. DASHBOARD
// ============================================================
function DashboardSection() {
  const [stats, setStats] = useState({ conversations: 0, orders: 0, confirmed: 0, followups: 0 });
  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(d => {
      setStats({
        conversations: d.stats?.conversations || 0,
        orders: d.stats?.orders || 0,
        confirmed: d.stats?.confirmed || 0,
        followups: d.stats?.followups || 0,
      });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Conversas', value: stats.conversations, icon: MessageSquare, color: '#3b82f6' },
    { label: 'Pedidos Iniciados', value: stats.orders, icon: ShoppingCart, color: '#f97316' },
    { label: 'Pedidos Confirmados', value: stats.confirmed, icon: CheckCircle, color: '#22c55e' },
    { label: 'Follow-ups Enviados', value: stats.followups, icon: Clock, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6 fade-in-up">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Dashboard</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Visão geral do atendimento</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{c.label}</span>
              <c.icon size={18} style={{ color: c.color }} />
            </div>
            <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
          <Activity size={16} className="inline mr-2" style={{ color: 'var(--accent-orange)' }} />
          Status do Sistema
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ background: '#22c55e' }} /><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Supabase Conectado</span></div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ background: '#22c55e' }} /><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>OpenAI Ativo</span></div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ background: '#22c55e' }} /><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Motor IA Online</span></div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 2. PROMPTS
// ============================================================
function PromptsSection() {
  const tabs = ['system', 'persona', 'vendas', 'follow-up', 'guardrails'] as const;
  const tabKeys = { system: 'system_prompt', persona: 'persona_prompt', vendas: 'sales_prompt', 'follow-up': 'followup_prompt', guardrails: 'guardrails_prompt' } as const;
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>('system');
  const [prompts, setPrompts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(d => {
      if (d.agentConfig) {
        setPrompts({
          system_prompt: d.agentConfig.system_prompt || '',
          persona_prompt: d.agentConfig.persona_prompt || '',
          sales_prompt: d.agentConfig.sales_prompt || '',
          followup_prompt: d.agentConfig.followup_prompt || '',
          guardrails_prompt: d.agentConfig.guardrails_prompt || '',
        });
      }
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentConfig: prompts }),
      });
    } catch {}
    setSaving(false);
  };

  return (
    <div className="space-y-6 fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Prompt do Agente</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Configure o comportamento da IA</p>
        </div>
        <button onClick={handleSave} className="btn btn-primary" disabled={saving}>
          <Save size={14} /> {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>

      <div className="tab-bar">
        {tabs.map((tab) => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="card p-5">
        <label className="label">{activeTab.toUpperCase()}</label>
        <textarea
          className="input"
          rows={12}
          value={prompts[tabKeys[activeTab]] || ''}
          onChange={(e) => setPrompts({ ...prompts, [tabKeys[activeTab]]: e.target.value })}
          placeholder={`Escreva o prompt de ${activeTab}...`}
          style={{ minHeight: '280px', fontFamily: 'monospace', fontSize: '13px', lineHeight: '1.7' }}
        />
      </div>
    </div>
  );
}

// ============================================================
// 3. MENU
// ============================================================
function MenuSection() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editItem, setEditItem] = useState<Partial<MenuItem> | null>(null);

  const load = useCallback(() => {
    fetch('/api/admin/menu').then(r => r.json()).then(d => {
      if (d.items) setItems(d.items);
      if (d.categories) setCategories(d.categories);
    }).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleItem = async (id: string, current: boolean) => {
    await fetch('/api/admin/menu', { method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_available: !current }) });
    load();
  };

  const saveItem = async () => {
    if (!editItem) return;
    await fetch('/api/admin/menu', {
      method: editItem.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editItem),
    });
    setEditItem(null);
    load();
  };

  const catIcons: Record<string, string> = { 'lanches-artesanais': '🍔', 'complementos': '🍟', 'bebidas': '🥤' };

  return (
    <div className="space-y-6 fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Cardápio</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{items.length} itens cadastrados</p>
        </div>
        <button onClick={() => setEditItem({ name: '', description: '', price: 0, is_available: true, sort_order: 0, ingredients: [] })}
          className="btn btn-primary"><Plus size={14} /> Novo Item</button>
      </div>

      {/* Edit Modal */}
      {editItem && (
        <div className="card p-5 space-y-4" style={{ border: '1px solid var(--accent-orange)' }}>
          <h3 className="text-sm font-bold" style={{ color: 'var(--accent-orange)' }}>
            {editItem.id ? 'Editar Item' : 'Novo Item'}
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Nome</label><input className="input" value={editItem.name || ''} onChange={(e) => setEditItem({ ...editItem, name: e.target.value })} /></div>
            <div><label className="label">Preço (R$)</label><input className="input" type="number" step="0.01" value={editItem.price || ''} onChange={(e) => setEditItem({ ...editItem, price: parseFloat(e.target.value) })} /></div>
          </div>
          <div><label className="label">Descrição</label><textarea className="input" rows={2} value={editItem.description || ''} onChange={(e) => setEditItem({ ...editItem, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Categoria</label>
              <select className="input" value={editItem.category_id || ''} onChange={(e) => setEditItem({ ...editItem, category_id: e.target.value })}>
                <option value="">Selecione</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>
            <div><label className="label">Ordem</label><input className="input" type="number" value={editItem.sort_order || 0} onChange={(e) => setEditItem({ ...editItem, sort_order: parseInt(e.target.value) })} /></div>
          </div>
          <div className="flex gap-2">
            <button onClick={saveItem} className="btn btn-primary btn-sm"><Save size={12} /> Salvar</button>
            <button onClick={() => setEditItem(null)} className="btn btn-secondary btn-sm">Cancelar</button>
          </div>
        </div>
      )}

      {/* Category groups */}
      {categories.map((cat) => {
        const catItems = items.filter((i) => i.category_id === cat.id);
        if (catItems.length === 0) return null;
        return (
          <div key={cat.id} className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
              {catIcons[cat.slug] || '📦'} {cat.name}
              <span className="badge badge-neutral">{catItems.length}</span>
            </h3>
            {catItems.map((item) => (
              <div key={item.id} className="card flex items-center gap-4 p-4"
                style={{ opacity: item.is_available ? 1 : 0.5 }}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                    {item.is_seasonal && <span className="badge badge-warning">⭐ {item.season_label}</span>}
                    {!item.is_available && <span className="badge badge-danger">Inativo</span>}
                  </div>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>{item.description}</p>
                </div>
                <span className="text-sm font-bold gradient-text whitespace-nowrap">{formatCurrency(item.price)}</span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => toggleItem(item.id, item.is_available)} className="btn btn-ghost btn-icon btn-sm">
                    {item.is_available ? <ToggleRight size={18} style={{ color: '#22c55e' }} /> : <ToggleLeft size={18} style={{ color: 'var(--text-muted)' }} />}
                  </button>
                  <button onClick={() => setEditItem(item)} className="btn btn-ghost btn-icon btn-sm">
                    <Edit3 size={14} style={{ color: 'var(--text-secondary)' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// 4. ADDONS
// ============================================================
function AddonsSection() {
  return (
    <div className="space-y-6 fade-in-up">
      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Adicionais</h2>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Gerencie grupos de adicionais e opções.</p>
      <div className="card p-5">
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>Complementos Extras</h3>
        <div className="space-y-2">
          {[{ name: 'Batata Individual', price: 8 }, { name: 'Potinho de Maionese', price: 1 }].map((a) => (
            <div key={a.name} className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}>
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{a.name}</span>
              <span className="text-sm font-bold gradient-text">{formatCurrency(a.price)}</span>
            </div>
          ))}
        </div>
        <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>Vinculado a todos os lanches artesanais</p>
      </div>
    </div>
  );
}

// ============================================================
// 5. PROFILE
// ============================================================
function ProfileSection() {
  const [profile, setProfile] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(d => {
      if (d.businessProfile) setProfile(d.businessProfile);
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch('/api/admin/settings', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessProfile: profile }),
    }).catch(() => {});
    setSaving(false);
  };

  const fields = [
    ['business_name', 'Nome'],['display_name', 'Nome de Exibição'],['address', 'Endereço'],
    ['neighborhood', 'Bairro'],['city', 'Cidade'],['state', 'Estado'],
    ['lunch_days', 'Dias Almoço'],['lunch_hours', 'Horário Almoço'],
    ['dinner_days', 'Dias Jantar'],['dinner_hours', 'Horário Jantar'],
    ['min_order_value', 'Pedido Mínimo (R$)'],['delivery_notes', 'Notas de Entrega'],
    ['escalation_notes', 'Política de Escalação'],
  ];

  return (
    <div className="space-y-6 fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Perfil da X15</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Informações do negócio</p>
        </div>
        <button onClick={handleSave} className="btn btn-primary" disabled={saving}>
          <Save size={14} /> {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
      <div className="card p-5">
        <div className="grid grid-cols-2 gap-4">
          {fields.map(([key, label]) => (
            <div key={key} className={key === 'delivery_notes' || key === 'escalation_notes' ? 'col-span-2' : ''}>
              <label className="label">{label}</label>
              {key === 'delivery_notes' || key === 'escalation_notes' ? (
                <textarea className="input" rows={2} value={profile[key] || ''} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
              ) : (
                <input className="input" value={profile[key] || ''} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 6. CONVERSATIONS
// ============================================================
function ConversationsSection() {
  const [convos, setConvos] = useState<Array<{ id: string; session_name: string; status: string; customer_name: string | null; created_at: string }>>([]);

  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(d => {
      if (d.conversations) setConvos(d.conversations);
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 fade-in-up">
      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Conversas</h2>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{convos.length} conversas registradas</p>
      <div className="space-y-2">
        {convos.length === 0 ? (
          <div className="card p-8 text-center">
            <MessageSquare size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nenhuma conversa ainda</p>
          </div>
        ) : convos.map((c) => (
          <div key={c.id} className="card flex items-center gap-4 p-4">
            <MessageSquare size={18} style={{ color: 'var(--accent-orange)' }} />
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {c.customer_name || c.session_name}
              </span>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {new Date(c.created_at).toLocaleString('pt-BR')}
              </p>
            </div>
            <span className={`badge ${c.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>{c.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// 7. ORDERS
// ============================================================
function OrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    fetch('/api/admin/orders').then(r => r.json()).then(d => {
      if (d.orders) setOrders(d.orders);
    }).catch(() => {});
  }, []);

  const statusBadge: Record<string, string> = {
    draft: 'badge-neutral', pending: 'badge-warning', confirmed: 'badge-success', cancelled: 'badge-danger',
  };

  return (
    <div className="space-y-6 fade-in-up">
      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Pedidos</h2>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{orders.length} pedidos registrados</p>
      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="card p-8 text-center">
            <ShoppingCart size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Nenhum pedido ainda</p>
          </div>
        ) : orders.map((o) => (
          <div key={o.id} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold" style={{ color: 'var(--accent-orange)' }}>{o.demo_order_number || '—'}</span>
                <span className={`badge ${statusBadge[o.order_status] || 'badge-neutral'}`}>{o.order_status}</span>
              </div>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {new Date(o.created_at).toLocaleString('pt-BR')}
              </span>
            </div>
            {o.order_items?.map((oi, i) => (
              <div key={i} className="flex justify-between text-sm py-1">
                <span style={{ color: 'var(--text-secondary)' }}>{oi.quantity}x {oi.item_name}</span>
                <span style={{ color: 'var(--text-primary)' }}>{formatCurrency(oi.quantity * oi.unit_price)}</span>
              </div>
            ))}
            <div className="flex justify-between font-semibold text-sm mt-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <span>Total</span>
              <span className="gradient-text">{formatCurrency(o.total)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// 8. RUNTIME
// ============================================================
function RuntimeSection() {
  const [runtime, setRuntime] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/settings').then(r => r.json()).then(d => {
      if (d.runtimeSettings) setRuntime(d.runtimeSettings);
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch('/api/admin/settings', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runtimeSettings: runtime }),
    }).catch(() => {});
    setSaving(false);
  };

  const fields = [
    ['message_max_chars', 'Máx. Caracteres por Mensagem', 'number'],
    ['followup_seconds', 'Tempo de Follow-up (s)', 'number'],
    ['default_eta_minutes', 'ETA Padrão (min)', 'number'],
    ['eta_mode', 'Modo ETA', 'text'],
    ['max_followups_per_conversation', 'Máx. Follow-ups/Conversa', 'number'],
  ];

  return (
    <div className="space-y-6 fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Runtime da Demo</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Configurações de execução</p>
        </div>
        <button onClick={handleSave} className="btn btn-primary" disabled={saving}>
          <Save size={14} /> {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
      <div className="card p-5">
        <div className="grid grid-cols-2 gap-4">
          {fields.map(([key, label, type]) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input className="input" type={type} value={String(runtime[key] ?? '')}
                onChange={(e) => setRuntime({ ...runtime, [key]: type === 'number' ? parseInt(e.target.value) || 0 : e.target.value })} />
            </div>
          ))}
          <div>
            <label className="label">Randomizar ETA</label>
            <button onClick={() => setRuntime({ ...runtime, randomize_demo_eta: !runtime.randomize_demo_eta })}
              className="btn btn-secondary w-full justify-start">
              {runtime.randomize_demo_eta ?
                <><ToggleRight size={18} style={{ color: '#22c55e' }} /> Ativado</> :
                <><ToggleLeft size={18} /> Desativado</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 9. SIMULATOR
// ============================================================
function SimulatorSection() {
  const scenarios = [
    { label: '📋 Cliente pede opções', msg: 'Me mostra as opções de hoje' },
    { label: '🍔 Cliente pede 2 lanches', msg: 'Quero 2 X-Carne' },
    { label: '🥤 Cliente pede bebida', msg: 'Quero uma Coca-Cola 1L' },
    { label: '💡 Sugira combinação', msg: 'Sugira uma combinação pra mim' },
    { label: '🕐 Pergunta horário', msg: 'Qual o horário de funcionamento?' },
    { label: '📍 Pergunta endereço', msg: 'Qual o endereço de vocês?' },
    { label: '❓ Pergunta fora da base', msg: 'Vocês têm sushi?' },
  ];

  const openDemo = (msg: string) => {
    // Open demo and auto-send message via URL params
    window.open(`/demo?autoMsg=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-6 fade-in-up">
      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Simular Cenário</h2>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Clique em um cenário para abrir o demo com a mensagem automática</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {scenarios.map((s) => (
          <button key={s.label} onClick={() => openDemo(s.msg)}
            className="card flex items-center gap-4 p-4 text-left hover:border-orange-500/30 transition-all group cursor-pointer">
            <span className="text-2xl">{s.label.split(' ')[0]}</span>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium block" style={{ color: 'var(--text-primary)' }}>
                {s.label.split(' ').slice(1).join(' ')}
              </span>
              <span className="text-xs truncate block" style={{ color: 'var(--text-muted)' }}>{s.msg}</span>
            </div>
            <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--accent-orange)' }} />
          </button>
        ))}
      </div>
    </div>
  );
}
