// ═══════════════════════════════════════════════════════════════
// Shruva Network — Backend Server
// Express.js مع API endpoints
// ═══════════════════════════════════════════════════════════════

import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import {
  createUser,
  getUserById,
  getUserByTelegramId,
  updateUser,
  feedCreature,
  getMiningStatus,
  collectMining,
  buyBox,
  openBox,
  getInventory,
  getUserBadges,
  equipBadge,
  claimReferral,
  getLeaderboard,
  collectEventBoost,
  claimAirdrop,
  formatTime,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ────────────────────────────────────────────────────

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 200,
  message: { error: 'طلبات كثيرة جدًا، حاول لاحقًا' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);

// ─── Routes ────────────────────────────────────────────────────────

// التحقق من صحة الخادم
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', name: 'Shruva Network', version: '1.0.0' });
});

// ─── إنشاء مستخدم جديد ────────────────────────────────────────────

app.post('/api/register', (req, res) => {
  const { telegramId, username, firstName, referredBy } = req.body;

  if (!telegramId) {
    return res.status(400).json({ error: 'telegramId مطلوب' });
  }

  let user = getUserByTelegramId(telegramId);
  if (user) {
    return res.json({ user, message: 'المستخدم موجود بالفعل' });
  }

  user = createUser(telegramId, username, firstName, referredBy);
  res.json({ user, message: 'تم إنشاء الحساب بنجاح' });
});

// ─── حالة اللاعب ──────────────────────────────────────────────────

app.get('/api/status/:telegramId', (req, res) => {
  const user = getUserByTelegramId(req.params.telegramId);
  if (!user) {
    return res.status(404).json({ error: 'المستخدم غير موجود' });
  }

  const status = getMiningStatus(user.id);
  res.json(status);
});

// ─── إطعام المخلوق وبدء التعدين ──────────────────────────────────

app.post('/api/feed', (req, res) => {
  const { telegramId } = req.body;
  if (!telegramId) return res.status(400).json({ error: 'telegramId مطلوب' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = feedCreature(user.id);
  if (result.error) return res.status(400).json(result);

  res.json(result);
});

// ─── تحصيل التعدين ────────────────────────────────────────────────

app.post('/api/collect', (req, res) => {
  const { telegramId } = req.body;
  if (!telegramId) return res.status(400).json({ error: 'telegramId مطلوب' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = collectMining(user.id);
  if (result.error) return res.status(400).json(result);

  res.json(result);
});

// ─── شراء صندوق ──────────────────────────────────────────────────

app.post('/api/buy-box', (req, res) => {
  const { telegramId, boxType } = req.body;
  if (!telegramId || !boxType) return res.status(400).json({ error: 'telegramId و boxType مطلوبان' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = buyBox(user.id, boxType);
  if (result.error) return res.status(400).json(result);

  res.json(result);
});

// ─── فتح صندوق ────────────────────────────────────────────────────

app.post('/api/open-box', (req, res) => {
  const { telegramId, inventoryId } = req.body;
  if (!telegramId || !inventoryId) return res.status(400).json({ error: 'telegramId و inventoryId مطلوبان' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = openBox(user.id, inventoryId);
  if (result.error) return res.status(400).json(result);

  res.json(result);
});

// ─── المخزون ──────────────────────────────────────────────────────

app.get('/api/inventory/:telegramId', (req, res) => {
  const user = getUserByTelegramId(req.params.telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const inventory = getInventory(user.id);
  res.json(inventory);
});

// ─── تجهيز باجة ──────────────────────────────────────────────────

app.post('/api/equip-badge', (req, res) => {
  const { telegramId, badgeId } = req.body;
  if (!telegramId || !badgeId) return res.status(400).json({ error: 'telegramId و badgeId مطلوبان' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = equipBadge(user.id, badgeId);
  res.json({ success: true, badge: result });
});

// ─── استلام مكافأة الإحالة ────────────────────────────────────────

app.post('/api/claim-referral', (req, res) => {
  const { telegramId } = req.body;
  if (!telegramId) return res.status(400).json({ error: 'telegramId مطلوب' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = claimReferral(user.id);
  if (result.error) return res.status(400).json(result);

  res.json(result);
});

// ─── قائمة المتصدرين ──────────────────────────────────────────────

app.get('/api/leaderboard', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const leaders = getLeaderboard(limit);
  res.json(leaders);
});

// ─── حدث النقاط ───────────────────────────────────────────────────

app.post('/api/event-boost', (req, res) => {
  const { telegramId } = req.body;
  if (!telegramId) return res.status(400).json({ error: 'telegramId مطلوب' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = collectEventBoost(user.id);
  res.json(result);
});

// ─── الإيردروب ────────────────────────────────────────────────────

app.post('/api/claim-airdrop', (req, res) => {
  const { telegramId } = req.body;
  if (!telegramId) return res.status(400).json({ error: 'telegramId مطلوب' });

  const user = getUserByTelegramId(telegramId);
  if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const result = claimAirdrop(user.id);
  if (result.error) return res.status(400).json(result);

  res.json(result);
});

// ─── ملفات الواجهة الأمامية المبنية (في الإنتاج) ────────────────

const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));

  // SPA fallback
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) return res.status(404).json({ error: 'النقطة غير موجودة' });
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// ─── تشغيل الخادم ─────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════════╗
  ║               Shruva Network — Backend              ║
  ╠══════════════════════════════════════════════════════╣
  ║  الخادم يعمل على: http://localhost:${PORT.padEnd(5)}               ║
  ║  البيئة: ${process.env.NODE_ENV === 'production' ? 'إنتاج     ' : 'تطوير    '}                    ║
  ╚══════════════════════════════════════════════════════╝
  `);
});

export default app;