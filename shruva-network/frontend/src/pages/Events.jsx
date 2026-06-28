// ═══════════════════════════════════════════════════════════════
// Shruva Network — Events.jsx
// صفحة الأحداث — جمع المعززات والمفاتيح النادرة
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { useGame } from '../App';
import * as api from '../api';

export default function Events() {
  const { telegramId, status, setStatus, showToast } = useGame();
  const [collecting, setCollecting] = useState(false);

  const handleCollectBoost = async () => {
    if (collecting) return;
    setCollecting(true);

    const result = await api.collectEventBoost(telegramId);
    if (result.error) {
      showToast(`⚠️ ${result.error}`, 'error');
    } else {
      const msg = result.gainedKey
        ? '🎉 رائع! حصلت على مفتاح نادر!'
        : `⚡ تم جمع معزز! (${result.eventBoosts}/6)`;
      showToast(msg, 'success');

      // تحديث الحالة
      const newStatus = await api.getStatus(telegramId);
      if (!newStatus.error) setStatus(newStatus);
    }

    setCollecting(false);
  };

  if (!status) return null;

  const boosts = status.eventBoosts || 0;
  const points = status.eventPoints || 0;
  const canCollect = true; // يمكن جمع معزز واحد كل دورة تعدين

  return (
    <div className="page-container">
      <h1 className="page-title">🎁 الأحداث</h1>
      <p className="text-gothic-muted mb-6">
        اجمع المعززات لتحصل على نقاط، وكل 7 نقاط تمنحك مفتاحًا نادرًا!
      </p>

      {/* مسار الأحداث (Event Track) */}
      <div className="gothic-card p-6 mb-6">
        <h3 className="font-serif text-lg text-gothic-cream mb-4 flex items-center gap-2">
          🎯 مسار المعززات
        </h3>

        {/* 7 نقاط */}
        <div className="flex justify-between gap-2 mb-4">
          {[1, 2, 3, 4, 5, 6, 7].map((dot) => (
            <div
              key={dot}
              className={`event-dot ${boosts >= dot ? 'filled' : ''} ${boosts + 1 === dot ? 'active' : ''}`}
            >
              {dot <= boosts ? '✅' : dot}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gothic-muted text-sm">المعززات المجمعة</p>
            <p className="font-mono text-2xl text-gothic-cream">{boosts} / 6</p>
          </div>
          <div className="h-10 w-px bg-gothic-border/30" />
          <div>
            <p className="text-gothic-muted text-sm">النقاط</p>
            <p className="font-mono text-2xl text-amber-400">{points} / 7</p>
          </div>
          <div className="h-10 w-px bg-gothic-border/30" />
          <div>
            <p className="text-gothic-muted text-sm">المفاتيح النادرة</p>
            <p className="font-mono text-2xl text-amber-500">{status.rareKeys || 0}</p>
          </div>
        </div>

        {/* شريط التقدم */}
        <div className="gothic-progress mb-1">
          <div
            className="gothic-progress-fill"
            style={{ width: `${(boosts / 6) * 100}%` }}
          />
        </div>
        <p className="text-gothic-muted text-xs">
          {boosts >= 6
            ? '🎉 اكتملت! تم منح نقطة.'
            : `${6 - boosts} معززات متبقية للنقطة التالية`}
        </p>
      </div>

      {/* زر الجمع */}
      <div className="gothic-card p-6 mb-6 text-center">
        <div className="text-6xl mb-4">⚡</div>
        <h3 className="font-serif text-lg text-gothic-cream mb-2">اجمع معززًا</h3>
        <p className="text-gothic-muted text-sm mb-4">
          كلما أطعمت المخلوق أو حصدت التعدين، تحصل على معزز
          <br />
          6 معززات = نقطة واحدة
          <br />
          7 نقاط = 🗝️ مفتاح نادر
        </p>

        <button
          onClick={handleCollectBoost}
          disabled={collecting}
          className="gothic-btn-primary w-full"
        >
          {collecting ? '⚡ جاري الجمع...' : '⚡ اجمع معززًا'}
        </button>
      </div>

      {/* شرح النظام */}
      <div className="gothic-card p-4">
        <h4 className="font-semibold text-gothic-cream mb-3">📋 تفاصيل النظام</h4>
        <div className="space-y-2 text-sm text-gothic-muted">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-amber-900/30 flex items-center justify-center text-amber-400 font-bold">1</span>
            <span>اجمع 6 معززات عن طريق التعدين والإطعام</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-amber-900/30 flex items-center justify-center text-amber-400 font-bold">2</span>
            <span>كل 6 معززات = نقطة واحدة</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-amber-900/30 flex items-center justify-center text-amber-400 font-bold">3</span>
            <span>عند 7 نقاط، تحصل على 🗝️ مفتاح نادر</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-amber-900/30 flex items-center justify-center text-amber-400 font-bold">4</span>
            <span>استخدم المفاتيح النادرة لشراء الصناديق النادرة</span>
          </div>
        </div>
      </div>
    </div>
  );
}