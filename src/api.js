// ========================================
// API通信ユーティリティ
// ========================================
// バックエンド（Express）との全通信をここに集約する。
// Viteプロキシ経由で /api → localhost:3001 に転送される。

const API_BASE = '/api';

/**
 * 共通のfetchラッパー
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // FormDataの場合はContent-Typeを自動設定させる
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw {
        status: response.status,
        ...data,
      };
    }

    return data;
  } catch (error) {
    if (error.status) throw error;
    throw { status: 0, error: 'ネットワークエラー: サーバーに接続できません' };
  }
}

// ========================================
// ヘルスチェック
// ========================================
export async function checkHealth() {
  return request('/health');
}

// ========================================
// OCR (画像スキャン)
// ========================================
export async function scanImage(file, language = 'ja') {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('language', language);

  return request('/ocr', {
    method: 'POST',
    body: formData,
  });
}

// ========================================
// 単語 CRUD
// ========================================
export async function getWords(category, language) {
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (language) params.append('language', language);
  const query = params.toString();
  return request(`/words${query ? '?' + query : ''}`);
}

export async function getWordDetail(id) {
  return request(`/words/${id}`);
}

export async function saveWords(words, category = 'english', language = 'ja') {
  return request('/words', {
    method: 'POST',
    body: JSON.stringify({ words, category, language }),
  });
}

export async function deleteWord(id) {
  return request(`/words/${id}`, { method: 'DELETE' });
}

// ========================================
// ユーザー設定
// ========================================
export async function getSettings() {
  return request('/settings');
}

export async function updateSettings(settings) {
  return request('/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
}

// ========================================
// ストリーク
// ========================================
export async function updateStreak() {
  return request('/streak', { method: 'POST' });
}

// ========================================
// プラン制限
// ========================================
export async function getLimits() {
  return request('/limits');
}

export async function getPlans() {
  return request('/plans');
}

// ========================================
// カテゴリ
// ========================================
export async function getCategories() {
  return request('/categories');
}

// ========================================
// クイズ
// ========================================
export async function submitQuizResult(wordId, quizType, isCorrect) {
  return request('/quiz/result', {
    method: 'POST',
    body: JSON.stringify({
      word_id: wordId,
      quiz_type: quizType,
      is_correct: isCorrect,
    }),
  });
}

export async function getQuizStats() {
  return request('/quiz/stats');
}

// ========================================
// Stripe 決済
// ========================================
export async function createCheckout(plan, currency = 'jpy') {
  return request('/stripe/checkout', {
    method: 'POST',
    body: JSON.stringify({ plan, currency }),
  });
}
