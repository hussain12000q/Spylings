// ═══════════════════════════════════════════════════════════════
// Shruva Network — API Helper
// دوال التواصل مع الخادم الخلفي
// ═══════════════════════════════════════════════════════════════

const API_BASE = '/api';

async function request(method, endpoint, body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(`[API] خطأ في ${method} ${endpoint}:`, err);
    return { error: 'فشل الاتصال بالخادم' };
  }
}

export function register(telegramId, username, firstName, referredBy) {
  return request('POST', '/register', { telegramId, username, firstName, referredBy });
}

export function getStatus(telegramId) {
  return request('GET', `/status/${telegramId}`);
}

export function feedCreature(telegramId) {
  return request('POST', '/feed', { telegramId });
}

export function collectMining(telegramId) {
  return request('POST', '/collect', { telegramId });
}

export function buyBox(telegramId, boxType) {
  return request('POST', '/buy-box', { telegramId, boxType });
}

export function openBox(telegramId, inventoryId) {
  return request('POST', '/open-box', { telegramId, inventoryId });
}

export function getInventory(telegramId) {
  return request('GET', `/inventory/${telegramId}`);
}

export function equipBadge(telegramId, badgeId) {
  return request('POST', '/equip-badge', { telegramId, badgeId });
}

export function claimReferral(telegramId) {
  return request('POST', '/claim-referral', { telegramId });
}

export function claimAirdrop(telegramId) {
  return request('POST', '/claim-airdrop', { telegramId });
}

export function collectEventBoost(telegramId) {
  return request('POST', '/event-boost', { telegramId });
}

export function getLeaderboard(limit = 20) {
  return request('GET', `/leaderboard?limit=${limit}`);
}

export function getHealth() {
  return request('GET', '/health');
}