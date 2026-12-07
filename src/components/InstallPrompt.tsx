/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { Language } from '../services/gitaApi';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallPromptProps {
  currentLang: Language;
}

export const InstallPrompt: React.FC<InstallPromptProps> = ({ currentLang }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Show banner if not dismissed previously in this session
      const dismissed = sessionStorage.getItem('pujashanti_install_dismissed');
      if (!dismissed) {
        setShowBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    if (choiceResult.outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    setDeferredPrompt(null);
    setShowBanner(false);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    sessionStorage.setItem('pujashanti_install_dismissed', 'true');
  };

  if (!showBanner) return null;

  return (
    <aside aria-label="Install App" className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-40 bg-white dark:bg-[#111827] border border-emerald-500/30 rounded-2xl shadow-2xl p-4 flex items-center gap-3.5 animate-in slide-in-from-bottom-5 duration-300">
      <div className="w-11 h-11 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 flex items-center justify-center shrink-0 text-[#059669] dark:text-emerald-400">
        <Download className="w-5 h-5 animate-bounce" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
          {currentLang === 'id' ? 'Pasang Aplikasi Pujashanti' : 'Install Pujashanti App'}
        </h4>
        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
          {currentLang === 'id'
            ? 'Akses cepat Bhagawad Gita offline dari layar beranda Anda.'
            : 'Quick offline access to Bhagavad Gita from your home screen.'}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleInstallClick}
          className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs shadow transition-colors"
        >
          {currentLang === 'id' ? 'Pasang' : 'Install'}
        </button>
        <button
          onClick={handleDismiss}
          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
