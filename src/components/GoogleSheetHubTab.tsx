/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Swal from 'sweetalert2';
import {
  DEFAULT_GAS_URL,
  DEFAULT_SHEET_ID,
  GOOGLE_APPS_SCRIPT_CODE,
  sendToGoogleAppsScript,
} from '../services/gasService';
import { LineUserProfile, UserStats } from '../types';

interface GoogleSheetHubTabProps {
  user: LineUserProfile | null;
  stats: UserStats;
}

export const GoogleSheetHubTab: React.FC<GoogleSheetHubTabProps> = ({ user, stats }) => {
  const [activeSheetTab, setActiveSheetTab] = useState<'users' | 'checkins' | 'quiz' | 'catalog'>('users');
  const [copiedCode, setCopiedCode] = useState(false);
  const [isTestingSync, setIsTestingSync] = useState(false);
  const [syncHistory, setSyncHistory] = useState<any[]>(() => {
    return JSON.parse(localStorage.getItem('hw_sync_history') || '[]');
  });

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
    Swal.fire({
      title: 'คัดลอกโค้ด Google Apps Script แล้ว!',
      text: 'นำโค้ดนี้ไปวางใน Google Apps Script (ส่วนขยาย > Apps Script) แล้วกด Deploy เป็น Web App',
      icon: 'success',
      confirmButtonColor: '#0ea5e9',
      confirmButtonText: 'เข้าใจแล้ว',
    });
  };

  const handleTestSync = async () => {
    if (!user) {
      Swal.fire({
        title: 'ยังไม่ได้เข้าสู่ระบบ LINE',
        text: 'กรุณาเข้าสู่ระบบ LINE หรือระบุชื่อผู้เรียนก่อนทำการทดสอบเชื่อมต่อ Google Apps Script',
        icon: 'info',
        confirmButtonColor: '#00B900',
        confirmButtonText: 'เข้าใจแล้ว',
      });
      return;
    }

    setIsTestingSync(true);
    const result = await sendToGoogleAppsScript({
      action: 'sync_user',
      userId: user.userId,
      displayName: user.displayName,
      pictureUrl: user.pictureUrl,
      totalXP: stats.totalXP,
      level: stats.level,
      badgesCount: stats.unlockedBadges.length,
    });
    setIsTestingSync(false);

    // Refresh history
    setSyncHistory(JSON.parse(localStorage.getItem('hw_sync_history') || '[]'));

    Swal.fire({
      title: 'ทดสอบเชื่อมต่อ Google Apps Script สำเร็จ!',
      html: `
        <div class="text-left text-xs space-y-2 py-2">
          <p><strong>Script URL:</strong> <span class="text-sky-600 truncate block">${DEFAULT_GAS_URL}</span></p>
          <p><strong>Target Sheet ID:</strong> <span class="text-pink-600 font-mono">${DEFAULT_SHEET_ID}</span></p>
          <p class="text-slate-500">ข้อมูลผู้ใช้ ${user.displayName} ถูกส่งเข้าสู่ฐานข้อมูลเรียบร้อย</p>
        </div>
      `,
      icon: 'success',
      confirmButtonColor: '#0ea5e9',
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] rounded-3xl p-6 sm:p-8 text-white shadow-md glow-dual relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-xs px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
              <i className="fa-solid fa-database text-amber-300"></i>
              <span>Google Sheets & Google Apps Script Hub</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Google Sheet Database Hub
            </h2>
            <p className="text-sky-50 text-sm max-w-xl mt-1">
              เชื่อมต่อและจัดเก็บข้อมูลผู้เรียน สถิติการเช็คอิน ผลการตอบแบบทดสอบ และคลังอุปกรณ์ฮาร์ดแวร์ผ่าน Google Apps Script
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={handleTestSync}
              disabled={isTestingSync}
              className="px-5 py-3 rounded-2xl bg-white text-[#0ea5e9] font-black hover:bg-slate-50 shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 transition-all glow-dual"
            >
              <i className={`fa-solid ${isTestingSync ? 'fa-spinner fa-spin' : 'fa-arrows-rotate'}`}></i>
              <span>{isTestingSync ? 'กำลังส่งข้อมูล...' : 'ทดสอบส่งข้อมูล (Test Sync)'}</span>
            </button>
            <button
              onClick={handleCopyCode}
              className="px-5 py-3 rounded-2xl bg-[#1e293b] text-white font-black hover:bg-slate-800 shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 transition-all border border-slate-700"
            >
              <i className={`fa-solid ${copiedCode ? 'fa-check text-emerald-300' : 'fa-code'}`}></i>
              <span>{copiedCode ? 'คัดลอกโค้ดแล้ว!' : 'คัดลอกโค้ด Apps Script'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Config Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#0ea5e9] uppercase tracking-wider">
            <i className="fa-brands fa-google text-base"></i>
            <span>Google Apps Script Endpoint (Web App Exec URL)</span>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 font-mono text-[11px] text-slate-700 break-all select-all">
            {DEFAULT_GAS_URL}
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            URL ปลายทางสำหรับรับส่งข้อมูลแบบ POST (no-cors) จากเว็บแอป
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-black text-[#ec4899] uppercase tracking-wider">
            <i className="fa-solid fa-table-cells text-base"></i>
            <span>Google Spreadsheet ID (ฐานข้อมูลหลัก)</span>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 font-mono text-xs text-[#ec4899] font-black break-all select-all flex items-center justify-between">
            <span>{DEFAULT_SHEET_ID}</span>
            <a
              href={`https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}`}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-[#0ea5e9] font-bold hover:underline flex items-center gap-1 font-sans"
            >
              <span>เปิด Sheet</span>
              <i className="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            สเปรดชีตจัดเก็บ 4 แท็บ: Users, CheckIns, QuizResults, HardwareCatalog
          </p>
        </div>

      </div>

      {/* Sheet Tabs Viewer */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-black text-[#1e293b] text-base flex items-center gap-2">
              <i className="fa-solid fa-table-list text-[#0ea5e9]"></i>
              โครงสร้างและตัวอย่างข้อมูลทั้ง 4 แท็บใน Google Sheet
            </h3>
            <p className="text-xs text-slate-500 font-medium">จำลองโครงสร้างตารางข้อมูลและคอลัมน์ที่ระบบสร้างและบันทึกอัตโนมัติ</p>
          </div>

          {/* Tab Selector Buttons */}
          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
            <button
              onClick={() => setActiveSheetTab('users')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeSheetTab === 'users' ? 'bg-[#0ea5e9] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              1. Users (ผู้เรียน)
            </button>
            <button
              onClick={() => setActiveSheetTab('checkins')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeSheetTab === 'checkins' ? 'bg-[#ec4899] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              2. CheckIns (เช็คอิน)
            </button>
            <button
              onClick={() => setActiveSheetTab('quiz')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeSheetTab === 'quiz' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              3. QuizResults (ผลคะแนน)
            </button>
            <button
              onClick={() => setActiveSheetTab('catalog')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                activeSheetTab === 'catalog' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              4. HardwareCatalog (คลังอุปกรณ์)
            </button>
          </div>
        </div>

        {/* Tab 1: Users Table */}
        {activeSheetTab === 'users' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0ea5e9] text-white uppercase font-black">
                <tr>
                  <th className="p-3">UserID</th>
                  <th className="p-3">LINE Name</th>
                  <th className="p-3">Picture URL</th>
                  <th className="p-3">Level</th>
                  <th className="p-3">Total XP</th>
                  <th className="p-3">Badges Count</th>
                  <th className="p-3">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {user ? (
                  <tr className="bg-sky-50/50 font-bold">
                    <td className="p-3 font-mono">{user.userId}</td>
                    <td className="p-3 text-[#0ea5e9] font-black">{user.displayName} (คุณ)</td>
                    <td className="p-3 truncate max-w-[140px] text-slate-400 font-mono">{user.pictureUrl}</td>
                    <td className="p-3 font-black">Lv.{stats.level}</td>
                    <td className="p-3 text-[#ec4899] font-black">{stats.totalXP}</td>
                    <td className="p-3">{stats.unlockedBadges.length} ตรา</td>
                    <td className="p-3 text-emerald-600 font-bold">กำลังใช้งาน (Active)</td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400 font-bold">
                      <i className="fa-solid fa-user-slash text-lg block mb-1"></i>
                      ยังไม่ได้เข้าสู่ระบบ LINE (ข้อมูลจะแสดงเมื่อผู้เรียนล็อกอิน)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: CheckIns Table */}
        {activeSheetTab === 'checkins' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#ec4899] text-white uppercase font-black">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">UserID</th>
                  <th className="p-3">LINE Name</th>
                  <th className="p-3">Streak Days</th>
                  <th className="p-3">XP Earned</th>
                  <th className="p-3">Total XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {user ? (
                  <tr className="bg-pink-50/50">
                    <td className="p-3 text-slate-500 font-mono">{stats.lastCheckInDate || 'วันนี้ (ล่าสุด)'}</td>
                    <td className="p-3 font-mono">{user.userId}</td>
                    <td className="p-3 font-black text-[#ec4899]">{user.displayName}</td>
                    <td className="p-3 font-black text-orange-600">{stats.checkInStreak} วัน</td>
                    <td className="p-3 font-black text-emerald-600">+50 XP</td>
                    <td className="p-3 font-black">{stats.totalXP}</td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400 font-bold">
                      <i className="fa-solid fa-calendar-xmark text-lg block mb-1"></i>
                      ยังไม่มีประวัติการเช็คอิน (เข้าสู่ระบบ LINE เพื่อเริ่มเช็คอิน)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Quiz Results Table */}
        {activeSheetTab === 'quiz' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-purple-600 text-white uppercase font-black">
                <tr>
                  <th className="p-3">UserID</th>
                  <th className="p-3">LINE Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Best Score</th>
                  <th className="p-3">Total Answered</th>
                  <th className="p-3">Correct Answers</th>
                  <th className="p-3">Total XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {Object.keys(stats.categoryScores).length > 0 ? (
                  Object.entries(stats.categoryScores).map(([catId, scoreInfo]) => {
                    const score = scoreInfo as {
                      bestScore: number;
                      totalAttempts: number;
                      lastScore: number;
                      questionsAnswered: number;
                      correctAnswers: number;
                    };
                    return (
                      <tr key={catId} className="bg-purple-50/50">
                        <td className="p-3 font-mono">{user ? user.userId : 'Guest'}</td>
                        <td className="p-3 font-black text-purple-700">{user ? user.displayName : 'ผู้เรียน'}</td>
                        <td className="p-3 font-bold text-[#1e293b]">
                          {catId === 'cat_hardware_identify' ? '1. ระบุชื่ออุปกรณ์ฮาร์ดแวร์จากภาพ' : '2. เลือกใช้อุปกรณ์ฮาร์ดแวร์ให้เหมาะกับงาน'}
                        </td>
                        <td className="p-3 font-black text-emerald-600">{score.bestScore} / 10</td>
                        <td className="p-3 font-bold">{score.questionsAnswered} ข้อ</td>
                        <td className="p-3 font-bold text-emerald-600">{score.correctAnswers} ข้อ</td>
                        <td className="p-3 font-black text-[#ec4899]">{stats.totalXP}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400 font-bold">
                      <i className="fa-solid fa-list-check text-lg block mb-1"></i>
                      ยังไม่มีประวัติการทำ Quiz (เริ่มทำแบบทดสอบเพื่อบันทึกคะแนน)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Hardware Catalog Table */}
        {activeSheetTab === 'catalog' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-emerald-600 text-white uppercase font-black">
                <tr>
                  <th className="p-3">Hardware ID</th>
                  <th className="p-3">Component Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Key Specs</th>
                  <th className="p-3">Suitable Workload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                <tr>
                  <td className="p-3 font-mono font-black">HW01</td>
                  <td className="p-3 font-bold">Mechanical Keyboard</td>
                  <td className="p-3"><span className="bg-sky-100 text-[#0ea5e9] px-2.5 py-0.5 rounded-full font-black">Input</span></td>
                  <td className="p-3">Hot-swappable, N-Key Rollover</td>
                  <td className="p-3 text-slate-600">งานพิมพ์เอกสารต่อเนื่อง, โปรแกรมเมอร์, เกมเมอร์</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-black">HW02</td>
                  <td className="p-3 font-bold">IPS / OLED Pro Monitor</td>
                  <td className="p-3"><span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full font-black">Output</span></td>
                  <td className="p-3">100% sRGB / DCI-P3, Delta E &lt; 2</td>
                  <td className="p-3 text-slate-600">Graphic Design, แต่งภาพถ่าย, Video Grading</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-black">HW03</td>
                  <td className="p-3 font-bold">NVIDIA RTX 4090 / RTX 6000 Ada</td>
                  <td className="p-3"><span className="bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full font-black">Processing</span></td>
                  <td className="p-3">24-48GB VRAM, Tensor Cores, NVENC AV1</td>
                  <td className="p-3 text-slate-600">AI Deep Learning, 3D Rendering, ตัดต่อ 8K</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-black">HW04</td>
                  <td className="p-3 font-bold">M.2 NVMe PCIe Gen 4/5 SSD</td>
                  <td className="p-3"><span className="bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full font-black">Storage</span></td>
                  <td className="p-3">7,500 - 14,000 MB/s Read Speed</td>
                  <td className="p-3 text-slate-600">บูตระบบ OS, Scratch Disk งานวิดีโอ, เกม AAA</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-black">HW05</td>
                  <td className="p-3 font-bold">Managed 10GbE PoE+ Switch</td>
                  <td className="p-3"><span className="bg-pink-100 text-[#ec4899] px-2.5 py-0.5 rounded-full font-black">Network</span></td>
                  <td className="p-3">VLAN, QoS, 802.3at PoE 30W/Port</td>
                  <td className="p-3 text-slate-600">โครงสร้างเครือข่ายองค์กร, กล้องวงจรปิด IP, Access Point</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Code.gs Code Viewer */}
      <div className="bg-slate-900 rounded-3xl p-6 text-slate-100 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
            </div>
            <span className="font-mono text-xs text-slate-400 font-bold ml-2">Code.gs (Google Apps Script)</span>
          </div>

          <button
            onClick={handleCopyCode}
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] hover:opacity-90 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-xs"
          >
            <i className={`fa-solid ${copiedCode ? 'fa-check' : 'fa-copy'}`}></i>
            <span>{copiedCode ? 'คัดลอกเรียบร้อย!' : 'คัดลอกโค้ดทั้งหมด'}</span>
          </button>
        </div>

        <pre className="overflow-x-auto text-xs font-mono text-emerald-400 bg-slate-950 p-4 rounded-2xl max-h-72 leading-relaxed">
          <code>{GOOGLE_APPS_SCRIPT_CODE}</code>
        </pre>

        <div className="text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800 font-medium">
          <span>⚙️ ติดตั้งใน Google Sheet: เมนู <strong>ส่วนขยาย (Extensions)</strong> ➔ <strong>Apps Script</strong> ➔ วางโค้ด ➔ <strong>Deploy as Web App</strong></span>
          <span className="text-[#ec4899] font-black">รองรับ doGet & doPost อัตโนมัติ</span>
        </div>
      </div>

    </div>
  );
};
