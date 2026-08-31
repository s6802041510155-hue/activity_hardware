/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LeaderboardUser, LineUserProfile, UserStats } from '../types';

interface LeaderboardTabProps {
  user: LineUserProfile | null;
  stats: UserStats;
}

export const LeaderboardTab: React.FC<LeaderboardTabProps> = ({ user, stats }) => {
  // Current user's real leaderboard item (if logged in)
  const currentUserItem: LeaderboardUser | null = user
    ? {
        rank: 1,
        userId: user.userId,
        displayName: `${user.displayName}`,
        pictureUrl: user.pictureUrl,
        level: stats.level,
        totalXP: stats.totalXP,
        badgesCount: stats.unlockedBadges.length,
        isCurrentUser: true,
      }
    : null;

  // Get any other real students registered in local storage
  const registeredStudents: LeaderboardUser[] = (() => {
    try {
      const list = JSON.parse(localStorage.getItem('hw_registered_students') || '[]');
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  })();

  const baseList = user
    ? [...registeredStudents.filter((u) => u.userId !== user.userId), currentUserItem!]
    : registeredStudents;

  const allUsers: LeaderboardUser[] = baseList
    .sort((a, b) => b.totalXP - a.totalXP)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
    }));

  const top1 = allUsers[0];
  const top2 = allUsers[1];
  const top3 = allUsers[2];
  const restUsers = allUsers.slice(3);

  const currentUserComputed = allUsers.find((u) => u.isCurrentUser) || currentUserItem;

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] rounded-3xl p-6 sm:p-8 text-white shadow-md glow-dual relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-xs px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
            <i className="fa-solid fa-trophy text-amber-300"></i>
            <span>Hall of Fame • ตารางเกียรติยศนักเรียน ปวช.1</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            อันดับคะแนนสะสม (Leaderboard)
          </h2>
          <p className="text-sky-50 text-sm max-w-xl mt-1">
            สะสมแต้ม XP จากการเช็คอินประจำวันและตอบคำถามแบบทดสอบฮาร์ดแวร์ บันทึกอันดับเรียลไทม์ลง Google Sheet
          </p>
        </div>
      </div>

      {/* Podium for Top 3 (or Single Champion) */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs">
        <div className="flex justify-center items-end gap-3 sm:gap-6 pt-4 pb-2 max-w-2xl mx-auto">
          
          {/* Rank 2 (Silver) */}
          {top2 ? (
            <div className="flex-1 flex flex-col items-center text-center">
              <div className="relative mb-2">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-slate-300 overflow-hidden shadow-md">
                  <img
                    src={top2.pictureUrl}
                    alt={top2.displayName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-slate-300 text-slate-800 font-black text-xs flex items-center justify-center border-2 border-white shadow-xs">
                  2
                </div>
              </div>
              <div className="font-black text-xs sm:text-sm text-[#1e293b] truncate max-w-[110px]">
                {top2.displayName}
              </div>
              <div className="text-xs font-bold text-slate-500 mb-2">
                Lv.{top2.level} • {top2.totalXP.toLocaleString()} XP
              </div>
              <div className="w-full h-24 sm:h-28 bg-gradient-to-t from-slate-200 to-slate-100 rounded-t-2xl flex items-center justify-center font-black text-slate-400 text-2xl shadow-inner">
                🥈 2nd
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center text-center opacity-40">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-dashed border-slate-200 flex items-center justify-center text-slate-300 mb-2">
                <i className="fa-solid fa-user-plus text-xl"></i>
              </div>
              <div className="text-xs text-slate-400 font-bold mb-2">รอเพื่อนร่วมชั้น</div>
              <div className="w-full h-20 bg-slate-50 rounded-t-2xl flex items-center justify-center text-slate-300 text-xs font-bold">
                อันดับ 2
              </div>
            </div>
          )}

          {/* Rank 1 (Gold Champion) */}
          {top1 && (
            <div className="flex-1 flex flex-col items-center text-center -mt-6">
              <i className="fa-solid fa-crown text-amber-400 text-2xl sm:text-3xl mb-1 animate-bounce"></i>
              <div className="relative mb-2">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-amber-400 overflow-hidden shadow-xl ring-4 ring-amber-200">
                  <img
                    src={top1.pictureUrl}
                    alt={top1.displayName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute -bottom-2 -right-1 w-8 h-8 rounded-full bg-amber-400 text-slate-900 font-black text-sm flex items-center justify-center border-2 border-white shadow-md">
                  1
                </div>
              </div>
              <div className="font-black text-sm sm:text-base text-[#1e293b] truncate max-w-[130px]">
                {top1.displayName}
              </div>
              <div className="text-xs font-black text-[#ec4899] mb-2">
                Lv.{top1.level} • {top1.totalXP.toLocaleString()} XP
              </div>
              <div className="w-full h-32 sm:h-36 bg-gradient-to-t from-amber-200 via-amber-100 to-amber-50 rounded-t-2xl flex items-center justify-center font-black text-amber-600 text-3xl shadow-inner border-t-2 border-amber-300">
                🥇 1st
              </div>
            </div>
          )}

          {/* Rank 3 (Bronze) */}
          {top3 ? (
            <div className="flex-1 flex flex-col items-center text-center">
              <div className="relative mb-2">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-amber-600/50 overflow-hidden shadow-md">
                  <img
                    src={top3.pictureUrl}
                    alt={top3.displayName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center border-2 border-white shadow-xs">
                  3
                </div>
              </div>
              <div className="font-black text-xs sm:text-sm text-[#1e293b] truncate max-w-[110px]">
                {top3.displayName}
              </div>
              <div className="text-xs font-bold text-slate-500 mb-2">
                Lv.{top3.level} • {top3.totalXP.toLocaleString()} XP
              </div>
              <div className="w-full h-20 sm:h-24 bg-gradient-to-t from-amber-100 to-orange-50 rounded-t-2xl flex items-center justify-center font-black text-amber-700 text-xl shadow-inner">
                🥉 3rd
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center text-center opacity-40">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-dashed border-slate-200 flex items-center justify-center text-slate-300 mb-2">
                <i className="fa-solid fa-user-plus text-xl"></i>
              </div>
              <div className="text-xs text-slate-400 font-bold mb-2">รอเพื่อนร่วมชั้น</div>
              <div className="w-full h-16 bg-slate-50 rounded-t-2xl flex items-center justify-center text-slate-300 text-xs font-bold">
                อันดับ 3
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Current User Highlight Row */}
      <div className="bg-gradient-to-r from-sky-500/10 via-pink-500/10 to-rose-500/10 border-2 border-[#0ea5e9] rounded-2xl p-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] text-white font-black text-sm flex items-center justify-center shadow-xs">
            #{currentUserComputed.rank}
          </span>
          <img
            src={user.pictureUrl}
            alt={user.displayName}
            className="w-10 h-10 rounded-full object-cover border-2 border-[#ec4899]"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="font-black text-sm text-[#1e293b] flex items-center gap-1.5">
              <span>{user.displayName}</span>
              <span className="bg-[#ec4899] text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">คุณ</span>
            </div>
            <div className="text-xs text-slate-500 font-medium">
              เลเวล {stats.level} • {stats.unlockedBadges.length} Badges
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-base sm:text-lg font-black text-[#0ea5e9]">
            {stats.totalXP.toLocaleString()} XP
          </div>
          <div className="text-[11px] text-slate-400 font-medium">บันทึกบน Google Sheet</div>
        </div>
      </div>

      {/* Full Leaderboard Table */}
      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-black text-[#1e293b] text-sm flex items-center gap-2">
            <i className="fa-solid fa-list-ol text-[#ec4899]"></i>
            รายชื่อผู้เรียนทั้งหมด ({allUsers.length} คน)
          </h3>
          <span className="text-xs text-slate-400 font-bold">อัปเดตแบบเรียลไทม์</span>
        </div>

        <div className="divide-y divide-slate-100">
          {allUsers.map((player) => (
            <div
              key={player.userId}
              className={`p-4 flex items-center justify-between transition-colors ${
                player.isCurrentUser ? 'bg-sky-50/70 font-semibold' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center ${
                  player.rank === 1
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : player.rank === 2
                    ? 'bg-slate-300 text-slate-900 font-bold'
                    : player.rank === 3
                    ? 'bg-amber-700 text-white font-bold'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  #{player.rank}
                </span>

                <img
                  src={player.pictureUrl}
                  alt={player.displayName}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  referrerPolicy="no-referrer"
                />

                <div>
                  <div className="font-black text-xs sm:text-sm text-[#1e293b] flex items-center gap-1.5">
                    <span>{player.displayName}</span>
                    {player.isCurrentUser && (
                      <span className="bg-sky-100 text-sky-700 text-[10px] font-black px-1.5 py-0.2 rounded-md">
                        คุณ
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">
                    Lv.{player.level} • {player.badgesCount} ตราความสำเร็จ
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-black text-sm text-[#1e293b]">
                  {player.totalXP.toLocaleString()} <span className="text-xs text-[#ec4899] font-black">XP</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
