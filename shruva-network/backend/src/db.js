// ═══════════════════════════════════════════════════════════════
// Shruva Network — db.js
// قاعدة البيانات — SQLite عبر better-sqlite3
// ═══════════════════════════════════════════════════════════════

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// التأكد من وجود مجلد البيانات
const dbDir = path.resolve(__dirname, process.env.DB_PATH ? path.dirname(process.env.DB_PATH) : '../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = process.env.DB_PATH
  ? path.resolve(__dirname, '..', process.env.DB_PATH)
  : path.resolve(dbDir, 'shruva.db');

console.log(`[DB] المسار: ${dbPath}`);

const db = new Database(dbPath, {
  verbose: process.env.NODE_ENV === 'development' ? (msg) => console.log(`[SQL] ${msg}`) : null,
});

// تفعيل WAL mode للأداء
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── إنشاء الجداول ────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,
    telegram_id     TEXT UNIQUE,
    username        TEXT,
    first_name      TEXT,
    coins           INTEGER DEFAULT 0,
    gems            INTEGER DEFAULT 0,
    rare_keys       INTEGER DEFAULT 0,
    food            INTEGER DEFAULT 0,
    power           INTEGER DEFAULT 0,
    mining_speed    REAL DEFAULT 1.0,
    last_fed_at     TEXT,
    mining_end_at   TEXT,
    is_mining       INTEGER DEFAULT 0,
    referral_code   TEXT UNIQUE,
    referred_by     TEXT,
    referral_count  INTEGER DEFAULT 0,
    referral_bonus  REAL DEFAULT 1.0,
    event_boosts    INTEGER DEFAULT 0,
    event_points    INTEGER DEFAULT 0,
    created_at      TEXT DEFAULT (datetime('now')),
    updated_at      TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL,
    item_type       TEXT NOT NULL,  -- 'common_box', 'rare_box', 'epic_box', 'legendary_box'
    item_id         TEXT,
    quantity        INTEGER DEFAULT 1,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS badges (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL,
    badge_name      TEXT NOT NULL,
    bonus_percent   REAL NOT NULL DEFAULT 0,
    is_equipped     INTEGER DEFAULT 0,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL,
    type            TEXT NOT NULL,  -- 'feed', 'mine', 'buy_box', 'open_box', 'referral', 'airdrop'
    amount_coins    INTEGER DEFAULT 0,
    amount_gems     INTEGER DEFAULT 0,
    metadata        TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// ─── دوال المساعدة ────────────────────────────────────────────────

const uid = () => crypto.randomUUID();

export function createUser(telegramId, username = null, firstName = null, referredBy = null) {
  const id = uid();
  const referralCode = username ? `${username}_${id.slice(0, 4)}` : `SHR_${id.slice(0, 6)}`;

  db.prepare(`
    INSERT INTO users (id, telegram_id, username, first_name, referral_code, referred_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, String(telegramId), username, firstName, referralCode, referredBy || null);

  if (referredBy) {
    db.prepare('UPDATE users SET referral_count = referral_count + 1 WHERE id = ?').run(referredBy);
  }

  return getUserById(id);
}

export function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

export function getUserByTelegramId(telegramId) {
  return db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(String(telegramId));
}

export function getUserByReferralCode(code) {
  return db.prepare('SELECT * FROM users WHERE referral_code = ?').get(code);
}

export function updateUser(id, data) {
  const fields = Object.keys(data)
    .filter((k) => k !== 'id')
    .map((k) => `${k} = ?`)
    .join(', ');
  const values = Object.keys(data)
    .filter((k) => k !== 'id')
    .map((k) => data[k]);

  if (!fields) return getUserById(id);

  db.prepare(`UPDATE users SET ${fields}, updated_at = datetime('now') WHERE id = ?`).run(...values, id);
  return getUserById(id);
}

// ─── إطعام المخلوق وبدء التعدين ──────────────────────────────────

export function feedCreature(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  const now = new Date();

  // هل لا يزال في فترة التعدين؟
  if (user.is_mining && user.mining_end_at) {
    const miningEnd = new Date(user.mining_end_at);
    if (now < miningEnd) {
      const remaining = Math.ceil((miningEnd - now) / 1000);
      return { error: `المخلوق لا يزال يعمل. الوقت المتبقي: ${formatTime(remaining)}` };
    }
  }

  // حساب سرعة التعدين من الباجات
  const badges = getUserBadges(userId);
  let speedBonus = 1.0;
  badges.forEach((b) => {
    if (b.is_equipped) speedBonus += b.bonus_percent / 100;
  });

  const miningDuration = 4 * 60 * 60 * 1000; // 4 ساعات
  const miningEnd = new Date(now.getTime() + miningDuration);

  // العملات والجواهر العشوائية
  const baseCoins = Math.floor(Math.random() * 50) + 20;
  const baseGems = Math.floor(Math.random() * 5) + 1;
  const coins = Math.floor(baseCoins * speedBonus);
  const gems = Math.floor(baseGems * speedBonus);

  updateUser(userId, {
    last_fed_at: now.toISOString(),
    mining_end_at: miningEnd.toISOString(),
    is_mining: 1,
    coins: user.coins + coins,
    gems: user.gems + gems,
  });

  // تسجيل المعاملة
  db.prepare(`
    INSERT INTO transactions (id, user_id, type, amount_coins, amount_gems)
    VALUES (?, ?, 'feed', ?, ?)
  `).run(uid(), userId, coins, gems);

  return {
    success: true,
    message: 'تم إطعام المخلوق! بدأ التعدين.',
    coins,
    gems,
    miningEndAt: miningEnd.toISOString(),
    speedBonus,
  };
}

// ─── حالة التعدين ─────────────────────────────────────────────────

export function getMiningStatus(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  const now = new Date();
  let remaining = 0;
  let isHungry = false;
  let isMining = false;

  if (user.is_mining && user.mining_end_at) {
    const miningEnd = new Date(user.mining_end_at);
    if (now < miningEnd) {
      remaining = Math.ceil((miningEnd - now) / 1000);
      isMining = true;
    } else {
      isHungry = true;
    }
  } else if (!user.last_fed_at) {
    isHungry = true;
  }

  // إذا مر أكثر من 4 ساعات على آخر إطعام — المخلوق جائع
  if (user.last_fed_at && !isMining) {
    const lastFed = new Date(user.last_fed_at);
    const hungerTime = new Date(lastFed.getTime() + 4 * 60 * 60 * 1000);
    if (now > hungerTime) {
      isHungry = true;
    }
  }

  const badges = getUserBadges(userId);
  let totalBonus = 1.0;
  badges.forEach((b) => {
    if (b.is_equipped) totalBonus += b.bonus_percent / 100;
  });

  return {
    isMining,
    isHungry,
    remaining,
    coins: user.coins,
    gems: user.gems,
    rareKeys: user.rare_keys,
    food: user.food,
    power: user.power,
    miningSpeed: user.mining_speed,
    speedBonus: totalBonus,
    referralCount: user.referral_count,
    referralBonus: user.referral_bonus,
    eventBoosts: user.event_boosts,
    eventPoints: user.event_points,
    referralCode: user.referral_code,
    username: user.username,
    firstName: user.first_name,
  };
}

// ─── تحصيل التعدين ────────────────────────────────────────────────

export function collectMining(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  const now = new Date();
  if (!user.is_mining || !user.mining_end_at) {
    return { error: 'لا يوجد تعدين قيد التشغيل' };
  }

  const miningEnd = new Date(user.mining_end_at);
  if (now < miningEnd) {
    const remaining = Math.ceil((miningEnd - now) / 1000);
    return { error: `لم ينته التعدين بعد. الوقت المتبقي: ${formatTime(remaining)}` };
  }

  // حساب المكافآت
  const badges = getUserBadges(userId);
  let speedBonus = 1.0;
  badges.forEach((b) => {
    if (b.is_equipped) speedBonus += b.bonus_percent / 100;
  });

  const coins = Math.floor((Math.floor(Math.random() * 50) + 20) * speedBonus);
  const gems = Math.floor((Math.floor(Math.random() * 5) + 1) * speedBonus);

  db.prepare(`
    UPDATE users SET coins = coins + ?, gems = gems + ?, is_mining = 0, mining_end_at = NULL, updated_at = datetime('now')
    WHERE id = ?
  `).run(coins, gems, userId);

  db.prepare(`
    INSERT INTO transactions (id, user_id, type, amount_coins, amount_gems)
    VALUES (?, ?, 'mine', ?, ?)
  `).run(uid(), userId, coins, gems);

  return {
    success: true,
    message: 'تم تحصيل التعدين!',
    coins,
    gems,
  };
}

// ─── باجات المستخدم ────────────────────────────────────────────────

export function getUserBadges(userId) {
  return db.prepare('SELECT * FROM badges WHERE user_id = ?').all(userId);
}

export function equipBadge(userId, badgeId) {
  db.prepare('UPDATE badges SET is_equipped = 0 WHERE user_id = ?').run(userId);
  db.prepare('UPDATE badges SET is_equipped = 1 WHERE id = ? AND user_id = ?').run(badgeId, userId);
  return db.prepare('SELECT * FROM badges WHERE id = ?').get(badgeId);
}

// ─── الصناديق ─────────────────────────────────────────────────────

export function buyBox(userId, boxType) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  let cost = 0;
  let itemType = '';
  let costType = 'coins';

  switch (boxType) {
    case 'common':
      cost = 80;
      itemType = 'common_box';
      break;
    case 'rare':
      cost = 1;
      itemType = 'rare_box';
      costType = 'rare_keys';
      break;
    case 'epic':
      cost = 200;
      itemType = 'epic_box';
      break;
    case 'legendary':
      cost = 500;
      itemType = 'legendary_box';
      break;
    default:
      return { error: 'نوع الصندوق غير معروف' };
  }

  if (costType === 'rare_keys') {
    if (user.rare_keys < cost) return { error: `ليس لديك ${cost} مفاتيح نادرة` };
    db.prepare('UPDATE users SET rare_keys = rare_keys - ? WHERE id = ?').run(cost, userId);
  } else {
    if (user.coins < cost) return { error: `ليس لديك ${cost} عملة` };
    db.prepare('UPDATE users SET coins = coins - ? WHERE id = ?').run(cost, userId);
  }

  const invId = uid();
  db.prepare(`
    INSERT INTO inventory (id, user_id, item_type, quantity)
    VALUES (?, ?, ?, 1)
  `).run(invId, userId, itemType);

  return {
    success: true,
    message: `تم شراء صندوق ${boxType}!`,
    boxType,
    inventoryId: invId,
  };
}

export function openBox(userId, inventoryId) {
  const inv = db.prepare('SELECT * FROM inventory WHERE id = ? AND user_id = ?').get(inventoryId, userId);
  if (!inv) return { error: 'الصندوق غير موجود في المخزون' };

  db.prepare('DELETE FROM inventory WHERE id = ?').run(inventoryId);

  const rewards = [];

  switch (inv.item_type) {
    case 'common_box': {
      const badgeRoll = Math.random();
      if (badgeRoll < 0.4) {
        const badgeOptions = [
          { name: 'Ember Paw', bonus: 4 },
          { name: 'Market Eye', bonus: 6 },
          { name: 'Hunger Chain', bonus: 5 },
        ];
        const chosen = badgeOptions[Math.floor(Math.random() * badgeOptions.length)];
        db.prepare('INSERT INTO badges (id, user_id, badge_name, bonus_percent) VALUES (?, ?, ?, ?)')
          .run(uid(), userId, chosen.name, chosen.bonus);
        rewards.push({ type: 'badge', name: chosen.name, bonus: chosen.bonus });
      } else {
        const coins = Math.floor(Math.random() * 30) + 10;
        db.prepare('UPDATE users SET coins = coins + ? WHERE id = ?').run(coins, userId);
        rewards.push({ type: 'coins', amount: coins });
      }
      break;
    }
    case 'rare_box': {
      const badgeOptions = [
        { name: 'NFT Fang', bonus: 14 },
        { name: 'Shruva Crown', bonus: 18 },
        { name: 'Vault Claw', bonus: 22 },
      ];
      const chosen = badgeOptions[Math.floor(Math.random() * badgeOptions.length)];
      db.prepare('INSERT INTO badges (id, user_id, badge_name, bonus_percent) VALUES (?, ?, ?, ?)')
        .run(uid(), userId, chosen.name, chosen.bonus);
      rewards.push({ type: 'badge', name: chosen.name, bonus: chosen.bonus });
      const gems = Math.floor(Math.random() * 10) + 5;
      db.prepare('UPDATE users SET gems = gems + ? WHERE id = ?').run(gems, userId);
      rewards.push({ type: 'gems', amount: gems });
      break;
    }
    case 'epic_box': {
      const gems = Math.floor(Math.random() * 20) + 10;
      const coins = Math.floor(Math.random() * 100) + 50;
      db.prepare('UPDATE users SET gems = gems + ?, coins = coins + ? WHERE id = ?').run(gems, coins, userId);
      rewards.push({ type: 'gems', amount: gems }, { type: 'coins', amount: coins });
      if (Math.random() < 0.3) {
        db.prepare('INSERT INTO badges (id, user_id, badge_name, bonus_percent) VALUES (?, ?, ?, ?)')
          .run(uid(), userId, 'Shadow Claw', 12);
        rewards.push({ type: 'badge', name: 'Shadow Claw', bonus: 12 });
      }
      break;
    }
    case 'legendary_box': {
      const gems = Math.floor(Math.random() * 50) + 25;
      const coins = Math.floor(Math.random() * 300) + 100;
      const rareKeys = Math.floor(Math.random() * 3) + 1;
      db.prepare('UPDATE users SET gems = gems + ?, coins = coins + ?, rare_keys = rare_keys + ? WHERE id = ?')
        .run(gems, coins, rareKeys, userId);
      rewards.push(
        { type: 'gems', amount: gems },
        { type: 'coins', amount: coins },
        { type: 'rare_keys', amount: rareKeys }
      );
      // باجة أسطورية مضمونة
      db.prepare('INSERT INTO badges (id, user_id, badge_name, bonus_percent) VALUES (?, ?, ?, ?)')
        .run(uid(), userId, 'Phantom Detective', 30);
      rewards.push({ type: 'badge', name: 'Phantom Detective', bonus: 30 });
      break;
    }
  }

  return { success: true, rewards };
}

// ─── المخزون ──────────────────────────────────────────────────────

export function getInventory(userId) {
  const boxes = db.prepare('SELECT * FROM inventory WHERE user_id = ?').all(userId);
  const badges = getUserBadges(userId);
  return { boxes, badges };
}

// ─── نظام الإحالات ────────────────────────────────────────────────

export function claimReferral(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  const reward = user.referral_count * 10 + 20;
  db.prepare('UPDATE users SET coins = coins + ?, referral_bonus = MIN(CAST(referral_bonus AS REAL) + 0.1, 5.0) WHERE id = ?')
    .run(reward, userId);

  db.prepare(`
    INSERT INTO transactions (id, user_id, type, amount_coins, metadata)
    VALUES (?, ?, 'referral', ?, ?)
  `).run(uid(), userId, reward, JSON.stringify({ referralCount: user.referral_count }));

  return {
    success: true,
    message: `تم استلام ${reward} عملة كمكافأة إحالات!`,
    coins: reward,
    bonus: Math.min(user.referral_bonus + 0.1, 5.0),
  };
}

// ─── قائمة المتصدرين ──────────────────────────────────────────────

export function getLeaderboard(limit = 20) {
  return db.prepare(
    'SELECT id, username, first_name, coins, gems, referral_count FROM users ORDER BY coins DESC LIMIT ?'
  ).all(limit);
}

// ─── أحداث النقاط (Event Boosts) ─────────────────────────────────

export function collectEventBoost(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  let newBoosts = user.event_boosts + 1;
  let newPoints = user.event_points;
  let gainedKey = false;

  if (newBoosts >= 6) {
    newBoosts = 0;
    newPoints += 1;

    if (newPoints >= 7) {
      db.prepare('UPDATE users SET rare_keys = rare_keys + 1 WHERE id = ?').run(userId);
      gainedKey = true;
      newPoints = 0;
    }
  }

  db.prepare('UPDATE users SET event_boosts = ?, event_points = ? WHERE id = ?')
    .run(newBoosts, newPoints, userId);

  return {
    success: true,
    eventBoosts: newBoosts,
    eventPoints: newPoints,
    gainedKey,
  };
}

// ─── الإيردروب ────────────────────────────────────────────────────

export function claimAirdrop(userId) {
  const user = getUserById(userId);
  if (!user) return { error: 'المستخدم غير موجود' };

  if (user.referral_count < 3) {
    return { error: 'يجب أن تدعو 3 أصدقاء على الأقل للمشاركة في الإيردروب' };
  }

  const airdropAmount = Math.floor(Math.random() * 500) + 100;
  db.prepare('UPDATE users SET coins = coins + ?, gems = gems + ? WHERE id = ?')
    .run(airdropAmount, Math.floor(airdropAmount / 10), userId);

  db.prepare(`
    INSERT INTO transactions (id, user_id, type, amount_coins, amount_gems, metadata)
    VALUES (?, ?, 'airdrop', ?, ?, ?)
  `).run(uid(), userId, airdropAmount, Math.floor(airdropAmount / 10), JSON.stringify({ airdrop: true }));

  return {
    success: true,
    coins: airdropAmount,
    gems: Math.floor(airdropAmount / 10),
  };
}

// ─── فورمات الوقت ─────────────────────────────────────────────────

export function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default db;