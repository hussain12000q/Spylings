// ═══════════════════════════════════════════════════════════════
// Shruva Network — Inventory.jsx
// المخزون — الصناديق والباجات
// ═══════════════════════════════════════════════════════════════

import React, { useState, useEffect } from 'react';
import { useGame } from '../App';
import * as api from '../api';

export default function Inventory() {
  const { telegramId, showToast } = useGame();
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(null);
  const [equipping, setEquipping] = useState(null);

  const loadInventory = async () => {
    setLoading(true);
    const data = await api.getInventory(telegramId);
    if (!data.error) {
      setInventory(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadInventory();
  }, [telegramId]);

  const handleOpenBox = async (invId) => {
    if (opening) return;
    setOpening(invId);

    const result = await api.openBox(telegramId, invId);
    if (result.error) {
      showToast(`⚠️ ${result.error}`, 'error');
    } else {
      const rewards = result.rewards.map((r) => {
        switch (r.type) {
          case 'coins': return `🪙 +${r.amount}`;
          case 'gems': return `💎 +${r.amount}`;
          case 'rare_keys': return `🔑 +${r.amount}`;
          case 'badge': return `🏅 ${r.name}`;
          default: return '';
        }
      }).join(' | ');
      showToast(`🎉 ${rewards}`, 'success');
      loadInventory();
    }

    setOpening(null);
  };

  const handleEquip = async (badgeId) => {
    if (equipping) return;
    setEquipping(badgeId);

    const result = await api.equipBadge(telegramId, badgeId);
    if (result.success) {
      showToast('✅ تم تجهيز الباجة', 'success');
      loadInventory();
    }

    setEquipping(null);
  };

  const getBoxIcon = (type) => {
    switch (type) {
      case 'common_box': return { icon: '📦', color: 'common', name: 'عادي' };
      case 'rare_box': return { icon: '🔐', color: 'rare', name: 'نادر' };
      case 'epic_box': return { icon: '🧰', color: 'epic', name: 'ملحمي' };
      case 'legendary_box': return { icon: '👑', color: 'legendary', name: 'أسطوري' };
      default: return { icon: '📦', color: 'common', name: type };
    }
  };

  // تجميع الصناديق حسب النوع
  const countBoxes = (boxes) => {
    const counts = {};
    boxes.forEach((b) => {
      counts[b.item_type] = (counts[b.item_type] || 0) + 1;
    });
    return Object.entries(counts).map(([type, count]) => ({ type, count }));
  };

  if (loading) {
    return (
      <div className="page-container">
        <h1 className="page-title">🎒 المخزون</h1>
        <div className="flex items-center justify-center py-16">
          <div className="loading-spinner" />
        </div>
      </div>
    );
  }

  const boxes = inventory?.boxes || [];
  const badges = inventory?.badges || [];
  const boxSummary = countBoxes(boxes);

  return (
    <div className="page-container">
      <h1 className="page-title">🎒 المخزون</h1>
      <p className="text-gothic-muted mb-6">كل الصناديق والباجات التي تملكها</p>

      {/* ملخص الصناديق */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {boxSummary.length === 0 ? (
          <div className="gothic-card p-4 col-span-2 text-center">
            <div className="empty-state-icon text-3xl mb-2">📭</div>
            <p className="text-gothic-muted">لا توجد صناديق في المخزون</p>
            <p className="text-gothic-muted text-sm mt-1">اشترِ صناديق من المتجر</p>
          </div>
        ) : (
          boxSummary.map(({ type, count }) => {
            const info = getBoxIcon(type);
            return (
              <div key={type} className="gothic-card p-4 text-center">
                <div className={`box-icon box-${info.color} mx-auto mb-2 w-14 h-14`}>
                  {info.icon}
                </div>
                <p className="font-semibold text-gothic-cream">{info.name}</p>
                <p className="font-mono text-2xl text-amber-400">{count}</p>
              </div>
            );
          })
        )}
      </div>

      {/* قائمة الصناديق للفتح */}
      {boxes.length > 0 && (
        <div className="mb-8">
          <h3 className="font-serif text-xl text-gothic-cream mb-3">الصناديق المغلقة</h3>
          <div className="grid gap-2">
            {boxes.map((box) => {
              const info = getBoxIcon(box.item_type);
              return (
                <div key={box.id} className="store-item">
                  <div className={`box-icon box-${info.color}`}>
                    {info.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gothic-cream">صندوق {info.name}</p>
                    <p className="text-gothic-muted text-xs font-mono">
                      معرف: {box.id.slice(0, 8)}...
                    </p>
                  </div>
                  <button
                    onClick={() => handleOpenBox(box.id)}
                    disabled={opening === box.id}
                    className="gothic-btn-primary text-sm px-4 py-2"
                  >
                    {opening === box.id ? '🔓...' : '🔓 فتح'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* الباجات */}
      <div>
        <h3 className="font-serif text-xl text-gothic-cream mb-3">🏅 الباجات</h3>
        {badges.length === 0 ? (
          <div className="gothic-card p-4 text-center">
            <p className="text-gothic-muted">لا توجد باجات بعد</p>
            <p className="text-gothic-muted text-sm mt-1">افتح الصناديق للحصول على الباجات</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {badges.map((badge) => {
              const bonus = badge.bonus_percent || 0;
              const rarity = bonus >= 20 ? 'legendary' : bonus >= 12 ? 'epic' : bonus >= 6 ? 'rare' : 'common';
              return (
                <div
                  key={badge.id}
                  className={`store-item ${badge.is_equipped ? 'ring-1 ring-amber-500/40' : ''}`}
                >
                  <div className={`box-icon box-${rarity}`}>
                    🏅
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gothic-cream">{badge.badge_name}</p>
                    <p className="text-amber-400 font-mono text-sm">+{bonus}% سرعة تعدين</p>
                    {badge.is_equipped && (
                      <span className="badge-chip equipped text-amber-400 text-xs">✅ مفعلة</span>
                    )}
                  </div>
                  {!badge.is_equipped && (
                    <button
                      onClick={() => handleEquip(badge.id)}
                      disabled={equipping === badge.id}
                      className="gothic-btn-secondary text-sm px-3 py-1.5"
                    >
                      {equipping === badge.id ? '...' : 'تجهيز'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}