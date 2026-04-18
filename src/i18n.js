// ========================================
// i18n 多言語設定
// ========================================
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ja: {
    translation: {
      // --- ナビゲーション ---
      nav: {
        home: 'ホーム',
        wordList: '単語帳',
        quiz: 'クイズ',
        stats: '統計',
        settings: '設定',
      },
      // --- ホーム画面 ---
      home: {
        title: 'VocabAI',
        subtitle: 'AIパワーで語彙をマスター',
        scanButton: '写真をスキャン',
        uploadButton: '画像をアップロード',
        cameraButton: 'カメラを起動',
        recentWords: '最近の単語',
        streak: '連続学習',
        days: '日',
      },
      // --- カテゴリ ---
      categories: {
        english: '英語',
        medical: '医療',
        legal: '法律',
        it: 'IT',
        realestate: '宅建',
      },
      // --- プラン ---
      plan: {
        free: 'Free',
        standard: 'Standard',
        premium: 'Premium',
        upgrade: 'アップグレード',
        limitReached: '上限に達しました',
        wordsRemaining: '残り{{count}}単語',
        scansRemaining: '残り{{count}}回スキャン',
        unlimited: '無制限',
      },
      // --- 共通 ---
      common: {
        loading: '読み込み中...',
        error: 'エラーが発生しました',
        save: '保存',
        cancel: 'キャンセル',
        delete: '削除',
        confirm: '確認',
        back: '戻る',
        next: '次へ',
        done: '完了',
        search: '検索',
        noData: 'データがありません',
      },
      // --- PWAバナー ---
      pwa: {
        installTitle: 'アプリをインストールして快適に学習しよう',
        installButton: 'インストール',
        iosTip: 'Safari の共有ボタン → 「ホーム画面に追加」をタップ',
        dismiss: '後で',
      },
    },
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        wordList: 'Word List',
        quiz: 'Quiz',
        stats: 'Stats',
        settings: 'Settings',
      },
      home: {
        title: 'VocabAI',
        subtitle: 'Master vocabulary with AI power',
        scanButton: 'Scan Photo',
        uploadButton: 'Upload Image',
        cameraButton: 'Open Camera',
        recentWords: 'Recent Words',
        streak: 'Study Streak',
        days: 'days',
      },
      categories: {
        english: 'English',
        medical: 'Medical',
        legal: 'Legal',
        it: 'IT',
        realestate: 'Real Estate',
      },
      plan: {
        free: 'Free',
        standard: 'Standard',
        premium: 'Premium',
        upgrade: 'Upgrade',
        limitReached: 'Limit reached',
        wordsRemaining: '{{count}} words left',
        scansRemaining: '{{count}} scans left',
        unlimited: 'Unlimited',
      },
      common: {
        loading: 'Loading...',
        error: 'An error occurred',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        confirm: 'Confirm',
        back: 'Back',
        next: 'Next',
        done: 'Done',
        search: 'Search',
        noData: 'No data',
      },
      pwa: {
        installTitle: 'Install the app for a better experience',
        installButton: 'Install',
        iosTip: 'Tap Share → "Add to Home Screen" in Safari',
        dismiss: 'Later',
      },
    },
  },
  zh: {
    translation: {
      nav: {
        home: '首页',
        wordList: '单词本',
        quiz: '测试',
        stats: '统计',
        settings: '设置',
      },
      home: {
        title: 'VocabAI',
        subtitle: '用AI力量掌握词汇',
        scanButton: '扫描照片',
        uploadButton: '上传图片',
        cameraButton: '打开相机',
        recentWords: '最近的单词',
        streak: '连续学习',
        days: '天',
      },
      categories: {
        english: '英语',
        medical: '医学',
        legal: '法律',
        it: 'IT',
        realestate: '房地产',
      },
      plan: {
        free: 'Free',
        standard: 'Standard',
        premium: 'Premium',
        upgrade: '升级',
        limitReached: '已达上限',
        wordsRemaining: '剩余{{count}}个单词',
        scansRemaining: '剩余{{count}}次扫描',
        unlimited: '无限',
      },
      common: {
        loading: '加载中...',
        error: '发生错误',
        save: '保存',
        cancel: '取消',
        delete: '删除',
        confirm: '确认',
        back: '返回',
        next: '下一步',
        done: '完成',
        search: '搜索',
        noData: '暂无数据',
      },
      pwa: {
        installTitle: '安装应用以获得更好的体验',
        installButton: '安装',
        iosTip: '点击分享按钮 → "添加到主屏幕"',
        dismiss: '稍后',
      },
    },
  },
  es: {
    translation: {
      nav: {
        home: 'Inicio',
        wordList: 'Vocabulario',
        quiz: 'Quiz',
        stats: 'Estadísticas',
        settings: 'Ajustes',
      },
      home: {
        title: 'VocabAI',
        subtitle: 'Domina el vocabulario con IA',
        scanButton: 'Escanear Foto',
        uploadButton: 'Subir Imagen',
        cameraButton: 'Abrir Cámara',
        recentWords: 'Palabras recientes',
        streak: 'Racha de estudio',
        days: 'días',
      },
      categories: {
        english: 'Inglés',
        medical: 'Medicina',
        legal: 'Derecho',
        it: 'TI',
        realestate: 'Inmobiliario',
      },
      plan: {
        free: 'Gratis',
        standard: 'Estándar',
        premium: 'Premium',
        upgrade: 'Mejorar',
        limitReached: 'Límite alcanzado',
        wordsRemaining: '{{count}} palabras restantes',
        scansRemaining: '{{count}} escaneos restantes',
        unlimited: 'Ilimitado',
      },
      common: {
        loading: 'Cargando...',
        error: 'Se produjo un error',
        save: 'Guardar',
        cancel: 'Cancelar',
        delete: 'Eliminar',
        confirm: 'Confirmar',
        back: 'Volver',
        next: 'Siguiente',
        done: 'Hecho',
        search: 'Buscar',
        noData: 'No hay datos',
      },
      pwa: {
        installTitle: 'Instala la app para una mejor experiencia',
        installButton: 'Instalar',
        iosTip: 'Toca Compartir → "Añadir a la pantalla de inicio"',
        dismiss: 'Luego',
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'ja', // デフォルト言語
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
