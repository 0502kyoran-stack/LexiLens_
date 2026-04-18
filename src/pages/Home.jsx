// ========================================
// Home.jsx v3 - LexiLens ホーム画面
// ========================================
// ・初期タブ = オンボーディングで入力した学習テーマ（1つのみ）
// ・スキャン → AI分野判定 → 確認ダイアログ → 新タブ自動追加

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Camera, Upload, Check, X, Plus, Loader2,
  ChevronRight, AlertCircle, CheckCircle, Zap, BookOpen, TrendingUp,
  Crown, Sparkles,
} from 'lucide-react';
import { scanImage, saveWords } from '../api';
import { CharacterAvatar, SpeechBubble, getCharacterForDomain } from '../components/Characters';
import { AdBanner } from '../components/AdSpace';
import { useTheme } from '../App';

// ── スキャン後のAI分野確認ダイアログ ──────────────────
function ScanConfirmDialog({ detected, words, onConfirm, onClose, theme }) {
  const [phase, setPhase]       = useState('confirm'); // confirm | edit
  const [customLabel, setCustomLabel] = useState('');
  const isDark = theme === 'dark';

  const cardCls = isDark ? 'glass-chalk' : 'paper-card paper-card-round';

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

      <motion.div className={`${cardCls} w-full max-w-sm overflow-hidden`}
        initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}>

        {/* ヘッダー */}
        <div className="flex items-center justify-between p-5 pb-3">
          <h3 className="font-bold" style={{ color: 'var(--ink)' }}>AIが分析しました</h3>
          <button onClick={onClose} className="btn-stamp p-1.5 rounded-lg" style={{ color: 'var(--ink3)' }}>
            <X size={15}/>
          </button>
        </div>

        {phase === 'confirm' ? (
          <div className="px-5 pb-5">
            {/* 判定された分野 */}
            <div className="rounded-[12px_14px_13px_11px/11px_13px_14px_12px] p-4 mb-4"
              style={{
                background: isDark ? 'rgba(90,158,106,0.12)' : 'rgba(200,130,10,0.08)',
                border: `1px solid ${isDark ? 'rgba(90,158,106,0.3)' : 'rgba(200,130,10,0.25)'}`,
              }}>
              <p className="text-xs mb-1" style={{ color: 'var(--ink3)' }}>判定された分野</p>
              <p className="text-2xl font-black" style={{ color: 'var(--color-gold)' }}>
                {detected?.label || detected?.category || '不明'}
              </p>
              {detected?.reason && (
                <p className="text-xs mt-1" style={{ color: 'var(--ink2)' }}>{detected.reason}</p>
              )}
              {detected?.confidence && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: 'var(--border-c)' }}>
                    <div className="h-full rounded-full" style={{
                      width: `${Math.round(detected.confidence * 100)}%`,
                      background: 'var(--color-gold)',
                    }}/>
                  </div>
                  <span className="text-[10px] font-bold" style={{ color: 'var(--ink3)' }}>
                    {Math.round(detected.confidence * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* 抽出単語プレビュー */}
            <div className="mb-5">
              <p className="text-xs mb-2" style={{ color: 'var(--ink3)' }}>
                抽出した単語・フレーズ（{words.length}件）
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {words.slice(0, 24).map((w, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs font-medium rounded-[6px_7px_6px_5px/5px_6px_7px_6px]"
                    style={{ background: 'var(--surface2)', color: 'var(--ink2)', border: '1px solid var(--border-c)' }}>
                    {typeof w === 'string' ? w : w.word}
                  </span>
                ))}
                {words.length > 24 && <span className="text-xs" style={{ color: 'var(--ink3)' }}>+{words.length-24}</span>}
              </div>
            </div>

            {/* ボタン */}
            <div className="flex gap-3">
              <button onClick={() => setPhase('edit')}
                className="btn-stamp flex-1 py-3 text-sm font-semibold rounded-[10px_12px_11px_9px/9px_11px_12px_10px]"
                style={{ background: 'var(--surface2)', border: '1px solid var(--border-c)', color: 'var(--ink2)' }}>
                違う分野
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                className="btn-primary btn-stamp flex-1 py-3 text-sm flex items-center justify-center gap-1.5"
                onClick={() => onConfirm({
                  label: detected?.label || detected?.category,
                  key: `tab_${Date.now()}`,
                })}>
                <Check size={15}/> この分野で保存
              </motion.button>
            </div>
          </div>
        ) : (
          /* 分野を手入力 */
          <div className="px-5 pb-5">
            <p className="text-sm mb-4" style={{ color: 'var(--ink2)' }}>
              分野名を自由に入力してください
            </p>
            <input
              type="text"
              value={customLabel}
              onChange={e => setCustomLabel(e.target.value)}
              placeholder="例: 宅建、スペイン語、医療用語…"
              className="paper-input text-base mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => setPhase('confirm')}
                className="btn-stamp flex-1 py-3 text-sm rounded-[10px_12px_11px_9px/9px_11px_12px_10px]"
                style={{ background: 'var(--surface2)', border: '1px solid var(--border-c)', color: 'var(--ink2)' }}>
                ← 戻る
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                disabled={!customLabel.trim()}
                onClick={() => customLabel.trim() && onConfirm({ label: customLabel.trim(), key: `tab_${Date.now()}` })}
                className="btn-primary btn-stamp flex-1 py-3 text-sm flex items-center justify-center gap-1.5">
                <Check size={15}/> 確定
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

// ── アップグレード誘導ポップアップ ──────────────────
function UpgradePopup({ message, charId = 'leon', onClose }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(16px)' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="w-full max-w-xs text-center"
        initial={{ scale: 0.8, y: 40 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}>

        <div className="flex justify-center mb-4">
          <CharacterAvatar characterId={charId} size={64} animate/>
        </div>

        <div className="paper-card paper-card-round p-6">
          <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--ink2)' }}>{message}</p>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="btn-gold btn-stamp w-full py-4 text-base mb-3 flex items-center justify-center gap-2"
            onClick={() => alert('Stripe決済へ（実装予定）')}>
            <Crown size={16}/> プロの知恵をアンロック
          </motion.button>
          <button onClick={onClose} className="text-sm" style={{ color: 'var(--ink3)' }}>
            今は使わない
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ══════════════════════════════════════════
// メインコンポーネント
// ══════════════════════════════════════════
export default function HomePage({ plan = 'free', limits = null, subjects = [], onAddSubject }) {
  const { t, i18n } = useTranslation();
  const { theme }   = useTheme();
  const isDark      = theme === 'dark';
  const fileRef     = useRef(null);
  const cameraRef   = useRef(null);

  // アクティブタブ（初期: subjectsの最初）
  const [activeTabKey, setActiveTabKey] = useState(() => subjects[0]?.key || null);
  const [scanning, setScanning]         = useState(false);
  const [scanResult, setScanResult]     = useState(null);
  const [showDialog, setShowDialog]     = useState(false);
  const [showUpgrade, setShowUpgrade]   = useState(false);
  const [upgradeMsg, setUpgradeMsg]     = useState('');
  const [toast, setToast]               = useState(null);
  const [savedCount, setSavedCount]     = useState(0);

  const activeSubject = subjects.find(s => s.key === activeTabKey) || subjects[0];

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ── ファイル処理（スキャン） ──
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setScanning(true);

    try {
      const result = await scanImage(file, i18n.language || 'ja');
      if (result.success) {
        setScanResult(result);
        setShowDialog(true);
      } else {
        showToast('スキャンに失敗しました', 'error');
      }
    } catch (err) {
      if (err.status === 403) {
        setUpgradeMsg(err.upgrade_message || `今月のスキャン上限に達しました。Standardプランなら無制限！`);
        setShowUpgrade(true);
      } else {
        // バックエンド未接続時: デモ動作
        const demoResult = {
          success: true,
          filtered_words: ['evidence', 'statutory', 'obligation', 'clause', 'jurisdiction'],
          detected_category: {
            label: activeSubject?.label || '英語',
            category: 'english',
            confidence: 0.82,
            reason: 'スキャンしたテキストから法律・英語系の語彙を検出しました',
          },
        };
        setScanResult(demoResult);
        setShowDialog(true);
      }
    } finally {
      setScanning(false);
    }
  };

  // ── 分野確定 → タブ追加 → 単語保存 ──
  const handleConfirm = async ({ label, key }) => {
    setShowDialog(false);
    if (!scanResult) return;

    const words = scanResult.filtered_words || scanResult.raw_words || [];
    const isNew = !subjects.find(s => s.label === label);

    // 新分野なら追加
    if (isNew) {
      const newSubject = { key, label, createdAt: new Date().toISOString() };
      onAddSubject?.(newSubject);
      setActiveTabKey(key);
    } else {
      const existing = subjects.find(s => s.label === label);
      if (existing) setActiveTabKey(existing.key);
    }

    // 単語を保存
    try {
      const wordList = words.map(w => typeof w === 'string' ? w : w.word);
      const res = await saveWords(wordList, label, i18n.language || 'ja');
      setSavedCount(c => c + (res.added || wordList.length));
      showToast(`${res.added || wordList.length}個の単語を保存しました ✓`);
    } catch (err) {
      if (err.status === 403) {
        setUpgradeMsg(err.upgrade_message || '単語の保存上限に達しました');
        setShowUpgrade(true);
      } else {
        // デモ: 保存成功とみなす
        const count = words.length;
        setSavedCount(c => c + count);
        showToast(`${count}個の単語を保存しました（デモ）✓`);
      }
    }
    setScanResult(null);
  };

  const cardCls = isDark ? 'glass-chalk' : 'paper-card';

  return (
    <div className="p-4 pb-8 lg:p-8 max-w-xl mx-auto">

      {/* ── ヘッダー ── */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-black mb-0.5" style={{ color: 'var(--ink)' }}>
          {activeSubject?.label
            ? <><span className="hand-underline" style={{ color: 'var(--color-gold)' }}>{activeSubject.label}</span> を学ぼう</>
            : 'スキャンして始めよう'}
        </h1>
        <p className="text-xs" style={{ color: 'var(--ink3)' }}>
          写真を撮るだけでAIが語彙を抽出・解説します
        </p>
      </motion.div>

      {/* ── 動的タブ ── */}
      {subjects.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }} className="mb-5">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide items-center">
            {subjects.map(s => (
              <motion.button key={s.key}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                onClick={() => setActiveTabKey(s.key)}
                className="btn-stamp shrink-0 px-4 py-2 text-sm font-semibold"
                style={{
                  background: activeTabKey === s.key
                    ? (isDark ? 'rgba(90,158,106,0.22)' : 'rgba(200,130,10,0.18)')
                    : 'transparent',
                  border: `1.5px solid ${activeTabKey === s.key
                    ? (isDark ? 'rgba(90,158,106,0.5)' : 'rgba(200,130,10,0.45)')
                    : 'var(--border-c)'}`,
                  color: activeTabKey === s.key ? 'var(--color-gold)' : 'var(--ink3)',
                  borderRadius: '10px 12px 11px 9px / 9px 11px 12px 10px',
                }}>
                {s.label}
              </motion.button>
            ))}

            {/* 新しいテーマを追加ボタン */}
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => {
                const label = prompt('新しい学習テーマ名を入力してください\n例: スペイン語、簿記…');
                if (label?.trim()) {
                  const newSubject = { key: `tab_${Date.now()}`, label: label.trim(), createdAt: new Date().toISOString() };
                  onAddSubject?.(newSubject);
                  setActiveTabKey(newSubject.key);
                }
              }}
              className="btn-stamp shrink-0 flex items-center gap-1 px-3 py-2 text-xs"
              style={{
                background: 'transparent',
                border: '1.5px dashed var(--border-c)',
                color: 'var(--ink3)',
                borderRadius: '10px 12px 11px 9px / 9px 11px 12px 10px',
              }}>
              <Plus size={13}/> 追加
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* ── メインスキャンカード ── */}
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.12 }} className="mb-5">

        <div className={`${cardCls} p-7 lg:p-10 text-center relative overflow-hidden`}>
          {/* 装飾の薄いグリッド模様 */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(var(--grid-c) 1px, transparent 1px), linear-gradient(90deg, var(--grid-c) 1px, transparent 1px)`,
              backgroundSize: '20px 20px',
            }}/>

          <div className="relative z-10">
            {/* スキャンアイコン */}
            <motion.div
              animate={{ y: [0,-7,0], rotate: [0,2,-2,0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="mx-auto w-18 h-18 mb-5 inline-flex items-center justify-center"
              style={{ width: 72, height: 72 }}
            >
              <svg viewBox="0 0 72 72" width="72" height="72">
                <defs>
                  <linearGradient id="scan-g" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--color-clay)"/>
                    <stop offset="100%" stopColor="var(--color-gold)"/>
                  </linearGradient>
                </defs>
                {/* カメラ絞り羽モチーフ（スキャンカード用） */}
                <rect x="4" y="4" width="64" height="64" rx="16" rx-values="14 16 15 13 / 13 15 16 14"
                  fill={isDark ? 'rgba(32,40,30,0.8)' : 'rgba(245,240,232,0.9)'}
                  stroke="url(#scan-g)" strokeWidth="1.5"/>
                <g transform="translate(36,36)">
                  {[0,60,120,180,240,300].map(d => (
                    <path key={d}
                      d="M0.5,-14 C4,-11 6,-5 4.5,0 C3,5 -0.5,9 -3,7.5 C-5,6 -4.5,-0.5 -3,-7 C-1,-13 -3.5,-17 0.5,-14Z"
                      fill="none" stroke="url(#scan-g)" strokeWidth="1.2"
                      transform={`rotate(${d})`} opacity={scanning ? 0.5 : 0.9}/>
                  ))}
                  {scanning
                    ? <circle r="8" fill="none" stroke="url(#scan-g)" strokeWidth="1.5" strokeDasharray="20 8" className="origin-center animate-spin"/>
                    : <circle r="5" fill="none" stroke="url(#scan-g)" strokeWidth="1"/>}
                  {!scanning && <circle cx="0" cy="0" r="2" fill="var(--color-gold)"/>}
                </g>
              </svg>
            </motion.div>

            <h2 className="text-lg font-bold mb-1.5" style={{ color: 'var(--ink)' }}>
              {scanning ? 'AIが解析中...' : activeSubject ? `${activeSubject.label}をスキャン` : '写真をスキャン'}
            </h2>
            <p className="text-sm mb-6" style={{ color: 'var(--ink3)' }}>
              {scanning
                ? 'Gemini AIがテキストと分野を判定しています'
                : 'テキスト・フレーズが含まれた画像を選んでください'}
            </p>

            {/* アクションボタン */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-xs mx-auto">
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                onClick={() => cameraRef.current?.click()}
                disabled={scanning}
                className="btn-primary btn-stamp flex-1 flex items-center justify-center gap-2 py-3.5 text-sm">
                {scanning ? <Loader2 size={18} className="animate-spin"/> : <Camera size={18}/>}
                カメラ
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                onClick={() => fileRef.current?.click()}
                disabled={scanning}
                className="btn-stamp flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold"
                style={{
                  background: 'var(--surface2)', border: '1px solid var(--border-c)', color: 'var(--ink)',
                  borderRadius: '12px 14px 13px 11px / 11px 13px 14px 12px',
                }}>
                <Upload size={18}/> アップロード
              </motion.button>
            </div>

            {limits?.usage?.scans?.max > 0 && (
              <p className="mt-3 text-[10px]" style={{ color: 'var(--ink3)' }}>
                {limits.usage.scans.max === -1 ? '✦ スキャン回数: 無制限'
                  : `残り ${Math.max(0, limits.usage.scans.max - limits.usage.scans.used)} / ${limits.usage.scans.max} 回`}
              </p>
            )}
          </div>
        </div>

        <input ref={fileRef}   type="file" accept="image/*"                onChange={handleFile} className="hidden"/>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleFile} className="hidden"/>
      </motion.div>

      {/* ── キャラクターのセリフ ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }} className="mb-5">
        <SpeechBubble
          characterId="maya"
          text={activeSubject
            ? `「${activeSubject.label}」を選んだんですね！写真を撮ってAIに分析させましょう✨`
            : '学習テーマを選んでスキャンしてみよう！AIが最適な解説を自動生成します✨'}
          theme={theme}
        />
      </motion.div>

      {/* ── 統計カード ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="grid grid-cols-3 gap-3 mb-4">
        {[
          { icon: <BookOpen size={16}/>, value: limits?.usage?.words?.used ?? savedCount, label: '単語' },
          { icon: <Zap size={16}/>, value: limits?.usage?.scans?.used ?? 0, label: 'スキャン' },
          { icon: <TrendingUp size={16}/>, value: subjects.length, label: 'テーマ' },
        ].map((item, i) => (
          <div key={i} className={`${cardCls} p-4 text-center`}>
            <div className="flex justify-center mb-1.5" style={{ color: 'var(--color-gold)' }}>{item.icon}</div>
            <p className="text-xl font-black" style={{ color: 'var(--ink)' }}>{item.value}</p>
            <p className="text-[10px]" style={{ color: 'var(--ink3)' }}>{item.label}</p>
          </div>
        ))}
      </motion.div>

      {/* 広告バナー（FREE） */}
      <AdBanner plan={plan}/>

      {/* ── ダイアログ類 ── */}
      <AnimatePresence>
        {showDialog && scanResult && (
          <ScanConfirmDialog
            detected={scanResult.detected_category}
            words={scanResult.filtered_words || scanResult.raw_words || []}
            onConfirm={handleConfirm}
            onClose={() => setShowDialog(false)}
            theme={theme}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showUpgrade && (
          <UpgradePopup
            message={upgradeMsg}
            charId="leon"
            onClose={() => setShowUpgrade(false)}
          />
        )}
      </AnimatePresence>

      {/* トースト */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-24 left-1/2 z-50 flex items-center gap-2 px-5 py-3 text-sm font-semibold"
            style={{
              background: toast.type === 'error'
                ? (isDark ? 'rgba(176,80,96,0.95)' : 'rgba(220,60,60,0.92)')
                : (isDark ? 'rgba(90,158,106,0.95)' : 'rgba(51,122,77,0.92)'),
              color: '#fff', borderRadius: '12px 14px 13px 11px / 11px 13px 14px 12px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              backdropFilter: 'blur(12px)',
            }}>
            {toast.type === 'error' ? <AlertCircle size={15}/> : <CheckCircle size={15}/>}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
