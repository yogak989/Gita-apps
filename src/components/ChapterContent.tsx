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
      
      {/* Chapter Editorial Header */}
      <header className="mb-8 border-b border-amber-500/20 pb-7">
        
        {/* Sacred Kicker & Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-500 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {currentLang === 'id'
                ? `Adhyaya ${data.chapterNumber} dari 18`
                : `Chapter ${data.chapterNumber} of 18`}
            </span>
          </span>

          {chapterMeta?.verseCount ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
              {chapterMeta.verseCount} {currentLang === 'id' ? 'Sloka' : 'Verses'}
            </span>
          ) : null}

          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            · Pujashanti Sacred Archives
          </span>
        </div>

        {/* Primary Title (Render data.title as strong h1) */}
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-amber-400 tracking-tight leading-tight">
          {data.title}
        </h1>

        {/* Sanskrit Name and Spiritual Theme */}
        {chapterMeta && (
          <div className="mt-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-amber-700 dark:text-amber-300">
              {chapterMeta.sanskritName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {currentLang === 'id' ? chapterMeta.themeTitleId : chapterMeta.themeTitleEn}
            </p>
          </div>
        )}

        {/* Action Bar (Summary, Bookmark, Share) */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800/80">
          <button
            onClick={onOpenOverview}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{currentLang === 'id' ? 'Intisari Bab' : 'Chapter Essence'}</span>
          </button>

          <button
            onClick={onToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              isBookmarked
                ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-400'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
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
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-500">{currentLang === 'id' ? 'Tautan Disalin!' : 'Link Copied!'}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>{currentLang === 'id' ? 'Salin Tautan' : 'Share Link'}</span>
              </>
            )}
          </button>
        </div>

      </header>

      {/* Main Scripture Article Body with dangerouslySetInnerHTML */}
      <article
        ref={articleRef}
        className="gita-prose text-slate-800 dark:text-slate-200 transition-colors"
        dangerouslySetInnerHTML={{ __html: cleanedHtml }}
      />

    </div>
  );
};
