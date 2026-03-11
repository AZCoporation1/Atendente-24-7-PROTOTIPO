'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import { ShoppingBag, RotateCcw } from 'lucide-react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import ChatInput from './ChatInput';
import QuickActions from './QuickActions';
import OrderDrawer from './OrderDrawer';
import type { ChatMessage } from '@/types';

// ============================================================
// Order State (mirrors server-side)
// ============================================================
interface OrderState {
  items: Array<{ name: string; qty: number; price: number; notes?: string; addons?: Array<{ group_name: string; option_name: string; price: number }> }>;
  fulfillment_type: 'retirada' | 'entrega' | null;
  address_text: string | null;
  payment_method: string | null;
  needs_change: boolean;
  change_for: number | null;
  customer_name: string | null;
  notes: string | null;
  status: 'empty' | 'building' | 'reviewing' | 'confirmed';
}

const EMPTY_ORDER: OrderState = {
  items: [], fulfillment_type: null, address_text: null,
  payment_method: null, needs_change: false, change_for: null,
  customer_name: null, notes: null, status: 'empty',
};

function typingDelay(text: string): number {
  return Math.min(300 + text.length * 8 + Math.random() * 400, 2500);
}

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export default function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => uuidv4());
  const [orderState, setOrderState] = useState<OrderState>(EMPTY_ORDER);
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [showOrderDrawer, setShowOrderDrawer] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasGreeted = useRef(false);
  const followupTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastUserMsgTime = useRef(Date.now());
  const conversationIdRef = useRef<string | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, isTyping, scrollToBottom]);

  // Deliver messages sequentially with typing simulation
  const deliverMessages = useCallback(async (msgs: string[], type = 'text') => {
    for (const msg of msgs) {
      setIsTyping(true);
      await delay(typingDelay(msg));
      setIsTyping(false);

      setMessages((prev) => [...prev, {
        id: uuidv4(),
        role: 'assistant',
        content: msg,
        type: type as ChatMessage['type'],
        timestamp: new Date(),
      }]);
    }
  }, []);

  // Follow-up polling
  useEffect(() => {
    const check = async () => {
      if (Date.now() - lastUserMsgTime.current < 25000) return;
      if (isLoading || isTyping || !conversationIdRef.current) return;
      try {
        const res = await fetch(`/api/chat/followup?conversationId=${conversationIdRef.current}`);
        const data = await res.json();
        if (data.followups?.length) {
          await deliverMessages([data.followups[0].message]);
        }
      } catch {}
    };
    followupTimerRef.current = setInterval(check, 10000);
    return () => { if (followupTimerRef.current) clearInterval(followupTimerRef.current); };
  }, [isLoading, isTyping, deliverMessages]);

  // Greeting on mount
  useEffect(() => {
    if (hasGreeted.current) return;
    hasGreeted.current = true;

    (async () => {
      setIsTyping(true);
      await delay(1000);
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [{ role: 'user', content: 'SISTEMA: O cliente acabou de abrir o chat. Envie a mensagem de boas-vindas.' }],
            sessionId,
            orderState: EMPTY_ORDER,
          }),
        });
        const data = await response.json();
        setIsTyping(false);
        if (data.orderState) setOrderState(data.orderState);
        if (data.messages?.length) await deliverMessages(data.messages);
      } catch {
        setIsTyping(false);
        setMessages([{
          id: uuidv4(), role: 'assistant',
          content: 'Olá! 👋 Bem-vindo(a) à X15 Lanches Artesanais! Como posso te ajudar?',
          type: 'text', timestamp: new Date(),
        }]);
      }
    })();
  }, [sessionId, deliverMessages]);

  // Main send
  const sendToChat = async (userContent: string, displayContent?: string) => {
    if (isLoading) return;
    setIsLoading(true);
    lastUserMsgTime.current = Date.now();
    setShowQuickActions(false);

    setMessages((prev) => [...prev, {
      id: uuidv4(), role: 'user',
      content: displayContent || userContent,
      type: 'text', timestamp: new Date(),
    }]);

    const apiMessages = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: userContent },
    ];

    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, sessionId, businessSlug: 'x15', orderState }),
      });
      const data = await response.json();

      if (data.orderState) setOrderState(data.orderState);

      if (data.type === 'order_confirmed' && data.metadata) {
        setIsTyping(false);
        if (data.messages?.length) await deliverMessages(data.messages);
        setIsTyping(true);
        await delay(800);
        setIsTyping(false);
        setMessages((prev) => [...prev, {
          id: uuidv4(), role: 'assistant',
          content: `Pedido ${data.metadata.orderNumber} confirmado!`,
          type: 'order_confirmed',
          metadata: { ...data.metadata, orderData: data.metadata.orderData },
          timestamp: new Date(),
        }]);
        setOrderState(EMPTY_ORDER);
      } else {
        setIsTyping(false);
        if (data.messages?.length) await deliverMessages(data.messages, data.type || 'text');
      }
    } catch {
      setIsTyping(false);
      setMessages((prev) => [...prev, {
        id: uuidv4(), role: 'assistant',
        content: 'Ops, tive um probleminha aqui 😅 Pode repetir?',
        type: 'text', timestamp: new Date(),
      }]);
    }
    setIsLoading(false);
  };

  const handleClearChat = () => {
    setMessages([]);
    setOrderState(EMPTY_ORDER);
    setShowQuickActions(true);
    hasGreeted.current = false;
    conversationIdRef.current = null;
    // Trigger greeting again
    hasGreeted.current = false;
    window.location.reload();
  };

  const handleAudio = async (blob: Blob) => {
    const formData = new FormData();
    formData.append('audio', blob, 'audio.webm');
    setMessages((prev) => [...prev, {
      id: uuidv4(), role: 'user', content: '🎤 Mensagem de voz...', type: 'audio', timestamp: new Date(),
    }]);
    setIsTyping(true);
    try {
      const res = await fetch('/api/upload/audio', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.text) {
        setMessages((prev) => {
          const u = [...prev];
          const last = u.findLastIndex((m) => m.role === 'user');
          if (last >= 0) u[last] = { ...u[last], content: `🎤 "${data.text}"` };
          return u;
        });
        setIsTyping(false);
        await sendToChat(data.text, `🎤 "${data.text}"`);
      }
    } catch { setIsTyping(false); }
  };

  const handleImage = async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    setMessages((prev) => [...prev, {
      id: uuidv4(), role: 'user', content: '📷 Imagem enviada', type: 'image', timestamp: new Date(),
    }]);
    setIsTyping(true);
    try {
      const res = await fetch('/api/upload/image', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.description) {
        setIsTyping(false);
        await sendToChat(
          `O cliente enviou uma imagem. Descrição: ${data.description}. Responda brevemente.`,
          '📷 Imagem enviada'
        );
      }
    } catch { setIsTyping(false); }
  };

  const hasItems = orderState.items.length > 0;

  return (
    <>
      <div className="flex flex-col h-full" style={{ background: 'var(--bg-chat)' }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 flex-shrink-0 glass-strong"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-extrabold"
            style={{ background: 'var(--accent-gradient)', color: '#fff' }}>
            X15
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              X15 Lanches Artesanais
            </h2>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full pulse-glow" style={{ background: '#22c55e' }} />
              <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Atendente IA online · Pinhalzinho-SP
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {hasItems && (
              <button onClick={() => setShowOrderDrawer(true)}
                className="btn btn-ghost btn-icon relative">
                <ShoppingBag size={18} style={{ color: 'var(--accent-orange)' }} />
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                  style={{ background: 'var(--accent-red)' }}>
                  {orderState.items.length}
                </span>
              </button>
            )}
            <button onClick={handleClearChat} className="btn btn-ghost btn-icon"
              title="Reiniciar conversa">
              <RotateCcw size={16} style={{ color: 'var(--text-muted)' }} />
            </button>
          </div>
          <div className="px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide"
            style={{ background: 'rgba(249, 115, 22, 0.12)', color: 'var(--accent-orange)' }}>
            Demo
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto py-4 space-y-1 chat-bg-pattern">
          <div className="flex justify-center py-2 mb-2">
            <span className="text-[11px] px-3 py-1 rounded-full"
              style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }}>
              Hoje
            </span>
          </div>

          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onChipClick={(text) => sendToChat(text)}
              />
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {isTyping && <TypingIndicator />}
          </AnimatePresence>

          {/* Quick Actions */}
          <AnimatePresence>
            {showQuickActions && messages.length > 0 && !isTyping && (
              <QuickActions
                onAction={(text) => sendToChat(text)}
                visible={showQuickActions}
              />
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput
          onSendMessage={(text) => sendToChat(text)}
          onSendAudio={handleAudio}
          onSendImage={handleImage}
          disabled={isLoading}
        />
      </div>

      {/* Order Drawer */}
      <OrderDrawer
        order={orderState}
        isOpen={showOrderDrawer}
        onClose={() => setShowOrderDrawer(false)}
      />
    </>
  );
}
