import type { Metadata } from 'next';
import ChatWindow from '@/components/chat/ChatWindow';

export const metadata: Metadata = {
  title: 'X15 AI Atendimento — Demo',
  description: 'Demonstração do atendente IA 24h da X15 Lanches Artesanais',
};

export default function DemoPage() {
  return (
    <div className="h-screen w-full flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #0c0c0f 0%, #1a0f05 50%, #0c0c0f 100%)',
      }}
    >
      <div
        className="w-full max-w-md h-[90vh] rounded-3xl overflow-hidden flex flex-col"
        style={{
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 0 60px rgba(249, 115, 22, 0.08), 0 25px 50px rgba(0, 0, 0, 0.5)',
        }}
      >
        <ChatWindow />
      </div>
    </div>
  );
}
