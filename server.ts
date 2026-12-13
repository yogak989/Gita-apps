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

    // Convert messages to Gemini contents structure
    const contents = messages.map((m) => ({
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
