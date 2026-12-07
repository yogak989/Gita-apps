/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BookOpen,
  Globe,
  Moon,
  Sun,
  Type,
  Bookmark,
  Share2,
  ChevronDown,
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
    <header className="sticky top-0 z-40 w-full bg-[#0c2444] text-white shadow-md border-b border-slate-800/80 transition-colors">
      {/* Top Navbar Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand & Chapter Trigger */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            onClick={onOpenDrawer}
            className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-amber-400 hover:text-amber-300 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shrink-0"
            title={currentLang === 'id' ? 'Buka Daftar 18 Bab' : 'Open 18 Chapters List'}
            aria-label="Open Chapter Drawer"
          >
            <BookOpen className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-slate-200">
              {currentLang === 'id' ? '18 Bab' : '18 Chapters'}
            </span>
          </button>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-amber-400 font-display font-bold text-base sm:text-lg tracking-tight truncate">
                {currentLang === 'id' ? 'Bhagawad Gita Online' : 'Bhagavad Gita Online'}
              </span>
            </div>
            <span className="text-[10px] sm:text-xs text-slate-300 tracking-wider uppercase font-medium truncate">
              Pujashanti Digital Scripture
            </span>
          </div>
        </div>

        {/* Current Chapter Quick Badge (Desktop / Tablet) */}
        {currentChapter && (
          <button
            onClick={onOpenDrawer}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/90 border border-amber-500/30 text-xs text-amber-300 hover:bg-slate-700/90 transition-colors shrink-0 max-w-xs truncate"
            title={currentChapter.sanskritName}
          >
            <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-[11px] shrink-0">
              {currentChapter.number}
            </span>
            <span className="font-medium text-slate-100 truncate">
              {currentChapter.sanskritName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        )}

        {/* Right Controls: Language, Font Size, Theme, Share */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          
          {/* Language Toggle: ID / EN */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-950/70 border border-slate-700/80">
            <button
              onClick={() => onLanguageChange('id')}
              className={`px-2 sm:px-2.5 py-1 rounded text-xs font-bold transition-all ${
                currentLang === 'id'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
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
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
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
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-200 hover:text-white transition-colors flex items-center gap-1"
              title={currentLang === 'id' ? 'Atur Ukuran Huruf' : 'Font Size'}
              aria-label="Adjust font size"
            >
              <Type className="w-4 h-4" />
              <span className="text-[11px] font-bold text-amber-400 hidden sm:inline">
                {fontSize.toUpperCase()}
              </span>
            </button>

            {showFontMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#0c203b] border border-slate-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="text-[11px] uppercase font-bold text-slate-400 px-2 py-1 mb-1 tracking-wider border-b border-slate-700/60">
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
                        ? 'bg-amber-500 text-slate-950 font-bold'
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

          {/* Theme Mode Toggle: Dark Navy / Light Warm Sepia */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-200 hover:text-amber-400 transition-colors"
            title={
              theme === 'dark'
                ? currentLang === 'id'
                  ? 'Ganti ke Mode Terang Warm Sepia'
                  : 'Switch to Warm Sepia Light Mode'
                : currentLang === 'id'
                ? 'Ganti ke Mode Gelap Navy'
                : 'Switch to Dark Navy Mode'
            }
            aria-label="Toggle Reading Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-sky-300" />
            )}
          </button>

          {/* Bookmark Button */}
          <button
            onClick={onToggleBookmark}
            className={`p-2 rounded-lg border transition-colors ${
              isBookmarked
                ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                : 'bg-slate-800/80 hover:bg-slate-700/80 border-slate-700/60 text-slate-300 hover:text-white'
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
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400' : ''}`} />
          </button>

          {/* Share Button */}
          <button
            onClick={onShare}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-slate-300 hover:text-white transition-colors hidden sm:flex"
            title={currentLang === 'id' ? 'Bagikan Bab' : 'Share Chapter'}
            aria-label="Share Chapter"
          >
            <Share2 className="w-4 h-4" />
          </button>

        </div>
      </div>

      {/* Reading Scroll Progress Bar */}
      <div className="w-full h-[3px] bg-slate-900/60 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-150 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress))}%` }}
        />
      </div>
    </header>
  );
};
