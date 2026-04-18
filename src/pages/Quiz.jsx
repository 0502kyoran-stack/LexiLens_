// ========================================
// Quiz.jsx - LexiLens クイズ画面
// ========================================
// FREE: 1日3回まで / コンボ演出 / キャラクターUpgradeポップアップ

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Crown, Flame, ChevronRight, Check, X, Zap, Trophy } from 'lucide-react';
import { CharacterAvatar, SpeechBubble } from '../components/Characters';
import { AdInterstitial } from '../components/AdSpace';
import { getWords, submitQuizResult } from '../api';

// 1日の最大クイズ回数（フロント側チェック）
const FREE_DAILY_LIMIT = 3;

// ダミー問題（バックエンド繋がってない場合のフォールバック）
const DEMO_QUESTIONS = [
  { id: 1, word: 'ephemeral',  choices: ['一時的な', '永遠の', '巨大な', '微細な'],   answer: 0 },
  { id: 2, word: 'eloquent',   choices: ['雄弁な', '無口な', '怠惰な', '勤勉な'],    answer: 0 },
  { id: 3, word: 'serendipity',choices: ['幸運な偶然', '深い悲しみ', '強い意志', '明確な目標'], answer: 0 },
  { id: 4, word: 'meticulous', choices: ['大雑把な', '几帳面な', '華やかな', '暗い'],  answer: 1 },
  { id: 5, word: 'tenacious',  choices: ['怠け者の', '残酷な', '粘り強い', '臆病な'],  answer: 2 },
];

// ---- プラン制限チェック ----
function getTodayQuizCount() {
  const today = new Date().toISOString().split('T')[0];
  const data  = JSON.parse(localStorage.getItem('lexilens-quiz') || '{}');
  if (data.date !== today) return 0;
  return data.count || 0;
}
function incrementTodayQuizCount() {
  const today = new Date().toISOString().split('T')[0];
  const prev  = JSON.parse(localStorage.getItem('lexilens-quiz') || '{}');
  const count = prev.date === today ? (prev.count || 0) + 1 : 1;
  localStorage.setItem('lexilens-quiz', JSON.stringify({ date: today, count }));
  return count;
}

// ---- コンボインジケーター ----
function ComboIndicator({ combo }) {
  if (combo < 2) return null;
  const labels = ['', '', '🔥 コンボ!', '⚡ 3連続!', '💥 4連続!!', '🌟 5連続!!!'];
  const label  = labels[Math.min(combo, labels.length - 1)] || `🎯 ${combo}連続!!!`;

  return (
    <motion.div key={combo} className="combo-pop text-center mb-4">
      <span className="text-2xl font-black" style={{ color: '#f59e0b', textShadow: '0 0 20px rgba(245,158,11,0.5)' }}>
        {label}
      </span>
    </motion.div>
  );
}

// ---- 選択肢ボタン ----
function ChoiceButton({ choice, index, onClick, state }) {
  const stateStyle = {
    idle:    { background: 'rgba(22,22,50,0.7)', border: '1px solid rgba(120,120,180,0.15)', color: '#9da0b8' },
    correct: { background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.5)', color: '#34d399' },
    wrong:   { background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',  color: '#f87171' },
    dim:     { background: 'rgba(10,10,22,0.4)',   border: '1px solid rgba(120,120,180,0.08)', color: '#3a3a60'  },
  }[state] || {};

  return (
    <motion.button
      whileHover={state === 'idle' ? { scale: 1.02, x: 4 } : {}}
      whileTap={state === 'idle' ? { scale: 0.98 } : {}}
      onClick={() => state === 'idle' && onClick(index)}
      className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-medium text-left transition-all"
      style={stateStyle}
    >
      <span className="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold"
        style={{
          background: state === 'correct' ? 'rgba(16,185,129,0.3)'
            : state === 'wrong' ? 'rgba(239,68,68,0.25)' : 'rgba(42,42,80,0.7)',
        }}>
        {state === 'correct' ? <Check size={14}/> : state === 'wrong' ? <X size={14}/> : String.fromCharCode(65 + index)}
      </span>
      {choice}
    </motion.button>
  );
}

// ========================================
// メインコンポーネント
// ========================================
export default function QuizPage({ plan = 'free' }) {
  const [phase, setPhase]           = useState('ready');   // ready | quiz | result | limit | interstitial
  const [questions, setQuestions]   = useState(DEMO_QUESTIONS);
  const [current, setCurrent]       = useState(0);
  const [selected, setSelected]     = useState(null);
  const [combo, setCombo]           = useState(0);
  const [score, setScore]           = useState(0);
  const [answers, setAnswers]       = useState([]);
  const [todayCount, setTodayCount] = useState(getTodayQuizCount);
  const [showAd, setShowAd]         = useState(false);

  const isLimited = plan === 'free' && todayCount >= FREE_DAILY_LIMIT;
  const q = questions[current];

  // クイズ開始
  const startQuiz = useCallback(async () => {
    if (isLimited) { setPhase('limit'); return; }

    setPhase('quiz');
    setCurrent(0);
    setSelected(null);
    setCombo(0);
    setScore(0);
    setAnswers([]);

    // バックエンドから単語を取得（失敗時はデモ問題）
    try {
      const res = await getWords();
      if (res.words && res.words.length >= 4) {
        // 実際の単語でクイズ生成（簡易実装）
        // TODO: バックエンドに4択生成APIを追加
      }
    } catch { /* fallthrough: デモ問題を使う */ }
  }, [isLimited]);

  // 選択肢を選ぶ
  const handleSelect = useCallback(async (index) => {
    if (selected !== null) return;
    setSelected(index);

    const isCorrect = index === q.answer;
    const newCombo  = isCorrect ? combo + 1 : 0;
    const newScore  = isCorrect ? score + (1 + Math.floor(combo / 2)) : score;

    setCombo(newCombo);
    setScore(newScore);
    setAnswers(prev => [...prev, { word: q.word, correct: isCorrect, selected: index, answer: q.answer }]);

    // バックエンドに結果送信（エラー無視）
    try { await submitQuizResult(q.id, 'multiple_choice', isCorrect); } catch {}

    // 1.5秒後に次へ
    setTimeout(() => {
      if (current + 1 >= questions.length) {
        // 全問終了
        const count = incrementTodayQuizCount();
        setTodayCount(count);

        if (plan === 'free') {
          setShowAd(true);
        } else {
          setPhase('result');
        }
      } else {
        setCurrent(c => c + 1);
        setSelected(null);
      }
    }, 1500);
  }, [selected, q, combo, score, current, questions.length, plan]);

  const handleAdClose = () => {
    setShowAd(false);
    setPhase('result');
  };

  // --- 制限到達画面 ---
  if (phase === 'limit' || (phase === 'ready' && isLimited)) {
    const remaining = Math.ceil((new Date().setHours(24,0,0,0) - Date.now()) / 1000 / 60 / 60);
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6">
        <motion.div className="w-full max-w-sm text-center"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          <CharacterAvatar characterId="leon" size={72} animate className="mx-auto mb-5"/>

          <div className="rounded-3xl p-6 mb-6"
            style={{ background: 'rgba(13,13,26,0.8)', border: '1px solid rgba(120,120,180,0.12)' }}>
            <div className="text-4xl mb-3">⏰</div>
            <h2 className="text-xl font-bold text-text-primary mb-2">
              今日のクイズは終了！
            </h2>
            <p className="text-sm text-text-muted mb-1">
              FREEプランは1日{FREE_DAILY_LIMIT}回まで
            </p>
            <p className="text-xs text-text-muted">
              リセットまで約{remaining}時間
            </p>
          </div>

          <SpeechBubble characterId="leon"
            text="毎日コツコツが最強！明日も頑張ろう💪 でもStandardプランなら今日中に続けられるぞ🎯"
            className="mb-6"/>

          {/* アップグレードボタン */}
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="btn-gold w-full py-4 rounded-2xl text-base mb-3"
            onClick={() => alert('Stripe決済へ（実装予定）')}>
            <Crown className="inline mr-2" size={16}/>
            Standardにアップグレード
            <span className="block text-xs font-normal mt-0.5">月980円 / クイズ無制限</span>
          </motion.button>

          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => setPhase('ready')}
            className="text-sm text-text-muted hover:text-text-secondary">
            明日また来る
          </motion.button>
        </motion.div>

        {/* 全画面広告 */}
        <AnimatePresence>
          {showAd && <AdInterstitial plan={plan} onClose={handleAdClose}/>}
        </AnimatePresence>
      </div>
    );
  }

  // --- 待機画面 ---
  if (phase === 'ready') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6">
        <motion.div className="w-full max-w-sm text-center"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="text-7xl mb-6">🧠</motion.div>

          <h1 className="text-2xl font-black text-text-primary mb-2">4択クイズ</h1>
          <p className="text-sm text-text-muted mb-2">
            {questions.length}問 / コンボボーナス付き
          </p>

          {/* FREEプランの回数表示 */}
          {plan === 'free' && (
            <div className="flex items-center justify-center gap-1.5 mb-6">
              {Array.from({ length: FREE_DAILY_LIMIT }).map((_, i) => (
                <div key={i} className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{
                    background: i < todayCount ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)',
                    border: `1.5px solid ${i < todayCount ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)'}`,
                    color: i < todayCount ? '#f87171' : '#34d399',
                    fontSize: 12, fontWeight: 700
                  }}>
                  {i < todayCount ? '✓' : i + 1}
                </div>
              ))}
              <span className="text-xs text-text-muted ml-1">今日の残り: {FREE_DAILY_LIMIT - todayCount}回</span>
            </div>
          )}

          <SpeechBubble characterId="maya"
            text="単語を覚えたら、クイズで定着度を確認しよう！コンボを狙えばボーナス点も✨"
            className="justify-center mb-6"/>

          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={startQuiz}
            className="btn-primary w-full py-4 rounded-2xl text-base flex items-center justify-center gap-2">
            <Brain size={20}/>クイズを始める
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // --- クイズ中 ---
  if (phase === 'quiz' && q) {
    const progress = ((current) / questions.length) * 100;

    return (
      <div className="p-4 max-w-lg mx-auto">

        {/* プログレスバー + スコア */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1 h-1.5 rounded-full mr-4"
            style={{ background: 'rgba(42,42,80,0.6)' }}>
            <motion.div className="h-full rounded-full"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}/>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Zap size={14} style={{ color: '#f59e0b' }}/>
            <span className="text-sm font-bold text-text-primary">{score}</span>
          </div>
        </div>

        {/* 問題番号 */}
        <p className="text-xs text-text-muted mb-4 text-center">
          {current + 1} / {questions.length}
        </p>

        {/* コンボ演出 */}
        <ComboIndicator combo={combo}/>

        {/* 単語カード */}
        <motion.div key={current}
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          className="rounded-3xl p-8 text-center mb-6"
          style={{ background: 'rgba(13,13,26,0.85)', border: '1px solid rgba(120,120,180,0.12)' }}>

          <p className="text-xs text-text-muted mb-3 uppercase tracking-widest">
            日本語の意味は？
          </p>
          <h2 className="text-4xl font-black text-text-primary mb-1"
            style={{ letterSpacing: '-0.5px' }}>
            {q.word}
          </h2>

          {/* コンボアイコン */}
          {combo >= 2 && (
            <div className="flex justify-center mt-3">
              {Array.from({ length: Math.min(combo, 5) }).map((_, i) => (
                <Flame key={i} size={16} className="mx-0.5" style={{ color: '#f59e0b' }}/>
              ))}
            </div>
          )}
        </motion.div>

        {/* 選択肢 */}
        <div className="space-y-3">
          {q.choices.map((choice, i) => {
            let state = 'idle';
            if (selected !== null) {
              if (i === q.answer) state = 'correct';
              else if (i === selected && selected !== q.answer) state = 'wrong';
              else state = 'dim';
            }
            return (
              <ChoiceButton key={i} choice={choice} index={i}
                onClick={handleSelect} state={state}/>
            );
          })}
        </div>

        {/* 全画面広告（FREEの場合、ラウンドの区切りに） */}
        <AnimatePresence>
          {showAd && <AdInterstitial plan={plan} onClose={handleAdClose}/>}
        </AnimatePresence>
      </div>
    );
  }

  // --- 結果画面 ---
  if (phase === 'result') {
    const correct = answers.filter(a => a.correct).length;
    const pct     = Math.round((correct / questions.length) * 100);
    const rankChar = pct >= 80 ? 'pixel' : pct >= 50 ? 'maya' : 'leon';

    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6">
        <motion.div className="w-full max-w-sm"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          {/* トロフィー */}
          <motion.div className="text-center mb-6"
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}>
            <span className="text-6xl">{pct >= 80 ? '🏆' : pct >= 50 ? '🌟' : '💪'}</span>
          </motion.div>

          {/* スコアカード */}
          <div className="rounded-3xl p-6 mb-5 text-center"
            style={{ background: 'rgba(13,13,26,0.85)', border: '1px solid rgba(120,120,180,0.12)' }}>
            <p className="text-xs text-text-muted mb-2 uppercase tracking-widest">リザルト</p>
            <p className="text-6xl font-black mb-1"
              style={{ background: 'linear-gradient(135deg,#f5d060,#e8a020)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {pct}%
            </p>
            <p className="text-sm text-text-secondary">
              {correct} / {questions.length} 正解 ・ スコア {score}
            </p>
          </div>

          {/* キャラクターコメント */}
          <SpeechBubble characterId={rankChar}
            text={pct >= 80 ? '完璧！この調子で続けよう🏆 スコアは記録済みだ！'
              : pct >= 50 ? '良いペース！間違えた単語を重点的に復習しよう✨'
              : 'ドンマイ！間違いが一番の先生だ。また挑戦しよう💪'}
            className="mb-6"/>

          {/* ボタン */}
          <div className="flex gap-3">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={startQuiz} disabled={isLimited}
              className="flex-1 py-3.5 rounded-2xl text-sm font-bold"
              style={isLimited
                ? { background: 'rgba(26,26,50,0.5)', color: '#55556a' }
                : { background: 'linear-gradient(135deg,#7c3aed,#3b82f6)', color: '#fff' }}>
              {isLimited ? '今日は終了' : 'もう一度'}
            </motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setPhase('ready')}
              className="flex-1 py-3.5 rounded-2xl text-sm font-semibold text-text-secondary"
              style={{ background: 'rgba(26,26,50,0.5)', border: '1px solid rgba(120,120,180,0.12)' }}>
              ホームへ
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}
