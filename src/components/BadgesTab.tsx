/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Badge, UserStats } from '../types';

interface BadgesTabProps {
  badges: Badge[];
  stats: UserStats;
}

export const BadgesTab: React.FC<BadgesTabProps> = ({ badges, stats }) => {
  const [filter, setFilter] = useState<'all' | 'checkin' | 'quiz' | 'level' | 'mastery'>('all');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  const filteredBadges = badges.filter((b) => {
    if (filter === 'all') return true;
    return b.category === filter;
  });

  const unlockedCount = badges.filter((b) => b.isUnlocked).length;
  const totalCount = badges.length;
  const unlockPercentage = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] rounded-3xl p-6 sm:p-8 text-white shadow-md glow-dual relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-xs px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
              <i className="fa-solid fa-award text-amber-300"></i>
              <span>Badges & Achievements • เหรียญเกียรติยศ</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              สะสม Badge จากการเช็คอินและเล่น Quiz
            </h2>
            <p className="text-sky-50 text-sm max-w-xl mt-1">
              ทำภารกิจสำเร็จเพื่อรับ Badge ประจำตัว สะสมค่าประสบการณ์พิเศษ และเพิ่มความโดดเด่นในตารางอันดับ
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 text-center shrink-0 border border-white/25 min-w-[140px] shadow-xs">
            <div className="text-3xl font-black text-white">
              {unlockedCount} <span className="text-base font-medium text-sky-100">/ {totalCount}</span>
            </div>
            <div className="text-xs text-sky-50 font-bold mt-0.5">ปลดล็อกแล้ว ({unlockPercentage}%)</div>
            <div className="w-full bg-white/25 rounded-full h-2 mt-2 overflow-hidden">
              <div
                className="bg-amber-300 h-full rounded-full transition-all duration-500 shadow-xs"
                style={{ width: `${unlockPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-100 shadow-2xs">
        {[
          { id: 'all', label: 'ทั้งหมด (All)', icon: 'fa-layer-group' },
          { id: 'checkin', label: 'การเช็คอิน (Check-in)', icon: 'fa-calendar-check' },
          { id: 'quiz', label: 'การทำ Quiz (Quizzes)', icon: 'fa-microchip' },
          { id: 'level', label: 'ระดับเลเวล (Level)', icon: 'fa-ranking-star' },
          { id: 'mastery', label: 'ความเชี่ยวชาญ (Mastery)', icon: 'fa-crown' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              filter === tab.id
                ? 'bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <i className={`fa-solid ${tab.icon}`}></i>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredBadges.map((badge) => {
          return (
            <div
              key={badge.id}
              onClick={() => setSelectedBadge(badge)}
              className={`rounded-3xl p-5 border text-center transition-all duration-300 cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                badge.isUnlocked
                  ? 'bg-white border-sky-200 hover:border-[#ec4899] shadow-xs hover:shadow-lg hover:scale-105'
                  : 'bg-slate-50/80 border-slate-200/80 opacity-75 hover:opacity-90'
              }`}
            >
              <div>
                {/* Icon Container */}
                <div className={`w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110 ${
                  badge.isUnlocked
                    ? 'bg-gradient-to-tr from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] text-white shadow-md glow-dual'
                    : 'bg-slate-200 text-slate-400'
                }`}>
                  <i className={badge.icon}></i>
                </div>

                {/* Badge Name */}
                <h3 className={`font-black text-sm mb-1 line-clamp-1 ${badge.isUnlocked ? 'text-[#1e293b]' : 'text-slate-500'}`}>
                  {badge.name}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                  {badge.description}
                </p>
              </div>

              {/* Status Tag */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-[11px] font-black ${badge.isUnlocked ? 'text-[#ec4899]' : 'text-slate-400'}`}>
                  +{badge.xpReward} XP
                </span>
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                  badge.isUnlocked
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  {badge.isUnlocked ? 'ปลดล็อกแล้ว ✓' : 'ยังล็อกอยู่ 🔒'}
                </span>
              </div>

            </div>
          );
        })}
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedBadge(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 text-center space-y-4 shadow-2xl relative border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-lg w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-3xl shadow-lg ${
              selectedBadge.isUnlocked
                ? 'bg-gradient-to-tr from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] text-white glow-dual'
                : 'bg-slate-200 text-slate-400'
            }`}>
              <i className={selectedBadge.icon}></i>
            </div>

            <div>
              <span className={`inline-block text-xs font-black px-3 py-1 rounded-full mb-1 ${
                selectedBadge.isUnlocked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}>
                {selectedBadge.isUnlocked ? '✓ ปลดล็อกเรียบร้อยแล้ว' : '🔒 ยังไม่ปลดล็อก'}
              </span>
              <h3 className="text-xl font-black text-[#1e293b] mt-1">{selectedBadge.name}</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">{selectedBadge.description}</p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-left space-y-2 text-xs font-medium">
              <div className="flex justify-between">
                <span className="text-slate-500">เงื่อนไขการปลดล็อก:</span>
                <span className="font-black text-[#1e293b]">{selectedBadge.requirement}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">รางวัล XP:</span>
                <span className="font-black text-[#ec4899]">+{selectedBadge.xpReward} XP</span>
              </div>
              {selectedBadge.unlockedAt && (
                <div className="flex justify-between">
                  <span className="text-slate-500">วันที่ได้รับ:</span>
                  <span className="font-semibold text-slate-600">{selectedBadge.unlockedAt}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedBadge(null)}
              className="w-full py-3.5 rounded-2xl font-black bg-[#1e293b] text-white hover:bg-slate-800 text-sm transition-all shadow-md"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
