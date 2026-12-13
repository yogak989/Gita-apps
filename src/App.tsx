/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { ChapterDrawer } from './components/ChapterDrawer';
import { ChapterContent } from './components/ChapterContent';
import { BottomBar } from './components/BottomBar';
import { SkeletonLoader } from './components/SkeletonLoader';
import { ChapterOverviewModal } from './components/ChapterOverviewModal';
import { InstallPrompt } from './components/InstallPrompt';
import { SplashScreen } from './components/SplashScreen';
import { GitaChatbot } from './components/GitaChatbot';
import { SettingsModal } from './components/SettingsModal';
import {
  Language,
  ThemeMode,
  FontSize,
  ChapterItem,
  ChapterContent as IChapterContent,
  fetchChapterList,
  fetchChapterDetail,
  prefetchChapter,
  getSavedLanguage,
  saveLanguage,
  getSavedLastChapter,
  saveLastChapter,
  getSavedTheme,
  saveTheme,
  getSavedFontSize,
  saveFontSize,
  getBookmarks,
  toggleBookmarkStorage,
} from './services/gitaApi';
import { AlertTriangle, RefreshCw } from 'lucide-react';

function getInitialRouteParams(): { lang: Language; chapterNum: number } {
  if (typeof window === 'undefined') {
    return { lang: getSavedLanguage(), chapterNum: getSavedLastChapter() };
  }

  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  const lang: Language =
    urlLang === 'en' || urlLang === 'id' ? urlLang : getSavedLanguage();

  const urlSlug = params.get('slug');
  const urlBab = params.get('bab') || params.get('chapter');

  let chapterNum = getSavedLastChapter();
  if (urlBab) {
    const parsed = parseInt(urlBab, 10);
    if (parsed >= 1 && parsed <= 18) {
      chapterNum = parsed;
    }
  } else if (urlSlug) {
    const match = /-(\d+)$/.exec(urlSlug.trim());
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed >= 1 && parsed <= 18) {
        chapterNum = parsed;
      }
    }
  }

  return { lang, chapterNum };
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRouteParams(), []);

  // 1. User preferences state (persisted in localStorage & URL params)
  const [currentLang, setCurrentLang] = useState<Language>(initialRoute.lang);
  const [currentChapterNumber, setCurrentChapterNumber] = useState<number>(initialRoute.chapterNum);
  const [theme, setTheme] = useState<ThemeMode>(getSavedTheme);
  const [fontSize, setFontSize] = useState<FontSize>(getSavedFontSize);
  const [bookmarks, setBookmarks] = useState<number[]>(getBookmarks);

  // 2. Data state (cached in sessionStorage)
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [chapterContent, setChapterContent] = useState<IChapterContent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 3. UI modal/drawer & scroll state
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Dismiss splash screen once first chapter content is loaded
  useEffect(() => {
    if (chapterContent) {
      const timer = setTimeout(() => {
        setShowSplash(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [chapterContent]);

  // Synchronize HTML theme class on mount & changes
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Find current chapter metadata
  const currentChapter = useMemo(() => {
    return chapters.find((c) => c.number === currentChapterNumber);
  }, [chapters, currentChapterNumber]);

  // Find previous and next chapters
  const prevChapter = useMemo(() => {
    return chapters.find((c) => c.number === currentChapterNumber - 1);
  }, [chapters, currentChapterNumber]);

  const nextChapter = useMemo(() => {
    return chapters.find((c) => c.number === currentChapterNumber + 1);
  }, [chapters, currentChapterNumber]);

  // Synchronize font size preference
  useEffect(() => {
    saveFontSize(fontSize);
  }, [fontSize]);

  // Dynamic Bilingual Document Title, Canonical, & Meta Description SEO
  useEffect(() => {
    document.documentElement.lang = currentLang;

    const chapterTitle = currentChapter
      ? currentChapter.title
      : currentLang === 'id'
      ? `Bab ${currentChapterNumber}`
      : `Chapter ${currentChapterNumber}`;

    let pageTitle = '';
    let pageDesc = '';

    if (currentLang === 'id') {
      pageTitle = `${chapterTitle} — Bhagawad Gita Online | PujaShanti`;
      pageDesc = `Baca ${chapterTitle} lengkap beserta sloka, transliterasi, dan terjemahan Bahasa Indonesia di pustaka suci digital PujaShanti Semara Media.`;
    } else {
      pageTitle = `${chapterTitle} — Bhagavad Gita Online | PujaShanti`;
      pageDesc = `Read ${chapterTitle} complete with Sanskrit verses, transliteration, and English translation on PujaShanti Semara Media digital scripture.`;
    }

    document.title = pageTitle;

    const canonicalUrl = currentChapter
      ? `${window.location.origin}/?lang=${currentLang}&slug=${encodeURIComponent(currentChapter.slug)}`
      : `${window.location.origin}${window.location.pathname}`;
    const previewImageUrl = `${window.location.origin}/assets/aistudio/Gemini_Generated_Image_ggxmmeggxmmeggxm_5693b541.jpeg`;

    const canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag) {
      canonicalTag.setAttribute('href', canonicalUrl);
    }

    const metaDescTag = document.querySelector('meta[name="description"]');
    if (metaDescTag) {
      metaDescTag.setAttribute('content', pageDesc);
    }

    const ogUrlTag = document.querySelector('meta[property="og:url"]');
    if (ogUrlTag) {
      ogUrlTag.setAttribute('content', canonicalUrl);
    }

    const ogTitleTag = document.querySelector('meta[property="og:title"]');
    if (ogTitleTag) {
      ogTitleTag.setAttribute('content', pageTitle);
    }

    const ogDescTag = document.querySelector('meta[property="og:description"]');
    if (ogDescTag) {
      ogDescTag.setAttribute('content', pageDesc);
    }

    const ogImageTag = document.querySelector('meta[property="og:image"]');
    if (ogImageTag) {
      ogImageTag.setAttribute('content', previewImageUrl);
    }

    const twitterTitleTag = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitleTag) {
      twitterTitleTag.setAttribute('content', pageTitle);
    }

    const twitterDescTag = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescTag) {
      twitterDescTag.setAttribute('content', pageDesc);
    }

    const twitterImageTag = document.querySelector('meta[name="twitter:image"]');
    if (twitterImageTag) {
      twitterImageTag.setAttribute('content', previewImageUrl);
    }
  }, [currentChapter, currentChapterNumber, currentLang]);

  // Handle scroll progress and scroll-to-top visibility
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
      setShowScrollTop(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Primary loader: loads chapter list and active chapter content
  const loadChapterData = useCallback(
    async (lang: Language, chapterNum: number) => {
      setLoading(true);
      setError(null);

      try {
        // 1. Fetch chapter index for selected language
        const list = await fetchChapterList(lang);
        setChapters(list);

        // 2. Find target chapter by number (fallback to chapter 1)
        let target = list.find((c) => c.number === chapterNum);
        if (!target) {
          target = list[0];
        }

        if (!target) {
          throw new Error('Daftar bab tidak tersedia');
        }

        const validChapterNum = target.number;
        setCurrentChapterNumber(validChapterNum);
        saveLastChapter(validChapterNum);
        saveLanguage(lang);

        // Sync URL for shareability & search indexability
        const nextUrl = `?lang=${lang}&slug=${encodeURIComponent(target.slug)}${window.location.hash || ''}`;
        window.history.replaceState(null, '', nextUrl);

        // 3. Fetch chapter detail content
        const detail = await fetchChapterDetail(target.slug, lang, validChapterNum);
        setChapterContent(detail);

        // 4. Background prefetch adjacent chapters
        const prev = list.find((c) => c.number === validChapterNum - 1);
        if (prev) {
          prefetchChapter(prev.slug, lang, prev.number);
        }
        const next = list.find((c) => c.number === validChapterNum + 1);
        if (next) {
          prefetchChapter(next.slug, lang, next.number);
        }
      } catch (err: unknown) {
        console.error('Error loading Gita data:', err);
        const errMsg = err instanceof Error ? err.message : 'Terjadi gangguan jaringan';
        setError(errMsg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Initial mount load
  useEffect(() => {
    loadChapterData(currentLang, currentChapterNumber);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Language switch handler
  const handleLanguageChange = (newLang: Language) => {
    if (newLang === currentLang) return;
    setCurrentLang(newLang);
    saveLanguage(newLang);
    // Automatically maps current chapter number to corresponding chapter in new language
    loadChapterData(newLang, currentChapterNumber);
  };

  // Chapter select handler
  const handleSelectChapter = (chapter: ChapterItem) => {
    setCurrentChapterNumber(chapter.number);
    saveLastChapter(chapter.number);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadChapterData(currentLang, chapter.number);
  };

  // Toggle theme handler (Light / Dark)
  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Toggle bookmark handler
  const handleToggleBookmark = (chapterNum?: number) => {
    const targetNum = chapterNum ?? currentChapterNumber;
    const updated = toggleBookmarkStorage(targetNum);
    setBookmarks(updated);
  };

  // Share handler
  const handleShare = () => {
    if (navigator.share && currentChapter) {
      navigator
        .share({
          title: currentChapter.title,
          text: `${currentChapter.title}: ${currentChapter.sanskritName} - Pustaka Suci Pujashanti`,
          url: window.location.href,
        })
        .catch(() => {
          // User canceled or failed
        });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(
        currentLang === 'id'
          ? 'Tautan bab berhasil disalin ke papan klip!'
          : 'Chapter link copied to clipboard!'
      );
    }
  };

  // Scroll to top
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-size-${fontSize} transition-colors duration-200 ${
        theme === 'dark' ? 'dark bg-[#090d16] text-slate-100' : 'bg-[#f8fafc] text-slate-900'
      }`}
    >
      {/* 1. Sticky Top Navbar */}
      <Navbar
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        fontSize={fontSize}
        onChangeFontSize={setFontSize}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        currentChapter={currentChapter}
        scrollProgress={scrollProgress}
        isBookmarked={bookmarks.includes(currentChapterNumber)}
        onToggleBookmark={() => handleToggleBookmark(currentChapterNumber)}
        onShare={handleShare}
      />

      {/* 2. Main Reader Viewport */}
      <main className="flex-1 w-full pb-16">
        {loading && !chapterContent ? (
          <SkeletonLoader />
        ) : error ? (
          /* Error State */
          <div className="max-w-md mx-auto my-20 p-6 rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-500/30 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 mx-auto flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
              {currentLang === 'id' ? 'Gagal Memuat Konten Bab' : 'Failed to Load Chapter'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-5 leading-relaxed">
              {error}
            </p>
            <button
              onClick={() => loadChapterData(currentLang, currentChapterNumber)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{currentLang === 'id' ? 'Coba Lagi' : 'Retry'}</span>
            </button>
          </div>
        ) : chapterContent ? (
          /* Success: Scripture Content */
          <ChapterContent
            data={chapterContent}
            chapterMeta={currentChapter}
            currentLang={currentLang}
            isBookmarked={bookmarks.includes(currentChapterNumber)}
            onToggleBookmark={() => handleToggleBookmark(currentChapterNumber)}
            onOpenOverview={() => setIsOverviewOpen(true)}
            onOpenDrawer={() => setIsDrawerOpen(true)}
          />
        ) : null}
      </main>

      {/* 3. Bottom Sticky Chapter Bar */}
      <BottomBar
        currentChapterNumber={currentChapterNumber}
        prevChapter={prevChapter}
        nextChapter={nextChapter}
        onSelectChapter={handleSelectChapter}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        currentLang={currentLang}
        showScrollTop={showScrollTop}
        onScrollToTop={handleScrollToTop}
      />

      {/* 4. 18 Chapters Drawer / Sidebar */}
      <ChapterDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        chapters={chapters}
        currentChapterNumber={currentChapterNumber}
        onSelectChapter={handleSelectChapter}
        currentLang={currentLang}
        bookmarks={bookmarks}
        onToggleBookmark={handleToggleBookmark}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* 5. Chapter Spiritual Overview Modal */}
      {currentChapter && (
        <ChapterOverviewModal
          isOpen={isOverviewOpen}
          onClose={() => setIsOverviewOpen(false)}
          chapter={currentChapter}
          currentLang={currentLang}
        />
      )}

      {/* 6. PWA Mobile Install Prompt Banner */}
      <InstallPrompt currentLang={currentLang} />

      {/* 7. Interactive Bhagawad Gita Dharma Chatbot */}
      <GitaChatbot
        currentLang={currentLang}
        currentChapter={currentChapter}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpen={() => setIsChatOpen(true)}
      />

      {/* 8. Initial Sacred Splash Screen */}
      {showSplash && !chapterContent && (
        <SplashScreen currentLang={currentLang} />
      )}

      {/* 9. Settings, Theme, Typography & Credits Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onSetTheme={setTheme}
        fontSize={fontSize}
        onChangeFontSize={setFontSize}
      />
    </div>
  );
}
