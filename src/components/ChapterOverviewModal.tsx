/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Sparkles, Compass, CheckCircle } from 'lucide-react';
import { ChapterItem, Language } from '../services/gitaApi';

interface ChapterOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapter: ChapterItem;
  currentLang: Language;
}

const CHAPTER_SUMMARIES_ID: Record<number, { coreQuestion: string; essence: string; keySloka: string }> = {
  1: {
    coreQuestion: 'Mengapa Arjuna mengalami keraguan dan kesedihan di padang Kurukshetra?',
    essence: 'Arjuna melihat sanak keluarga dan gurunya siap berperang. Rasa keterikatan duniawi dan ketakutan akan dosa melumpuhkan tekadnya sebagai ksatria penegak kebenaran (dharma).',
    keySloka: 'Sloka 1:47 — "Setelah berkata demikian di medan perang, Arjuna meletakkan busur dan anak panahnya, lalu duduk di atas keretanya dengan hati yang diliputi kesedihan."',
  },
  2: {
    coreQuestion: 'Apa hakikat sejati jiwa (Atman) dan hukum abadi kehidupan?',
    essence: 'Śrī Kṛṣṇa menguraikan bahwa Atman tidak pernah lahir dan tidak pernah mati. Tubuh hancur, namun jiwa kekal abadi. Kṛṣṇa mengajarkan ketetapan budi (Sthitaprajna).',
    keySloka: 'Sloka 2:47 — "Karmanye vadhikaraste ma phalesu kadacana — Hakmu hanya sebatas menjalankan kewajiban, bukan pada hasil perbuatanmu."',
  },
  3: {
    coreQuestion: 'Bagaimana bertindak di dunia tanpa terikat oleh karma?',
    essence: 'Menjalankan Karma Yoga: bertindak tulus sebagai persembahan yajna bagi kesejahteraan alam (lokasangraha) tanpa memikirkan pamrih pribadi.',
    keySloka: 'Sloka 3:19 — "Karena itu, laksanakanlah selalu kewajibanmu tanpa keterikatan."',
  },
  4: {
    coreQuestion: 'Bagaimana pengetahuan rohani membakar habis benih karma buruk?',
    essence: 'Śrī Kṛṣṇa mengungkapkan rahasia inkarnasi-Nya (Avatara) untuk menegakkan dharma di setiap zaman, serta api jnana (pengetahuan rohani) yang menyucikan segalanya.',
    keySloka: 'Sloka 4:7-8 — "Yada yada hi dharmasya glanir bhavati bharata... Untuk melindungi orang saleh dan memusnahkan kejahatan, Aku menjelma di setiap zaman."',
  },
  5: {
    coreQuestion: 'Manakah yang lebih unggul: meninggalkan duniawi atau bekerja tanpa pamrih?',
    essence: 'Pelepasan sejati (Sannyasa) bukan berarti melarikan diri ke hutan, melainkan membebaskan batin dari rasa keakuan dan kepemilikan saat bekerja di tengah masyarakat.',
    keySloka: 'Sloka 5:10 — "Bagaikan daun teratai yang tak basah oleh air, orang yang berbuat tanpa pamrih tak tersentuh oleh noda dosa."',
  },
  6: {
    coreQuestion: 'Bagaimana melatih pikiran agar tenang dan mencapai samadhi?',
    essence: 'Yoga meditasi (Dhyana): mengendalikan indria dan pikiran bagaikan pelita di tempat yang sunyi tanpa tiupan angin. Pikiran adalah kawan terbaik atau musuh terburuk.',
    keySloka: 'Sloka 6:5 — "Hendaklah seseorang mengangkat dirinya melalui pikirannya sendiri, jangan merendahkan dirinya."',
  },
  7: {
    coreQuestion: 'Bagaimana mengenal Tuhan dalam ciptaan alam semesta?',
    essence: 'Śrī Kṛṣṇa adalah rasa di dalam air, cahaya dalam matahari dan bulan, suku kata suci OM di dalam veda, dan kecerdasan orang-orang bijak.',
    keySloka: 'Sloka 7:7 — "Tidak ada yang lebih tinggi dari-Ku, wahai Arjuna. Segala sesuatu bertumpu pada-Ku laksana mutiara yang dirangkai pada seutas benang."',
  },
  8: {
    coreQuestion: 'Bagaimana keadaan batin pada saat ajal menjemput?',
    essence: 'Keadaan kesadaran seseorang saat meninggal dunia menentukan perjalanan selanjutnya. Siapa yang senantiasa mengingat Yang Maha Suci akan mencapai alam keabadian.',
    keySloka: 'Sloka 8:5 — "Siapa pun yang meninggalkan raganya sambil mengingat-Ku pada saat ajal, ia pasti mencapai keberadaan-Ku."',
  },
  9: {
    coreQuestion: 'Apa itu Raja Pengetahuan dan Rahasia Yang Maha Dalam?',
    essence: 'Ajaran pengabdian tulus (Bhakti): Tuhan menerima persembahan apa pun—sehelai daun, sekuntum bunga, setetes air, atau buah—asalkan dipersembahkan dengan cinta kasih murni.',
    keySloka: 'Sloka 9:26 — "Patram puspam phalam toyam... Sehelai daun, setangkai bunga, buah, atau air, jika dipersembahkan dengan cinta tulus, Aku terima."',
  },
  10: {
    coreQuestion: 'Di mana saja kemegahan Tuhan terpancar?',
    essence: 'Śrī Kṛṣṇa menguraikan vibhuti (keagungan-Nya): di antara benda bercahaya Ia adalah mentari, di antara gunung Ia adalah Meru, di antara sungai Ia adalah Gangga.',
    keySloka: 'Sloka 10:41 — "Ketahuilah bahwa apa pun yang memiliki keagungan, keindahan, dan kekuatan luar biasa berasal dari percikan kemuliaan-Ku."',
  },
  11: {
    coreQuestion: 'Seperti apakah Wujud Semesta (Viswarupa) Tuhan Yang Mahadahsyat?',
    essence: 'Arjuna dianugerahi mata batin Ilahi (divya-caksus) untuk menyaksikan seluruh alam semesta, masa lalu, masa kini, dan masa depan berputar di dalam diri Śrī Kṛṣṇa.',
    keySloka: 'Sloka 11:32 — "Kalo \'smi loka-ksaya-krt pravrddho — Aku adalah Sang Waktu yang maha perkasa, pemusnah segala dunia."',
  },
  12: {
    coreQuestion: 'Siapakah bhakta (pemuja) yang paling dikasihi Śrī Kṛṣṇa?',
    essence: 'Mereka yang tidak membenci makhluk apa pun, bersahabat, penuh belas kasih, bebas dari keakuan, sabar, dan menyerahkan budi pekertinya kepada Yang Maha Kuasa.',
    keySloka: 'Sloka 12:13 — "Bebas dari kedengkian, ramah terhadap semua makhluk, penuh welas asih, tanpa ego dan rasa memiliki, dialah yang sangat Kukasihi."',
  },
  13: {
    coreQuestion: 'Apa perbedaan antara tubuh (Ksetra) dan jiwa pengetahu (Ksetrajna)?',
    essence: 'Membedakan antara raga materi yang fana dengan kesadaran murni yang menyaksikan. Pemahaman ini melepaskan seseorang dari roda ilusi.',
    keySloka: 'Sloka 13:2 — "Ketahuilah raga ini sebagai ksetra (lapangan), dan dia yang menyadarinya disebut ksetrajna (pengetahu lapangan)."',
  },
  14: {
    coreQuestion: 'Bagaimana tiga sifat alam material (Sattva, Rajas, Tamas) mengikat jiwa?',
    essence: 'Sattva mengikat pada kebahagiaan dan pengetahuan; Rajas mengikat pada nafsu dan kesibukan; Tamas mengikat pada kemalasan dan kegelapan. Melampaui ketiganya (Gunatita) membawa kebebasan.',
    keySloka: 'Sloka 14:26 — "Siapa yang mengabdi kepada-Ku dengan bhakti yang tak tergoyahkan melampaui ketiga guna ini dan layak bersatu dengan Brahman."',
  },
  15: {
    coreQuestion: 'Apakah pohon Asvattha yang terbalik itu?',
    essence: 'Pohon kehidupan duniawi berakar di atas dan bercabang di bawah. Tebaslah pohon keterikatan ini dengan kapak ketidakterikatan. Kṛṣṇa adalah Purusottama, yang mengatasi yang fana dan abadi.',
    keySloka: 'Sloka 15:15 — "Aku bersemayam di dalam hati setiap insan; dari-Ku datang ingatan, pengetahuan, dan lenyapnya keraguan."',
  },
  16: {
    coreQuestion: 'Apa ciri manusia berjiwa dewata dan manusia berjiwa asura?',
    essence: 'Sifat dewata: kejujuran, ketakutan akan dosa, kedermawanan, ketenangan hati. Sifat asura: kesombongan, keangkuhan, kemurkaan, kekejaman, dan kebodohan.',
    keySloka: 'Sloka 16:21 — "Tiga pintu gerbang menuju neraka kehancuran jiwa adalah: hawa nafsu (kama), kemarahan (krodha), dan keserakahan (lobha)."',
  },
  17: {
    coreQuestion: 'Bagaimana makanan, sedekah, dan pertapaan dipengaruhi oleh tiga guna?',
    essence: 'Keyakinan manusia mencerminkan watak batiniahnya. Persembahan, tapa, dan amal yang dilakukan tanpa pamrih bernilai Sattvika. Suku kata "OM TAT SAT" menyucikan segala amalan.',
    keySloka: 'Sloka 17:23 — "OM TAT SAT ditetapkan sebagai sebutan rangkap tiga untuk Brahman Yang Maha Esa."',
  },
  18: {
    coreQuestion: 'Apa kesimpulan akhir dari seluruh wejangan Bhagawad Gita?',
    essence: 'Penyempurnaan tertinggi: serahkanlah segala tugas dan kewajibanmu kepada Tuhan, berpasrahlah seutuhnya (Saranagati). Śrī Kṛṣṇa berjanji akan membebaskan hamba-Nya dari segala ketakutan.',
    keySloka: 'Sloka 18:66 — "Sarva-dharman parityajya mam ekam saranam vraja... Tinggalkanlah segala ragam ikatan, berserahlah hanya kepada-Ku. Aku akan membebaskanmu dari segala dosa, janganlah bersedih!"',
  },
};

export const ChapterOverviewModal: React.FC<ChapterOverviewModalProps> = ({
  isOpen,
  onClose,
  chapter,
  currentLang,
}) => {
  if (!isOpen) return null;

  const summary = CHAPTER_SUMMARIES_ID[chapter.number] || {
    coreQuestion: 'Ajaran inti kebijaksanaan hidup',
    essence: 'Penjelasan mendalam mengenai jalan dharma, karma, dan bhakti.',
    keySloka: 'Sloka pilihan Adhyaya ini mengajarkan keteguhan hati.',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 flex items-center justify-center animate-in fade-in duration-150">
      <div
        className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-xl bg-white dark:bg-[#111827] border border-emerald-500/30 rounded-2xl shadow-2xl p-6 sm:p-7 text-slate-900 dark:text-slate-100 z-10 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-emerald-500/20 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-[#059669] dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{currentLang === 'id' ? `Ringkasan Bab ${chapter.number}` : `Chapter ${chapter.number} Essence`}</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white">
              {chapter.sanskritName}
            </h3>
            <p className="text-sm text-[#059669] dark:text-emerald-400 font-medium mt-0.5">
              {currentLang === 'id' ? chapter.themeTitleId : chapter.themeTitleEn}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="mt-5 space-y-4">
          {/* Question / Context */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400 mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>{currentLang === 'id' ? 'Pertanyaan Pokok' : 'Core Inquiry'}</span>
            </div>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              {summary.coreQuestion}
            </p>
          </div>

          {/* Essence */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400 mb-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{currentLang === 'id' ? 'Intisari Ajaran' : 'Spiritual Essence'}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {summary.essence}
            </p>
          </div>

          {/* Key Verse Highlight */}
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
            <div className="text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400 mb-1.5">
              {currentLang === 'id' ? 'Sloka Kunci' : 'Key Sloka'}
            </div>
            <p className="text-xs sm:text-sm text-slate-800 dark:text-emerald-200 italic leading-relaxed font-serif">
              "{summary.keySloka}"
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-emerald-500/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-md"
          >
            {currentLang === 'id' ? 'Tutup & Lanjutkan Membaca' : 'Close & Continue Reading'}
          </button>
        </div>

      </div>
    </div>
  );
};
