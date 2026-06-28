// ═══════════════════════════════════════════════════════════════
// Shruva Network — Shop.jsx
// صفحة المتجر — شراء الصناديق
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { useGame } from '../App';
import * as api from '../api';

const boxes = [
  {
    id: 'common',
    name: 'الصندوق العادي',
    cost: '80 عملة',
    type: 'coins',
    description: 'يحتوي على باجات عادية أو عملات إضافية',
    icon: '📦',
    color: 'common',
    rarity: '🟫',
    apiType: 'common',
  },
  {
    id: 'rare',
    name: 'الصندوق النادر',
    cost: '1 مفتاح نادر',
    type: 'keys',
    description: 'باجات عالية المكافأة + جواهر ثمينة',
    icon: '🔐',
    color: 'rare',
    rarity: '🟦',
    apiType: 'rare',
  },
  {
    id: 'epic',
    name: 'الصندوق الملحمي',
    cost: '200 عملة',
    type: 'coins',
    description: 'جواهر، عملات، وفرصة لباجة نادرة',
    icon: '🧰',
    color: 'epic',
    rarity: '🟪',
    apiType: 'epic',
  },
  {
    id: 'legendary',
    name: 'الصندوق الأسطوري',
    cost: '500 عملة',
    type: 'coins',
    description: 'كل شيء! + باجة أسطورية مضمونة بقوة 30%',
    icon: '👑',
    color: 'legendary',
    rarity: '🟨',
    apiType: 'legendary',
  },
];

export default function Shop() {
  const { telegramId, status, showToast } = useGame();
  const [buying, setBuying] = useState(null);

  const handleBuy = async (box) => {
    if (buying) return;
    setBuying(box.id);

    const result = await api.buyBox(telegramId, box.apiType);
    if (result.error) {
      showToast(`⚠️ ${result.error}`, 'error');
    } else {
      showToast(`✅ ${result.message}`, 'success');
    }

    setBuying(null);
  };

  if (!status) return null;

  return (
    <div className="page-container">
      <h1 className="page-title">📦 المتجر</h1>
      <p className="text-gothic-muted mb-6">
        اختر صندوقًا لشرائه وافتحه للحصول على جوائز قيمة
      </p>

      {/* رصيد المستخدم */}
      <div className="gothic-card p-4 mb-6 flex items-center justify-between">
        <span className="text-gothic-muted text-sm">رصيدك الحالي</span>
        <div className="flex items-center gap-4">
          <span className="font-mono text-lg text-gothic-cream">🪙 {status.coins?.toLocaleString() || 0}</span>
          <span className="font-mono text-lg text-gothic-cream">🔑 {status.rareKeys || 0}</span>
        </div>
      </div>

      {/* قائمة الصناديق */}
      <div className="grid gap-4">
        {boxes.map((box) => (
          <div key={box.id} className="store-item">
            <div className={`box-icon box-${box.color}`}>
              {box.icon}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gothic-cream flex items-center gap-2">
                {box.rarity} {box.name}
              </h3>
              <p className="text-gothic-muted text-sm mt-1">{box.description}</p>
              <p className="font-mono text-amber-400 text-sm mt-1">
                💰 {box.cost}
              </p>
            </div>

            <button
              onClick={() => handleBuy(box)}
              disabled={buying === box.id || (
                box.type === 'keys' ? (status.rareKeys || 0) < 1 : (status.coins || 0) < parseInt(box.cost)
              )}
              className={
                (box.type === 'keys' ? (status.rareKeys || 0) >= 1 : (status.coins || 0) >= parseInt(box.cost))
                  ? 'gothic-btn-primary text-sm px-4 py-2'
                  : 'gothic-btn-disabled text-sm px-4 py-2'
              }
            >
              {buying === box.id ? 'جاري...' : 'شراء'}
            </button>
          </div>
        ))}
      </div>

      {/* ملاحظات */}
      <div className="gothic-card p-4 mt-6">
        <h4 className="font-semibold text-gothic-cream mb-2">💡 ملاحظات</h4>
        <ul className="text-gothic-muted text-sm space-y-1 list-disc list-inside">
          <li>الصناديق العادية تمنح باجات تزيد سرعة التعدين</li>
          <li>الصناديق النادرة تتطلب مفتاحًا نادرًا لشرائها</li>
          <li>الصناديق الأسطورية مضمونة بباجة أسطورية بقوة 30%</li>
          <li>يمكنك فتح الصناديق من صفحة المخزون</li>
        </ul>
      </div>
    </div>
  );
}