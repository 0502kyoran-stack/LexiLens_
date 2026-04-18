// ========================================
// AdSpace.jsx v2 - テーマ対応広告
// ========================================
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';

export function AdBanner({ plan }) {
  if (plan !== 'free') return null;
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
      <div className="mx-0 my-2 rounded-[10px_12px_11px_9px/9px_11px_12px_10px] overflow-hidden"
        style={{ border: '1px solid var(--border-c)', background: 'var(--surface)' }}>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px_10px_9px_7px/7px_9px_10px_8px] flex items-center justify-center text-xl"
              style={{ background: 'var(--surface2)' }}>📚</div>
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--ink2)' }}>スポンサー広告</p>
              <p className="text-[10px]" style={{ color: 'var(--ink3)' }}>英語学習の効率を10倍に</p>
            </div>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded font-bold" style={{ background: 'var(--surface2)', color: 'var(--ink3)' }}>
            AD
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function AdInterstitial({ plan, onClose }) {
  const [cd, setCd] = useState(5);

  useEffect(() => {
    if (plan !== 'free') { onClose(); return; }
    const t = setInterval(() => setCd(c => { if (c <= 1) { clearInterval(t); return 0; } return c - 1; }), 1000);
    return () => clearInterval(t);
  }, [plan, onClose]);

  if (plan !== 'free') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(20px)' }}>
      <div className="w-full max-w-sm">
        <div className="flex justify-end mb-3">
          <button onClick={cd === 0 ? onClose : undefined}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm"
            style={{
              background: cd === 0 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
              color: cd === 0 ? '#fff' : '#555',
              cursor: cd === 0 ? 'pointer' : 'not-allowed',
            }}>
            {cd > 0 ? `${cd}秒後にスキップ` : <><X size={13}/> 閉じる</>}
          </button>
        </div>
        <div className="paper-card paper-card-round p-6 text-center">
          <div className="text-5xl mb-4">📖</div>
          <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--ink)' }}>広告スペース</h3>
          <p className="text-sm mb-4" style={{ color: 'var(--ink3)' }}>ダミー広告（実装時に差し替え）</p>
          <div className="h-28 rounded-[10px_12px_11px_9px/9px_11px_12px_10px] flex items-center justify-center mb-4"
            style={{ background: 'var(--surface2)' }}>
            <p className="text-xs" style={{ color: 'var(--ink3)' }}>300×250 広告</p>
          </div>
          <div className="rounded-[10px_12px_11px_9px/9px_11px_12px_10px] p-4"
            style={{ background: 'rgba(200,130,10,0.1)', border: '1px solid rgba(200,130,10,0.2)' }}>
            <Sparkles size={14} className="inline mr-1.5" style={{ color: 'var(--color-gold)' }}/>
            <span className="text-sm font-semibold" style={{ color: 'var(--color-gold)' }}>
              Standardプランなら広告なし
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
