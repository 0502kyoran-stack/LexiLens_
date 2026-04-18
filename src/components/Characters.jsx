// ========================================
// Characters.jsx v2 - Maya, Leon, Pixel
// ========================================
// テーマ（paper/dark）対応版

import { motion } from 'framer-motion';

export const CHARACTERS = {
  maya: {
    id: 'maya', name: 'Maya', role: '語学メンター', emoji: '🦋',
    color: '#9b7fd4',
    gradient: 'linear-gradient(135deg, #9b7fd4, #7c5aec)',
    domains: ['english'],
  },
  leon: {
    id: 'leon', name: 'Leon', role: '資格試験コーチ', emoji: '🎯',
    color: '#5a9e6a',
    gradient: 'linear-gradient(135deg, #5a9e6a, #3d7a50)',
    domains: ['medical', 'legal', 'realestate'],
  },
  pixel: {
    id: 'pixel', name: 'Pixel', role: 'ITスペシャリスト', emoji: '⚡',
    color: '#4a7ab0',
    gradient: 'linear-gradient(135deg, #4a7ab0, #2c5890)',
    domains: ['it'],
  },
};

export function getCharacterForDomain(domain) {
  return Object.values(CHARACTERS).find(c => c.domains.includes(domain)) || CHARACTERS.maya;
}

// ── アバター ──
export function CharacterAvatar({ characterId, size = 40, animate = false, className = '' }) {
  const char = CHARACTERS[characterId] || CHARACTERS.maya;
  const node = (
    <div className={`rounded-full flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: size, height: size,
        background: `radial-gradient(circle, ${char.color}22, ${char.color}08)`,
        border: `1.5px solid ${char.color}45`,
        boxShadow: `0 0 10px ${char.color}20`,
      }}>
      <span style={{ fontSize: size * 0.42, lineHeight: 1 }}>{char.emoji}</span>
    </div>
  );
  if (!animate) return node;
  return (
    <motion.div animate={{ y: [0,-5,0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
      {node}
    </motion.div>
  );
}

// ── セリフバブル（テーマ対応） ──
export function SpeechBubble({ characterId, text, align = 'left', className = '', theme = 'paper' }) {
  const char = CHARACTERS[characterId] || CHARACTERS.maya;
  const isRight = align === 'right';
  const isDark  = theme === 'dark';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex items-end gap-2.5 ${isRight ? 'flex-row-reverse' : ''} ${className}`}
    >
      <CharacterAvatar characterId={characterId} size={34} animate/>
      <div className="relative max-w-xs px-4 py-3 text-sm leading-relaxed"
        style={{
          background: isDark
            ? `linear-gradient(135deg, ${char.color}14, ${char.color}06)`
            : `rgba(245,240,232,0.9)`,
          border: isDark
            ? `1px solid ${char.color}28`
            : `1px solid rgba(120,100,70,0.18)`,
          color: isDark ? '#c8d0b8' : '#3a2c14',
          borderRadius: isRight
            ? '14px 4px 14px 14px'
            : '4px 14px 14px 14px',
          boxShadow: isDark
            ? 'none'
            : '1px 2px 0 rgba(120,100,70,0.1), 2px 4px 8px rgba(0,0,0,0.05)',
        }}>
        {text}
      </div>
    </motion.div>
  );
}
