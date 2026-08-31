/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import Swal from 'sweetalert2';
import { LineUserProfile, UserStats, CheckInReward } from '../types';
import { sendToGoogleAppsScript } from '../services/gasService';

interface DailyCheckInTabProps {
  user: LineUserProfile | null;
  stats: UserStats;
  onUpdateStats: (updater: (prev: UserStats) => UserStats) => void;
  onUnlockBadge: (badgeId: string) => void;
  playSound: (type: 'success' | 'click' | 'levelup') => void;
  onOpenLoginModal?: () => void;
}

const CHECK_IN_REWARDS: CheckInReward[] = [
  { day: 1, xp: 50, specialTitle: 'เริ่มต้นวันใหม่' },
  { day: 2, xp: 75, specialTitle: 'ก้าวต่อไป' },
  { day: 3, xp: 100, badgeId: 'badge_checkin_streak_3', specialTitle: 'สตรีคไฟแรง 🔥' },
  { day: 4, xp: 125, specialTitle: 'นักเรียนตัวอย่าง' },
  { day: 5, xp: 150, specialTitle: 'ฮาร์ดแวร์สปีริต' },
  { day: 6, xp: 200, specialTitle: 'เกือบถึงเป้าหมาย' },
  { day: 7, xp: 350, badgeId: 'badge_checkin_master_7', specialTitle: 'สัปดาห์ทองคำ 👑' },
];

export const DailyCheckInTab: React.FC<DailyCheckInTabProps> = ({
  user,
  stats,
  onUpdateStats,
  onUnlockBadge,
  playSound,
  onOpenLoginModal,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const todayStr = new Date().toISOString().split('T')[0];
  const hasCheckedInToday = stats.lastCheckInDate === todayStr;

  const currentStreak = stats.checkInStreak;
  const currentDayInCycle = ((currentStreak - (hasCheckedInToday ? 1 : 0)) % 7) + 1;

  const handleCheckIn = async () => {
    if (!user) {
      Swal.fire({
        title: 'กรุณาเข้าสู่ระบบ LINE',
        text: 'เชื่อมต่อบัญชี LINE หรือระบุชื่อผู้เรียนก่อนเพื่อรับแต้ม XP ประจำวัน',
        icon: 'info',
        confirmButtonColor: '#00B900',
        confirmButtonText: 'เข้าสู่ระบบด้วย LINE',
      }).then((result) => {
        if (result.isConfirmed && onOpenLoginModal) {
          onOpenLoginModal();
        }
      });
      return;
    }

    if (hasCheckedInToday) {
      Swal.fire({
        title: 'เช็คอินเรียบร้อยแล้ว!',
        text: 'คุณได้เช็คอินประจำวันนี้แล้ว แวะกลับมารับโบนัสใหม่ในวันพรุ่งนี้นะครับ',
        icon: 'info',
        confirmButtonColor: '#0ea5e9',
        confirmButtonText: 'เข้าใจแล้ว',
      });
      return;
    }

    setIsProcessing(true);
    playSound('click');

    const nextStreak = stats.checkInStreak + 1;
    const dayRewardIndex = (nextStreak - 1) % 7;
    const reward = CHECK_IN_REWARDS[dayRewardIndex];
    const earnedXP = reward.xp;

    // Confetti effect
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0ea5e9', '#ec4899', '#f59e0b', '#10b981'],
    });

    playSound('success');

    // Update state
    onUpdateStats((prev) => {
      const newTotalXP = prev.totalXP + earnedXP;
      const newLevelXP = prev.currentLevelXP + earnedXP;
      let newLevel = prev.level;
      let newNextXP = prev.nextLevelXP;
      let newCurrentXP = newLevelXP;

      if (newLevelXP >= prev.nextLevelXP) {
        newLevel += 1;
        newCurrentXP = newLevelXP - prev.nextLevelXP;
        newNextXP = Math.round(prev.nextLevelXP * 1.3);
        playSound('levelup');
      }

      return {
        ...prev,
        totalXP: newTotalXP,
        level: newLevel,
        currentLevelXP: newCurrentXP,
        nextLevelXP: newNextXP,
        checkInStreak: nextStreak,
        lastCheckInDate: todayStr,
      };
    });

    // Check badge unlocks
    onUnlockBadge('badge_checkin_1');
    if (nextStreak >= 3) onUnlockBadge('badge_checkin_streak_3');
    if (nextStreak >= 7) onUnlockBadge('badge_checkin_master_7');

    // Sync with Google Sheet
    await sendToGoogleAppsScript({
      action: 'check_in',
      userId: user.userId,
      displayName: user.displayName,
      pictureUrl: user.pictureUrl,
      totalXP: stats.totalXP + earnedXP,
      level: stats.level,
      badgesCount: stats.unlockedBadges.length,
      streakCount: nextStreak,
    });

    setIsProcessing(false);

    Swal.fire({
      title: `<span class="text-sky-600 font-bold">เช็คอินสำเร็จ! วันที่ ${nextStreak}</span>`,
      html: `
        <div class="space-y-3 py-2">
          <p class="text-slate-600">ยินดีด้วยคุณได้รับโบนัสสะสมแต้ม</p>
          <div class="inline-block bg-gradient-to-r from-sky-500 to-pink-500 text-white font-extrabold text-2xl px-6 py-2 rounded-2xl shadow-md">
            +${earnedXP} XP
          </div>
          <p class="text-xs text-slate-400">บันทึกข้อมูลสตรีคลง Google Sheet เรียบร้อยแล้ว</p>
        </div>
      `,
      icon: 'success',
      confirmButtonColor: '#ec4899',
      confirmButtonText: 'ลุยต่อเลย!',
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Card */}
      <div className="bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] rounded-3xl p-6 sm:p-8 text-white shadow-md glow-dual relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-xs px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
              <i className="fa-solid fa-fire text-amber-300"></i>
              <span>Daily Streak Rewards • สะสม XP ทุกวัน</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              เช็คอินประจำวัน & สะสมแต้ม XP
            </h2>
            <p className="text-sky-50 text-sm max-w-xl">
              เข้าเรียนรู้และทบทวนฮาร์ดแวร์ทุกวันเพื่อรับ XP โบนัสพิเศษ ปลดล็อกเหรียญตรา (Badges) และไต่อันดับคะแนนสูงสุด
            </p>
          </div>

          <div className="text-center shrink-0">
            <button
              onClick={handleCheckIn}
              disabled={hasCheckedInToday || isProcessing}
              className={`px-8 py-4 rounded-2xl font-black text-base shadow-lg transition-all duration-300 transform active:scale-95 flex items-center gap-3 ${
                hasCheckedInToday
                  ? 'bg-white/30 text-white/80 cursor-not-allowed'
                  : 'bg-white text-[#ec4899] hover:bg-slate-50 hover:shadow-xl hover:scale-105 glow-dual'
              }`}
            >
              <i className={`fa-solid ${hasCheckedInToday ? 'fa-circle-check text-emerald-300' : 'fa-calendar-plus animate-bounce'}`}></i>
              <span>{hasCheckedInToday ? 'เช็คอินวันนี้แล้ว ✓' : 'กดเช็คอินวันนี้เลย!'}</span>
            </button>
            <p className="text-xs text-sky-50 mt-2 font-bold">
              สตรีคปัจจุบัน: <strong className="text-amber-300 font-black">{stats.checkInStreak} วันต่อเนื่อง</strong>
            </p>
          </div>
        </div>
      </div>

      {/* 7-Day Streak Timeline */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-black text-[#1e293b] flex items-center gap-2">
              <i className="fa-solid fa-calendar-days text-[#0ea5e9]"></i>
              ตารางรางวัลการเช็คอิน 7 วัน (Streak Cycle)
            </h3>
            <p className="text-xs text-slate-500">เช็คอินต่อเนื่องทุกวันเพื่อรับรางวัลใหญ่ในวันที่ 7</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#1e293b] bg-slate-100 px-3.5 py-1.5 rounded-xl">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>สถานะ: {hasCheckedInToday ? 'เช็คอินสำเร็จวันนี้' : 'รอการเช็คอิน'}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {CHECK_IN_REWARDS.map((item) => {
            const isCompleted = stats.checkInStreak >= item.day;
            const isToday = !hasCheckedInToday && currentDayInCycle === item.day;

            return (
              <div
                key={item.day}
                className={`relative rounded-2xl p-4 text-center transition-all duration-300 border-2 ${
                  isCompleted
                    ? 'bg-emerald-50/80 border-emerald-200 text-slate-800'
                    : isToday
                    ? 'bg-gradient-to-b from-sky-50 to-pink-50 border-[#ec4899] shadow-md scale-105'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {/* Day Badge */}
                <div className="text-xs font-black uppercase tracking-wider mb-2">
                  วันที่ {item.day}
                </div>

                {/* Icon */}
                <div className="w-12 h-12 mx-auto mb-2 rounded-2xl flex items-center justify-center text-xl transition-transform">
                  {isCompleted ? (
                    <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                      <i className="fa-solid fa-check"></i>
                    </div>
                  ) : (
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isToday ? 'bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] text-white animate-pulse' : 'bg-slate-200 text-slate-500'
                    }`}>
                      <i className={`fa-solid ${item.badgeId ? 'fa-crown text-amber-300' : 'fa-gift'}`}></i>
                    </div>
                  )}
                </div>

                {/* XP Label */}
                <div className={`font-black text-sm ${isCompleted ? 'text-emerald-700' : isToday ? 'text-[#ec4899]' : 'text-slate-600'}`}>
                  +{item.xp} XP
                </div>

                {/* Special Tag */}
                <div className="text-[10px] font-bold text-slate-500 mt-1 truncate">
                  {item.specialTitle}
                </div>

                {/* Highlight Tag for Today */}
                {isToday && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#ec4899] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs">
                    วันนี้
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Benefits & Google Sheets Log Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-slate-100 p-6 flex items-start gap-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#0ea5e9] flex items-center justify-center shrink-0 text-xl">
            <i className="fa-solid fa-trophy"></i>
          </div>
          <div>
            <h4 className="font-black text-[#1e293b] text-base mb-1">ปลดล็อกเหรียญตราพิเศษ</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              เช็คอินครบ 3 วัน และ 7 วัน จะปลดล็อก Badge หายาก <strong>"สตรีคไฟแรง"</strong> และ <strong>"ปรมาจารย์เช็คอิน"</strong> พร้อมแต้มโบนัสสูงสุด 500 XP
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-6 flex items-start gap-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-pink-100 text-[#ec4899] flex items-center justify-center shrink-0 text-xl">
            <i className="fa-solid fa-cloud-arrow-up"></i>
          </div>
          <div>
            <h4 className="font-black text-[#1e293b] text-base mb-1">บันทึกอัตโนมัติลง Google Sheet</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              ทุกครั้งที่กดเช็คอิน ระบบจะส่ง Request ผ่าน Google Apps Script ไปยังชีตแท็บ <strong>"CheckIns"</strong> พร้อมบันทึก Timestamp และ User ID แบบเรียลไทม์
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
