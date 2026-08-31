/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import {
  LineUserProfile,
  UserStats,
  Badge,
  SyncStatus,
} from './types';
import { INITIAL_BADGES } from './data/badgeData';
import { sendToGoogleAppsScript } from './services/gasService';
import { soundEngine } from './utils/sound';
import { initLiff } from './services/liffService';

import { Navbar } from './components/Navbar';
import { GamifiedProfileHeader } from './components/GamifiedProfileHeader';
import { DailyCheckInTab } from './components/DailyCheckInTab';
import { QuizTab } from './components/QuizTab';
import { BadgesTab } from './components/BadgesTab';
import { LeaderboardTab } from './components/LeaderboardTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { GoogleSheetHubTab } from './components/GoogleSheetHubTab';
import { LineLoginModal } from './components/LineLoginModal';

const INITIAL_STATS: UserStats = {
  totalXP: 0,
  level: 1,
  currentLevelXP: 0,
  nextLevelXP: 200,
  completedLessons: 0,
  completedMissions: 0,
  unlockedBadges: [],
  checkInStreak: 0,
  lastCheckInDate: null,
  rank: 1,
  categoryScores: {},
};

export default function App() {
  // 1. User & Stats state
  const [user, setUser] = useState<LineUserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('hw_line_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed.pictureUrl &&
          (parsed.pictureUrl.includes('images.unsplash.com') || parsed.pictureUrl.includes('dicebear.com/7.x/bottts'))
        ) {
          parsed.pictureUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(parsed.displayName || 'Student')}&backgroundColor=00B900,0ea5e9,6366f1&textColor=ffffff`;
        }
        return parsed;
      }
    } catch {
      // fallback
    }
    return null;
  });

  // Helper to load user-specific stats
  const getUserStats = (userId?: string): UserStats => {
    if (!userId) return INITIAL_STATS;
    try {
      const saved = localStorage.getItem(`hw_stats_${userId}`);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_STATS;
  };

  // Helper to load user-specific badges
  const getUserBadges = (userId?: string): Badge[] => {
    if (!userId) return INITIAL_BADGES.map((b) => ({ ...b, isUnlocked: false, unlockedAt: undefined }));
    try {
      const saved = localStorage.getItem(`hw_badges_${userId}`);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_BADGES.map((b) => ({ ...b, isUnlocked: false, unlockedAt: undefined }));
  };

  const [stats, setStats] = useState<UserStats>(() => {
    try {
      const savedUser = localStorage.getItem('hw_line_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        return getUserStats(u?.userId);
      }
    } catch {}
    return INITIAL_STATS;
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
    try {
      const savedUser = localStorage.getItem('hw_line_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        return getUserBadges(u?.userId);
      }
    } catch {}
    return INITIAL_BADGES.map((b) => ({ ...b, isUnlocked: false, unlockedAt: undefined }));
  });

  // 2. Navigation Tab state
  const [activeTab, setActiveTab] = useState<
    'checkin' | 'quiz' | 'badges' | 'leaderboard' | 'analytics' | 'sheets'
  >('quiz');

  // 3. UI states
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    lastSynced: null,
    isSyncing: false,
    status: 'idle',
    message: 'พร้อมเชื่อมต่อ Google Apps Script',
  });

  // Persist state to localStorage per user
  useEffect(() => {
    localStorage.setItem('hw_line_user', JSON.stringify(user));
    if (user?.userId) {
      localStorage.setItem(`hw_stats_${user.userId}`, JSON.stringify(stats));
      localStorage.setItem(`hw_badges_${user.userId}`, JSON.stringify(badges));

      // Also register into students list for real leaderboard calculation
      try {
        const rawList = localStorage.getItem('hw_registered_students');
        const students: any[] = rawList ? JSON.parse(rawList) : [];
        const index = students.findIndex((s) => s.userId === user.userId);
        const studentObj = {
          userId: user.userId,
          displayName: user.displayName,
          pictureUrl: user.pictureUrl,
          level: stats.level,
          totalXP: stats.totalXP,
          badgesCount: stats.unlockedBadges.length,
          lastActive: 'เพิ่งใช้งาน',
        };
        if (index >= 0) {
          students[index] = studentObj;
        } else {
          students.push(studentObj);
        }
        localStorage.setItem('hw_registered_students', JSON.stringify(students));
      } catch (err) {
        console.warn('Leaderboard save error:', err);
      }
    }
  }, [user, stats, badges]);

  // Check LIFF login on startup
  useEffect(() => {
    const tryAutoLiff = async () => {
      try {
        const res = await initLiff();
        if (res.success && res.user && !user) {
          setUser(res.user);
          setStats(getUserStats(res.user.userId));
          setBadges(getUserBadges(res.user.userId));
        }
      } catch (err) {
        console.warn('Auto LIFF init error:', err);
      }
    };
    tryAutoLiff();
  }, []);

  // Unlock Badge Handler
  const handleUnlockBadge = (badgeId: string) => {
    setBadges((prevBadges) => {
      const targetBadge = prevBadges.find((b) => b.id === badgeId);
      if (!targetBadge || targetBadge.isUnlocked) return prevBadges;

      // Unlock badge & give bonus XP
      soundEngine.play('success');
      const todayStr = new Date().toISOString().split('T')[0];

      // Show toast
      Swal.fire({
        title: `<span class="text-amber-500 font-bold">🎉 ปลดล็อก Badge ใหม่!</span>`,
        html: `
          <div class="space-y-2 py-2 text-center">
            <div class="text-4xl mb-2">🏅</div>
            <h4 class="font-extrabold text-slate-800 text-lg">${targetBadge.name}</h4>
            <p class="text-xs text-slate-500">${targetBadge.description}</p>
            <div class="inline-block bg-pink-100 text-pink-700 font-bold text-xs px-3 py-1 rounded-full">
              +${targetBadge.xpReward} XP โบนัส
            </div>
          </div>
        `,
        timer: 3500,
        showConfirmButton: false,
        toast: true,
        position: 'top-end',
      });

      // Update User Stats
      setStats((prevStats) => ({
        ...prevStats,
        totalXP: prevStats.totalXP + targetBadge.xpReward,
        unlockedBadges: [...new Set([...prevStats.unlockedBadges, badgeId])],
      }));

      return prevBadges.map((b) =>
        b.id === badgeId ? { ...b, isUnlocked: true, unlockedAt: todayStr } : b
      );
    });
  };

  const handleToggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    soundEngine.enabled = newState;
    if (newState) soundEngine.play('click');
  };

  const handlePlaySound = (type: 'success' | 'click' | 'levelup') => {
    soundEngine.play(type);
  };

  // Switch User Profile / Login / Logout
  const handleSelectUser = async (newUser: LineUserProfile | null) => {
    if (!newUser) {
      setUser(null);
      setStats(INITIAL_STATS);
      setBadges(INITIAL_BADGES.map((b) => ({ ...b, isUnlocked: false, unlockedAt: undefined })));
      localStorage.removeItem('hw_line_user');
      return;
    }

    const loadedStats = getUserStats(newUser.userId);
    const loadedBadges = getUserBadges(newUser.userId);

    setUser(newUser);
    setStats(loadedStats);
    setBadges(loadedBadges);
    soundEngine.play('success');

    // Auto-sync with Google Apps Script
    await sendToGoogleAppsScript({
      action: 'sync_user',
      userId: newUser.userId,
      displayName: newUser.displayName,
      pictureUrl: newUser.pictureUrl,
      totalXP: loadedStats.totalXP,
      level: loadedStats.level,
      badgesCount: loadedBadges.filter((b) => b.isUnlocked).length,
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] flex flex-col selection:bg-[#ec4899] selection:text-white font-sans">
      
      {/* 1. Global Navigation Bar */}
      <Navbar
        user={user}
        totalXP={stats.totalXP}
        streakCount={stats.checkInStreak}
        syncStatus={syncStatus}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onOpenSyncTab={() => setActiveTab('sheets')}
      />

      {/* 2. Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Gamified Profile Header (LINE Profile, Name, Level, Progress Bar, Stats) */}
        <GamifiedProfileHeader
          user={user}
          stats={stats}
          onOpenBadges={() => setActiveTab('badges')}
          onOpenLeaderboard={() => setActiveTab('leaderboard')}
          onOpenProfileModal={() => setIsLoginModalOpen(true)}
        />

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar border-b border-slate-100">
          {[
            { id: 'quiz', label: '🎮 Quiz ทบทวนฮาร์ดแวร์', icon: 'fa-microchip' },
            { id: 'checkin', label: '📅 เช็คอินประจำวัน', icon: 'fa-calendar-check' },
            { id: 'badges', label: '🏅 สะสม Badge', icon: 'fa-award' },
            { id: 'leaderboard', label: '🏆 อันดับคะแนนสูงสุด', icon: 'fa-trophy' },
            { id: 'analytics', label: '📊 แดชบอร์ดวิเคราะห์', icon: 'fa-chart-pie' },
            { id: 'sheets', label: '📋 ฐานข้อมูล Google Sheet', icon: 'fa-table-cells' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  handlePlaySound('click');
                }}
                className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all duration-200 flex items-center gap-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] text-white shadow-md glow-dual scale-[1.02]'
                    : 'bg-white text-slate-600 hover:bg-sky-50/70 border border-slate-100 hover:border-[#0ea5e9]'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display */}
        <div className="transition-all duration-300">
          {activeTab === 'quiz' && (
            <QuizTab
              user={user}
              stats={stats}
              onUpdateStats={setStats}
              onUnlockBadge={handleUnlockBadge}
              playSound={handlePlaySound}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
            />
          )}

          {activeTab === 'checkin' && (
            <DailyCheckInTab
              user={user}
              stats={stats}
              onUpdateStats={setStats}
              onUnlockBadge={handleUnlockBadge}
              playSound={handlePlaySound}
              onOpenLoginModal={() => setIsLoginModalOpen(true)}
            />
          )}

          {activeTab === 'badges' && (
            <BadgesTab badges={badges} stats={stats} />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardTab user={user} stats={stats} />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab stats={stats} />
          )}

          {activeTab === 'sheets' && (
            <GoogleSheetHubTab user={user} stats={stats} />
          )}
        </div>

      </main>

      {/* 3. Footer */}
      <footer className="mt-auto border-t border-slate-100 bg-white/80 backdrop-blur-xs py-6">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1.5 text-[#0ea5e9]">
              <i className="fa-brands fa-google text-sm"></i> Google Apps Script Web App
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-[#00B900]">
              <i className="fa-brands fa-line text-sm"></i> LINE Login & Messaging
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-[#ec4899]">
              <i className="fa-solid fa-gamepad text-sm"></i> Gamified Learning Platform
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            วิชาฮาร์ดแวร์คอมพิวเตอร์ • ระบุชื่ออุปกรณ์ฮาร์ดแวร์จากภาพจริง และเลือกใช้อุปกรณ์ให้เหมาะสมกับลักษณะงาน
          </p>
        </div>
      </footer>

      {/* LINE Login / User Switch Modal */}
      <LineLoginModal
        currentUser={user}
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSelectUser={handleSelectUser}
      />

    </div>
  );
}
