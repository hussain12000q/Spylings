// ═══════════════════════════════════════════════════════════════
// Shruva Network — Home.jsx
// الصفحة الرئيسية — حالة المخلوق، التعدين، الإحصائيات
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect, useCallback } from 'react';
import { useGame } from '../App';
import Creature from '../components/Creature';
import * as api from '../api';

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function Home() {
  const { telegramId, status, setStatus, showToast } = useGame();
  const [countdown, setCountdown] = useState(0);
  const [feeding, setFeeding] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [creatureMood, setCreatureMood] = useState('happy');
  const [animating, setAnimating] = useState(false);

  // تحديث الكاونتر
  useEffect(() => {
    if (!status) return;

    if (status.isMining && status.remaining > 0) {
      setCountdown(status.remaining);
      setCreatureMood('happy');

      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setCreatureMood('hungry');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    } else if (status.isHungry) {
      setCreatureMood('hungry');
      setCountdown(0);
    }
  }, [status?.isMining, status?.isHungry, status?.remaining]);

  // إطعام المخلوق
  const handleFeed = useCallback(async () => {
    if (feeding || animating) return;
    setFeeding(true);
    setCreatureMood('eating');
    setAnimating(true);

    const result = await api.feedCreature(telegramId);
    if (result.error) {
      showToast(result.error, 'error');
      setCreatureMood('hungry');
    } else {
      showToast(`🍽️ تم إطعام Shru! +${result.coins} 🪙 +${result.gems} 💎`, 'success');
      setCreatureMood('happy');
      setCountdown(4 * 60 * 60);

      // تحديث الحالة
      const newStatus = await api.getStatus(telegramId);
      if (!newStatus.error) setStatus(newStatus);
    }

    setTimeout(() => {
      setFeeding(false);
      setAnimating(false);
    }, 1500);
  }, [telegramId, feeding, animating, setStatus, showToast]);

  // تحصيل التعدين
  const handleCollect = useCallback(async () => {
    if (collecting) return;
    setCollecting(true);

    const result = await api.collectMining(telegramId);
    if (result.error) {
      showToast(result.error, 'error');
    } else {
      showToast(`⛏️ تم تحصيل +${result.coins} 🪙 +${result.gems} 💎`, 'success');
      setCreatureMood('hungry');
      setCountdown(0);

      const newStatus = await api.getStatus(telegramId);
      if (!newStatus.error) setStatus(newStatus);
    }

    setCollecting(false);
  }, [telegramId, collecting, setStatus, showToast]);

  if (!status) return null;

  const canFeed = status.isHungry && !status.isMining;
  const canCollect = status.isMining && countdown === 0;
  const countdownClass = countdown > 3600 ? 'normal' : countdown > 600 ? 'warning' : 'danger';
  const isDemo = telegramId === 'demo_user';

  return (
    <div className="page-container">
      {/* الهيدر */}
      <header className="flex items-center justify-between mb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-amber-500">
            Shruva Network
          </p>
          <h1 className="font-serif text-2xl md:text-3xl text-gothic-cream mt-1 leading-tight">
            {status.isMining ? '⛏️ التعدين قيد التشغيل' :
             status.isHungry ? '😠 Shru جائع!' :
             '🐹 Shru ينتظر'}
          </h1>
        </div>
        {isDemo && (
          <div className="rounded-full border border-amber-500/30 px-3 py-1 font-mono text-xs text-amber-500">
            تجريبي
          </div>
        )}
      </header>

      {/* المخلوق */}
      <div className="gothic-card p-6 mb-4 text-center">
        <Creature mood={creatureMood} onClick={canFeed ? handleFeed : undefined} />
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatCard
          icon="🪙"
          label="العملات"
          value={status.coins?.toLocaleString() || '0'}
        />
        <StatCard
          icon="💎"
          label="الجواهر"
          value={status.gems?.toLocaleString() || '0'}
        />
        <StatCard
          icon="🔑"
          label="المفاتيح النادرة"
          value={status.rareKeys || '0'}
        />
        <StatCard
          icon="🚀"
          label="سرعة التعدين"
          value={`x${(status.speedBonus || 1).toFixed(2)}`}
        />
      </div>

      {/* عداد التعدين */}
      {(status.isMining || countdown > 0) && (
        <div className="gothic-card p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gothic-muted text-sm">الوقت المتبقي للتعدين</span>
            <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className={`countdown ${countdownClass} text-center`}>
            {formatTime(countdown)}
          </div>
          {/* شريط التقدم */}
          <div className="gothic-progress mt-3">
            <div
              className="gothic-progress-fill"
              style={{
                width: `${(countdown / (4 * 3600)) * 100}%`,
              }}
            />
          </div>
          <p className="text-gothic-muted text-xs mt-2 text-center font-mono">
            الجوع سيعود بعد انتهاء العداد
          </p>
        </div>
      )}

      {/* أزرار التحكم */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={handleFeed}
          disabled={!canFeed || feeding}
          className={canFeed && !feeding ? 'gothic-btn-primary flex items-center justify-center gap-2' : 'gothic-btn-disabled flex items-center justify-center gap-2'}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2" />
            <path d="M7 2v20" />
            <path d="M21 15V2a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
          </svg>
          {feeding ? 'جاري الإطعام...' : canFeed ? '🍽️ أطعم Shru' : status.isMining ? '✅ تم الإطعام' : '⏳ انتظر...'}
        </button>

        <button
          onClick={handleCollect}
          disabled={!canCollect || collecting}
          className={canCollect && !collecting ? 'gothic-btn-danger flex items-center justify-center gap-2' : 'gothic-btn-disabled flex items-center justify-center gap-2'}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 13l-8.381 8.38a1 1 0 01-3.001-3L11 9.999" />
            <path d="M15.973 4.027A13 13 0 005.902 2.373c-1.398.342-1.092 2.158.277 2.601a19.9 19.9 0 015.822 3.024" />
            <path d="M16.001 11.999a19.9 19.9 0 013.024 5.824c.444 1.369 2.26 1.676 2.603.278A13 13 0 0020 8.069" />
          </svg>
          {collecting ? 'جاري التحصيل...' : canCollect ? '⛏️ احصد التعدين' : '⏳ لم ينته بعد'}
        </button>
      </div>

      {/* قسم الإحالات (مختصر) */}
      <div className="gothic-card p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gothic-muted text-sm">الإحالات</p>
            <p className="text-2xl font-semibold text-gothic-cream">{status.referralCount || 0}</p>
            <p className="text-gothic-muted text-xs">مضاعف: x{(status.referralBonus || 1).toFixed(1)}</p>
          </div>
          <div className="text-4xl">👥</div>
        </div>
      </div>

      {/* السطر الأخير — حالة التعدين */}
      <div className="text-center font-mono text-xs text-gothic-muted mt-2">
        {status.isMining ? '⛏️ Shru يعمل بجد ليجمع العملات...' :
         status.isHungry ? '🍽️ أطعم Shru لبدء التعدين!' :
         '😴 Shru في انتظارك...'}
      </div>
    </div>
  );
}

// ─── مكون بطاقة الإحصاء ──────────────────────────────────────────

function StatCard({ icon, label, value }) {
  return (
    <div className="gothic-card p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-gothic-muted text-xs uppercase tracking-wider">{label}</span>
      </div>
      <p className="font-mono text-2xl text-gothic-cream">{value}</p>
    </div>
  );
}