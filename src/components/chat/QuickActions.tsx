'use client';

import { motion } from 'framer-motion';

interface QuickActionsProps {
  onAction: (text: string) => void;
  visible: boolean;
}

const ACTIONS = [
  { label: '📋 Ver opções de hoje', text: 'Me mostra as opções de hoje' },
  { label: '🛒 Quero fazer um pedido', text: 'Quero fazer um pedido' },
  { label: '🍔 Lanches artesanais', text: 'Me mostra os lanches artesanais' },
  { label: '🍟 Complementos', text: 'Quais complementos vocês têm?' },
  { label: '🥤 Bebidas', text: 'Quais bebidas vocês têm?' },
  { label: '🕐 Horários', text: 'Quais são os horários de funcionamento?' },
  { label: '📍 Endereço', text: 'Qual o endereço de vocês?' },
  { label: '💡 Sugira uma combinação', text: 'Sugira uma combinação pra mim' },
];

export default function QuickActions({ onAction, visible }: QuickActionsProps) {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.3 }}
      className="px-4 py-3"
    >
      <p className="text-[11px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
        Atalhos rápidos
      </p>
      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05, duration: 0.2 }}
            className="chip"
            onClick={() => onAction(action.text)}
          >
            {action.label}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
