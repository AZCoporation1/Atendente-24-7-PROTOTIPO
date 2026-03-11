'use client';

import { motion } from 'framer-motion';
import type { ChatMessage } from '@/types';
import { Check, CheckCheck, Clock, MapPin, CreditCard, ShoppingBag, Star } from 'lucide-react';

interface MessageBubbleProps {
  message: ChatMessage;
  onChipClick?: (text: string) => void;
}

function formatCurrency(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
}

export default function MessageBubble({ message, onChipClick }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isOrderConfirmed = message.type === 'order_confirmed';
  const hasMenuChips = message.type === 'menu_cards' && message.metadata?.menuItems;

  if (isOrderConfirmed && message.metadata) {
    return <OrderConfirmedCard metadata={message.metadata} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`flex items-end gap-2 px-4 py-0.5 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mb-1"
          style={{ background: 'var(--accent-gradient)', color: '#fff' }}
        >
          X15
        </div>
      )}
      <div className={`max-w-[80%] ${hasMenuChips ? 'w-full max-w-[85%]' : ''}`}>
        <div
          className={`px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? 'rounded-2xl rounded-br-sm'
              : 'rounded-2xl rounded-tl-sm'
          }`}
          style={{
            background: isUser ? 'var(--bubble-user)' : 'var(--bubble-bot)',
            border: isUser ? 'none' : '1px solid var(--bubble-bot-border)',
            color: isUser ? '#fff' : 'var(--text-primary)',
          }}
        >
          <p className="whitespace-pre-wrap break-words m-0">{message.content}</p>
          <div className={`flex items-center gap-1 mt-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <span className="text-[10px] opacity-40">
              {message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
            {isUser && <CheckCheck size={12} className="opacity-40" style={{ color: '#60a5fa' }} />}
          </div>
        </div>

        {/* Interactive Menu Chips */}
        {hasMenuChips ? (() => {
          const menuItems = message.metadata!.menuItems as Array<{ name: string; price: number; slug: string }>;
          return (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="flex flex-wrap gap-2 mt-2 ml-1"
            >
              {menuItems.map((item) => (
                <button
                  key={item.slug}
                  className="menu-chip"
                  onClick={() => onChipClick?.(`Quero 1 ${item.name}`)}
                >
                  <span className="menu-chip-name">{item.name}</span>
                  <span className="menu-chip-price">{formatCurrency(item.price)}</span>
                </button>
              ))}
            </motion.div>
          );
        })() : null}
      </div>
    </motion.div>
  );
}

function OrderConfirmedCard({ metadata }: { metadata: Record<string, unknown> }) {
  const orderNumber = metadata.orderNumber as string;
  const etaMinutes = metadata.etaMinutes as number;
  const total = metadata.total as number;
  const orderData = metadata.orderData as Record<string, unknown> | undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="px-4 py-2"
    >
      <div className="flex items-start gap-2">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
          style={{ background: 'var(--accent-gradient)', color: '#fff' }}
        >
          X15
        </div>
        <div className="flex-1 max-w-[85%]">
          <div className="rounded-2xl rounded-tl-sm overflow-hidden card-shine"
            style={{ border: '1px solid rgba(34, 197, 94, 0.3)' }}>

            {/* Success Header */}
            <div className="px-5 py-4" style={{
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.12), rgba(16, 163, 74, 0.06))'
            }}>
              <div className="flex items-center gap-2 mb-2">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ background: 'var(--success-gradient)' }}
                >
                  <Check size={14} className="text-white" />
                </motion.div>
                <span className="font-semibold text-sm" style={{ color: '#22c55e' }}>
                  Pedido simulado gerado com sucesso ✅
                </span>
              </div>
              <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                Nº do pedido: {orderNumber}
              </div>
            </div>

            {/* Order Items */}
            {orderData && (
              <div className="px-5 py-3 space-y-2" style={{
                background: 'var(--bg-secondary)',
                borderTop: '1px solid var(--border-subtle)'
              }}>
                {(orderData.items as Array<{ name: string; qty: number; price: number }>)?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>{item.qty}x {item.name}</span>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(item.qty * item.price)}
                    </span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2 flex justify-between font-semibold"
                  style={{ borderColor: 'var(--border-subtle)' }}>
                  <span>Total</span>
                  <span className="gradient-text">{formatCurrency(total)}</span>
                </div>
                {orderData.delivery_type ? (
                  <div className="flex items-center gap-2 text-xs pt-1" style={{ color: 'var(--text-secondary)' }}>
                    <MapPin size={12} />
                    <span>{String(orderData.delivery_type) === 'entrega'
                      ? `Entrega: ${String(orderData.address || '')}`
                      : 'Retirada no local'}</span>
                  </div>
                ) : null}
                {orderData.payment_method ? (
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <CreditCard size={12} />
                    <span>{String(orderData.payment_method)}</span>
                  </div>
                ) : null}
              </div>
            )}

            {/* ETA Badge */}
            <div className="px-5 py-3 flex items-center gap-3" style={{
              background: 'rgba(249, 115, 22, 0.06)',
              borderTop: '1px solid var(--border-subtle)'
            }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <Clock size={20} style={{ color: 'var(--accent-orange)' }} />
              </motion.div>
              <div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--accent-orange)' }}>
                  Tempo estimado
                </div>
                <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {etaMinutes} minutos
                </div>
              </div>
              <ShoppingBag size={24} className="ml-auto float" style={{ color: 'var(--accent-amber)', opacity: 0.4 }} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
