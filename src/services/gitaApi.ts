/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'id' | 'en';
export type ThemeMode = 'dark' | 'light';
export type FontSize = 'sm' | 'base' | 'lg' | 'xl';

export interface ChapterItem {
  number: number;
  slug: string;
  title: string;
  sanskritName: string;
  themeTitleId: string;
  themeTitleEn: string;
  verseCount: number;
}

export interface ChapterContentResponse {
  title: string;
  slug: string;
  lang: Language;
  content: string;
}

export interface ChapterContent extends ChapterContentResponse {
  chapterNumber: number;
}

// Traditional 18 Adhyaya names & descriptions
export const CHAPTER_METADATA: Record<number, {
  sanskritName: string;
  themeTitleId: string;
  themeTitleEn: string;
  verseCount: number;
}> = {
  1: { sanskritName: 'Arjuna Viṣāda Yoga', themeTitleId: 'Kegelisahan Hati Arjuna', themeTitleEn: 'Despondency of Arjuna', verseCount: 47 },
  2: { sanskritName: 'Sāṅkhya Yoga', themeTitleId: 'Ringkasan Inti Ajaran Geeta', themeTitleEn: 'Yoga of Transcendent Knowledge', verseCount: 72 },
  3: { sanskritName: 'Karma Yoga', themeTitleId: 'Jalan Tindakan Tanpa Pamrih', themeTitleEn: 'Yoga of Selfless Action', verseCount: 43 },
  4: { sanskritName: 'Jñāna Karma Sannyāsa Yoga', themeTitleId: 'Kebijaksanaan & Pengetahuan Rohani', themeTitleEn: 'Yoga of Wisdom & Renunciation', verseCount: 42 },
  5: { sanskritName: 'Karma Sannyāsa Yoga', themeTitleId: 'Pelepasan Ikatan Duniawi', themeTitleEn: 'Yoga of Action and Renunciation', verseCount: 29 },
  6: { sanskritName: 'Dhyāna / Ātmasamyama Yoga', themeTitleId: 'Meditasi & Pengendalian Diri', themeTitleEn: 'Yoga of Meditation', verseCount: 47 },
  7: { sanskritName: 'Jñāna Vijñāna Yoga', themeTitleId: 'Pengetahuan Hakikat Yang Mutlak', themeTitleEn: 'Yoga of Knowledge and Realization', verseCount: 30 },
  8: { sanskritName: 'Akṣara Brahma Yoga', themeTitleId: 'Mencapai Keabadian Tertinggi', themeTitleEn: 'Yoga of the Imperishable Absolute', verseCount: 28 },
  9: { sanskritName: 'Rāja Vidyā Rāja Guhya Yoga', themeTitleId: 'Raja Segala Rahasia Suci', themeTitleEn: 'Yoga of Sovereign Science & Mystery', verseCount: 34 },
  10: { sanskritName: 'Vibhūti Yoga', themeTitleId: 'Keagungan dan Manifestasi Ilahi', themeTitleEn: 'Yoga of Divine Manifestations', verseCount: 42 },
  11: { sanskritName: 'Viśvarūpa Darśana Yoga', themeTitleId: 'Penglihatan Wujud Semesta Śrī Kṛṣṇa', themeTitleEn: 'Vision of the Universal Cosmic Form', verseCount: 55 },
  12: { sanskritName: 'Bhakti Yoga', themeTitleId: 'Jalan Kasih Pengabdian Tulus', themeTitleEn: 'Yoga of Loving Devotion', verseCount: 20 },
  13: { sanskritName: 'Kṣetra Kṣetrajña Vibhāga Yoga', themeTitleId: 'Sang Raga dan Sang Jiwa Pengetahu', themeTitleEn: 'The Field and the Knower of the Field', verseCount: 35 },
  14: { sanskritName: 'Guṇatraya Vibhāga Yoga', themeTitleId: 'Tiga Sifat Alam Material (Triguna)', themeTitleEn: 'The Three Modes of Material Nature', verseCount: 27 },
  15: { sanskritName: 'Puruṣottama Yoga', themeTitleId: 'Hakikat Pribadi Yang Tertinggi', themeTitleEn: 'Yoga of the Supreme Eternal Being', verseCount: 20 },
  16: { sanskritName: 'Daivāsura Sampad Vibhāga Yoga', themeTitleId: 'Sifat Kedewaan & Sifat Keraksasaan', themeTitleEn: 'Divine and Demoniac Natures', verseCount: 24 },
  17: { sanskritName: 'Śraddhātraya Vibhāga Yoga', themeTitleId: 'Tiga Golongan Keyakinan Hidup', themeTitleEn: 'The Three Divisions of Faith', verseCount: 28 },
  18: { sanskritName: 'Mokṣa Sannyāsa Yoga', themeTitleId: 'Penyempurnaan Pelepasan & Kebebasan', themeTitleEn: 'Yoga of Liberation by Renunciation', verseCount: 78 },
};

const BASE_API_URL = 'https://gita-semara-worker.mediasemara.workers.dev';

// Cache keys
const CACHE_CHAPTERS_PREFIX = 'gita_chapters_cache_';
const CACHE_CHAPTER_DETAIL_PREFIX = 'gita_chapter_content_';

const STORAGE_LAST_CHAPTER = 'pujashanti_gita_last_chapter';
const STORAGE_LANGUAGE = 'pujashanti_gita_lang';
const STORAGE_THEME = 'pujashanti_gita_theme';
const STORAGE_FONT_SIZE = 'pujashanti_gita_font_size';
const STORAGE_BOOKMARKS = 'pujashanti_gita_bookmarks';

/**
 * Fetch chapter list for a given language, with sessionStorage caching
 */
export async function fetchChapterList(lang: Language): Promise<ChapterItem[]> {
  const cacheKey = `${CACHE_CHAPTERS_PREFIX}${lang}`;
  
  // 1. Try sessionStorage cache
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as ChapterItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('SessionStorage read error for chapters:', err);
  }

  // 2. Fetch from Cloudflare Worker API
  const url = `${BASE_API_URL}/api/gita-chapters?lang=${lang}`;
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat daftar bab (${response.status}: ${response.statusText})`);
  }

  const rawList = (await response.json()) as Array<{ number: number; slug: string; title: string }>;
  
  // Enrich with chapter metadata
  const enrichedList: ChapterItem[] = rawList.map((item) => {
    const meta = CHAPTER_METADATA[item.number] || {
      sanskritName: `Adhyaya ${item.number}`,
      themeTitleId: item.title,
      themeTitleEn: item.title,
      verseCount: 0,
    };

    return {
      ...item,
      sanskritName: meta.sanskritName,
      themeTitleId: meta.themeTitleId,
      themeTitleEn: meta.themeTitleEn,
      verseCount: meta.verseCount,
    };
  });

  // Sort by chapter number 1..18
  enrichedList.sort((a, b) => a.number - b.number);

  // 3. Write to sessionStorage
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(enrichedList));
  } catch (err) {
    console.warn('SessionStorage write error for chapters:', err);
  }

  return enrichedList;
}

/**
 * Fetch chapter detail content for slug & language, with sessionStorage caching
 */
export async function fetchChapterDetail(slug: string, lang: Language, chapterNumber: number): Promise<ChapterContent> {
  const cacheKey = `${CACHE_CHAPTER_DETAIL_PREFIX}${lang}_${slug}`;

  // 1. Try sessionStorage cache
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as ChapterContent;
      if (parsed && parsed.content) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('SessionStorage read error for chapter detail:', err);
  }

  // 2. Fetch from Cloudflare Worker API
  const url = `${BASE_API_URL}/api/gita-chapter?slug=${encodeURIComponent(slug)}&lang=${lang}`;
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat isi bab (${response.status}: ${response.statusText})`);
  }

  const rawData = (await response.json()) as ChapterContentResponse;
  
  const result: ChapterContent = {
    title: rawData.title,
    slug: rawData.slug || slug,
    lang: rawData.lang || lang,
    content: rawData.content || '',
    chapterNumber,
  };

  // 3. Write to sessionStorage
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(result));
  } catch (err) {
    console.warn('SessionStorage write error for chapter detail:', err);
  }

  return result;
}

/**
 * Pre-fetch a chapter in the background to ensure instantaneous switching
 */
export function prefetchChapter(slug: string, lang: Language, chapterNumber: number): void {
  const cacheKey = `${CACHE_CHAPTER_DETAIL_PREFIX}${lang}_${slug}`;
  try {
    if (sessionStorage.getItem(cacheKey)) return;
  } catch {
    // ignore
  }

  // Fire and forget
  fetchChapterDetail(slug, lang, chapterNumber).catch(() => {
    // Ignore prefetch failures
  });
}

/**
 * Clean and prepare HTML string for safe rendering:
 * Strips outer <html>, <head>, and <body> tags if returned, preserving inner markup.
 */
export function cleanHtmlContent(rawHtml: string): string {
  if (!rawHtml) return '';
  
  // Extract body inner content if enclosed in <html><head></head><body>...</body></html>
  let cleaned = rawHtml;
  const bodyMatch = /<body[^>]*>([\s\S]*)<\/body>/i.exec(cleaned);
  if (bodyMatch && bodyMatch[1]) {
    cleaned = bodyMatch[1];
  } else {
    // If no body tags, strip stray html/head tags if any
    cleaned = cleaned.replace(/<\/?(html|head)[^>]*>/gi, '');
  }

  return cleaned.trim();
}

/* =========================================================
   LOCAL STORAGE PERSISTENCE HELPERS
   ========================================================= */

export function getSavedLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANGUAGE);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // ignore
  }
  return 'id'; // default Bahasa Indonesia
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(STORAGE_LANGUAGE, lang);
  } catch {
    // ignore
  }
}

export function getSavedLastChapter(): number {
  try {
    const saved = localStorage.getItem(STORAGE_LAST_CHAPTER);
    if (saved) {
      const num = parseInt(saved, 10);
      if (num >= 1 && num <= 18) return num;
    }
  } catch {
    // ignore
  }
  return 1; // default Chapter 1
}

export function saveLastChapter(chapterNumber: number): void {
  try {
    localStorage.setItem(STORAGE_LAST_CHAPTER, chapterNumber.toString());
  } catch {
    // ignore
  }
}

export function getSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved === 'dark' || saved === 'light') return saved as ThemeMode;
  } catch {
    // ignore
  }
  return 'light'; // default Pujashanti Emerald Light Mode
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_THEME, theme);
  } catch {
    // ignore
  }
}

export function getSavedFontSize(): FontSize {
  try {
    const saved = localStorage.getItem(STORAGE_FONT_SIZE);
    if (saved === 'sm' || saved === 'base' || saved === 'lg' || saved === 'xl') return saved;
  } catch {
    // ignore
  }
  return 'base'; // default comfortable 17px
}

export function saveFontSize(size: FontSize): void {
  try {
    localStorage.setItem(STORAGE_FONT_SIZE, size);
  } catch {
    // ignore
  }
}

export function getBookmarks(): number[] {
  try {
    const saved = localStorage.getItem(STORAGE_BOOKMARKS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function toggleBookmarkStorage(chapterNumber: number): number[] {
  try {
    const current = getBookmarks();
    const updated = current.includes(chapterNumber)
      ? current.filter((n) => n !== chapterNumber)
      : [...current, chapterNumber].sort((a, b) => a - b);
    localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}
