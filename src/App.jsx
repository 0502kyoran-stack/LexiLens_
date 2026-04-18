// ========================================
// App.jsx v3 - LexiLens メインレイアウト
// ========================================
// テーマ（paper / dark）管理、オンボーディング統合
import { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Home as HomeIcon, BookOpen, Brain, BarChart3,
  Settings, Flame, Menu, X, Crown,
} from 'lucide-react';

import Onboarding        from './components/Onboarding';
import InstallBanner     from './components/InstallBanner';
import HomePage          from './pages/Home';
import QuizPage          from './pages/Quiz';
import SettingsPage      from './pages/Settings';
import { updateStreak, getLimits } from './api';

// ── テーマコンテキスト ──
export const ThemeContext = createContext({ theme: 'paper', setTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

// ── ナビ ──
const NAV_ITEMS = [
  { path: '/',         icon: HomeIcon,  key: 'nav.home' },
  { path: '/words',    icon: BookOpen,  key: 'nav.wordList' },
  { path: '/quiz',     icon: Brain,     key: 'nav.quiz' },
  { path: '/stats',    icon: BarChart3, key: 'nav.stats' },
  { path: '/settings', icon: Settings,  key: 'nav.settings' },
];

// ── LexiLens ロゴコンポーネント ──
function Logo({ size = 28 }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <rect width="80" height="80" rx="18"
        fill={isDark ? 'rgba(28,38,26,0.9)' : 'rgba(245,240,232,0.95)'}
        stroke="rgba(200,130,10,0.35)" strokeWidth="1"/>
      <defs>
        <linearGradient id="lgo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0b030"/>
          <stop offset="100%" stopColor="#c8820a"/>
        </linearGradient>
      </defs>
      <g transform="translate(40,40)">
        {[0,60,120,180,240,300].map(d => (
          <path key={d}
            d="M0.5,-18 C5,-14.5 7.5,-6.5 5.5,0 C3.5,6 -1,11 -3.5,9.5 C-6,7.5 -5.5,-0.5 -3.5,-8.5 C-1.5,-16 -4,-21 0.5,-18Z"
            fill="none" stroke="url(#lgo)" strokeWidth="1"
            transform={`rotate(${d})`}/>
        ))}
        <circle r="5.5" fill="none" stroke="url(#lgo)" strokeWidth="0.8"/>
        <circle cx="0" cy="0" r="2" fill="#f0b030"/>
      </g>
    </svg>
  );
}

// ── プランバッジ ──
function PlanBadge({ plan }) {
  const map = {
    free:     { label: 'FREE',    bg: 'rgba(100,90,70,0.15)', color: 'var(--ink3)' },
    standard: { label: 'STD',     bg: 'rgba(74,122,176,0.2)', color: 'var(--color-slate)' },
    premium:  { label: 'PREMIUM', bg: 'rgba(200,130,10,0.2)', color: 'var(--color-gold)' },
  };
  const cfg = map[plan] || map.free;
  return (
    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold"
      style={{ background: cfg.bg, color: cfg.color, borderRadius: '6px 7px 6px 5px / 5px 6px 7px 6px' }}>
      {plan === 'premium' && <Crown size={8}/>}
      {cfg.label}
    </span>
  );
}

export default function App() {
  const { t, i18n } = useTranslation();
  const location     = useLocation();

  // テーマ
  const [theme, setTheme] = useState(() => localStorage.getItem('lexilens-theme') || 'paper');
  // オンボーディング
  const [onboarded, setOnboarded]   = useState(() => !!localStorage.getItem('lexilens-onboarded'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streak, setStreak]           = useState(0);
  const [streakMsg, setStreakMsg]     = useState('');
  const [plan, setPlan]               = useState('free');
  const [limits, setLimits]           = useState(null);
  // 学習テーマ（タブ情報）
  const [subjects, setSubjects] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem('lexilens-subjects') || '{}');
      return d.subjects || [];
    } catch { return []; }
  });

  // data-theme属性を body に反映
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lexilens-theme', theme);
  }, [theme]);

  // 起動時データ取得
  useEffect(() => {
    if (!onboarded) return;
    const savedLang = localStorage.getItem('lexilens-language') || 'ja';
    i18n.changeLanguage(savedLang);

    async function init() {
      try {
        const [sRes, lRes] = await Promise.allSettled([updateStreak(), getLimits()]);
        if (sRes.status === 'fulfilled') { setStreak(sRes.value.streak || 0); setStreakMsg(sRes.value.message || ''); }
        if (lRes.status === 'fulfilled') { setPlan(lRes.value.plan || 'free'); setLimits(lRes.value); }
      } catch { /* バックエンド未接続 */ }
    }
    init();
  }, [onboarded]);

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const handleOnboardingComplete = (data) => {
    i18n.changeLanguage(data.language);
    setSubjects(data.subjects || []);
    setOnboarded(true);
  };

  const addSubject = (newSubject) => {
    setSubjects(prev => {
      const next = [...prev, newSubject];
      const stored = JSON.parse(localStorage.getItem('lexilens-subjects') || '{}');
      localStorage.setItem('lexilens-subjects', JSON.stringify({ ...stored, subjects: next }));
      return next;
    });
  };

  // オンボーディング未完了
  if (!onboarded) {
    return (
      <ThemeContext.Provider value={{ theme, setTheme }}>
        <Onboarding onComplete={handleOnboardingComplete} theme={theme}/>
      </ThemeContext.Provider>
    );
  }

  const isDark = theme === 'dark';

  // サイドバーのスタイル
  const sidebarStyle = {
    background: isDark ? 'rgba(20,28,18,0.95)' : 'rgba(250,247,240,0.95)',
    borderRight: `1px solid var(--border-c)`,
    backdropFilter: 'blur(20px)',
  };
  const navActiveStyle = isDark
    ? { background: 'rgba(90,158,106,0.18)', border: '1px solid rgba(90,158,106,0.3)', color: 'var(--ink)' }
    : { background: 'rgba(200,130,10,0.1)', border: '1px solid rgba(200,130,10,0.3)', color: 'var(--ink)' };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>

      {/* PWAバナー */}
      <InstallBanner/>

      <div className="flex min-h-dvh" style={{ background: 'var(--bg)' }}>

        {/* ===== デスクトップサイドバー ===== */}
        <aside className="hidden lg:flex flex-col w-56 shrink-0" style={sidebarStyle}>
          {/* ロゴ */}
          <div className="px-5 pt-6 pb-4 flex items-center gap-2.5">
            <Logo size={32}/>
            <div>
              <h1 className="font-black text-sm" style={{ color: 'var(--color-gold)', letterSpacing: '-0.3px' }}>
                LexiLens
              </h1>
              <PlanBadge plan={plan}/>
            </div>
          </div>

          {/* ナビ */}
          <nav className="flex-1 px-3 space-y-0.5">
            {NAV_ITEMS.map(({ path, icon: Icon, key }) => (
              <NavLink key={path} to={path} end={path === '/'}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-all rounded-[10px_12px_11px_9px/9px_11px_12px_10px]"
                style={({ isActive }) => isActive ? navActiveStyle : { color: 'var(--ink3)' }}
              >
                <Icon size={16}/>{t(key)}
              </NavLink>
            ))}
          </nav>

          {/* ストリーク */}
          <div className="m-3 p-4 paper-card paper-card-sm">
            <div className="flex items-center gap-2">
              <Flame size={16} style={{ color: 'var(--color-clay)' }}/>
              <span className="text-xl font-black" style={{ color: 'var(--ink)' }}>{streak}</span>
              <span className="text-xs" style={{ color: 'var(--ink3)' }}>{t('home.days')}</span>
            </div>
            {streakMsg && <p className="text-[11px] mt-1" style={{ color: 'var(--ink3)' }}>{streakMsg}</p>}
          </div>
        </aside>

        {/* ===== モバイルサイドバー ===== */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden fixed inset-0 z-40"
                style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}/>
              <motion.aside
                initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                className="lg:hidden fixed left-0 top-0 bottom-0 w-64 z-50 flex flex-col safe-top"
                style={sidebarStyle}>
                <div className="px-4 pt-5 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2"><Logo size={28}/><h1 className="font-black text-sm" style={{ color: 'var(--color-gold)' }}>LexiLens</h1></div>
                  <button onClick={() => setSidebarOpen(false)} className="btn-stamp p-2 rounded-lg" style={{ color: 'var(--ink3)' }}>
                    <X size={18}/>
                  </button>
                </div>
                <nav className="flex-1 px-3 space-y-0.5">
                  {NAV_ITEMS.map(({ path, icon: Icon, key }) => (
                    <NavLink key={path} to={path} end={path === '/'}
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-all rounded-[10px_12px_11px_9px/9px_11px_12px_10px]"
                      style={({ isActive }) => isActive ? navActiveStyle : { color: 'var(--ink3)' }}>
                      <Icon size={16}/>{t(key)}
                    </NavLink>
                  ))}
                </nav>
                <div className="m-3 p-4 paper-card paper-card-sm safe-bottom">
                  <div className="flex items-center gap-2">
                    <Flame size={16} style={{ color: 'var(--color-clay)' }}/>
                    <span className="text-xl font-black" style={{ color: 'var(--ink)' }}>{streak}</span>
                    <span className="text-xs" style={{ color: 'var(--ink3)' }}>{t('home.days')}</span>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ===== メイン ===== */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* モバイルヘッダー */}
          <header className="lg:hidden sticky top-0 z-30 safe-top"
            style={{ background: isDark ? 'rgba(20,28,18,0.9)' : 'rgba(250,247,240,0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border-c)' }}>
            <div className="flex items-center justify-between px-4 py-3">
              <button onClick={() => setSidebarOpen(true)} className="btn-stamp p-2 rounded-xl" style={{ color: 'var(--ink3)' }}>
                <Menu size={20}/>
              </button>
              <div className="flex items-center gap-2">
                <Logo size={24}/>
                <span className="font-black text-sm" style={{ color: 'var(--color-gold)' }}>LexiLens</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 paper-card paper-card-sm">
                <Flame size={13} style={{ color: 'var(--color-clay)' }}/>
                <span className="text-sm font-bold" style={{ color: 'var(--ink)' }}>{streak}</span>
              </div>
            </div>
          </header>

          {/* ページコンテンツ */}
          <main className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="h-full">
                <Routes location={location}>
                  <Route path="/" element={
                    <HomePage plan={plan} limits={limits} subjects={subjects} onAddSubject={addSubject}/>
                  }/>
                  <Route path="/words"    element={<ComingSoon title={t('nav.wordList')} icon="📖"/>}/>
                  <Route path="/quiz"     element={<QuizPage plan={plan}/>}/>
                  <Route path="/stats"    element={<ComingSoon title={t('nav.stats')} icon="📊"/>}/>
                  <Route path="/settings" element={<SettingsPage/>}/>
                </Routes>
              </motion.div>
            </AnimatePresence>
          </main>

          {/* モバイルボトムナビ */}
          <nav className="lg:hidden sticky bottom-0 z-30 safe-bottom"
            style={{ background: isDark ? 'rgba(20,28,18,0.95)' : 'rgba(250,247,240,0.95)', backdropFilter: 'blur(16px)', borderTop: '1px solid var(--border-c)' }}>
            <div className="flex items-center justify-around py-2 px-1">
              {NAV_ITEMS.map(({ path, icon: Icon, key }) => (
                <NavLink key={path} to={path} end={path === '/'}
                  className="flex flex-col items-center gap-0.5 px-2 py-1.5 text-[10px] font-medium"
                  style={({ isActive }) => ({ color: isActive ? 'var(--color-gold)' : 'var(--ink3)' })}
                >
                  {({ isActive }) => (
                    <>
                      <div className="relative">
                        <Icon size={20}/>
                        {isActive && (
                          <motion.div layoutId="bnav"
                            className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                            style={{ background: 'var(--color-gold)' }}/>
                        )}
                      </div>
                      <span>{t(key)}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}

function ComingSoon({ title, icon }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8">
      <div className="text-5xl">{icon}</div>
      <h2 className="text-xl font-bold" style={{ color: 'var(--ink)' }}>{title}</h2>
      <p className="text-sm" style={{ color: 'var(--ink3)' }}>Coming Soon...</p>
    </div>
  );
}
