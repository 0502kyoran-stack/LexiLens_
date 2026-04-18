// ========================================
// PWAインストール促進バナー
// ========================================
// ブラウザで開いている時のみ表示される。
// PWA（ホーム画面追加）済みなら非表示。
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function InstallBanner() {
  const { t } = useTranslation();
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // すでにPWAとして動作中なら表示しない
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    // 「後で」を押してから24時間経ってないなら非表示
    const dismissed = localStorage.getItem('pwa-banner-dismissed');
    if (dismissed && Date.now() - parseInt(dismissed) < 24 * 60 * 60 * 1000) return;

    // iOSチェック（Safari用の手動インストール案内）
    const iosCheck = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(iosCheck);

    // Android/デスクトップ: beforeinstallpromptイベントをキャプチャ
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // iOS: イベントがないので即バナー表示
    if (iosCheck) {
      setShowBanner(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === 'accepted') {
        setShowBanner(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-banner-dismissed', Date.now().toString());
    setShowBanner(false);
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="fixed top-0 left-0 right-0 z-50 safe-top"
        >
          <div className="mx-auto max-w-lg p-3">
            <div className="glass rounded-2xl p-4 flex items-center gap-3 shadow-lg">
              {/* アイコン */}
              <div className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple to-accent-cyan flex items-center justify-center">
                <Smartphone size={20} className="text-white" />
              </div>

              {/* テキスト */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary leading-tight">
                  {t('pwa.installTitle')}
                </p>
                {isIOS && (
                  <p className="text-xs text-text-muted mt-1">
                    {t('pwa.iosTip')}
                  </p>
                )}
              </div>

              {/* ボタン */}
              <div className="shrink-0 flex items-center gap-2">
                {!isIOS && (
                  <button
                    onClick={handleInstall}
                    className="btn-gradient px-4 py-2 rounded-xl text-sm flex items-center gap-1.5"
                  >
                    <Download size={14} />
                    {t('pwa.installButton')}
                  </button>
                )}
                <button
                  onClick={handleDismiss}
                  className="p-1.5 rounded-lg hover:bg-dark-500 transition-colors text-text-muted"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
