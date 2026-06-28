// ═══════════════════════════════════════════════════════════════
// Shruva Network — App.jsx
// المكون الرئيسي مع التوجيه
// ═══════════════════════════════════════════════════════════════

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useSearchParams } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Inventory from './pages/Inventory';
import Events from './pages/Events';
import Friends from './pages/Friends';
import Airdrop from './pages/Airdrop';
import * as api from './api';

// ─── سياق اللعبة ────────────────────────────────────────────────

export const GameContext = createContext(null);

export function useGame() {
  return useContext(GameContext);
}

// ─── المكون الرئيسي ─────────────────────────────────────────────

export default function App() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const telegramId = searchParams.get('tg') || localStorage.getItem('shruva_tg_id') || 'demo_user';
  const refCode = searchParams.get('ref') || null;

  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // حفظ telegramId
  useEffect(() => {
    if (searchParams.get('tg')) {
      localStorage.setItem('shruva_tg_id', searchParams.get('tg'));
    }
  }, [searchParams]);

  // تحميل الحالة
  const refreshStatus = useCallback(async () => {
    try {
      const data = await api.getStatus(telegramId);
      if (data.error && data.error.includes('غير موجود')) {
        // تسجيل مستخدم جديد
        const registerData = await api.register(telegramId, null, 'مستخدم', refCode);
        if (registerData.user) {
          const newStatus = await api.getStatus(telegramId);
          setStatus(newStatus);
        }
      } else if (!data.error) {
        setStatus(data);
      }
    } catch (err) {
      setError('فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }, [telegramId, refCode]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  // Toast
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // دورة تحديث كل 10 ثوانٍ
  useEffect(() => {
    const interval = setInterval(() => {
      if (telegramId) {
        api.getStatus(telegramId).then((data) => {
          if (!data.error) setStatus(data);
        });
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [telegramId]);

  const contextValue = {
    telegramId,
    status,
    setStatus,
    loading,
    error,
    refreshStatus,
    showToast,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gothic-bg flex items-center justify-center">
        <div className="text-center">
          <div className="shru-creature happy mx-auto mb-6">
            <div className="shru-body">
              <div className="shru-ear-left" />
              <div className="shru-ear-right" />
              <div className="shru-face">
                <div className="shru-eye-left"><div className="shru-pupil" /></div>
                <div className="shru-eye-right"><div className="shru-pupil" /></div>
                <div className="shru-nose" />
                <div className="shru-mouth happy" />
                <div className="shru-cheek-left" />
                <div className="shru-cheek-right" />
              </div>
            </div>
            <div className="shru-hat" />
            <div className="shru-hat-top" />
            <div className="shru-hat-band" />
            <div className="shru-coat" />
            <div className="shru-magnifier" />
            <div className="shru-camera" />
          </div>
          <div className="loading-spinner mx-auto mb-3" />
          <p className="text-gothic-muted font-mono text-sm">جاري تحميل Shruva Network...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gothic-bg flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">😿</div>
          <h2 className="font-serif text-2xl text-gothic-cream mb-2">عذرًا، حدث خطأ</h2>
          <p className="text-gothic-muted mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="gothic-btn-primary"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <GameContext.Provider value={contextValue}>
      <div className="min-h-screen bg-gothic-bg">
        <div className="texture-overlay" />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/events" element={<Events />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/airdrop" element={<Airdrop />} />
        </Routes>

        <BottomNav />

        {/* Toast */}
        {toast && (
          <div className={`toast visible ${toast.type}`}>
            {toast.message}
          </div>
        )}
      </div>
    </GameContext.Provider>
  );
}