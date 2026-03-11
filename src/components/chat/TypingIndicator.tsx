'use client';

import { motion } from 'framer-motion';

const dots = [0, 1, 2];

export default function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
      className="flex items-end gap-2 px-4 py-1"
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
        style={{ background: 'var(--accent-gradient)', color: '#fff' }}
      >
        X15
      </div>
      <div
        className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5"
        style={{
          background: 'var(--bubble-bot)',
          border: '1px solid var(--bubble-bot-border)',
        }}
      >
        {dots.map((i) => (
          <div key={i} className="typing-dot" />
        ))}
      </div>
    </motion.div>
  );
}
