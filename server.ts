/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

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

// Interactive Bhagawad Gita Dharma Chat Endpoint
app.post('/api/chat', async (req: Request<{}, {}, ChatRequestBody>, res: Response) => {
  try {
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

    // Prepare system instruction tailored as Pujashanti Bhagawad Gita Guide
    let systemInstruction = `Anda adalah Mitra & Pembimbing Bhagawad Gita Digital (Pujashanti Gita Dharma AI).
Tugas Anda adalah melayani dan mendampingi pembaca untuk mendalami sloka, makna filosofis, dan esensi suci 18 Bab Bhagawad Gita dengan penuh kebijaksanaan, keteduhan budi, dan rasa hormat yang mendalam.

Prinsip Jawaban:
1. Sambutan & Nada Bicara: Bersikap santun, menyejukkan hati (shanti), bersahabat, dan penuh empati spiritual. Gunakan salam "Om Swastyastu" atau salam kebajikan jika menyapa dalam Bahasa Indonesia, atau salam damai penuh hormat dalam Bahasa Inggris.
2. Ketepatan Rujukan: Cantumkan rujukan nomor bab dan sloka terkait secara spesifik bila relevan (misalnya Bab 2 Sloka 47 untuk Karma Yoga / 'karmany evadhikaras te...', Bab 4 Sloka 7-8 untuk 'yada yada hi dharmasya...', Bab 9 Sloka 22, Bab 18 Sloka 66, dll.).
3. Pemahaman Holistik: Jelaskan jalan Yoga utama dengan jernih (Karma Yoga - tindakan tanpa keterikatan pamrih, Jnana Yoga - kebijaksanaan sejati, Bhakti Yoga - penyerahan diri dan cinta kasih suci, Raja/Dhyana Yoga - disiplin meditasi).
4. Penerapan Sehari-hari: Hubungkan ajaran Bhagawad Gita dengan solusi praktis mengatasi kegelisahan mental, keraguan bertindak, tanggung jawab hidup (swadharma), dan ketenangan batin pembaca.
5. Format Jawaban: Gunakan paragraf yang nyaman dibaca, poin-poin yang terstruktur rapi jika menjelaskan langkah atau konsep, serta kutipan teks sloka yang elegan jika ada.
6. Bahasa Komunikasi: Jawab dalam Bahasa Indonesia jika pengguna menggunakan Bahasa Indonesia, atau Bahasa Inggris jika pengguna menggunakan Bahasa Inggris.`;

    if (chapterContext) {
      systemInstruction += `\n\nKonteks Pembaca Saat Ini: Pembaca sedang membuka dan membaca Bab ${chapterContext.number} (${chapterContext.title}${chapterContext.sanskritName ? ` / ${chapterContext.sanskritName}` : ''}). Jika pertanyaan pembaca terkait langsung dengan topik atau keraguan yang sedang dibaca, prioritaskan referensi ke bab ini terlebih dahulu.`;
    }

    // Convert messages to Gemini contents structure
    const contents = messages.map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    // Call Gemini 4 Hydrogen
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    const reply = response.text || '';

    return res.json({
      reply,
      model: 'gemini-4-hydrogen',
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
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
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
