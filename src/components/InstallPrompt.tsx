/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Language } from '../services/gitaApi';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform?: string }>;
}

interface InstallPromptProps {
  currentLang: Language;
}

export const InstallPrompt: React.FC<InstallPromptProps> = ({ currentLang }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const dismissed = sessionStorage.getItem('pujashanti_install_dismissed');
    if (isIOSDevice && !dismissed) {
      setShowBanner(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!sessionStorage.getItem('pujashanti_install_dismissed')) {
        setShowBanner(true);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowBanner(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS && !deferredPrompt) {
      setShowIOSGuide(true);
      return;
    }
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    if (choiceResult.outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
    setShowBanner(false);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    setShowIOSGuide(false);
    sessionStorage.setItem('pujashanti_install_dismissed', 'true');
  };

  if (isInstalled || !showBanner) return null;

  return (
    <>
      <aside
        aria-label="Install App"
        className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-40 bg-white dark:bg-[#111827] border border-emerald-500/30 rounded-2xl shadow-2xl p-3.5 flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300"
      >
        <img
          src="/pwa-192x192.png"
          alt="Ikon Aplikasi Bhagawad Gita Online"
          width="44"
          height="44"
          className="w-11 h-11 rounded-xl border border-emerald-500/30 object-contain p-0.5 shrink-0 bg-white"
        />

        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
            {currentLang === 'id' ? 'Pasang Bhagawad Gita' : 'Install Bhagavad Gita'}
          </h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-tight">
            {currentLang === 'id'
              ? 'Akses cepat kitab suci langsung dari layar utama.'
              : 'Quick access to scripture from your home screen.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs shadow transition-colors"
          >
            {isIOS && !deferredPrompt ? (
              <Share className="w-3.5 h-3.5" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{currentLang === 'id' ? 'Pasang' : 'Install'}</span>
          </button>
          <button
            onClick={handleDismiss}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
            title={currentLang === 'id' ? 'Tutup' : 'Close'}
            aria-label={currentLang === 'id' ? 'Tutup banner pasang aplikasi' : 'Dismiss install banner'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111827] border border-emerald-500/30 p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
              <img
                src="/pwa-192x192.png"
                alt="Ikon Aplikasi Bhagawad Gita Online"
                width="44"
                height="44"
                className="w-11 h-11 rounded-xl border border-emerald-500/30 object-contain p-0.5 shrink-0 bg-white"
              />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {currentLang === 'id' ? 'Pasang di iPhone / iPad' : 'Install on iPhone / iPad'}
                </h3>
                <p className="text-xs text-[#059669] dark:text-emerald-400 font-medium">
                  Safari Home Screen
                </p>
              </div>
            </div>

            <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside leading-relaxed">
              <li>
                {currentLang === 'id'
                  ? 'Ketuk tombol Bagikan (Share) di bilah alat Safari.'
                  : 'Tap the Share button in the Safari toolbar.'}
              </li>
              <li>
                {currentLang === 'id'
                  ? 'Gulir ke bawah lalu pilih "Tambahkan ke Layar Utama" (Add to Home Screen).'
                  : 'Scroll down and tap "Add to Home Screen".'}
              </li>
            </ol>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#059669] hover:bg-[#047857] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors"
            >
              {currentLang === 'id' ? 'Mengerti' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
