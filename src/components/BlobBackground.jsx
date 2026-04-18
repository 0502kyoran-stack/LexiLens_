// ========================================
// BlobBackground.jsx
// ========================================
// ゆっくり動く「ぼかした光の玉」の背景エフェクト
// 深い黒 #050505 の上に浮かぶ3色の光球

export default function BlobBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {/* 紫の光球（左上） */}
      <div
        className="blob"
        style={{
          width: 520,
          height: 520,
          top: '-180px',
          left: '-120px',
          background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)',
          animationDuration: '20s',
          animationDelay: '0s',
        }}
      />
      {/* シアンの光球（右下） */}
      <div
        className="blob"
        style={{
          width: 600,
          height: 600,
          bottom: '-200px',
          right: '-150px',
          background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)',
          animationDuration: '25s',
          animationDelay: '-8s',
          animationDirection: 'reverse',
        }}
      />
      {/* ゴールドの光球（中央） */}
      <div
        className="blob"
        style={{
          width: 300,
          height: 300,
          top: '40%',
          left: '45%',
          background: 'radial-gradient(circle, rgba(232,160,32,0.08) 0%, transparent 70%)',
          animationDuration: '30s',
          animationDelay: '-15s',
        }}
      />
      {/* 微細なインディゴ（左下） */}
      <div
        className="blob"
        style={{
          width: 400,
          height: 400,
          bottom: '10%',
          left: '-80px',
          background: 'radial-gradient(circle, rgba(79,70,229,0.1) 0%, transparent 70%)',
          animationDuration: '22s',
          animationDelay: '-5s',
        }}
      />
    </div>
  );
}
