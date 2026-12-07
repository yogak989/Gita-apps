/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import {
  Bookmark,
  Share2,
  Sparkles,
  BookOpen,
  Check,
} from 'lucide-react';
import { ChapterContent as IChapterContent, ChapterItem, Language, cleanHtmlContent } from '../services/gitaApi';

interface ChapterContentProps {
  data: IChapterContent;
  chapterMeta?: ChapterItem;
  currentLang: Language;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onOpenOverview: () => void;
  onOpenDrawer: () => void;
}

export const ChapterContent: React.FC<ChapterContentProps> = ({
  data,
  chapterMeta,
  currentLang,
  isBookmarked,
  onToggleBookmark,
  onOpenOverview,
  onOpenDrawer,
}) => {
  const articleRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = React.useState(false);

  // Clean HTML
  const cleanedHtml = React.useMemo(() => {
    return cleanHtmlContent(data.content);
  }, [data.content]);

  // Handle internal anchor clicks & links inside the article
  useEffect(() => {
    const container = articleRef.current;
    if (!container) return;

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href) return;

      // Case 1: In-page hash link (e.g. Table of Contents #gita-bab-1-1-10)
      if (href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const element = document.getElementById(targetId);
        if (element) {
          const yOffset = -85; // accounts for sticky header
          const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
          window.history.replaceState(null, '', `#${targetId}`);
        }
        return;
      }

      // Case 2: Index Gita CTA button or internal index URL
      if (
        target.classList.contains('btn-index') ||
        href.includes('/bhagawad-gita') ||
        href.includes('/bhagavad-gita')
      ) {
        e.preventDefault();
        onOpenDrawer();
        return;
      }

      // Case 3: External links (Shopee, Semaramedia, etc.)
      if (href.startsWith('http://') || href.startsWith('https://')) {
        target.setAttribute('target', '_blank');
        target.setAttribute('rel', 'noopener noreferrer');
      }
    };

    container.addEventListener('click', handleAnchorClick);
    return () => {
      container.removeEventListener('click', handleAnchorClick);
    };
  }, [cleanedHtml, onOpenDrawer]);

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      
      {/* Chapter Editorial Header Card */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-emerald-500/20 shadow-sm p-6 sm:p-8 mb-8 border-t-4 border-t-[#059669]">
        
        {/* Sacred Kicker & Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-300 font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {currentLang === 'id'
                ? `Adhyaya ${data.chapterNumber} dari 18`
                : `Chapter ${data.chapterNumber} of 18`}
            </span>
          </span>

          {chapterMeta?.verseCount ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-emerald-400 font-semibold text-xs">
              {chapterMeta.verseCount} {currentLang === 'id' ? 'Sloka' : 'Verses'}
            </span>
          ) : null}

          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            · Pujashanti Sacred Archives
          </span>
        </div>

        {/* Primary Title (Render data.title as strong h1) */}
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-slate-900 dark:text-white tracking-tight leading-tight">
          {data.title}
        </h1>

        {/* Sanskrit Name and Spiritual Theme */}
        {chapterMeta && (
          <div className="mt-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-[#059669] dark:text-emerald-400">
              {chapterMeta.sanskritName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {currentLang === 'id' ? chapterMeta.themeTitleId : chapterMeta.themeTitleEn}
            </p>
          </div>
        )}

        {/* Action Bar (Summary, Bookmark, Share) */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-5 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onOpenOverview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs shadow-sm transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{currentLang === 'id' ? 'Intisari Bab' : 'Chapter Essence'}</span>
          </button>

          <button
            onClick={onToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              isBookmarked
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-700 dark:text-amber-400'
                : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>
              {isBookmarked
                ? currentLang === 'id'
                  ? 'Tersimpan'
                  : 'Bookmarked'
                : currentLang === 'id'
                ? 'Simpan Bab'
                : 'Bookmark'}
            </span>
          </button>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400">{currentLang === 'id' ? 'Tautan Disalin!' : 'Link Copied!'}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>{currentLang === 'id' ? 'Salin Tautan' : 'Share Link'}</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Main Scripture Article Body Card with dangerouslySetInnerHTML */}
      <article
        ref={articleRef}
        className="gita-prose bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-emerald-500/20 shadow-sm p-6 sm:p-10 text-slate-800 dark:text-slate-100 transition-colors"
        dangerouslySetInnerHTML={{ __html: cleanedHtml }}
      />

    </div>
  );
};
