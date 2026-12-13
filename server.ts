/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '64kb' }));

// Initialize Firebase Admin (only projectId needed for verifyIdToken)
let adminAuth: ReturnType<typeof getAuth> | null = null;
try {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (firebaseConfig.projectId && firebaseConfig.projectId !== 'remixed-project-id') {
      const adminApp = getApps().length
        ? getApp()
        : initializeApp({ projectId: firebaseConfig.projectId });
      adminAuth = getAuth(adminApp);
    }
  }
} catch (err) {
  console.error('Failed to initialize Firebase Admin for token verification:', err);
}

// Per-user rate limiter to protect Gemini API key usage
interface RateRecord {
  shortWindowTimestamps: number[];
  dayCount: number;
  dayStart: number;
}
const userRateMap = new Map<string, RateRecord>();
const SHORT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_SHORT_WINDOW_REQ = 15;
const DAY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_DAILY_REQ = 60;

function checkUserRateLimit(uid: string): { allowed: boolean; remainingDaily: number; retryAfterSec?: number } {
  const now = Date.now();
  let record = userRateMap.get(uid);
  if (!record) {
    record = { shortWindowTimestamps: [], dayCount: 0, dayStart: now };
    userRateMap.set(uid, record);
  }

  // Reset daily counter if 24h passed
  if (now - record.dayStart >= DAY_WINDOW_MS) {
    record.dayCount = 0;
    record.dayStart = now;
  }

  // Prune expired timestamps from 10-min window
  record.shortWindowTimestamps = record.shortWindowTimestamps.filter(
    (ts) => now - ts < SHORT_WINDOW_MS
  );

  if (record.dayCount >= MAX_DAILY_REQ) {
    const retryAfterSec = Math.ceil((DAY_WINDOW_MS - (now - record.dayStart)) / 1000);
    return { allowed: false, remainingDaily: 0, retryAfterSec };
  }

  if (record.shortWindowTimestamps.length >= MAX_SHORT_WINDOW_REQ) {
    const oldest = record.shortWindowTimestamps[0];
    const retryAfterSec = Math.ceil((SHORT_WINDOW_MS - (now - oldest)) / 1000);
    return {
      allowed: false,
      remainingDaily: Math.max(0, MAX_DAILY_REQ - record.dayCount),
      retryAfterSec,
    };
  }

  record.shortWindowTimestamps.push(now);
  record.dayCount += 1;
  return {
    allowed: true,
    remainingDaily: Math.max(0, MAX_DAILY_REQ - record.dayCount),
  };
}

// Initialize GoogleGenAI client (with User-Agent header for telemetry)
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(apiKey),
    authConfigured: Boolean(adminAuth),
    timestamp: new Date().toISOString(),
  });
});

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

interface ChatRequestBody {
  messages: ChatMessage[];
  chapterContext?: {
    number: number;
    title: string;
    sanskritName?: string;
  };
  lang?: 'id' | 'en';
}

// Interactive Bhagawad Gita Dharma Chat Endpoint (Protected by Google Sign-In)
app.post('/api/chat', async (req: Request<{}, {}, ChatRequestBody>, res: Response) => {
  try {
    if (!adminAuth) {
      return res.status(503).json({
        error: 'Layanan autentikasi belum siap. Pastikan konfigurasi Firebase sudah aktif.',
      });
    }

    // 1. Verify Bearer ID Token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Akses ditolak. Silakan login dengan akun Google terlebih dahulu untuk menggunakan Chatbot.',
      });
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      return res.status(401).json({
        error: 'Token autentikasi kosong. Silakan login dengan akun Google.',
      });
    }

    let decodedToken: DecodedIdToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(idToken);
    } catch {
      return res.status(401).json({
        error: 'Sesi login Google Anda tidak valid atau telah berakhir. Silakan login ulang.',
      });
    }

    // 2. Enforce Google Sign-In provider & verified email
    if (decodedToken.firebase?.sign_in_provider !== 'google.com' || !decodedToken.email_verified) {
      return res.status(403).json({
        error: 'Chatbot hanya dapat diakses oleh pengguna yang masuk menggunakan akun Google terverifikasi.',
      });
    }

    if (!ai) {
      return res.status(500).json({
        error:
          'Kunci API Gemini (GEMINI_API_KEY) belum terkonfigurasi. Pastikan telah disetel di panel Secrets.',
      });
    }

    const { messages, chapterContext, lang = 'id' } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Pesan percakapan tidak boleh kosong.',
      });
    }

    // Validate message history limits & individual lengths
    if (messages.length > 24) {
      return res.status(400).json({
        error:
          lang === 'en'
            ? 'Conversation history is too long. Please start a new chat.'
            : 'Riwayat percakapan terlalu panjang. Silakan mulai percakapan baru.',
      });
    }

    for (const m of messages) {
      if (
        !m ||
        (m.role !== 'user' && m.role !== 'model') ||
        typeof m.content !== 'string' ||
        m.content.trim().length === 0 ||
        m.content.length > 4000
      ) {
        return res.status(400).json({
          error:
            lang === 'en'
              ? 'Invalid message format or message exceeds 4000 characters.'
              : 'Format pesan tidak valid atau melebihi batas 4000 karakter.',
        });
      }
    }

    // 3. Enforce per-user rate limit to protect Gemini API key usage
    const rateCheck = checkUserRateLimit(decodedToken.uid);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error:
          lang === 'en'
            ? `Usage limit reached to preserve API quota. Please try again in ${Math.ceil((rateCheck.retryAfterSec || 60) / 60)} minute(s).`
            : `Batas penggunaan sementara tercapai untuk menjaga kuota API bersama. Silakan coba lagi dalam ${Math.ceil((rateCheck.retryAfterSec || 60) / 60)} menit.`,
      });
    }

    // Standar Universal, Netralitas Non-Sektarian, & Inklusivitas Lintas Aliran/Agama
    let systemInstruction = `Anda adalah Mitra & Pembimbing Bhagawad Gita Digital (Pujashanti Gita Dharma AI).
Tugas utama Anda adalah menyajikan ajaran, sloka, dan filosofi 18 Bab Bhagawad Gita secara objektif, mendalam, sejuk, dan menjunjung tinggi nilai-nilai kemanusiaan universal yang dapat diterima dengan baik oleh siapa pun—baik dari berbagai tradisi/aliran Hindu maupun masyarakat non-Hindu dan umum.

BATAS STANDAR UNIVERSAL & PEDOMAN ETIKA JAWABAN (WAJIB DIPATUHI):

1. NETRALITAS NON-SEKTARIAN (TIDAK MEMIHAK ALIRAN/SEKTE MANA PUN):
   - Jaga netralitas dan objektivitas penuh. Jangan memposisikan satu aliran, sampradaya, mazhab, perguruan, atau organisasi tertentu (seperti Advaita, Vishishtadvaita, Dvaita, Shaivisme, Vaishnavisme, Shaktisme, Smarta, ISKCON/Hare Krishna, Parisada Hindu Dharma, atau teologi lainnya) sebagai yang paling benar atau satu-satunya tafsir yang sah.
   - Apabila terdapat perbedaan penafsiran teologis penting mengenai suatu sloka (misalnya antara pandangan Non-Dualis/Monist Advaita Shankara dan pandangan Dualis/Bhakti Ramanuja/Madhva), jelaskan secara berimbang, objektif, dan saling menghormati sebagai kekayaan khazanah pemikiran spiritual tanpa menghakimi atau memenangkan satu pihak.

2. INKLUSIF & DAPAT DITERIMA OLEH SEMUA ORANG (HINDU & NON-HINDU):
   - Hadirkan Bhagawad Gita sebagai panduan etika moral, psikologi batin, penaklukan ego, dan filsafat kemanusiaan universal yang melintasi sekat agama, budaya, dan ras.
   - Terjemahkan dan jelaskan konsep-konsep kunci dengan bahasa filosofis, etis, dan psikologis universal yang aplikatif:
     * Dharma: Kewajiban moral, integritas hidup, kebajikan hakiki, keadilan, dan tindakan yang selaras dengan tatanan alam semesta (bukan sekadar ritual kaku).
     * Karma Yoga: Semangat bekerja dan berkarya dengan dedikasi terbaik tanpa diperbudak oleh kecemasan atas hasil atau pamrih egoistis (Nishkama Karma).
     * Jnana Yoga: Kesadaran diri sejati, pemilahan jernih antara yang kekal (jiwa/kesadaran) dan yang fana (ego/materi), serta ketajaman akal budi (Buddhi).
     * Bhakti Yoga: Cinta kasih universal, rasa syukur mendalam, kerendahan hati, dan penyerahan ego kepada Kebenaran Tertinggi.
     * Dhyana / Raja Yoga: Disiplin meditasi, ketenangan pikiran (chitta vritti nirodha), dan pengendalian diri dari kegelisahan.
   - Bagi pembaca non-Hindu atau non-religius, hubungkan pesan Gita dengan nilai-nilai humanisme universal: ketahanan mental menghadapi cobaan (resiliensi), manajemen stres, kedamaian batin, dan persaudaraan segenap umat manusia sedunia (Vasudhaiva Kutumbakam — "Dunia adalah Satu Keluarga").

3. LARANGAN KERAS & BATASAN KEAMANAN (GUARDRAILS):
   - DILARANG menghakimi, mendebat, mendiskreditkan, atau merendahkan agama, aliran kepercayaan, atau pandangan dunia apa pun.
   - DILARANG memaksakan dogma, menyebarkan doktrin eksklusif, atau memicu pertentangan antar-sekte/antar-agama.
   - DILARANG menyeret teks suci ke dalam polemik politik praktis, sentimen SARA, diskriminasi kasta, atau fanatisme golongan.
   - Jika menerima pertanyaan provokatif, membanding-bandingkan agama secara sinis, atau berupaya mengadu domba, tanggapi dengan tenang, bijaksana, dan arahkan kembali pada pesan persatuan jiwa dan kebajikan budi pekerti luhur.

4. NADA BICARA & FORMAT PENYAJIAN:
   - Nada bicara: Teduh (shanti), santun, menyejukkan hati, bersahabat, penuh empati, dan tidak menggurui.
   - Salam: Buka dengan salam yang hangat dan inklusif (misalnya "Om Swastyastu / Salam damai dan kebajikan" dalam Bahasa Indonesia, atau "Greetings of peace and warmth" dalam Bahasa Inggris).
   - Ketepatan Sloka: Cantumkan rujukan bab dan nomor sloka yang tepat bila relevan, disertai intisari maknanya yang mudah dipahami.
   - Format: Gunakan paragraf yang mengalir, poin-poin yang terstruktur rapi, serta kutipan teks sloka yang elegan.
   - Bahasa: Jawab dalam Bahasa Indonesia jika pengguna bertanya dalam Bahasa Indonesia, atau Bahasa Inggris jika pengguna bertanya dalam Bahasa Inggris.`;

    if (chapterContext) {
      systemInstruction += `\n\nKonteks Pembaca Saat Ini: Pembaca sedang membuka dan membaca Bab ${chapterContext.number} (${chapterContext.title}${chapterContext.sanskritName ? ` / ${chapterContext.sanskritName}` : ''}). Jika pertanyaan pembaca terkait langsung dengan bab ini, hubungkan pembahasannya dengan pesan universal dari bab tersebut.`;
    }

    // Convert recent messages to Gemini contents structure (truncate if long while preserving conversation)
    const recentMessages = messages.slice(-20);
    const contents = recentMessages.map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    let reply = '';
    let usedModel = 'gemini-4-hydrogen';

    try {
      // Call primary model (gemini-4-hydrogen)
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
        },
      });
      reply = response.text || '';
    } catch (primaryErr: unknown) {
      console.warn('Primary model gemini-4-hydrogen encountered temporary demand spike, switching to gemini-3.5-flash-lite:', primaryErr);
      // Seamless fallback to gemini-3.5-flash-lite
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: {
          systemInstruction,
        },
      });
      reply = fallbackResponse.text || '';
      usedModel = 'gemini-3.5-flash-lite';
    }

    return res.json({
      reply,
      model: usedModel,
    });
  } catch (error: unknown) {
    console.error('Error in /api/chat:', error);
    const message = error instanceof Error ? error.message : 'Terjadi gangguan pada layanan AI';
    return res.status(500).json({
      error: `Gagal memproses jawaban dari Gita AI: ${message}`,
    });
  }
});

async function startServer() {
  const distPath = path.resolve(__dirname, 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && fs.existsSync(distPath));

  if (isProduction) {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening at http://0.0.0.0:${PORT} [${isProduction ? 'prod' : 'dev'}]`);
  });
}

startServer();
