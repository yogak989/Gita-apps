/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Search,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Sparkles,
  Settings,
} from 'lucide-react';
import { ChapterItem, Language } from '../services/gitaApi';

interface ChapterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  chapters: ChapterItem[];
  currentChapterNumber: number;
  onSelectChapter: (chapter: ChapterItem) => void;
  currentLang: Language;
  bookmarks: number[];
  onToggleBookmark: (chapterNumber: number) => void;
  onOpenSettings?: () => void;
}

export const ChapterDrawer: React.FC<ChapterDrawerProps> = ({
  isOpen,
  onClose,
  chapters,
  currentChapterNumber,
  onSelectChapter,
  currentLang,
  bookmarks,
  onToggleBookmark,
  onOpenSettings,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'bookmarks'>('all');

  // Lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filtered chapters
  const filteredChapters = useMemo(() => {
    return chapters.filter((ch) => {
      // Tab filter
      if (activeTab === 'bookmarks' && !bookmarks.includes(ch.number)) {
        return false;
      }

      // Search filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const numMatch = ch.number.toString() === q;
      const titleMatch = ch.title.toLowerCase().includes(q);
      const sanskritMatch = ch.sanskritName.toLowerCase().includes(q);
      const themeMatch =
        ch.themeTitleId.toLowerCase().includes(q) ||
        ch.themeTitleEn.toLowerCase().includes(q);

      return numMatch || titleMatch || sanskritMatch || themeMatch;
    });
  }, [chapters, searchQuery, activeTab, bookmarks]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Container */}
      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <aside className="w-screen max-w-md bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col border-r border-emerald-500/20 animate-in slide-in-from-left duration-250">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-emerald-500/20 bg-gradient-to-r from-[#064e3b] to-[#059669] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-amber-300">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-white tracking-tight">
                  {currentLang === 'id' ? 'Daftar 18 Adhyaya' : '18 Chapters Index'}
                </h2>
                <p className="text-xs text-amber-300 font-medium">
                  {currentLang === 'id' ? 'Kitab Suci Bhagawad Gita' : 'The Holy Bhagavad Gita'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-black/20 hover:bg-black/40 text-emerald-100 hover:text-white transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090d16] shrink-0 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  currentLang === 'id'
                    ? 'Cari bab, nomor (1-18), atau topik...'
                    : 'Search chapter, number, or yoga topic...'
                }
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-1 focus:ring-emerald-600 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Tabs: All vs Bookmarks */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-800">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-all ${
                  activeTab === 'all'
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {currentLang === 'id' ? 'Semua Bab (18)' : 'All Chapters (18)'}
              </button>
              <button
                onClick={() => setActiveTab('bookmarks')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'bookmarks'
                    ? 'bg-[#059669] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  {currentLang === 'id' ? 'Tersimpan' : 'Saved'} ({bookmarks.length})
                </span>
              </button>
            </div>
          </div>

          {/* Chapter List */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
            {filteredChapters.length === 0 ? (
              <div className="py-12 text-center text-slate-500 dark:text-slate-400">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-emerald-600 dark:text-emerald-500 opacity-80" />
                <p className="text-sm font-medium">
                  {currentLang === 'id'
                    ? 'Tidak ada bab yang cocok dengan pencarian.'
                    : 'No chapters match your search.'}
                </p>
                {activeTab === 'bookmarks' && (
                  <p className="text-xs text-slate-500 mt-1">
                    {currentLang === 'id'
                      ? 'Klik ikon bookmark pada bab untuk menyimpan ke daftar ini.'
                      : 'Click the bookmark icon on any chapter to save it here.'}
                  </p>
                )}
              </div>
            ) : (
              filteredChapters.map((ch) => {
                const isActive = ch.number === currentChapterNumber;
                const isBookmarked = bookmarks.includes(ch.number);

                return (
                  <div
                    key={ch.number}
                    className={`group relative rounded-xl border p-3 sm:p-3.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 dark:border-emerald-500 shadow-md ring-1 ring-emerald-600/30'
                        : 'bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-850 border-slate-200 dark:border-slate-800'
                    }`}
                    onClick={() => {
                      onSelectChapter(ch);
                      onClose();
                    }}
                  >
                    <div className="flex items-start gap-3">
                      {/* Chapter Number Badge */}
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-transform group-hover:scale-105 ${
                          isActive
                            ? 'bg-[#059669] text-white shadow-md shadow-emerald-600/20'
                            : 'bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[#059669] dark:text-emerald-400'
                        }`}
                      >
                        {ch.number}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-1.5">
                          <h3
                            className={`font-semibold text-sm leading-snug truncate ${
                              isActive ? 'text-[#064e3b] dark:text-emerald-300 font-bold' : 'text-slate-900 dark:text-slate-100 group-hover:text-[#059669]'
                            }`}
                          >
                            {ch.sanskritName}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                          {currentLang === 'id' ? ch.themeTitleId : ch.themeTitleEn}
                        </p>

                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                          <span>
                            {currentLang === 'id' ? `Bab ${ch.number}` : `Chapter ${ch.number}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#059669] dark:text-emerald-400 font-medium">
                            {ch.verseCount} {currentLang === 'id' ? 'Sloka' : 'Verses'}
                          </span>
                          {isActive && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#059669] dark:text-emerald-400 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                {currentLang === 'id' ? 'Sedang Dibaca' : 'Current'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Bookmark Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(ch.number);
                        }}
                        className={`absolute right-3 top-3 p-1.5 rounded-md transition-colors ${
                          isBookmarked
                            ? 'text-amber-500 hover:text-amber-600'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                        }`}
                        title={
                          isBookmarked
                            ? currentLang === 'id'
                              ? 'Hapus bookmark'
                              : 'Remove bookmark'
                            : currentLang === 'id'
                            ? 'Simpan bab'
                            : 'Bookmark chapter'
                        }
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer with Settings & Credits Button */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090d16] shrink-0 space-y-2">
            {onOpenSettings && (
              <button
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                <span>{currentLang === 'id' ? 'Setelan Teks, Mode & Kredit' : 'Settings, Theme & Credits'}</span>
              </button>
            )}
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              {currentLang === 'id'
                ? 'Diterjemahkan & disajikan oleh Pustaka Suci Pujashanti'
                : 'Translated & curated by Pujashanti Sacred Archives'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
