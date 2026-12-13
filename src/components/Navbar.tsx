/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BookOpen,
  Type,
  Moon,
  Sun,
  Bookmark,
  Share2,
  ChevronDown,
  Sparkles,
  Settings,
} from 'lucide-react';
import { Language, ThemeMode, FontSize, ChapterItem } from '../services/gitaApi';

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  fontSize: FontSize;
  onChangeFontSize: (size: FontSize) => void;
  onOpenDrawer: () => void;
  onOpenChat?: () => void;
  onOpenSettings?: () => void;
  currentChapter?: ChapterItem;
  scrollProgress: number; // 0 to 100
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onShare: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onLanguageChange,
  theme,
  onToggleTheme,
  fontSize,
  onChangeFontSize,
  onOpenDrawer,
  onOpenChat,
  onOpenSettings,
  currentChapter,
  scrollProgress,
  isBookmarked,
  onToggleBookmark,
  onShare,
}) => {
  const [showFontMenu, setShowFontMenu] = React.useState(false);
  const fontMenuRef = React.useRef<HTMLDivElement>(null);

  // Close font menu on outside click
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (fontMenuRef.current && !fontMenuRef.current.contains(e.target as Node)) {
        setShowFontMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fontOptions: Array<{ size: FontSize; label: string; scale: string }> = [
    { size: 'sm', label: 'Kecil', scale: 'A-' },
    { size: 'base', label: 'Standar', scale: 'A' },
    { size: 'lg', label: 'Besar', scale: 'A+' },
    { size: 'xl', label: 'Sangat Besar', scale: 'A++' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#064e3b] via-[#059669] to-[#0c2444] text-white shadow-md border-b-2 border-amber-400 transition-colors">
      {/* Top Navbar Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand & Chapter Trigger */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            onClick={onOpenDrawer}
            className="flex items-center gap-2.5 p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-amber-300 hover:text-amber-200 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 shrink-0"
            title={currentLang === 'id' ? 'Buka Daftar 18 Bab' : 'Open 18 Chapters List'}
            aria-label="Open Chapter Drawer"
          >
            <BookOpen className="w-5 h-5 text-amber-300" />
            <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-white">
              {currentLang === 'id' ? '18 Bab' : '18 Chapters'}
            </span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="https://pujashanti.semaramedia.web.id/wp-content/uploads/2026/11/svg-logo-pujashanti-500x500-1.svg"
              alt="Logo PujaShanti Semara Media"
              width="38"
              height="38"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-amber-300/40 bg-emerald-900/60 object-cover shrink-0 shadow-sm"
            />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-amber-300 font-display font-bold text-base sm:text-lg tracking-tight truncate">
                  {currentLang === 'id' ? 'Bhagawad Gita Online' : 'Bhagavad Gita Online'}
                </span>
              </div>
              <span className="text-[10px] sm:text-xs text-emerald-100 tracking-wider uppercase font-medium truncate">
                PujaShanti Semara Media
              </span>
            </div>
          </div>
        </div>

        {/* Current Chapter Quick Badge (Desktop / Tablet) */}
        {currentChapter && (
          <button
            onClick={onOpenDrawer}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-amber-400/40 text-xs text-amber-300 hover:bg-emerald-900/60 transition-colors shrink-0 max-w-xs truncate"
            title={currentChapter.sanskritName}
          >
            <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-[11px] shrink-0">
              {currentChapter.number}
            </span>
            <span className="font-medium text-white truncate">
              {currentChapter.sanskritName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          </button>
        )}

        {/* Right Controls: Language, Font Size, Theme, Share */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          
          {/* Language Toggle: ID / EN */}
          <div className="flex items-center p-0.5 rounded-lg bg-emerald-950/70 border border-emerald-700/60">
            <button
              onClick={() => onLanguageChange('id')}
              className={`px-2 sm:px-2.5 py-1 rounded text-xs font-bold transition-all ${
                currentLang === 'id'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-emerald-100 hover:text-white'
              }`}
              title="Bahasa Indonesia"
              aria-label="Switch to Indonesian"
            >
              ID
            </button>
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-2 sm:px-2.5 py-1 rounded text-xs font-bold transition-all ${
                currentLang === 'en'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-emerald-100 hover:text-white'
              }`}
              title="English"
              aria-label="Switch to English"
            >
              EN
            </button>
          </div>

          {/* Font Size Menu */}
          <div className="relative" ref={fontMenuRef}>
            <button
              onClick={() => setShowFontMenu(!showFontMenu)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors flex items-center gap-1"
              title={currentLang === 'id' ? 'Atur Ukuran Huruf' : 'Font Size'}
              aria-label="Adjust font size"
            >
              <Type className="w-4 h-4 text-emerald-200" />
              <span className="text-[11px] font-bold text-amber-300 hidden sm:inline">
                {fontSize.toUpperCase()}
              </span>
            </button>

            {showFontMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#09172c] border border-emerald-500/30 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="text-[11px] uppercase font-bold text-emerald-400 px-2 py-1 mb-1 tracking-wider border-b border-slate-700">
                  {currentLang === 'id' ? 'Ukuran Teks Sloka' : 'Scripture Text Size'}
                </div>
                {fontOptions.map((opt) => (
                  <button
                    key={opt.size}
                    onClick={() => {
                      onChangeFontSize(opt.size);
                      setShowFontMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                      fontSize === opt.size
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono text-[11px] opacity-80">{opt.scale}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Mode Toggle: Light / Dark */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
            title={
              theme === 'dark'
                ? currentLang === 'id'
                  ? 'Ganti ke Mode Terang Emerald'
                  : 'Switch to Emerald Light Mode'
                : currentLang === 'id'
                ? 'Ganti ke Mode Gelap'
                : 'Switch to Dark Mode'
            }
            aria-label="Toggle Reading Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-emerald-200" />
            )}
          </button>

          {/* Bookmark Button */}
          <button
            onClick={onToggleBookmark}
            className={`p-2 rounded-lg border transition-colors ${
              isBookmarked
                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
            }`}
            title={
              isBookmarked
                ? currentLang === 'id'
                  ? 'Hapus Penanda Bab'
                  : 'Remove Bookmark'
                : currentLang === 'id'
                ? 'Tandai Bab Ini'
                : 'Bookmark Chapter'
            }
            aria-label="Toggle Bookmark"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-300 text-amber-300' : ''}`} />
          </button>

          {/* Share Button */}
          <button
            onClick={onShare}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors hidden sm:flex"
            title={currentLang === 'id' ? 'Bagikan Bab' : 'Share Chapter'}
            aria-label="Share Chapter"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* Tanya Gita AI Quick Button */}
          {onOpenChat && (
            <button
              onClick={onOpenChat}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/50 text-amber-300 hover:text-white transition-all shadow-xs cursor-pointer"
              title={currentLang === 'id' ? 'Tanya Gita AI' : 'Ask Gita AI'}
              aria-label="Tanya Gita AI"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span className="text-xs font-bold hidden lg:inline">
                {currentLang === 'id' ? 'Tanya AI' : 'Ask AI'}
              </span>
            </button>
          )}

          {/* Setelan & Kredit Modal Trigger */}
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-emerald-100 hover:text-white transition-colors cursor-pointer"
              title={currentLang === 'id' ? 'Setelan & Kredit' : 'Settings & Credits'}
              aria-label="Buka Setelan dan Kredit"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>

      {/* Reading Scroll Progress Bar */}
      <div className="w-full h-[3px] bg-slate-900/40 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-300 transition-all duration-150 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
        />
      </div>
    </header>
  );
};
