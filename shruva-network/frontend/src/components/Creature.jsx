// ═══════════════════════════════════════════════════════════════
// Shruva Network — Creature.jsx
// شخصية Shru — الهامستر المحقق (CSS Art)
// ═══════════════════════════════════════════════════════════════

import React from 'react';

/**
 * حالات المخلوق:
 * - happy: سعيد — عندما يعمل التعدين
 * - hungry: غاضب/جائع — عندما يكون جائعًا
 * - eating: يأكل — عند الإطعام
 * - sleeping: نائم — لا يوجد تفاعل
 * - photo: يلتقط صورة — حدث خاص
 */
export default function Creature({ mood = 'happy', onClick }) {
  const moodClass = {
    happy: 'happy',
    hungry: 'angry',
    eating: 'eating',
    sleeping: 'sleeping',
    photo: 'photo',
  }[mood] || 'happy';

  return (
    <button
      onClick={onClick}
      className={`shru-creature ${moodClass} focus:outline-none`}
      title={
        mood === 'hungry' ? 'Shru جائع! يحتاج للطعام' :
        mood === 'happy' ? 'Shru سعيد ويعمل' :
        mood === 'eating' ? 'Shru يأكل...' :
        mood === 'sleeping' ? 'Shru نائم' :
        'Shru يلتقط صورة'
      }
    >
      {/* المعطف */}
      <div className="shru-coat" />

      {/* الجسد */}
      <div className="shru-body">
        {/* الأذنان */}
        <div className="shru-ear-left" />
        <div className="shru-ear-right" />

        {/* الوجه */}
        <div className="shru-face">
          {/* العينان */}
          <div className="shru-eye-left">
            <div className="shru-pupil" />
          </div>
          <div className="shru-eye-right">
            <div className="shru-pupil" />
          </div>

          {/* الأنف */}
          <div className="shru-nose" />

          {/* الفم حسب الحالة */}
          <div className={`shru-mouth ${
            mood === 'hungry' ? 'angry' :
            mood === 'eating' ? 'eating' :
            'happy'
          }`} />

          {/* الخدود */}
          <div className="shru-cheek-left" />
          <div className="shru-cheek-right" />
        </div>

        {/* الكاميرا */}
        <div className="shru-camera" />
      </div>

      {/* قبعة المحقق */}
      <div className="shru-hat" />
      <div className="shru-hat-top" />
      <div className="shru-hat-band" />

      {/* العدسة المكبرة */}
      {mood !== 'sleeping' && <div className="shru-magnifier" />}
    </button>
  );
}