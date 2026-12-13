/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Settings,
  Languages,
  Sun,
  Moon,
  Type,
  Award,
  ExternalLink,
  Code2,
  Sparkles,
  BookOpen,
  User,
  ShieldCheck,
  Check,
  LogOut,
  Lock,
} from 'lucide-react';
import { Language, ThemeMode, FontSize } from '../services/gitaApi';
import { useAuth } from '../contexts/AuthContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  fontSize: FontSize;
  onChangeFontSize: (size: FontSize) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  onLanguageChange,
  theme,
  onToggleTheme,
  onSetTheme,
  fontSize,
  onChangeFontSize,
}) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'credits'>('settings');
  const { user, isSigningIn, signInWithGoogle, signOutUser } = useAuth();

  if (!isOpen) return null;

  const fontOptions: Array<{ size: FontSize; labelId: string; labelEn: string; scale: string }> = [
    { size: 'sm', labelId: 'Kecil', labelEn: 'Small', scale: 'A-' },
    { size: 'base', labelId: 'Standar', labelEn: 'Normal', scale: 'A' },
    { size: 'lg', labelId: 'Besar', labelEn: 'Large', scale: 'A+' },
    { size: 'xl', labelId: 'Sangat Besar', labelEn: 'Extra Large', scale: 'A++' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      {/* Backdrop click */}
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal Card */}
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-[#111827] border border-emerald-500/30 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Top Header */}
        <header className="px-5 py-4 bg-gradient-to-r from-[#064e3b] via-[#059669] to-[#0c2444] text-white flex items-center justify-between border-b-2 border-amber-400 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-white/10 border border-white/20 text-amber-300 shrink-0">
              <Settings className="w-5 h-5 animate-spin [animation-duration:15s]" />
            </div>
            <div className="min-w-0">
              <h2 id="settings-modal-title" className="font-display font-bold text-base sm:text-lg text-white truncate">
                {currentLang === 'id' ? 'Setelan & Informasi' : 'Settings & Information'}
              </h2>
              <p className="text-[11px] sm:text-xs text-emerald-100/80 truncate">
                {currentLang === 'id'
                  ? 'Konfigurasi pembaca & atribusi resmi PujaShanti'
                  : 'Reader preferences & official attribution'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title={currentLang === 'id' ? 'Tutup' : 'Close'}
            aria-label="Tutup jendela setelan"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Tab Navigation */}
        <div className="px-5 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0c182a]/70 shrink-0">
          <div className="flex gap-2" role="tablist">
            <button
              role="tab"
              aria-selected={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-[#111827] text-[#064e3b] dark:text-emerald-400 border-[#059669] shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>{currentLang === 'id' ? 'Pengaturan Baca' : 'Reading Settings'}</span>
            </button>

            <button
              role="tab"
              aria-selected={activeTab === 'credits'}
              onClick={() => setActiveTab('credits')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === 'credits'
                  ? 'bg-white dark:bg-[#111827] text-[#064e3b] dark:text-emerald-400 border-[#059669] shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>{currentLang === 'id' ? 'Kredit & Atribusi' : 'Credits & Attribution'}</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-slate-800 dark:text-slate-100">
          {activeTab === 'settings' ? (
            /* TAB 1: READING SETTINGS */
            <div className="space-y-6">
              
              {/* 1. Pengaturan Bahasa (Language) */}
              <section aria-labelledby="heading-language" className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#064e3b] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <Languages className="w-4 h-4 text-[#059669]" />
                  <h3 id="heading-language">
                    {currentLang === 'id' ? 'Bahasa Terjemahan (Language)' : 'Scripture Language'}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Bahasa Indonesia */}
                  <button
                    onClick={() => onLanguageChange('id')}
                    className={`flex flex-col p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer relative ${
                      currentLang === 'id'
                        ? 'border-[#059669] bg-emerald-50/70 dark:bg-emerald-950/40 text-[#064e3b] dark:text-emerald-300 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-[#059669] text-white flex items-center justify-center font-bold text-xs">
                          ID
                        </span>
                        <span className="font-bold text-sm">Bahasa Indonesia</span>
                      </div>
                      {currentLang === 'id' && (
                        <Check className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Teks Sanskerta, transliterasi Latin, dan terjemahan resmi Indonesia.
                    </p>
                  </button>

                  {/* English */}
                  <button
                    onClick={() => onLanguageChange('en')}
                    className={`flex flex-col p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer relative ${
                      currentLang === 'en'
                        ? 'border-[#059669] bg-emerald-50/70 dark:bg-emerald-950/40 text-[#064e3b] dark:text-emerald-300 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-[#0c2444] text-white flex items-center justify-center font-bold text-xs">
                          EN
                        </span>
                        <span className="font-bold text-sm">English</span>
                      </div>
                      {currentLang === 'en' && (
                        <Check className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Sanskrit verses, transliteration, and authentic English commentary.
                    </p>
                  </button>
                </div>
              </section>

              {/* 2. Toggle Mode Tampilan (Dark / Light) */}
              <section aria-labelledby="heading-theme" className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#064e3b] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <h3 id="heading-theme">
                    {currentLang === 'id' ? 'Mode Tampilan (Theme Mode)' : 'Display Theme'}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Light Mode */}
                  <button
                    onClick={() => onSetTheme('light')}
                    className={`flex flex-col p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      theme === 'light'
                        ? 'border-[#059669] bg-emerald-50/70 dark:bg-emerald-950/40 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                          <Sun className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                          {currentLang === 'id' ? 'Mode Terang' : 'Light Mode'}
                        </span>
                      </div>
                      {theme === 'light' && (
                        <Check className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-4 h-4 rounded-full bg-[#f8fafc] border border-slate-300 shrink-0" title="Slate-50" />
                      <span className="w-4 h-4 rounded-full bg-[#059669] shrink-0" title="Emerald Accent" />
                      <span className="w-4 h-4 rounded-full bg-[#facc15] shrink-0" title="Gold Accent" />
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
                        {currentLang === 'id' ? 'Emerald Pujashanti' : 'Pujashanti Emerald'}
                      </span>
                    </div>
                  </button>

                  {/* Dark Mode */}
                  <button
                    onClick={() => onSetTheme('dark')}
                    className={`flex flex-col p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      theme === 'dark'
                        ? 'border-[#059669] bg-emerald-50/70 dark:bg-emerald-950/40 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-slate-800 text-emerald-300">
                          <Moon className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                          {currentLang === 'id' ? 'Mode Gelap' : 'Dark Mode'}
                        </span>
                      </div>
                      {theme === 'dark' && (
                        <Check className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-4 h-4 rounded-full bg-[#090d16] border border-slate-700 shrink-0" title="Dark Slate" />
                      <span className="w-4 h-4 rounded-full bg-[#10b981] shrink-0" title="Bright Emerald" />
                      <span className="w-4 h-4 rounded-full bg-white shrink-0" title="Crisp White Text" />
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
                        {currentLang === 'id' ? 'Malam Teduh' : 'Night Mode'}
                      </span>
                    </div>
                  </button>
                </div>
              </section>

              {/* 3. Pengaturan Ukuran Teks (Font Size) */}
              <section aria-labelledby="heading-font-size" className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#064e3b] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    <Type className="w-4 h-4 text-[#059669]" />
                    <h3 id="heading-font-size">
                      {currentLang === 'id' ? 'Ukuran Teks Bacaan' : 'Scripture Text Size'}
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#059669] dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                    {fontSize.toUpperCase()}
                  </span>
                </div>

                {/* Font Size Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {fontOptions.map((opt) => (
                    <button
                      key={opt.size}
                      onClick={() => onChangeFontSize(opt.size)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                        fontSize === opt.size
                          ? 'border-[#059669] bg-[#059669] text-white shadow-md'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="font-mono text-sm sm:text-base font-bold">
                        {opt.scale}
                      </span>
                      <span className="text-[10px] mt-0.5 truncate">
                        {currentLang === 'id' ? opt.labelId : opt.labelEn}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Live Preview Box */}
                <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-500/20 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-[#064e3b] dark:text-emerald-400 tracking-wider">
                    {currentLang === 'id' ? 'Pratinjau Teks Sloka:' : 'Live Verse Preview:'}
                  </div>
                  <p className={`font-serif italic text-emerald-950 dark:text-emerald-200 leading-relaxed font-size-${fontSize}`}>
                    "karmany evādhikāras te mā phaleṣu kadācana..."
                  </p>
                  <p className={`text-slate-600 dark:text-slate-300 font-sans leading-normal font-size-${fontSize}`}>
                    {currentLang === 'id'
                      ? 'Engkau berhak atas tindakanmu, namun jangan terikat pada hasilnya.'
                      : 'You have a right to perform your prescribed duty, but not to the fruits.'}
                  </p>
                </div>
              </section>

              {/* 4. Akun Google (Akses Chatbot AI) */}
              <section aria-labelledby="heading-google-auth" className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-[#064e3b] dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <Lock className="w-4 h-4 text-[#059669]" />
                  <h3 id="heading-google-auth">
                    {currentLang === 'id' ? 'Akun Google (Akses Tanya Gita AI)' : 'Google Account (Ask Gita AI)'}
                  </h3>
                </div>

                {user ? (
                  <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Google User'}
                          width="36"
                          height="36"
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full border border-emerald-500/40 object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#059669] text-white flex items-center justify-center font-bold text-sm shrink-0">
                          {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                          {user.displayName || user.email}
                        </p>
                        {user.email && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {user.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={signOutUser}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 transition-colors cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{currentLang === 'id' ? 'Keluar' : 'Sign Out'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentLang === 'id'
                        ? 'Masuk dengan Google untuk mengakses Tanya Gita AI. Pembacaan 18 bab tetap gratis tanpa login.'
                        : 'Sign in with Google to use Ask Gita AI. All 18 chapters remain free without signing in.'}
                    </p>
                    <button
                      onClick={signInWithGoogle}
                      disabled={isSigningIn}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs transition-colors shadow-sm cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      <span>
                        {isSigningIn
                          ? currentLang === 'id'
                            ? 'Menghubungkan...'
                            : 'Signing in...'
                          : currentLang === 'id'
                          ? 'Masuk Google'
                          : 'Google Sign In'}
                      </span>
                    </button>
                  </div>
                )}
              </section>
            </div>
          ) : (
            /* TAB 2: CREDITS & ATTRIBUTION */
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20 text-[#064e3b] dark:text-emerald-300 text-xs leading-relaxed">
                {currentLang === 'id'
                  ? 'Aplikasi Bhagawad Gita Online Bilingual ini dipersembahkan dengan penuh ketulusan dan penghormatan kepada para guru, penerjemah, dan penyedia sumber suci.'
                  : 'This Bilingual Online Bhagavad Gita application is presented with deep reverence to all teachers, translators, and open scripture repositories.'}
              </div>

              {/* Attribution Items List */}
              <div className="grid gap-3">
                
                {/* 1. Sacredtext.com */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>Sacredtext.com</span>
                      </h4>
                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {currentLang === 'id'
                          ? 'Sumber rujukan digital teks sloka Sanskerta & transliterasi internasional.'
                          : 'Digital archive source for Sanskrit verses and romanized transliteration.'}
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://sacred-texts.com/hin/gita/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#059669] dark:hover:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
                    title="Buka Sacredtext.com"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                {/* 2. Gede Pudja */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 text-[#064e3b] dark:text-emerald-400 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      Gede Pudja
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {currentLang === 'id'
                        ? 'Penulis & Penerjemah Bhagawad Gita Indonesia (karya rujukan standar pembelajaran Dharma di Nusantara).'
                        : 'Renowned author & official translator of the Indonesian Bhagavad Gita scripture.'}
                    </p>
                  </div>
                </div>

                {/* 3. Google AI Studio */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                        Google AI Studio
                      </h4>
                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {currentLang === 'id'
                          ? 'Dukungan penuh arsitektur code base, infrastruktur komputasi, dan pengembangan web modern.'
                          : 'Full codebase architectural support, compute infrastructure, and modern web engineering.'}
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://aistudio.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#059669] dark:hover:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
                    title="Google AI Studio"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                {/* 4. Gemini AI */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      Gemini AI
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {currentLang === 'id'
                        ? 'Dukungan Chatbot AI realtime (Tanya Gita AI) untuk pendampingan studi Dharma universal dan interaktif.'
                        : 'Powers the realtime interactive Tanya Gita AI Dharma companion with universal neutrality.'}
                    </p>
                  </div>
                </div>

                {/* 5. Pengembang Aplikasi: Gusti Komang Yoga - Team Semara Media */}
                <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-[#059669] text-white shrink-0 mt-0.5 shadow-sm">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
                          {currentLang === 'id' ? 'Pengembang Aplikasi' : 'App Developer'}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white mt-1">
                        Gusti Komang Yoga
                      </h4>
                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Team Semara Media •{' '}
                        <a
                          href="https://semaramedia.web.id"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#059669] dark:text-emerald-400 hover:underline"
                        >
                          semaramedia.web.id
                        </a>
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://semaramedia.web.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#059669] dark:hover:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
                    title="Buka Semara Media"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                {/* 6. Hak Cipta: Pujashanti Semara Media */}
                <div className="p-3.5 rounded-xl border border-amber-400/30 bg-amber-50/40 dark:bg-amber-950/20 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <img
                      src="https://pujashanti.semaramedia.web.id/wp-content/uploads/2026/11/svg-logo-pujashanti-500x500-1.svg"
                      alt="Logo PujaShanti Semara Media"
                      width="36"
                      height="36"
                      className="w-9 h-9 rounded-full border border-amber-400/40 bg-emerald-900/60 object-cover shrink-0 mt-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 rounded">
                          {currentLang === 'id' ? 'Hak Cipta & Portal Resmi' : 'Copyright & Official Portal'}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white mt-1">
                        PujaShanti Semara Media
                      </h4>
                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        Portal Induk Pustaka Suci Digital •{' '}
                        <a
                          href="https://pujashanti.semaramedia.web.id"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#059669] dark:text-emerald-400 hover:underline"
                        >
                          pujashanti.semaramedia.web.id
                        </a>
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://pujashanti.semaramedia.web.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#059669] dark:hover:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
                    title="Buka Pujashanti Semara Media"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <footer className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            <span>PujaShanti Digital Scripture v2.0</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
          >
            {currentLang === 'id' ? 'Tutup' : 'Close'}
          </button>
        </footer>

      </div>
    </div>
  );
};
