// ═══════════════════════════════════════════════════════════════
// Shruva Network — Friends.jsx
// صفحة الأصدقاء — نظام الإحالات والدعوات
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { useGame } from '../App';
import * as api from '../api';

export default function Friends() {
  const { telegramId, status, setStatus, showToast } = useGame();
  const [claiming, setClaiming] = useState(false);
  const [copied, setCopied] = useState(false);

  const referralLink = status?.referralCode
    ? `${window.location.origin}?ref=${status.referralCode}`
    : '';

  const handleCopyLink = () => {
    if (navigator.clipboard && referralLink) {
      navigator.clipboard.writeText(referralLink);
      setCopied(true);
      showToast('📋 تم نسخ الرابط!', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClaim = async () => {
    if (claiming) return;
    setClaiming(true);

    const result = await api.claimReferral(telegramId);
    if (result.error) {
      showToast(`⚠️ ${result.error}`, 'error');
    } else {
      showToast(`💰 ${result.message}`, 'success');
      const newStatus = await api.getStatus(telegramId);
      if (!newStatus.error) setStatus(newStatus);
    }

    setClaiming(false);
  };

  if (!status) return null;

  const referralCount = status.referralCount || 0;
  const referralBonus = status.referralBonus || 1.0;
  const maxBonus = referralBonus >= 5.0;

  return (
    <div className="page-container">
      <h1 className="page-title">👥 الأصدقاء</h1>
      <p className="text-gothic-muted mb-6">
        ادعُ أصدقاءك إلى Shruva Network واحصل على مكافآت
      </p>

      {/* الإحصائيات */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="gothic-card p-4 text-center">
          <div className="text-3xl mb-2">👤</div>
          <p className="text-gothic-muted text-sm">الإحالات</p>
          <p className="font-mono text-3xl text-gothic-cream">{referralCount}</p>
        </div>
        <div className="gothic-card p-4 text-center">
          <div className="text-3xl mb-2">🚀</div>
          <p className="text-gothic-muted text-sm">مضاعف الإحالة</p>
          <p className="font-mono text-3xl text-amber-400">x{referralBonus.toFixed(1)}</p>
        </div>
      </div>

      {/* شريط التقدم للمضاعف */}
      <div className="gothic-card p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gothic-muted text-sm">التقدم للمضاعف التالي</span>
          <span className="text-gothic-muted text-sm">{maxBonus ? 'الحد الأقصى' : `x${(referralBonus + 0.1).toFixed(1)}`}</span>
        </div>
        <div className="gothic-progress">
          <div
            className="gothic-progress-fill"
            style={{ width: `${maxBonus ? 100 : (referralCount % 10) * 10}%` }}
          />
        </div>
      </div>

      {/* رابط الدعوة */}
      <div className="gothic-card p-6 mb-6">
        <h3 className="font-serif text-lg text-gothic-cream mb-3">🔗 رابط الدعوة</h3>
        <p className="text-gothic-muted text-sm mb-3">
          شارك هذا الرابط مع أصدقائك. كل من يسجل عبر رابطك يزيد مضاعف أرباحك!
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            readOnly
            value={referralLink || 'جاري تحميل الرابط...'}
            className="invite-input flex-1"
            onClick={(e) => e.target.select()}
          />
          <button
            onClick={handleCopyLink}
            className="gothic-btn-primary px-4 py-2.5 text-sm whitespace-nowrap"
            disabled={!referralLink}
          >
            {copied ? '✅ تم' : '📋 نسخ'}
          </button>
        </div>
      </div>

      {/* استلام المكافأة */}
      <div className="gothic-card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg text-gothic-cream">💰 مكافأة الإحالات</h3>
            <p className="text-gothic-muted text-sm">
              احصل على {Math.max(referralCount * 10 + 20, 20)} عملة عن إحالاتك
            </p>
          </div>
          <div className="text-4xl">💰</div>
        </div>

        <button
          onClick={handleClaim}
          disabled={claiming || referralCount === 0}
          className={`w-full ${referralCount > 0 ? 'gothic-btn-primary' : 'gothic-btn-disabled'}`}
        >
          {claiming ? 'جاري الاستلام...' : referralCount > 0 ? '💰 استلم المكافأة' : '💤 لا توجد إحالات بعد'}
        </button>
      </div>

      {/* تفاصيل النظام */}
      <div className="gothic-card p-4">
        <h4 className="font-semibold text-gothic-cream mb-3">📋 تفاصيل نظام الإحالات</h4>
        <div className="space-y-2 text-sm text-gothic-muted">
          <div className="flex items-start gap-3">
            <span className="text-amber-400 mt-0.5">•</span>
            <span>كل صديق يسجل عن طريقك يزيد عدد إحالاتك</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-amber-400 mt-0.5">•</span>
            <span>مضاعف الإحالة يزيد 0.1 لكل إحالة (الحد الأقصى x5)</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-amber-400 mt-0.5">•</span>
            <span>مكافأة الإحالات: 20 عملة أساسي + 10 عملات لكل إحالة</span>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-amber-400 mt-0.5">•</span>
            <span>مطلوب 3 إحالات على الأقل للمشاركة في الإيردروب</span>
          </div>
        </div>
      </div>
    </div>
  );
}