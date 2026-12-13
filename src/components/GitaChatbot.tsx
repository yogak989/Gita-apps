/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  BookOpen,
  Copy,
  Check,
  MessageSquare,
  Bot,
  User,
  AlertCircle,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { Language, ChapterItem } from '../services/gitaApi';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

interface GitaChatbotProps {
  currentLang: Language;
  currentChapter?: ChapterItem;
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

const STORAGE_KEY = 'pujashanti_gita_chat_history_v1';

export const GitaChatbot: React.FC<GitaChatbotProps> = ({
  currentLang,
  currentChapter,
  isOpen,
  onClose,
  onOpen,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Initial welcome greeting if chat is empty
  useEffect(() => {
    if (messages.length === 0) {
      const greetingText =
        currentLang === 'id'
          ? 'Om Swastyastu! Rahajeng rauh di Tanya Gita AI. Saya siap mendampingi Anda mendalami makna sloka, ajaran filosofis (Karma, Jnana, Bhakti, & Raja Yoga), serta petunjuk praktis dari 18 Bab Bhagawad Gita. Ada topik atau sloka suci yang ingin Anda renungkan?'
          : 'Om Swastyastu & Greetings! Welcome to Ask Gita AI. I am here to assist you in exploring the sacred verses, philosophical wisdom (Karma, Jnana, Bhakti, and Raja Yoga), and practical dharma from the 18 chapters of Bhagavad Gita. What would you like to reflect upon today?';

      const initialMessage: ChatMessage = {
        id: 'initial-welcome',
        role: 'model',
        content: greetingText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([initialMessage]);
    }
  }, [currentLang, messages.length]);

  // Persist messages in sessionStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      } catch {
        // Ignore quota
      }
    }
  }, [messages]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
    }
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || isLoading) return;

    setError(null);
    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          chapterContext: currentChapter
            ? {
                number: currentChapter.number,
                title: currentChapter.title,
                sanskritName: currentChapter.sanskritName,
              }
            : undefined,
          lang: currentLang,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error (${response.status})`);
      }

      const data = await response.json();
      const aiReplyText = data.reply || (currentLang === 'id' ? 'Maaf, tidak ada tanggapan yang diterima.' : 'Sorry, no response received.');

      const aiMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: aiReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: unknown) {
      console.error('Chat error:', err);
      const errMsg = err instanceof Error ? err.message : 'Gagal menghubungi server';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    if (
      window.confirm(
        currentLang === 'id'
          ? 'Mulai percakapan baru dengan Gita AI?'
          : 'Start a new conversation with Gita AI?'
      )
    ) {
      sessionStorage.removeItem(STORAGE_KEY);
      const greetingText =
        currentLang === 'id'
          ? 'Om Swastyastu! Percakapan baru telah dimulai. Apa yang ingin Anda tanyakan seputar Bhagawad Gita?'
          : 'Om Swastyastu! New conversation started. What would you like to inquire about Bhagavad Gita?';

      setMessages([
        {
          id: `welcome-${Date.now()}`,
          role: 'model',
          content: greetingText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setError(null);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Quick suggestions based on context and language
  const suggestions = currentLang === 'id'
    ? [
        currentChapter
          ? `Apa pesan utama Bab ${currentChapter.number}?`
          : 'Apa intisari 18 Bab Bhagawad Gita?',
        'Jelaskan konsep Karma Yoga (Bab 2 Sloka 47)',
        'Bagaimana cara menenangkan pikiran gelisah menurut Krishna?',
        'Apa makna Bhakti Yoga dalam kehidupan modern?',
      ]
    : [
        currentChapter
          ? `What is the core message of Chapter ${currentChapter.number}?`
          : 'What is the essence of the 18 Chapters?',
        'Explain Karma Yoga (Chapter 2 Verse 47)',
        'How to control a restless mind according to Krishna?',
        'What is Bhakti Yoga in modern daily life?',
      ];

  // Helper to render markdown-like formatting (bold, slokas, lists) cleanly
  const renderFormattedContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, index) => {
      // Check for quote/sloka line
      if (line.trim().startsWith('>')) {
        const quoteText = line.replace(/^>\s*/, '');
        return (
          <blockquote
            key={index}
            className="my-2 border-l-4 border-[#059669] bg-emerald-50/70 dark:bg-emerald-950/30 p-2.5 rounded-r-lg text-emerald-900 dark:text-emerald-200 italic font-serif text-xs sm:text-sm"
          >
            {quoteText}
          </blockquote>
        );
      }

      // Check for bullet list
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const bulletText = line.trim().replace(/^[\*\-]\s*/, '');
        return (
          <div key={index} className="flex items-start gap-2 my-1 pl-1">
            <span className="text-[#059669] dark:text-emerald-400 font-bold">•</span>
            <span className="flex-1">
              {parseInlineFormatting(bulletText)}
            </span>
          </div>
        );
      }

      // Empty line / paragraph break
      if (line.trim() === '') {
        return <div key={index} className="h-2" />;
      }

      return (
        <p key={index} className="my-1 leading-relaxed">
          {parseInlineFormatting(line)}
        </p>
      );
    });
  };

  const parseInlineFormatting = (text: string) => {
    // Split by bold (**text**)
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-[#064e3b] dark:text-emerald-300">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <>
      {/* 1. Floating Action Trigger Button */}
      {!isOpen && (
        <aside
          aria-label="Tanya Gita AI Assistant"
          className="fixed bottom-20 left-4 z-40 animate-in fade-in zoom-in-95 duration-300"
        >
          <button
            onClick={onOpen}
            className="group flex items-center gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-gradient-to-r from-[#064e3b] via-[#059669] to-[#047857] hover:from-[#059669] hover:to-[#064e3b] text-white shadow-xl shadow-emerald-900/20 border-2 border-amber-300/60 hover:border-amber-300 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            title={currentLang === 'id' ? 'Tanya Gita AI' : 'Ask Gita AI'}
            aria-label="Buka Chatbot Tanya Gita AI"
          >
            <div className="relative">
              <Sparkles className="w-5 h-5 text-amber-300 animate-spin [animation-duration:8s]" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#064e3b]" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-display font-bold text-xs sm:text-sm tracking-wide text-white leading-tight">
                {currentLang === 'id' ? 'Tanya Gita AI' : 'Ask Gita AI'}
              </span>
              <span className="text-[10px] text-amber-200/90 font-medium leading-none hidden sm:inline">
                {currentChapter
                  ? `${currentLang === 'id' ? 'Bab' : 'Ch.'} ${currentChapter.number}`
                  : 'Dharma Assistant'}
              </span>
            </div>
          </button>
        </aside>
      )}

      {/* 2. Chat Drawer / Interactive Window */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end pointer-events-none">
          {/* Backdrop on mobile */}
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs pointer-events-auto sm:hidden transition-opacity"
            onClick={onClose}
          />

          <aside
            aria-label="Dialog Tanya Gita AI"
            className={`pointer-events-auto relative flex flex-col w-full ${
              isExpanded ? 'sm:w-[680px]' : 'sm:w-[460px]'
            } h-full bg-white dark:bg-[#0f172a] shadow-2xl border-l border-emerald-500/20 dark:border-emerald-500/10 transition-all duration-300 ease-in-out`}
          >
            {/* Header */}
            <header className="relative flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#064e3b] via-[#059669] to-[#0c2444] text-white border-b-2 border-amber-400 shadow-sm shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_ggxmmeggxmmeggxm_5693b541.jpeg"
                  alt="Emblem Gita AI"
                  width="40"
                  height="40"
                  className="w-10 h-10 rounded-full border border-amber-300/50 bg-white object-contain p-0.5 shrink-0 shadow-sm"
                />
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-base text-amber-300 truncate">
                      {currentLang === 'id' ? 'Tanya Gita AI' : 'Ask Gita AI'}
                    </h2>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/30 text-emerald-100 border border-emerald-300/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Online
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-100/80 truncate">
                    {currentLang === 'id'
                      ? 'Mitra Penuntun Dharma & Filosofi Gita'
                      : 'Dharma Wisdom & Scripture Companion'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="hidden sm:inline-flex p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors"
                  title={isExpanded ? 'Kecilkan' : 'Perbesar'}
                  aria-label={isExpanded ? 'Kecilkan panel chat' : 'Perbesar panel chat'}
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={handleResetChat}
                  className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors"
                  title={currentLang === 'id' ? 'Hapus riwayat chat' : 'Clear conversation'}
                  aria-label="Reset chat"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors"
                  title={currentLang === 'id' ? 'Tutup' : 'Close'}
                  aria-label="Tutup panel chat"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Reading Context Notification Badge */}
            {currentChapter && (
              <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-500/15 flex items-center justify-between text-xs text-emerald-900 dark:text-emerald-200 shrink-0">
                <div className="flex items-center gap-2 truncate">
                  <BookOpen className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span className="font-semibold text-[#064e3b] dark:text-emerald-300">
                    {currentLang === 'id' ? 'Konteks Bab:' : 'Context:'}
                  </span>
                  <span className="truncate">
                    Bab {currentChapter.number} - {currentChapter.title}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#059669] dark:text-emerald-400 shrink-0 uppercase tracking-wider">
                  Aktif
                </span>
              </div>
            )}

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        isUser
                          ? 'bg-[#059669] text-white shadow-sm'
                          : 'bg-emerald-100 dark:bg-emerald-900/60 text-[#064e3b] dark:text-emerald-300 border border-emerald-500/20'
                      }`}
                    >
                      {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>

                    {/* Bubble */}
                    <div
                      className={`group relative max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm shadow-xs transition-colors ${
                        isUser
                          ? 'bg-[#059669] text-white rounded-tr-none'
                          : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-100 rounded-tl-none'
                      }`}
                    >
                      <div className="space-y-1">
                        {isUser ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        ) : (
                          renderFormattedContent(msg.content)
                        )}
                      </div>

                      {/* Bubble Footer & Actions */}
                      <div
                        className={`mt-2 flex items-center justify-between gap-3 text-[10px] ${
                          isUser ? 'text-emerald-100/80' : 'text-slate-400 dark:text-slate-400'
                        }`}
                      >
                        <span>{msg.timestamp}</span>

                        {!isUser && (
                          <button
                            onClick={() => handleCopyMessage(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 hover:text-[#059669] dark:hover:text-emerald-400 transition-opacity"
                            title={currentLang === 'id' ? 'Salin jawaban' : 'Copy answer'}
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#059669]" />
                                <span>{currentLang === 'id' ? 'Tersalin' : 'Copied'}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>{currentLang === 'id' ? 'Salin' : 'Copy'}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-[#064e3b] dark:text-emerald-300 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="p-3.5 rounded-2xl rounded-tl-none bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#059669] animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#059669] animate-bounce" />
                    </div>
                    <span className="italic font-serif">
                      {currentLang === 'id'
                        ? 'Gita AI sedang merenungkan ajaran suci...'
                        : 'Gita AI is meditating on sacred wisdom...'}
                    </span>
                  </div>
                </div>
              )}

              {/* Error banner */}
              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">{error}</p>
                    <p className="mt-1 text-[11px] opacity-80">
                      {currentLang === 'id'
                        ? 'Periksa sambungan internet atau kunci API di panel Secrets.'
                        : 'Please check your connection or API key.'}
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Starter Chips */}
            {messages.length <= 2 && !isLoading && (
              <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  {currentLang === 'id' ? 'Pertanyaan yang Disarankan:' : 'Suggested Questions:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      className="text-[11px] text-left px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-500/20 text-[#064e3b] dark:text-emerald-200 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Bar */}
            <footer className="p-3 bg-white dark:bg-[#0f172a] border-t border-slate-200 dark:border-slate-800 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-end gap-2"
              >
                <div className="relative flex-1">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      currentLang === 'id'
                        ? currentChapter
                          ? `Tanyakan tentang Bab ${currentChapter.number} atau ajaran Gita...`
                          : 'Tanyakan sloka, makna filosofi, atau ajaran Dharma...'
                        : 'Ask about verses, philosophy, or Dharma...'
                    }
                    rows={1}
                    className="w-full resize-none max-h-32 min-h-[42px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#059669] focus:border-transparent transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="h-[42px] px-4 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs shadow-md transition-all flex items-center justify-center shrink-0"
                  title={currentLang === 'id' ? 'Kirim pertanyaan' : 'Send message'}
                  aria-label="Kirim"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-400 px-1">
                <span>
                  {currentLang === 'id'
                    ? 'Tekan Enter untuk mengirim • Shift+Enter untuk baris baru'
                    : 'Press Enter to send • Shift+Enter for newline'}
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">Gemini AI</span>
              </div>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
};
