/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { LineUserProfile } from '../types';
import { getStoredLiffId, setStoredLiffId, loginWithLiff, logoutLiff, initLiff } from '../services/liffService';

interface LineLoginModalProps {
  currentUser: LineUserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: LineUserProfile | null) => void;
}

export const LineLoginModal: React.FC<LineLoginModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onSelectUser,
}) => {
  const [activeTab, setActiveTab] = useState<'liff' | 'manual'>('liff');
  const [liffId, setLiffId] = useState('');
  const [isLiffLoading, setIsLiffLoading] = useState(false);

  // Manual form inputs
  const [displayName, setDisplayName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Sync state when modal opens
  useEffect(() => {
    const savedLiffId = getStoredLiffId();
    setLiffId(savedLiffId);

    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setStudentId(currentUser.userId || '');
      setEmail(currentUser.email || '');
      setStatusMessage(currentUser.statusMessage || '');
    } else {
      setDisplayName('');
      setStudentId('');
      setEmail('');
      setStatusMessage('นักเรียน ปวช.1 กำลังศึกษาฮาร์ดแวร์ 🚀');
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  // Handle Real LINE Login via LIFF SDK
  const handleLiffLogin = async () => {
    if (!liffId.trim()) {
      Swal.fire('กรุณากรอก LIFF ID', 'กรุณาระบุ LIFF ID จาก LINE Developers Console (เช่น 2006888491-xxxxxx)', 'warning');
      return;
    }

    setStoredLiffId(liffId.trim());
    setIsLiffLoading(true);

    try {
      const initResult = await initLiff(liffId.trim());
      if (initResult.success && initResult.user) {
        onSelectUser(initResult.user);
        onClose();
        Swal.fire({
          title: 'เข้าสู่ระบบ LINE สำเร็จ!',
          text: `ยินดีต้อนรับคุณ ${initResult.user.displayName}`,
          icon: 'success',
          confirmButtonColor: '#00B900',
        });
      } else {
        // If not logged in yet, trigger LIFF login redirect
        await loginWithLiff(liffId.trim());
      }
    } catch (err: any) {
      console.error(err);
      Swal.fire({
        title: 'การเชื่อมต่อ LIFF',
        text: err.message || 'ไม่สามารถเปิดหน้า LINE Login ได้ กรุณาตรวจสอบ LIFF ID และการตั้งค่า Endpoint URL ใน LINE Developers',
        icon: 'error',
        confirmButtonColor: '#0ea5e9',
      });
    } finally {
      setIsLiffLoading(false);
    }
  };

  const handleSaveManualProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      Swal.fire('กรุณากรอกชื่อผู้เรียน', 'กรุณาระบุชื่อ-นามสกุล หรือชื่อเล่นเพื่อเข้าสู่ระบบ', 'warning');
      return;
    }

    if (liffId.trim()) {
      setStoredLiffId(liffId.trim());
    }

    const generatedId = studentId.trim() || `s${Date.now().toString().slice(-8)}`;
    const finalAvatar =
      currentUser?.pictureUrl && !currentUser.pictureUrl.includes('dicebear.com/7.x/bottts') && !currentUser.pictureUrl.includes('images.unsplash.com')
        ? currentUser.pictureUrl
        : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}&backgroundColor=00B900,0ea5e9,6366f1&textColor=ffffff`;

    const updatedUser: LineUserProfile = {
      userId: generatedId,
      displayName: displayName.trim(),
      pictureUrl: finalAvatar,
      statusMessage: statusMessage.trim() || 'นักเรียน ปวช.1 กำลังศึกษาฮาร์ดแวร์ ✨',
      email: email.trim(),
    };

    onSelectUser(updatedUser);
    onClose();

    Swal.fire({
      title: 'เข้าสู่ระบบเรียบร้อยแล้ว!',
      text: `ยินดีต้อนรับคุณ ${updatedUser.displayName}`,
      icon: 'success',
      confirmButtonColor: '#00B900',
    });
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'ออกจากระบบ LINE?',
      text: 'คุณต้องการออกจากระบบและลบบัญชีผู้เรียนที่บันทึกไว้ในอุปกรณ์นี้ใช่หรือไม่?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ออกจากระบบ',
      cancelButtonText: 'ยกเลิก',
    }).then((result) => {
      if (result.isConfirmed) {
        logoutLiff();
        onSelectUser(null);
        onClose();
        Swal.fire({
          title: 'ออกจากระบบแล้ว',
          text: 'พร้อมสำหรับผู้เรียนคนใหม่เข้าสู่ระบบ',
          icon: 'info',
          confirmButtonColor: '#0ea5e9',
        });
      }
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative border border-slate-100 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
          aria-label="Close modal"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>

        {/* Modal Header */}
        <div className="text-center">
          <div className="w-14 h-14 mx-auto mb-2.5 rounded-2xl bg-[#00B900] text-white flex items-center justify-center text-2xl shadow-md glow-dual">
            <i className="fa-brands fa-line"></i>
          </div>
          <h3 className="text-xl font-black text-[#1e293b]">
            {currentUser ? 'ข้อมูลผู้เรียน / บัญชี LINE' : 'เข้าสู่ระบบด้วย LINE (LINE Login / LIFF)'}
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {currentUser
              ? 'คุณกำลังเข้าสู่ระบบอยู่ สามารถแก้ไขข้อมูลหรือออกจากระบบได้'
              : 'เชื่อมต่อผ่าน LINE Official หรือกรอกข้อมูลผู้เรียนเพื่อเริ่มบันทึกคะแนน'}
          </p>
        </div>

        {/* Current Active Status if logged in */}
        {currentUser && (
          <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00B900] text-white flex items-center justify-center text-lg font-black shadow-xs">
                {currentUser.displayName.charAt(0).toUpperCase() || <i className="fa-solid fa-user text-sm"></i>}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm text-[#1e293b]">{currentUser.displayName}</span>
                  <span className="bg-[#00B900] text-white text-[9px] font-black px-2 py-0.2 rounded-full">
                    กำลังใช้งาน
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">ID: {currentUser.userId}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs text-red-500 hover:text-red-700 font-bold bg-white border border-red-200 px-3 py-1.5 rounded-xl hover:bg-red-50 transition-all shadow-2xs cursor-pointer flex items-center gap-1"
            >
              <i className="fa-solid fa-right-from-bracket text-xs"></i>
              <span>ออกจากระบบ</span>
            </button>
          </div>
        )}

        {/* Tab switcher: LIFF vs Manual */}
        <div className="flex rounded-2xl bg-slate-100 p-1 text-xs font-black">
          <button
            type="button"
            onClick={() => setActiveTab('liff')}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'liff' ? 'bg-[#00B900] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-brands fa-line text-sm"></i>
            <span>เข้าด้วย LINE LIFF ID</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'manual' ? 'bg-[#0ea5e9] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-id-card-clip text-sm"></i>
            <span>กรอกข้อมูลผู้เรียนโดยตรง</span>
          </button>
        </div>

        {/* 1. LIFF ID Login Panel */}
        {activeTab === 'liff' ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <div className="font-black flex items-center gap-1.5 text-emerald-800">
                <i className="fa-solid fa-key text-emerald-600"></i>
                <span>ตั้งค่า LINE Front-end Framework (LIFF ID):</span>
              </div>
              <p className="text-[11px] leading-relaxed text-emerald-700 font-medium">
                ระบุ <strong>LIFF ID</strong> จาก LINE Developers ของคุณ เพื่อให้แอปดึงข้อมูลโปรไฟล์และ User ID ของผู้เรียนจาก LINE อัตโนมัติ
              </p>
            </div>

            <div>
              <label className="text-xs font-black text-[#1e293b] block uppercase tracking-wider mb-1">
                LIFF ID (เช่น 2006888491-xxxxxx): <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-emerald-600">
                  <i className="fa-brands fa-line text-sm"></i>
                </span>
                <input
                  type="text"
                  value={liffId}
                  onChange={(e) => setLiffId(e.target.value)}
                  placeholder="เช่น 2006888491-xxxxxxxx..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-[#00B900] focus:ring-2 focus:ring-[#00B900]/20 font-mono font-bold"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleLiffLogin}
              disabled={isLiffLoading}
              className="w-full py-3.5 rounded-2xl bg-[#00B900] hover:bg-[#009e00] text-white font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {isLiffLoading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin text-lg"></i>
                  <span>กำลังเชื่อมต่อ LINE LIFF...</span>
                </>
              ) : (
                <>
                  <i className="fa-brands fa-line text-xl"></i>
                  <span>เข้าสู่ระบบด้วย LINE (LIFF Login)</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* 2. Manual Student Profile Form */
          <form onSubmit={handleSaveManualProfile} className="space-y-3.5">
            <div>
              <label className="text-xs font-black text-[#1e293b] block uppercase tracking-wider mb-1">
                ชื่อ-นามสกุล / ชื่อผู้เรียน <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <i className="fa-solid fa-user text-xs"></i>
                </span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="ระบุชื่อ-นามสกุลจริง หรือชื่อเล่นผู้เรียน..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20 font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-black text-[#1e293b] block uppercase tracking-wider mb-1">
                รหัสนักศึกษา / User ID (ถ้ามี):
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <i className="fa-solid fa-id-card text-xs"></i>
                </span>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="เช่น รหัสประจำตัวนักเรียน ปวช.1..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-black text-[#1e293b] block uppercase tracking-wider mb-1">
                อีเมล (Email) (ถ้ามี):
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <i className="fa-solid fa-envelope text-xs"></i>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="อีเมลผู้เรียน เช่น student@school.ac.th..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-black text-[#1e293b] block uppercase tracking-wider mb-1">
                สถานะ / ข้อความแนะนำตัว:
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <i className="fa-solid fa-comment-dots text-xs"></i>
                </span>
                <input
                  type="text"
                  value={statusMessage}
                  onChange={(e) => setStatusMessage(e.target.value)}
                  placeholder="เช่น นักเรียน ปวช.1 กำลังศึกษาการประกอบคอมพิวเตอร์..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-hidden focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20 font-medium"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
              >
                <i className="fa-solid fa-floppy-disk text-base"></i>
                <span>{currentUser ? 'บันทึกการแก้ไขข้อมูล' : 'เข้าสู่ระบบ / บันทึกข้อมูล'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
