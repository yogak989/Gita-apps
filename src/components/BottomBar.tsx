/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  BookOpen,
} from 'lucide-react';
import { ChapterItem, Language } from '../services/gitaApi';

interface BottomBarProps {
  currentChapterNumber: number;
  prevChapter?: ChapterItem;
  nextChapter?: ChapterItem;
  onSelectChapter: (chapter: ChapterItem) => void;
  onOpenDrawer: () => void;
  currentLang: Language;
  showScrollTop: boolean;
  onScrollToTop: () => void;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  currentChapterNumber,
  prevChapter,
  nextChapter,
  onSelectChapter,
  onOpenDrawer,
  currentLang,
  showScrollTop,
  onScrollToTop,
}) => {
  return (
    <>
      {/* Floating Tap to Top Button */}
      {showScrollTop && (
        <button
          onClick={onScrollToTop}
          className="fixed bottom-20 right-4 sm:right-8 z-30 p-3 rounded-full bg-[#059669] hover:bg-[#047857] text-white shadow-xl hover:shadow-emerald-600/30 transition-all transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-emerald-400 active:scale-95 animate-in fade-in zoom-in-75 duration-200 flex items-center justify-center"
          title={currentLang === 'id' ? 'Kembali ke Atas' : 'Scroll to Top'}
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.5]" />
        </button>
      )}

      {/* Sticky Bottom Chapter Bar */}
      <footer className="sticky bottom-0 z-30 w-full bg-white/95 dark:bg-[#0c203b]/95 backdrop-blur-md border-t border-emerald-500/20 text-slate-900 dark:text-slate-100 shadow-2xl py-2.5 px-3 sm:px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          
          {/* Previous Chapter */}
          {prevChapter ? (
            <button
              onClick={() => onSelectChapter(prevChapter)}
              className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 hover:text-[#059669] dark:hover:text-amber-400 transition-all min-w-0"
              title={prevChapter.sanskritName}
            >
              <ChevronLeft className="w-4 h-4 shrink-0 text-[#059669] dark:text-amber-400" />
              <div className="text-left hidden sm:block truncate">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                  {currentLang === 'id' ? 'Bab Sebelumnya' : 'Previous Chapter'}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[130px] md:max-w-[180px]">
                  {prevChapter.number}. {prevChapter.sanskritName}
                </div>
              </div>
              <span className="sm:hidden text-xs font-bold">
                {currentLang === 'id' ? `Bab ${prevChapter.number}` : `Ch. ${prevChapter.number}`}
              </span>
            </button>
          ) : (
            <div className="w-24 sm:w-36 opacity-30 pointer-events-none" />
          )}

          {/* Quick Chapter Selector Trigger */}
          <button
            onClick={onOpenDrawer}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-[#059669] hover:bg-[#047857] text-white transition-colors shadow-md"
            title={currentLang === 'id' ? 'Buka Daftar 18 Bab' : 'Open Chapters Drawer'}
          >
            <BookOpen className="w-4 h-4 text-amber-300" />
            <span className="text-xs font-bold font-mono tracking-tight text-white">
              {currentLang === 'id' ? `Bab ${currentChapterNumber} / 18` : `Ch. ${currentChapterNumber} / 18`}
            </span>
          </button>

          {/* Next Chapter */}
          {nextChapter ? (
            <button
              onClick={() => onSelectChapter(nextChapter)}
              className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-slate-700/80 border border-slate-300 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 hover:text-[#059669] dark:hover:text-amber-400 transition-all min-w-0 text-right"
              title={nextChapter.sanskritName}
            >
              <div className="text-right hidden sm:block truncate">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                  {currentLang === 'id' ? 'Bab Selanjutnya' : 'Next Chapter'}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-[130px] md:max-w-[180px]">
                  {nextChapter.number}. {nextChapter.sanskritName}
                </div>
              </div>
              <span className="sm:hidden text-xs font-bold">
                {currentLang === 'id' ? `Bab ${nextChapter.number}` : `Ch. ${nextChapter.number}`}
              </span>
              <ChevronRight className="w-4 h-4 shrink-0 text-[#059669] dark:text-amber-400" />
            </button>
          ) : (
            <div className="w-24 sm:w-36 opacity-30 pointer-events-none" />
          )}

        </div>
      </footer>
    </>
  );
};
