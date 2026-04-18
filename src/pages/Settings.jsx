// ========================================
// Settings.jsx - 設定画面
// ========================================
// ・テーマ切り替え（ペーパー ↔ 黒板）
// ・通知 ON/OFF
// ・音声読み上げ ON/OFF
// ・オンボーディングリセット

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Bell, BellOff, Volume2, VolumeX, RotateCcw, Crown, ChevronRight } from 'lucide-react';
import { useTheme } from '../App';

// ── トグルスイッチ ──
function Toggle({ value, onChange, colorOn = 'var(--color-gold)', label, sub, icon: Icon }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-[8px_10px_9px_7px/7px_9px_10px_8px] flex items-center justify-center"
          style={{ background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', color: 'var(--ink3)' }}>
          <Icon size={17}/>
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{label}</p>
          {sub && <p className="text-[11px] mt-0.5" style={{ color: 'var(--ink3)' }}>{sub}</p>}
        </div>
      </div>

      <motion.button
        onClick={() => onChange(!value)}
        className="relative w-12 h-6 rounded-full transition-colors duration-300 btn-stamp"
        style={{ background: value ? colorOn : 'var(--border-c)' }}
      >
        <motion.div
          animate={{ x: value ? 24 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-0.5 w-5 h-5 rounded-full shadow-sm"
          style={{ background: '#fff' }}
        />
      </motion.button>
    </div>
  );
}

// ── テーマプレビューカード ──
function ThemeCard({ type, active, onClick }) {
  const isPaper = type === 'paper';
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="btn-stamp flex-1 p-3 text-left overflow-hidden"
      style={{
        background: isPaper ? '#f5f0e8' : '#1a2018',
        border: `2px solid ${active ? 'var(--color-gold)' : 'transparent'}`,
        borderRadius: '12px 14px 13px 11px / 11px 13px 14px 12px',
        boxShadow: active ? '0 0 0 2px var(--color-gold)' : '0 2px 8px rgba(0,0,0,0.1)',
      }}>
      {/* ミニプレビュー */}
      <div className="space-y-1 mb-2">
        {/* グリッド線 */}
        <div style={{
          height: 32, borderRadius: 6, position: 'relative', overflow: 'hidden',
          background: isPaper ? '#faf7f0' : '#202820',
          backgroundImage: isPaper
            ? 'linear-gradient(rgba(100,80,50,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(100,80,50,0.07) 1px, transparent 1px)'
            : 'linear-gradient(rgba(150,180,120,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(150,180,120,0.06) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}>
          <div className="absolute inset-2 space-y-1">
            <div className="h-1.5 rounded-full w-3/4" style={{ background: isPaper ? '#c8820a' : '#a8b898' }}/>
            <div className="h-1 rounded-full w-1/2" style={{ background: isPaper ? '#9c8060' : '#687858' }}/>
          </div>
        </div>
      </div>
      <p className="text-xs font-bold" style={{ color: isPaper ? '#2c2416' : '#e8ede0' }}>
        {isPaper ? '📄 ペーパー' : '🖊 黒板'}
      </p>
      {active && (
        <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-gold)' }}>✓ 使用中</p>
      )}
    </motion.button>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';

  const [notify, setNotify]   = useState(() => localStorage.getItem('lexilens-notify') !== 'false');
  const [tts, setTts]         = useState(() => localStorage.getItem('lexilens-tts')    !== 'false');
  const [showReset, setShowReset] = useState(false);

  const handleNotify = (v) => { setNotify(v); localStorage.setItem('lexilens-notify', v); };
  const handleTts    = (v) => { setTts(v);    localStorage.setItem('lexilens-tts',    v); };

  const handleReset = () => {
    ['lexilens-onboarded','lexilens-language','lexilens-subjects','lexilens-theme',
     'lexilens-notify','lexilens-tts','lexilens-quiz'].forEach(k => localStorage.removeItem(k));
    window.location.reload();
  };

  const cardCls = isDark ? 'glass-chalk' : 'paper-card';

  return (
    <div className="p-4 pb-8 lg:p-8 max-w-xl mx-auto">

      <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-black mb-6" style={{ color: 'var(--ink)' }}>
        設定
      </motion.h1>

      {/* ── テーマ ── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }} className={`${cardCls} p-5 mb-4`}>
        <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--ink3)' }}>
          カラーモード
        </h2>
        <div className="flex gap-3">
          <ThemeCard type="paper" active={theme === 'paper'} onClick={() => setTheme('paper')}/>
          <ThemeCard type="dark"  active={theme === 'dark'}  onClick={() => setTheme('dark')}/>
        </div>
      </motion.div>

      {/* ── 通知・音声 ── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }} className={`${cardCls} p-5 mb-4 space-y-5`}>
        <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--ink3)' }}>
          通知・サウンド
        </h2>
        <Toggle
          value={notify} onChange={handleNotify}
          icon={notify ? Bell : BellOff}
          label="学習リマインダー" sub="毎日19時に通知"/>
        <div style={{ height: 1, background: 'var(--border-c)' }}/>
        <Toggle
          value={tts} onChange={handleTts}
          icon={tts ? Volume2 : VolumeX}
          label="音声読み上げ" sub="単語タップ時に発音を再生"/>
      </motion.div>

      {/* ── プラン ── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }} className={`${cardCls} p-5 mb-4`}>
        <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--ink3)' }}>
          プラン
        </h2>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-bold" style={{ color: 'var(--ink)' }}>現在のプラン</p>
            <p className="text-sm" style={{ color: 'var(--ink3)' }}>FREEプラン</p>
          </div>
          <span className="text-xs px-2 py-1" style={{ background: 'var(--surface2)', color: 'var(--ink3)', borderRadius: '6px 7px 6px 5px' }}>FREE</span>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          className="btn-gold btn-stamp w-full py-3.5 text-sm flex items-center justify-center gap-2"
          onClick={() => alert('Stripe決済画面へ（実装予定）')}>
          <Crown size={15}/> Standardにアップグレード
          <ChevronRight size={14}/>
        </motion.button>
      </motion.div>

      {/* ── データリセット ── */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }} className={`${cardCls} p-5`}>
        <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--ink3)' }}>
          データ管理
        </h2>
        <button
          onClick={() => setShowReset(true)}
          className="btn-stamp flex items-center gap-2 text-sm"
          style={{ color: 'var(--color-rose)' }}>
          <RotateCcw size={15}/> オンボーディングをリセット
        </button>
      </motion.div>

      {/* リセット確認ダイアログ */}
      <AnimatePresence>
        {showReset && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className={`${cardCls} w-full max-w-xs p-6 text-center`}
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
              <p className="text-4xl mb-4">⚠️</p>
              <h3 className="font-bold mb-2" style={{ color: 'var(--ink)' }}>リセットしますか？</h3>
              <p className="text-sm mb-5" style={{ color: 'var(--ink3)' }}>
                すべての設定とタブが削除されます。<br/>単語データは残ります。
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowReset(false)}
                  className="btn-stamp flex-1 py-3 text-sm rounded-[10px_12px_11px_9px/9px_11px_12px_10px]"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--border-c)', color: 'var(--ink2)' }}>
                  キャンセル
                </button>
                <button onClick={handleReset}
                  className="btn-stamp flex-1 py-3 text-sm font-bold rounded-[10px_12px_11px_9px/9px_11px_12px_10px]"
                  style={{ background: 'rgba(176,80,96,0.15)', border: '1px solid rgba(176,80,96,0.4)', color: 'var(--color-rose)' }}>
                  リセット
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
