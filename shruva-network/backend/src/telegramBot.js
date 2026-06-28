// ═══════════════════════════════════════════════════════════════
// Shruva Network — Telegram Bot
// Telegraf.js — أوامر التفاعل عبر تلغرام
// ═══════════════════════════════════════════════════════════════

import { Telegraf, Markup } from 'telegraf';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import {
  createUser,
  getUserByTelegramId,
  getUserByReferralCode,
  feedCreature,
  getMiningStatus,
  collectMining,
  buyBox,
  openBox,
  getInventory,
  claimReferral,
  claimAirdrop,
  formatTime,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  console.error('[BOT] ❌ BOT_TOKEN غير موجود في متغيرات البيئة');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ─── الأوامر ──────────────────────────────────────────────────────

// /start — ترحيب وربط الحساب
bot.start(async (ctx) => {
  const telegramId = String(ctx.from.id);
  const username = ctx.from.username || null;
  const firstName = ctx.from.first_name || 'مستخدم';

  let referredBy = null;
  if (ctx.payload) {
    // البحث عن المستخدم الذي أحاله
    const referrer = getUserByReferralCode(ctx.payload);
    if (referrer) referredBy = referrer.id;
  }

  let user = getUserByTelegramId(telegramId);
  if (!user) {
    user = createUser(telegramId, username, firstName, referredBy);
  }

  const webAppUrl = `${FRONTEND_URL}?tg=${telegramId}`;

  await ctx.replyWithHTML(
    `🎩 <b>مرحبًا أيها المحقق ${firstName}!</b>\n\n`
    + `أنا <b>Shru</b>، رفيقك الهامستر المحقق في <b>Shruva Network</b>. 🐹\n\n`
    + `مهمتنا سويًا هي تعدين العملات وجمع الجواهر\n`
    + `حتى نصبح أقوى محققين في العالم الرقمي!\n\n`
    + `🕵️ أطعمني كل 4 ساعات لأبدأ التعدين،\n`
    + `📦 افتح الصناديق للحصول على الباجات النادرة،\n`
    + `👥 ادعُ أصدقاءك لزيادة أرباحك!\n\n`
    + `ابدأ الآن من التطبيق:`,
    Markup.inlineKeyboard([
      [Markup.button.webApp('🕵️ فتح Shruva Network', webAppUrl)],
      [Markup.button.callback('📊 حالتي', 'status')],
      [Markup.button.callback('ℹ️ المساعدة', 'help')],
    ])
  );
});

// /feed — إطعام المخلوق
bot.command('feed', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) {
    return ctx.reply('❌ ليس لديك حساب بعد. أرسل /start لإنشاء واحد.');
  }

  const result = feedCreature(user.id);
  if (result.error) {
    return ctx.reply(`⚠️ ${result.error}`);
  }

  const remaining = result.miningEndAt
    ? formatTime(Math.ceil((new Date(result.miningEndAt) - new Date()) / 1000))
    : '00:00:00';

  await ctx.replyWithHTML(
    `🍽️ <b>تم إطعام Shru!</b>\n\n`
    + `🪙 العملات: <b>+${result.coins}</b>\n`
    + `💎 الجواهر: <b>+${result.gems}</b>\n`
    + `⛏️ سرعة التعدين: <b>x${result.speedBonus.toFixed(2)}</b>\n\n`
    + `⏳ التعدين مستمر لمدة 4 ساعات.\n`
    + `الجوع سيعود بعد: <code>${remaining}</code>`
  );
});

// /status — حالة المخلوق والإحصائيات
bot.command('status', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد. أرسل /start');

  const status = getMiningStatus(user.id);

  let creatureEmoji = '😐';
  if (status.isHungry) creatureEmoji = '😠';
  else if (status.isMining) creatureEmoji = '😊';

  const statusText = status.isMining
    ? `⛏️ يعمل (${status.remaining ? formatTime(status.remaining) : 'يجمع...'})`
    : status.isHungry
      ? '😠 جائع! أطعمه!'
      : '😐 في انتظار الطعام';

  await ctx.replyWithHTML(
    `🐹 <b>حالة Shru</b>\n\n`
    + `${creatureEmoji} الحالة: ${statusText}\n\n`
    + `🪙 العملات: <b>${status.coins}</b>\n`
    + `💎 الجواهر: <b>${status.gems}</b>\n`
    + `🔑 المفاتيح النادرة: <b>${status.rareKeys}</b>\n`
    + `🍖 الطعام: <b>${status.food}</b>\n`
    + `⚡ القوة: <b>${status.power}</b>\n`
    + `🚀 سرعة التعدين: <b>x${status.speedBonus.toFixed(2)}</b>\n`
    + `👥 الإحالات: <b>${status.referralCount}</b>\n`
    + `🎯 نقاط الحدث: <b>${status.eventPoints}</b>`,
    Markup.inlineKeyboard([
      [Markup.button.callback('🍽️ إطعام', 'feed')],
      [Markup.button.callback('📦 المتجر', 'shop')],
    ])
  );
});

// /profile — عرض البروفايل
bot.command('profile', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد. أرسل /start');

  const status = getMiningStatus(user.id);

  await ctx.replyWithHTML(
    `🎩 <b>ملف المحقق</b>\n\n`
    + `🕵️ الاسم: ${user.first_name || 'مستخدم'}\n`
    + `🆔 المعرف: <code>${user.id.slice(0, 8)}...</code>\n`
    + `📅 الانضمام: ${user.created_at || 'غير معروف'}\n\n`
    + `🪙 العملات: <b>${status.coins}</b>\n`
    + `💎 الجواهر: <b>${status.gems}</b>\n`
    + `🔑 المفاتيح النادرة: <b>${status.rareKeys}</b>\n`
    + `👥 الإحالات: <b>${status.referralCount}</b>\n`
    + `🚀 مضاعف السرعة: <b>x${status.speedBonus.toFixed(2)}</b>\n`
    + `📊 نقاط الأحداث: <b>${status.eventPoints}</b>`,
    Markup.inlineKeyboard([
      [Markup.button.webApp('🕵️ فتح التطبيق', `${FRONTEND_URL}?tg=${telegramId}`)],
    ])
  );
});

// /referral — رابط الإحالة
bot.command('referral', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد. أرسل /start');

  const referralLink = `https://t.me/${ctx.botInfo.username}?start=${user.referral_code}`;
  const inviteLink = `${FRONTEND_URL}/?ref=${user.referral_code}`;

  await ctx.replyWithHTML(
    `👥 <b>نظام الإحالات</b>\n\n`
    + `ادعُ أصدقاءك إلى Shruva Network!\n`
    + `👤 الإحالات الحالية: <b>${user.referral_count}</b>\n`
    + `🚀 مضاعف الإحالة الحالي: <b>x${user.referral_bonus.toFixed(1)}</b>\n\n`
    + `🔗 رابط الدعوة عبر تلغرام:\n<code>${referralLink}</code>\n\n`
    + `🌐 رابط التطبيق:\n${inviteLink}\n\n`
    + `💡 كل صديق يدعوه يزيد مضاعف أرباحك!`,
    Markup.inlineKeyboard([
      [Markup.button.switchToChat('📤 شارك مع صديق', `انضم إلي في Shruva Network!\n${inviteLink}`)],
      [Markup.button.callback('💰 استلام المكافأة', 'claim_referral')],
    ])
  );
});

// /shop — عرض المتجر
bot.command('shop', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد. أرسل /start');

  await ctx.replyWithHTML(
    `📦 <b>متجر Shruva Network</b>\n\n`
    + `🟫 <b>الصندوق العادي</b> — 80 عملة\n`
    + `   يحتوي على باجات عادية أو عملات إضافية\n\n`
    + `🟦 <b>الصندوق النادر</b> — 1 مفتاح نادر\n`
    + `   باجات عالية المكافأة + جواهر\n\n`
    + `🟪 <b>الصندوق الملحمي</b> — 200 عملة\n`
    + `   جواهر، عملات، فرصة لباجة نادرة\n\n`
    + `🟨 <b>الصندوق الأسطوري</b> — 500 عملة\n`
    + `   كل شيء! + باجة أسطورية مضمونة\n\n`
    + `💰 رصيدك: ${user.coins} عملة | ${user.rare_keys} مفتاح نادر`,
    Markup.inlineKeyboard([
      [Markup.button.callback('🟫 عادي (80💰)', 'buy_common')],
      [Markup.button.callback('🟦 نادر (1🔑)', 'buy_rare')],
      [Markup.button.callback('🟪 ملحمي (200💰)', 'buy_epic')],
      [Markup.button.callback('🟨 أسطوري (500💰)', 'buy_legendary')],
    ])
  );
});

// /inventory — المخزون
bot.command('inventory', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد. أرسل /start');

  const inventory = getInventory(user.id);
  const boxes = inventory.boxes || [];
  const badges = inventory.badges || [];

  let boxText = '';
  if (boxes.length === 0) {
    boxText = '📭 لا توجد صناديق في المخزون';
  } else {
    const counts = {};
    boxes.forEach((b) => {
      counts[b.item_type] = (counts[b.item_type] || 0) + 1;
    });
    boxText = Object.entries(counts)
      .map(([type, count]) => `📦 ${type}: ${count}`)
      .join('\n');
  }

  let badgeText = '';
  if (badges.length === 0) {
    badgeText = '🏅 لا توجد باجات بعد';
  } else {
    badgeText = badges
      .map((b) => `${b.is_equipped ? '✅' : '⬜'} ${b.badge_name} (+${b.bonus_percent}%)`)
      .join('\n');
  }

  await ctx.replyWithHTML(
    `🎒 <b>المخزون</b>\n\n📦 <b>الصناديق:</b>\n${boxText}\n\n🏅 <b>الباجات:</b>\n${badgeText}`
  );
});

// ─── Callback Buttons ─────────────────────────────────────────────

bot.action('status', async (ctx) => {
  await ctx.deleteMessage();
  // إعادة تشغيل أمر /status
  ctx.command = { command: 'status' };
  await bot.handleUpdate(ctx.update);
});

bot.action('help', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.replyWithHTML(
    `ℹ️ <b>مساعدة Shruva Network</b>\n\n`
    + `🐹 <b>ما هو Shruva Network؟</b>\n`
    + `لعبة تعدين مع رفيقك الهامستر المحقق Shru!\n\n`
    + `⛏️ <b>كيف تلعب؟</b>\n`
    + `1. أطعم Shru كل 4 ساعات لبدء التعدين\n`
    + `2. اجمع العملات والجواهر\n`
    + `3. اشترِ الصناديق وافتحها\n`
    + `4. اجمع الباجات لزيادة سرعة التعدين\n`
    + `5. ادعُ أصدقاءك للحصول على مكافآت\n\n`
    + `/start — بدء اللعبة\n`
    + `/feed — إطعام المخلوق\n`
    + `/status — حالة المخلوق\n`
    + `/profile — ملف المحقق\n`
    + `/shop — المتجر\n`
    + `/referral — الإحالات\n`
    + `/inventory — المخزون`,
    Markup.inlineKeyboard([
      [Markup.button.webApp('🕵️ فتح التطبيق', `${FRONTEND_URL}?tg=${ctx.from.id}`)],
    ])
  );
});

bot.action('feed', async (ctx) => {
  await ctx.deleteMessage();
  ctx.command = { command: 'feed' };
  await bot.handleUpdate(ctx.update);
});

bot.action('shop', async (ctx) => {
  await ctx.deleteMessage();
  ctx.command = { command: 'shop' };
  await bot.handleUpdate(ctx.update);
});

bot.action('claim_referral', async (ctx) => {
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد.');

  const result = claimReferral(user.id);
  if (result.error) {
    await ctx.answerCbQuery(result.error, { show_alert: true });
    return;
  }

  await ctx.answerCbQuery(`✅ ${result.message}`, { show_alert: true });
  await ctx.editMessageText(
    `✅ تم استلام ${result.coins} عملة!\nمضاعف الإحالة الجديد: x${result.bonus.toFixed(1)}`,
    { parse_mode: 'HTML' }
  );
});

// شراء صناديق
['common', 'rare', 'epic', 'legendary'].forEach((type) => {
  bot.action(`buy_${type}`, async (ctx) => {
    const telegramId = String(ctx.from.id);
    const user = getUserByTelegramId(telegramId);

    if (!user) return ctx.reply('❌ ليس لديك حساب بعد.');

    const result = buyBox(user.id, type);
    if (result.error) {
      await ctx.answerCbQuery(`⚠️ ${result.error}`, { show_alert: true });
      return;
    }

    await ctx.answerCbQuery(`✅ ${result.message}`, { show_alert: true });

    // هل يريد فتحه الآن؟
    await ctx.replyWithHTML(
      `📦 تم شراء الصندوق ${type}!\n\nهل تريد فتحه الآن؟`,
      Markup.inlineKeyboard([
        [Markup.button.callback('🔓 فتح الآن', `open_${result.inventoryId}`)],
        [Markup.button.callback('🎒 حفظ في المخزون', 'inventory')],
      ])
    );
  });
});

// فتح صندوق
bot.action(/open_(.+)/, async (ctx) => {
  const inventoryId = ctx.match[1];
  const telegramId = String(ctx.from.id);
  const user = getUserByTelegramId(telegramId);

  if (!user) return ctx.reply('❌ ليس لديك حساب بعد.');

  const result = openBox(user.id, inventoryId);
  if (result.error) {
    await ctx.answerCbQuery(`⚠️ ${result.error}`, { show_alert: true });
    return;
  }

  let rewardText = '🎉 <b>المكافآت:</b>\n';
  result.rewards.forEach((r) => {
    switch (r.type) {
      case 'coins':
        rewardText += `🪙 +${r.amount} عملة\n`;
        break;
      case 'gems':
        rewardText += `💎 +${r.amount} جوهرة\n`;
        break;
      case 'rare_keys':
        rewardText += `🔑 +${r.amount} مفتاح نادر\n`;
        break;
      case 'badge':
        rewardText += `🏅 ${r.name} (+${r.bonus}% سرعة تعدين)\n`;
        break;
    }
  });

  await ctx.editMessageText(
    `🔓 <b>فتح الصندوق!</b>\n\n${rewardText}`,
    { parse_mode: 'HTML' }
  );
  await ctx.answerCbQuery('🎉 تم فتح الصندوق!');
});

// ─── تشغيل البوت ──────────────────────────────────────────────────

export function startBot() {
  bot.launch()
    .then(() => {
      console.log(`
  ╔══════════════════════════════════════════════════════╗
  ║          Shruva Network — Telegram Bot              ║
  ╠══════════════════════════════════════════════════════╣
  ║  البوت يعمل الآن!                                    ║
  ║  @${bot.botInfo?.username || 'unknown'}                                  ║
  ╚══════════════════════════════════════════════════════╝
      `);
    })
    .catch((err) => {
      console.error('[BOT] ❌ فشل تشغيل البوت:', err.message);
    });
}

// ─── التشغيل المباشر ──────────────────────────────────────────────

startBot();

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

export default bot;