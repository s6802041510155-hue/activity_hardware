/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LineUserProfile, SyncStatus } from '../types';

interface NavbarProps {
  user: LineUserProfile | null;
  totalXP: number;
  streakCount: number;
  syncStatus: SyncStatus;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenLoginModal: () => void;
  onOpenSyncTab: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  totalXP,
  streakCount,
  soundEnabled,
  onToggleSound,
  onOpenLoginModal,
  onOpenSyncTab,
}) => {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/95 border-b border-slate-100 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0ea5e9] to-[#ec4899] flex items-center justify-center text-white shadow-md glow-dual transition-transform hover:scale-105 active:scale-95 cursor-pointer">
            <i className="fa-solid fa-microchip text-2xl"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-xl text-[#1e293b] tracking-tight">Hardware Quest</span>
              <span className="bg-sky-100 text-[#0ea5e9] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                ปวช.1 • GAS + LINE
              </span>
            </div>
            <p className="text-xs font-semibold text-[#0ea5e9] uppercase tracking-wider hidden sm:block">
              Vibrant Hardware Learning Platform
            </p>
          </div>
        </div>

        {/* Quick Action Badges & User Status */}
        <div className="flex items-center gap-3 sm:gap-6">
          
          {/* Daily Streak Indicator */}
          <div 
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs sm:text-sm cursor-pointer hover:bg-orange-100 transition-all active:scale-95 shadow-2xs"
            title="สตรีคการเช็คอินต่อเนื่อง"
          >
            <i className="fa-solid fa-fire text-orange-500 animate-pulse"></i>
            <span>{streakCount} วัน</span>
          </div>

          {/* XP Pill in Vibrant Pink */}
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Points</p>
            <p className="text-xl sm:text-2xl font-black text-[#ec4899] leading-tight">
              {totalXP.toLocaleString()} XP
            </p>
          </div>

          {/* XP Pill for Mobile */}
          <div 
            className="flex sm:hidden items-center gap-1 px-3 py-1.5 rounded-full bg-pink-50 border border-pink-200 text-[#ec4899] font-black text-xs"
            title="คะแนนสะสม Total XP"
          >
            <i className="fa-solid fa-bolt text-[#ec4899]"></i>
            <span>{totalXP.toLocaleString()}</span>
          </div>

          {/* Divider */}
          <div className="h-8 w-[1px] bg-slate-200 hidden md:block"></div>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all active:scale-95 ${
              soundEnabled 
                ? 'bg-slate-100 text-[#ec4899] border-pink-100 hover:bg-pink-50' 
                : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
            }`}
            title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            aria-label="Toggle sound"
          >
            <i className={`fa-solid ${soundEnabled ? 'fa-volume-high text-lg' : 'fa-volume-xmark text-lg'}`}></i>
          </button>

          {/* Google Sheet Sync Status Button */}
          <button
            onClick={onOpenSyncTab}
            className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition-all active:scale-95 shadow-2xs"
            title="สถานะการเชื่อมต่อ Google Sheets"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <i className="fa-solid fa-table-cells text-emerald-600"></i>
            <span>Google Sheet Hub</span>
          </button>

          {/* LINE User Profile or Login Button */}
          {user ? (
            <button
              onClick={onOpenLoginModal}
              className="flex items-center gap-2.5 p-1 sm:px-3 sm:py-1.5 rounded-full bg-white hover:bg-slate-50 border-2 border-slate-100 hover:border-emerald-300 transition-all active:scale-95 shadow-2xs group cursor-pointer"
              title="แก้ไขข้อมูลผู้ใช้ / ออกจากระบบ"
            >
              <div className="relative">
                <img
                  src={user.pictureUrl}
                  alt={user.displayName}
                  className="w-9 h-9 rounded-full object-cover border-2 border-[#00B900]"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-[#00B900] rounded-full border-2 border-white flex items-center justify-center shadow-2xs" title="LINE Connected">
                  <i className="fa-brands fa-line text-[8px] text-white"></i>
                </span>
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-xs font-bold text-[#1e293b] max-w-[110px] truncate block leading-tight">
                  {user.displayName}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-0.5">
                  โปรไฟล์ <i className="fa-solid fa-gear text-[8px]"></i>
                </span>
              </div>
            </button>
          ) : (
            <button
              onClick={onOpenLoginModal}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#00B900] hover:bg-[#009e00] text-white font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer"
              title="เข้าสู่ระบบด้วย LINE เพื่อเริ่มบันทึกคะแนน"
            >
              <i className="fa-brands fa-line text-base"></i>
              <span>เข้าสู่ระบบด้วย LINE</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
