// ========================================
// Onboarding.jsx v3 - スマートオンボーディング
// ========================================
// ステップ1: 母国語選択
// ステップ2: キャラクター挨拶（Maya→Leon→Pixel）
// ステップ3: 「何を学ぶ？」フリーテキスト入力
// → 入力された名前が最初のタブ名になる

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ArrowLeft, Sparkles, BookOpen } from 'lucide-react';

const LANGUAGES = [
  { code: 'ja', label: '日本語', flag: '🇯🇵', hello: 'こんにちは！' },
  { code: 'en', label: 'English',  flag: '🇺🇸', hello: 'Hello!' },
  { code: 'zh', label: '中文',     flag: '🇨🇳', hello: '你好！' },
  { code: 'es', label: 'Español',  flag: '🇪🇸', hello: '¡Hola!' },
];

// キャラクター（Characters.jsxから独立して定義）
const CHARS = [
  {
    id: 'maya', name: 'Maya', role: '語学メンター', emoji: '🦋',
    color: '#9b7fd4',
    say: {
      ja: '語源から覚えれば一生忘れない\n言葉の旅を一緒に始めよう✨',
      en: "Learning word roots makes it unforgettable\nLet's start our word journey together!",
      zh: '从词根学起，终生不忘\n让我们一起开始语言之旅✨',
      es: 'Aprende con raíces y nunca lo olvidarás\n¡Empecemos el viaje juntos!',
    }
  },
  {
    id: 'leon', name: 'Leon', role: '資格試験コーチ', emoji: '🎯',
    color: '#5a9e6a',
    say: {
      ja: '試験のツボは俺が全部教える\n一発合格を一緒に目指そう🎯',
      en: "I'll show you all the exam key points\nLet's aim for a first-try pass!",
      zh: '我来教你考试重点\n一起争取一次通过🎯',
      es: 'Te enseñaré todos los puntos clave del examen\n¡Apuntemos a aprobar al primer intento!',
    }
  },
  {
    id: 'pixel', name: 'Pixel', role: 'テクノロジー担当', emoji: '⚡',
    color: '#4a7ab0',
    say: {
      ja: 'IT用語から医療英語まで何でも来い\n知識を繋ぐのが得意なんだ⚡',
      en: "From IT terms to medical English, bring it on\nI'm great at connecting knowledge⚡",
      zh: '从IT术语到医学英语，什么都行\n我最擅长连接知识⚡',
      es: 'De términos IT a inglés médico, lo que sea\nSé conectar el conocimiento⚡',
    }
  },
];

// サンプル例（言語別）
const SUBJECT_EXAMPLES = {
  ja: ['宅建', '英語', '医療用語', 'スペイン語', 'TOEIC', 'プログラミング', '簿記'],
  en: ['Real Estate', 'Spanish', 'Medical English', 'IELTS', 'Python', 'Business English'],
  zh: ['房地产', '英语', '医学术语', '日语', 'IT用语', '会计'],
  es: ['Inglés', 'Japonés', 'Medicina', 'Derecho', 'Programación', 'Contabilidad'],
};

// オンボーディング完了後に保存するデータ構造
// { language, subjects: [{ key, label, createdAt }] }

export default function Onboarding({ onComplete, theme = 'paper' }) {
  const [step, setStep] = useState(0);        // 0:言語 1:キャラ挨拶 2:何を学ぶ
  const [charIdx, setCharIdx] = useState(0);
  const [lang, setLang] = useState(null);
  const [subject, setSubject] = useState('');
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef(null);

  const isDark   = theme === 'dark';
  const charSays = CHARS[charIdx]?.say?.[lang] || CHARS[charIdx]?.say?.ja || '';

  // -- 言語確定 --
  const handleLangSelect = (code) => {
    setLang(code);
  };
  const handleLangNext = () => {
    if (!lang) { triggerShake(); return; }
    setStep(1);
    setCharIdx(0);
  };

  // -- キャラ送り or 完了 --
  const handleCharNext = () => {
    if (charIdx < CHARS.length - 1) {
      setCharIdx(c => c + 1);
    } else {
      setStep(2);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  };

  // -- 学習テーマ確定 --
  const handleSubjectConfirm = () => {
    const trimmed = subject.trim();
    if (!trimmed) { triggerShake(); return; }

    const now = new Date().toISOString();
    const data = {
      language: lang,
      subjects: [{ key: `tab_${Date.now()}`, label: trimmed, createdAt: now }],
    };
    localStorage.setItem('lexilens-language', lang);
    localStorage.setItem('lexilens-onboarded', 'true');
    localStorage.setItem('lexilens-subjects', JSON.stringify(data));
    onComplete(data);
  };

  const triggerShake = () => {
    setShaking(true);
    setTimeout(() => setShaking(false), 500);
  };

  const examples = SUBJECT_EXAMPLES[lang] || SUBJECT_EXAMPLES.ja;

  // ── カード共通スタイル ──
  const cardCls = isDark
    ? 'glass-chalk'
    : 'paper-card paper-card-round';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 overflow-y-auto">

      {/* 背景 */}
      <div className="absolute inset-0 pointer-events-none">
        {isDark ? (
          <>
            <div style={{ position:'absolute', width:400, height:400, top:'-80px', left:'-80px',
              background:'radial-gradient(circle, rgba(90,158,106,0.15) 0%, transparent 70%)',
              borderRadius:'50%', filter:'blur(60px)' }}/>
            <div style={{ position:'absolute', width:350, height:350, bottom:'-60px', right:'-60px',
              background:'radial-gradient(circle, rgba(155,127,212,0.12) 0%, transparent 70%)',
              borderRadius:'50%', filter:'blur(60px)' }}/>
          </>
        ) : (
          <>
            <div style={{ position:'absolute', width:500, height:500, top:'-100px', right:'-100px',
              background:'radial-gradient(circle, rgba(200,130,10,0.08) 0%, transparent 70%)',
              borderRadius:'50%', filter:'blur(80px)' }}/>
            <div style={{ position:'absolute', width:400, height:400, bottom:'-80px', left:'-80px',
              background:'radial-gradient(circle, rgba(90,158,106,0.06) 0%, transparent 70%)',
              borderRadius:'50%', filter:'blur(80px)' }}/>
          </>
        )}
      </div>

      <div className="relative z-10 w-full max-w-sm py-4">
        <AnimatePresence mode="wait">

          {/* ══════════════════════════════
              ステップ0: 言語選択
              ══════════════════════════════ */}
          {step === 0 && (
            <motion.div key="lang"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            >
              {/* ロゴ */}
              <div className="text-center mb-8">
                <motion.div
                  animate={{ rotate: [0, 4, -4, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-block mb-4"
                >
                  <svg viewBox="0 0 80 80" width="72" height="72">
                    <rect width="80" height="80" rx="18"
                      fill={isDark ? 'rgba(28,38,26,0.9)' : 'rgba(245,240,232,0.9)'}
                      stroke={isDark ? 'rgba(200,130,10,0.4)' : 'rgba(150,100,30,0.3)'}
                      strokeWidth="1"/>
                    <defs>
                      <linearGradient id="ob-g" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f0b030"/>
                        <stop offset="100%" stopColor="#c8820a"/>
                      </linearGradient>
                    </defs>
                    <g transform="translate(40,40)">
                      {[0,60,120,180,240,300].map(d => (
                        <path key={d}
                          d="M0.5,-18 C5,-14.5 7.5,-6.5 5.5,0 C3.5,6 -1,11 -3.5,9.5 C-6,7.5 -5.5,-0.5 -3.5,-8.5 C-1.5,-16 -4,-21 0.5,-18Z"
                          fill="none" stroke="url(#ob-g)" strokeWidth="1"
                          transform={`rotate(${d})`}/>
                      ))}
                      <circle r="5.5" fill="none" stroke="url(#ob-g)" strokeWidth="0.8"/>
                      <circle r="2" fill="#f0b030"/>
                    </g>
                  </svg>
                </motion.div>

                <h1 className="text-3xl font-black mb-1"
                  style={{ color: 'var(--color-gold)', letterSpacing: '-0.5px' }}>
                  LexiLens
                </h1>
                <p className="text-sm" style={{ color: 'var(--ink3)' }}>AI Multilingual Learning</p>
              </div>

              {/* 言語選択 */}
              <div className={`${cardCls} p-5 mb-4`}>
                <p className="text-sm font-semibold mb-3" style={{ color: 'var(--ink2)' }}>
                  あなたの母国語 / Your native language
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {LANGUAGES.map(l => (
                    <motion.button key={l.code}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleLangSelect(l.code)}
                      className={`btn-stamp flex items-center gap-2.5 p-3 rounded-xl text-sm font-medium text-left transition-all`}
                      style={{
                        background: lang === l.code
                          ? (isDark ? 'rgba(90,158,106,0.25)' : 'rgba(200,130,10,0.12)')
                          : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'),
                        border: `1.5px solid ${lang === l.code
                          ? (isDark ? 'rgba(90,158,106,0.5)' : 'rgba(200,130,10,0.45)')
                          : 'var(--border-c)'}`,
                        color: 'var(--ink)',
                        borderRadius: '10px 12px 11px 9px / 9px 11px 12px 10px',
                      }}
                    >
                      <span className="text-2xl">{l.flag}</span>
                      <div>
                        <p className="font-semibold text-xs">{l.label}</p>
                        <p className="text-[10px]" style={{ color: 'var(--ink3)' }}>{l.hello}</p>
                      </div>
                      {lang === l.code && (
                        <span className="ml-auto text-xs" style={{ color: 'var(--color-sage)' }}>✓</span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={`btn-primary btn-stamp w-full py-4 text-base flex items-center justify-center gap-2 ${shaking ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}
                onClick={handleLangNext}
              >
                次へ <ChevronRight size={18}/>
              </motion.button>
            </motion.div>
          )}

          {/* ══════════════════════════════
              ステップ1: キャラクター挨拶
              ══════════════════════════════ */}
          {step === 1 && (
            <motion.div key={`char-${charIdx}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            >
              {/* 戻るボタン */}
              {charIdx === 0 && (
                <button onClick={() => setStep(0)} className="btn-stamp mb-4 flex items-center gap-1.5 text-sm"
                  style={{ color: 'var(--ink3)' }}>
                  <ArrowLeft size={14}/> 戻る
                </button>
              )}

              {/* キャラクター */}
              <div className="text-center mb-6">
                <motion.div
                  key={charIdx}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className="inline-block mb-4"
                >
                  <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto"
                    style={{
                      background: isDark
                        ? `radial-gradient(circle, ${CHARS[charIdx].color}25, ${CHARS[charIdx].color}08)`
                        : `radial-gradient(circle, ${CHARS[charIdx].color}18, ${CHARS[charIdx].color}05)`,
                      border: `2px solid ${CHARS[charIdx].color}40`,
                      boxShadow: `0 0 20px ${CHARS[charIdx].color}25`,
                    }}>
                    {CHARS[charIdx].emoji}
                  </div>
                </motion.div>

                <h2 className="text-xl font-black mb-0.5" style={{ color: 'var(--ink)' }}>
                  {CHARS[charIdx].name}
                </h2>
                <p className="text-xs" style={{ color: CHARS[charIdx].color }}>
                  {CHARS[charIdx].role}
                </p>
              </div>

              {/* セリフ */}
              <div className={`${cardCls} p-5 mb-6`}>
                <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--ink2)' }}>
                  {charSays}
                </p>
              </div>

              {/* インジケーター */}
              <div className="flex justify-center gap-2 mb-5">
                {CHARS.map((c, i) => (
                  <div key={i} className="w-2 h-2 rounded-full transition-all"
                    style={{
                      background: i < charIdx ? c.color : i === charIdx ? c.color : 'var(--border-c)',
                      transform: i === charIdx ? 'scale(1.3)' : 'scale(1)',
                    }}/>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                className="btn-primary btn-stamp w-full py-4 text-base flex items-center justify-center gap-2"
                onClick={handleCharNext}
              >
                {charIdx < CHARS.length - 1
                  ? `次のコーチへ →`
                  : `さあ、始めよう！`}
              </motion.button>
            </motion.div>
          )}

          {/* ══════════════════════════════
              ステップ2: 何を学ぶ？
              ══════════════════════════════ */}
          {step === 2 && (
            <motion.div key="subject"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            >
              {/* Maya のセリフ */}
              <div className="flex items-end gap-3 mb-6">
                <motion.div animate={{ y: [0,-5,0] }} transition={{ duration:3, repeat:Infinity, ease:'easeInOut' }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0"
                    style={{
                      background: `radial-gradient(circle, ${CHARS[0].color}25, ${CHARS[0].color}08)`,
                      border: `1.5px solid ${CHARS[0].color}40`,
                    }}>
                    {CHARS[0].emoji}
                  </div>
                </motion.div>
                <div className={`${cardCls} p-4 flex-1`}>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ink2)' }}>
                    {lang === 'ja' ? '今、何を学びたいですか？\n具体的な名前を入力してください！' :
                     lang === 'en' ? 'What do you want to learn now?\nType a specific subject name!' :
                     lang === 'zh' ? '你现在想学什么？\n请输入具体的名称！' :
                     '¿Qué quieres aprender ahora?\n¡Escribe un nombre específico!'}
                  </p>
                </div>
              </div>

              {/* 入力フィールド */}
              <div className={`${cardCls} p-5 mb-4`}>
                <label className="text-xs font-semibold mb-3 block" style={{ color: 'var(--ink3)' }}>
                  {lang === 'ja' ? '学習テーマ' : lang === 'en' ? 'Study Subject' : lang === 'zh' ? '学习主题' : 'Tema de estudio'}
                </label>

                <div className={`flex items-center gap-3 ${shaking ? 'animate-[shake_0.4s]' : ''}`}>
                  <BookOpen size={20} style={{ color: 'var(--color-gold)', flexShrink: 0 }}/>
                  <input
                    ref={inputRef}
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSubjectConfirm()}
                    placeholder={lang === 'ja' ? '例: 宅建、英語、TOEIC…' :
                                 lang === 'en' ? 'e.g. Spanish, Python, IELTS…' :
                                 lang === 'zh' ? '例如: 日语、英语、编程…' :
                                 'p. ej. Inglés, Programación…'}
                    className="paper-input text-lg font-semibold flex-1"
                    autoComplete="off"
                    style={{ fontSize: 18 }}
                  />
                </div>
              </div>

              {/* 例タグ */}
              <div className="mb-6">
                <p className="text-xs mb-2 ml-1" style={{ color: 'var(--ink3)' }}>
                  {lang === 'ja' ? '例えば… （タップで入力）' : 'Examples (tap to fill):'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {examples.map(ex => (
                    <motion.button
                      key={ex}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSubject(ex)}
                      className="btn-stamp px-3 py-1.5 text-xs font-medium"
                      style={{
                        background: subject === ex
                          ? (isDark ? 'rgba(90,158,106,0.25)' : 'rgba(200,130,10,0.15)')
                          : 'transparent',
                        border: `1px solid ${subject === ex ? 'var(--color-gold)' : 'var(--border-c)'}`,
                        color: subject === ex ? 'var(--color-gold)' : 'var(--ink2)',
                        borderRadius: '8px 10px 9px 7px / 7px 9px 10px 8px',
                      }}
                    >
                      {ex}
                    </motion.button>
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                className="btn-primary btn-stamp w-full py-4 text-base flex items-center justify-center gap-2"
                onClick={handleSubjectConfirm}
              >
                <Sparkles size={18}/>
                {lang === 'ja' ? 'LexiLensを始める' :
                 lang === 'en' ? 'Start LexiLens' :
                 lang === 'zh' ? '开始LexiLens' : 'Comenzar LexiLens'}
              </motion.button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

