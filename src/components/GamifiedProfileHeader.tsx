/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LineUserProfile, UserStats } from '../types';

interface GamifiedProfileHeaderProps {
  user: LineUserProfile | null;
  stats: UserStats;
  onOpenBadges: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfileModal: () => void;
}

export const GamifiedProfileHeader: React.FC<GamifiedProfileHeaderProps> = ({
  user,
  stats,
  onOpenBadges,
  onOpenLeaderboard,
  onOpenProfileModal,
}) => {
  // Level Titles
  const getLevelTitle = (lvl: number) => {
    if (lvl >= 10) return 'ปรมาจารย์ฮาร์ดแวร์ขั้นสูงสุด (Hardware Grandmaster)';
    if (lvl >= 8) return 'สถาปนิกโครงสร้างระบบ (System Architect)';
    if (lvl >= 6) return 'วิศวกรฮาร์ดแวร์อาวุโส (Senior Hardware Engineer)';
    if (lvl >= 4) return 'ช่างเทคนิคคอมพิวเตอร์ (Hardware Specialist)';
    if (lvl >= 2) return 'นักประกอบคอมมือโปร (PC Enthusiast)';
    return 'ผู้เริ่มต้นเรียนรู้ฮาร์ดแวร์ (Hardware Novice)';
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((stats.currentLevelXP / stats.nextLevelXP) * 100))
  );

  // If user has not logged in yet, show an inviting welcome/login card
  if (!user) {
    return (
      <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 mb-8 transition-all">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-[#0ea5e9]/10 to-[#ec4899]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5 text-center md:text-left flex-1">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-[#0ea5e9] to-[#00B900] flex items-center justify-center text-white text-3xl sm:text-4xl shadow-md glow-dual shrink-0">
              <i className="fa-solid fa-microchip"></i>
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black px-3 py-1 rounded-full mb-2">
                <i className="fa-brands fa-line text-sm"></i>
                <span>พร้อมเชื่อมต่อ LINE Login</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1e293b] tracking-tight">
                ยินดีต้อนรับสู่ Hardware Quest (ปวช.1)
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl font-medium">
                เข้าสู่ระบบด้วย LINE เพื่อเริ่มต้นทำแบบทดสอบฮาร์ดแวร์ สะสมคะแนน XP ปลดล็อก Badge และบันทึกผลการเรียนลง Google Sheet แบบเรียลไทม์
              </p>
            </div>
          </div>

          <button
            onClick={onOpenProfileModal}
            className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-[#00B900] hover:bg-[#009e00] text-white font-black text-sm shadow-md transition-all flex items-center justify-center gap-2.5 active:scale-95 cursor-pointer shrink-0"
          >
            <i className="fa-brands fa-line text-xl"></i>
            <span>เข้าสู่ระบบด้วย LINE (LINE Login)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 mb-8 transition-all hover:shadow-md">
      
      {/* Decorative Cyan & Pink Background Accents */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-[#0ea5e9]/10 to-[#ec4899]/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-[#ec4899]/10 to-[#0ea5e9]/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6">
        
        {/* Left Side: Avatar, Name, Level Badge & EXP Progress */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left flex-1 w-full">
          
          {/* LINE Avatar with Gradient Ring */}
          <div className="relative group cursor-pointer" onClick={onOpenProfileModal}>
            <div className="p-1 rounded-3xl bg-gradient-to-tr from-[#0ea5e9] via-[#38bdf8] to-[#00B900] shadow-md glow-dual transition-transform group-hover:scale-105 active:scale-95">
              <img
                src={user.pictureUrl}
                alt={user.displayName}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-[22px] object-cover bg-slate-100"
                referrerPolicy="no-referrer"
              />
            </div>
            
            {/* LINE Badge */}
            <div className="absolute -bottom-2 -right-2 bg-[#00B900] text-white text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1 border-2 border-white">
              <i className="fa-brands fa-line text-sm"></i>
              <span>LINE</span>
            </div>

            {/* Level Badge Overlay */}
            <div className="absolute -top-2 -left-2 bg-[#1e293b] text-amber-400 font-black text-xs px-2.5 py-1 rounded-xl shadow-md border border-amber-400/30 flex items-center gap-1">
              <i className="fa-solid fa-crown text-amber-400 text-xs"></i>
              <span>Lv.{stats.level}</span>
            </div>
          </div>

          {/* User Info & Progress Bar */}
          <div className="flex-1 w-full">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-black text-[#1e293b] tracking-tight">
                {user.displayName}
              </h1>
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-sky-50 to-pink-50 border border-sky-200 text-[#0ea5e9] text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full">
                <i className="fa-solid fa-shield-halved text-[#ec4899]"></i>
                {getLevelTitle(stats.level)}
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-4 flex items-center justify-center sm:justify-start gap-2">
              <span className="font-mono text-slate-400">ID: {user.userId}</span>
              {user.statusMessage && (
                <span className="text-slate-600 italic truncate max-w-xs">
                  • "{user.statusMessage}"
                </span>
              )}
            </p>

            {/* Gamification Progress Bar */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 max-w-xl">
              <div className="flex items-center justify-between text-xs font-black mb-2">
                <span className="text-[#1e293b] flex items-center gap-1.5 uppercase tracking-wider">
                  <i className="fa-solid fa-angles-up text-[#0ea5e9]"></i>
                  ระดับถัดไป (Level {stats.level + 1})
                </span>
                <span className="text-[#ec4899] font-black">
                  {stats.currentLevelXP} / {stats.nextLevelXP} XP ({progressPercent}%)
                </span>
              </div>
              <div className="w-full bg-slate-200/70 rounded-full h-3.5 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] transition-all duration-700 ease-out shadow-xs"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
                <span>คะแนนสะสมรวม: <strong className="text-[#0ea5e9] font-bold">{stats.totalXP.toLocaleString()} XP</strong></span>
                <span>ต้องการอีก <strong className="text-[#ec4899] font-bold">{Math.max(0, stats.nextLevelXP - stats.currentLevelXP)} XP</strong> เพื่ออัปเลเวล</span>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: 4 Core Gamification Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3.5 w-full lg:w-auto shrink-0">
          
          {/* Metric 1: Lessons Completed */}
          <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-4 text-center transition-all hover:scale-[1.02] shadow-2xs">
            <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-[#0ea5e9]/10 text-[#0ea5e9] flex items-center justify-center">
              <i className="fa-solid fa-book-bookmark text-base"></i>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#1e293b]">
              {stats.completedLessons} <span className="text-xs font-semibold text-slate-400">/ 2 หมวด</span>
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">บทเรียนสำเร็จ</div>
          </div>

          {/* Metric 2: Missions Completed */}
          <div className="bg-pink-50/70 border border-pink-100 rounded-2xl p-4 text-center transition-all hover:scale-[1.02] shadow-2xs">
            <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-[#ec4899]/10 text-[#ec4899] flex items-center justify-center">
              <i className="fa-solid fa-list-check text-base"></i>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#1e293b]">
              {stats.completedMissions} <span className="text-xs font-semibold text-slate-400">ข้อ</span>
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">ภารกิจที่สำเร็จ</div>
          </div>

          {/* Metric 3: Badges Earned */}
          <div 
            onClick={onOpenBadges}
            className="bg-amber-50/70 border border-amber-100 rounded-2xl p-4 text-center cursor-pointer transition-all hover:scale-[1.02] hover:border-amber-300 shadow-2xs group active:scale-95"
          >
            <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <i className="fa-solid fa-award text-base"></i>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#1e293b]">
              {stats.unlockedBadges.length} <span className="text-xs font-semibold text-slate-400">ตรา</span>
            </div>
            <div className="text-xs font-bold text-slate-500 group-hover:text-amber-600 transition-colors uppercase tracking-wider">
              Badge ➔
            </div>
          </div>

          {/* Metric 4: Leaderboard Rank */}
          <div 
            onClick={onOpenLeaderboard}
            className="bg-purple-50/70 border border-purple-100 rounded-2xl p-4 text-center cursor-pointer transition-all hover:scale-[1.02] hover:border-purple-300 shadow-2xs group active:scale-95"
          >
            <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <i className="fa-solid fa-ranking-star text-base"></i>
            </div>
            <div className="text-xl sm:text-2xl font-black text-purple-700">
              #{stats.rank}
            </div>
            <div className="text-xs font-bold text-slate-500 group-hover:text-purple-600 transition-colors uppercase tracking-wider">
              อันดับคะแนน ➔
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
