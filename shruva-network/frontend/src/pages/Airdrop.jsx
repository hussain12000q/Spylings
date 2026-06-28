// ═══════════════════════════════════════════════════════════════
// Shruva Network — Airdrop.jsx
// صفحة الإيردروب — التوزيع المجاني للرموز
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { useGame } from '../App';
import * as api from '../api';

export default function Airdrop() {
  const { telegramId, status, setStatus, showToast } = useGame();
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const handleClaim = async () => {
    if (claiming || claimed) return;
    setClaiming(true);

    const result = await api.claimAirdrop(telegramId);
    if (result.error) {
      showToast(`⚠️ ${result.error}`, 'error');

      // إذا كان الخطأ بسبب قلة الإحالات، نوجه المستخدم لصفحة الأصدقاء
      if (result.error.includes('3 أصدقاء')) {
        showToast('ادعُ 3 أصدقاء أولاً من صفحة الأصدقاء', 'error');
      }
    } else {
      showToast(`🎉 تم استلام ${result.coins} عملة و ${result.gems} جوهرة!`, 'success');
      setClaimed(true);
      const newStatus = await api.getStatus(telegramId);
      if (!newStatus.error) setStatus(newStatus);
    }

    setClaiming(false);
  };

  if (!status) return null;

  const referralCount = status.referralCount || 0;
  const canClaim = referralCount >= 3 && !claimed;

  return (
    <div className="page-container">
      <h1 className="page-title">🎁 الإيردروب</h1>
      <p className="text-gothic-muted mb-6">
        التوزيع المجاني للرموز — ادعُ أصدقاءك لتكون مؤهلاً
      </p>

      {/* بطاقة الإيردروب الرئيسية */}
      <div className={`gothic-card p-8 mb-6 text-center airdrop-glow ${claimed ? 'opacity-60' : ''}`}>
        <div className="text-7xl mb-4 animate-float">🎁</div>
        <h2 className="font-serif text-2xl text-gothic-cream mb-2">
          {claimed ? '✅ تم استلام الإيردروب!' : 'الإيردروب متاح!'}
        </h2>
        <p className="text-gothic-muted mb-2">
          {claimed
            ? 'لقد استلمت حصتك من الإيردروب. ترقب المزيد!'
            : canClaim
              ? 'أنت مؤهل! استلم حصتك الآن.'
              : `تحتاج ${3 - referralCount} إحالات إضافية لتكون مؤهلاً`
          }
        </p>

        {/* المكافآت المتوقعة */}
        <div className="grid grid-cols-2 gap-4 my-6 max-w-xs mx-auto">
          <div className="gothic-card p-3">
            <p className="text-3xl mb-1">🪙</p>
            <p className="text-gothic-muted text-xs">عملات</p>
            <p className="font-mono text-lg text-gothic-cream">100-600</p>
          </div>
          <div className="gothic-card p-3">
            <p className="text-3xl mb-1">💎</p>
            <p className="text-gothic-muted text-xs">جواهر</p>
            <p className="font-mono text-lg text-gothic-cream">10-60</p>
          </div>
        </div>

        {/* زر الاستلام */}
        {!claimed && (
          <button
            onClick={handleClaim}
            disabled={!canClaim || claiming}
            className={canClaim ? 'gothic-btn-primary text-lg px-8 py-4' : 'gothic-btn-disabled text-lg px-8 py-4'}
          >
            {claiming
              ? '🎁 جاري الاستلام...'
              : canClaim
                ? '🎁 استلم الإيردروب'
                : `🔒 ادعُ ${3 - referralCount} أصدقاء`
            }
          </button>
        )}

        {claimed && (
          <div className="mt-4 text-emerald-400 font-semibold">✅ تم الاستلام بنجاح!</div>
        )}
      </div>

      {/* الشروط */}
      <div className="gothic-card p-4 mb-6">
        <h3 className="font-semibold text-gothic-cream mb-3">📋 شروط الإيردروب</h3>
        <div className="space-y-3">
          <div className={`flex items-center gap-3 ${referralCount >= 3 ? 'text-emerald-400' : 'text-gothic-muted'}`}>
            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
              referralCount >= 3 ? 'bg-emerald-900/40 border border-emerald-600/30' : 'bg-gothic-border/20'
            }`}>
              {referralCount >= 3 ? '✅' : '1'}
            </span>
            <span>ادعُ 3 أصدقاء على الأقل</span>
          </div>
          <div className={`flex items-center gap-3 ${status.isMining ? 'text-emerald-400' : 'text-gothic-muted'}`}>
            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
              status.isMining ? 'bg-emerald-900/40 border border-emerald-600/30' : 'bg-gothic-border/20'
            }`}>
              {status.isMining ? '✅' : '2'}
            </span>
            <span>كن قد أطعمت Shru مرة واحدة على الأقل</span>
          </div>
          <div className="flex items-center gap-3 text-gothic-muted">
            <span className="w-8 h-8 rounded-full bg-gothic-border/20 flex items-center justify-center font-bold text-sm">3</span>
            <span>استلم الإيردروب مرة واحدة فقط</span>
          </div>
        </div>
      </div>

      {/* حالة المستخدم */}
      <div className="gothic-card p-4">
        <h3 className="font-semibold text-gothic-cream mb-3">📊 حالتك</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gothic-muted">الإحالات الحالية</p>
            <p className={`font-mono text-lg ${referralCount >= 3 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {referralCount} / 3
            </p>
          </div>
          <div>
            <p className="text-gothic-muted">حالة التعدين</p>
            <p className={`font-mono text-lg ${status.isMining ? 'text-emerald-400' : 'text-gothic-cream'}`}>
              {status.isMining ? '✅ نشط' : '⏸️ غير نشط'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}