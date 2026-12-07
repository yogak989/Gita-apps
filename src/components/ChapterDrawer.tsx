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
  ChevronRight,
  Sparkles,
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
        <aside className="w-screen max-w-md bg-[#09172a] text-slate-100 shadow-2xl flex flex-col border-r border-slate-800 animate-in slide-in-from-left duration-250">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-800/80 bg-[#0c2444] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-slate-100 tracking-tight">
                  {currentLang === 'id' ? 'Daftar 18 Adhyaya' : '18 Chapters Index'}
                </h2>
                <p className="text-xs text-amber-400/90 font-medium">
                  {currentLang === 'id' ? 'Kitab Suci Bhagawad Gita' : 'The Holy Bhagavad Gita'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="p-4 border-b border-slate-800/70 bg-[#071322] shrink-0 space-y-3">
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
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-900/90 border border-slate-700/80 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Tabs: All vs Bookmarks */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-900/70 rounded-lg border border-slate-800">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold transition-all ${
                  activeTab === 'all'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {currentLang === 'id' ? 'Semua Bab (18)' : 'All Chapters (18)'}
              </button>
              <button
                onClick={() => setActiveTab('bookmarks')}
                className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'bookmarks'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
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
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 divide-y-0">
            {filteredChapters.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-amber-500/50" />
                <p className="text-sm font-medium">
                  {currentLang === 'id'
                    ? 'Tidak ada bab yang cocok dengan pencarian.'
                    : 'No chapters match your search.'}
                </p>
                {activeTab === 'bookmarks' && (
                  <p className="text-xs text-slate-500 mt-1">
                    {currentLang === 'id'
                      ? 'Klik ikon bintang/penanda pada bab untuk menyimpan ke daftar ini.'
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
                        ? 'bg-gradient-to-r from-amber-500/15 via-slate-800 to-slate-800 border-amber-400/80 shadow-md ring-1 ring-amber-400/30'
                        : 'bg-slate-900/60 hover:bg-slate-850 border-slate-800/80 hover:border-slate-700'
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
                            ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                            : 'bg-slate-800 border border-slate-700 text-amber-400'
                        }`}
                      >
                        {ch.number}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-1.5">
                          <h3
                            className={`font-semibold text-sm leading-snug truncate ${
                              isActive ? 'text-amber-300' : 'text-slate-100 group-hover:text-amber-300'
                            }`}
                          >
                            {ch.sanskritName}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {currentLang === 'id' ? ch.themeTitleId : ch.themeTitleEn}
                        </p>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1.5">
                          <span>
                            {currentLang === 'id' ? `Bab ${ch.number}` : `Chapter ${ch.number}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-400 font-medium">
                            {ch.verseCount} {currentLang === 'id' ? 'Sloka' : 'Verses'}
                          </span>
                          {isActive && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-400 font-bold flex items-center gap-1">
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
                            ? 'text-amber-400 hover:text-amber-300'
                            : 'text-slate-600 hover:text-slate-300'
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
                          className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400' : ''}`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-3 border-t border-slate-800 bg-[#071322] shrink-0 text-center">
            <p className="text-[11px] text-slate-400">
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
