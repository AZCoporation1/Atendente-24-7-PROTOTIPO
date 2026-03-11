'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, ChevronRight, MapPin, CreditCard, Check, AlertCircle } from 'lucide-react';

interface OrderItem {
  name: string;
  qty: number;
  price: number;
  notes?: string;
  addons?: Array<{ option_name: string; price: number }>;
}

interface OrderState {
  items: OrderItem[];
  fulfillment_type: 'retirada' | 'entrega' | null;
  address_text: string | null;
  payment_method: string | null;
  needs_change: boolean;
  change_for: number | null;
  customer_name: string | null;
  notes: string | null;
  status: 'empty' | 'building' | 'reviewing' | 'confirmed';
}

interface OrderDrawerProps {
  order: OrderState;
  isOpen: boolean;
  onClose: () => void;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

const ORDER_STEPS = [
  { key: 'items', label: 'Itens', check: (o: OrderState) => o.items.length > 0 },
  { key: 'fulfillment', label: 'Entrega/Retirada', check: (o: OrderState) => !!o.fulfillment_type },
  { key: 'address', label: 'Endereço', check: (o: OrderState) => o.fulfillment_type !== 'entrega' || !!o.address_text },
  { key: 'payment', label: 'Pagamento', check: (o: OrderState) => !!o.payment_method },
  { key: 'confirm', label: 'Confirmação', check: (o: OrderState) => o.status === 'confirmed' },
];

export default function OrderDrawer({ order, isOpen, onClose }: OrderDrawerProps) {
  const subtotal = order.items.reduce((sum, item) => {
    let itemTotal = item.qty * item.price;
    if (item.addons) itemTotal += item.addons.reduce((s, a) => s + a.price, 0) * item.qty;
    return sum + itemTotal;
  }, 0);

  const currentStep = ORDER_STEPS.findIndex((step) => !step.check(order));
  const isEmpty = order.items.length === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 z-50 flex flex-col"
            style={{
              width: 'min(360px, 85vw)',
              background: 'var(--bg-secondary)',
              borderLeft: '1px solid var(--border-subtle)',
              boxShadow: '-8px 0 40px rgba(0,0,0,0.4)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} style={{ color: 'var(--accent-orange)' }} />
                <div>
                  <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    Pedido em andamento
                  </h3>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {isEmpty ? 'Nenhum item' : `${order.items.length} ${order.items.length === 1 ? 'item' : 'itens'}`}
                  </span>
                </div>
              </div>
              <button onClick={onClose} className="btn btn-ghost btn-icon">
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {isEmpty ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                    style={{ background: 'var(--bg-tertiary)' }}>
                    <ShoppingBag size={28} style={{ color: 'var(--text-muted)' }} />
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Nenhum item no pedido
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Converse com a IA para montar seu pedido
                  </p>
                </div>
              ) : (
                <>
                  {/* Items */}
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-3"
                      style={{ color: 'var(--text-muted)' }}>Itens</h4>
                    <div className="space-y-2">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold px-2 py-0.5 rounded-md"
                                style={{ background: 'rgba(249, 115, 22, 0.15)', color: 'var(--accent-orange)' }}>
                                {item.qty}x
                              </span>
                              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                                {item.name}
                              </span>
                            </div>
                            {item.addons && item.addons.length > 0 && (
                              <div className="mt-1 ml-8">
                                {item.addons.map((addon, j) => (
                                  <span key={j} className="text-[11px] mr-2" style={{ color: 'var(--text-muted)' }}>
                                    +{addon.option_name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <span className="text-sm font-bold gradient-text">
                            {formatCurrency(item.qty * item.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Details */}
                  <div className="space-y-3">
                    {order.fulfillment_type && (
                      <div className="flex items-center gap-3 text-sm">
                        <MapPin size={16} style={{ color: 'var(--accent-orange)' }} />
                        <div>
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                            {order.fulfillment_type === 'entrega' ? 'Entrega' : 'Retirada'}
                          </span>
                          {order.address_text && (
                            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {order.address_text}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                    {order.payment_method && (
                      <div className="flex items-center gap-3 text-sm">
                        <CreditCard size={16} style={{ color: 'var(--accent-orange)' }} />
                        <span style={{ color: 'var(--text-primary)' }}>{order.payment_method}</span>
                      </div>
                    )}
                  </div>

                  {/* Progress Steps */}
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider mb-3"
                      style={{ color: 'var(--text-muted)' }}>Etapas</h4>
                    <div className="space-y-1">
                      {ORDER_STEPS.map((step, i) => {
                        const isDone = step.check(order);
                        const isCurrent = i === currentStep;
                        const stepClass = isDone ? 'order-step-done' : isCurrent ? 'order-step-active' : 'order-step-pending';
                        return (
                          <div key={step.key} className={`order-step ${stepClass}`}>
                            <div className="order-step-dot">
                              {isDone ? <Check size={12} /> : i + 1}
                            </div>
                            <span className="text-sm" style={{
                              color: isDone ? '#22c55e' : isCurrent ? 'var(--accent-orange)' : 'var(--text-muted)',
                              fontWeight: isCurrent ? 600 : 400,
                            }}>
                              {step.label}
                            </span>
                            {isCurrent && <ChevronRight size={14} style={{ color: 'var(--accent-orange)', marginLeft: 'auto' }} />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            {!isEmpty && (
              <div className="px-5 py-4" style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)' }}>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                  <span className="font-bold gradient-text">{formatCurrency(subtotal)}</span>
                </div>
                {order.status !== 'confirmed' && currentStep >= 0 && (
                  <div className="flex items-center gap-2 mt-3 text-xs" style={{ color: 'var(--accent-amber)' }}>
                    <AlertCircle size={14} />
                    <span>Faltam dados para confirmar o pedido</span>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
