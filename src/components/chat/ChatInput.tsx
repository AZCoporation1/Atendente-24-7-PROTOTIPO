'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, Image, Paperclip, X } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onSendAudio: (audioBlob: Blob) => void;
  onSendImage: (file: File) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSendMessage, onSendAudio, onSendImage, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showAttach, setShowAttach] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSendMessage(text.trim());
      setText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextareaInput = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 120) + 'px';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onSendAudio(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch (err) {
      console.error('Failed to start recording:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
      mediaRecorderRef.current = null;
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSendImage(file);
      setShowAttach(false);
    }
    e.target.value = '';
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      {/* Attachment menu */}
      <AnimatePresence>
        {showAttach && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full mb-2 left-4 glass rounded-xl p-2 flex gap-2"
          >
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-1 p-3 rounded-lg transition-colors hover:bg-white/5"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
                <Image size={18} className="text-white" />
              </div>
              <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>Imagem</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageSelect}
        className="hidden"
      />

      {/* Recording state */}
      {isRecording ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 px-4 py-3"
          style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-subtle)' }}
        >
          <button onClick={cancelRecording} className="p-2 rounded-full hover:bg-white/5 transition-colors">
            <X size={20} style={{ color: 'var(--text-secondary)' }} />
          </button>
          <div className="flex-1 flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-red-500 recording-indicator" />
            <span className="text-sm font-mono" style={{ color: 'var(--text-primary)' }}>
              {formatTime(recordingTime)}
            </span>
            <div className="flex-1 flex items-center gap-0.5">
              {Array.from({ length: 30 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: [4, Math.random() * 20 + 4, 4] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                  className="w-1 rounded-full"
                  style={{ background: 'var(--accent-orange)', opacity: 0.6 }}
                />
              ))}
            </div>
          </div>
          <button
            onClick={stopRecording}
            className="p-3 rounded-full transition-colors"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <Send size={18} className="text-white" />
          </button>
        </motion.div>
      ) : (
        /* Normal input state */
        <div
          className="flex items-end gap-2 px-3 py-2"
          style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-subtle)' }}
        >
          <button
            onClick={() => setShowAttach(!showAttach)}
            className="p-2 rounded-full hover:bg-white/5 transition-colors flex-shrink-0 mb-0.5"
          >
            <Paperclip size={20} style={{ color: showAttach ? 'var(--accent-orange)' : 'var(--text-secondary)' }} />
          </button>

          <div
            className="flex-1 rounded-2xl px-4 py-2.5"
            style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}
          >
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onInput={handleTextareaInput}
              onKeyDown={handleKeyDown}
              placeholder="Digite uma mensagem..."
              disabled={disabled}
              rows={1}
              className="w-full bg-transparent resize-none text-sm outline-none placeholder:text-gray-500"
              style={{ color: 'var(--text-primary)', maxHeight: '120px' }}
            />
          </div>

          {text.trim() ? (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={handleSend}
              disabled={disabled}
              className="p-2.5 rounded-full flex-shrink-0 mb-0.5 transition-opacity"
              style={{ background: 'var(--accent-gradient)' }}
            >
              <Send size={18} className="text-white" />
            </motion.button>
          ) : (
            <button
              onClick={startRecording}
              disabled={disabled}
              className="p-2.5 rounded-full flex-shrink-0 mb-0.5 hover:bg-white/5 transition-colors"
            >
              <Mic size={20} style={{ color: 'var(--text-secondary)' }} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
