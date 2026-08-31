/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LineUserProfile } from '../types';

declare global {
  interface Window {
    liff?: any;
  }
}

export const DEFAULT_LIFF_ID = '2006888491-e40YmGqD'; // Placeholder or custom LIFF ID

export const getStoredLiffId = (): string => {
  return localStorage.getItem('hw_liff_id') || '';
};

export const setStoredLiffId = (liffId: string): void => {
  if (liffId) {
    localStorage.setItem('hw_liff_id', liffId.trim());
  } else {
    localStorage.removeItem('hw_liff_id');
  }
};

/**
 * Initialize LIFF SDK and get profile if logged in
 */
export const initLiff = async (
  customLiffId?: string
): Promise<{ success: boolean; user?: LineUserProfile; message?: string }> => {
  const liffId = customLiffId || getStoredLiffId();
  if (!liffId) {
    return { success: false, message: 'ยังไม่ได้ระบุ LIFF ID' };
  }

  try {
    if (!window.liff) {
      return { success: false, message: 'ไม่พบ LINE LIFF SDK ในหน้าเว็บ' };
    }

    await window.liff.init({ liffId });

    if (window.liff.isLoggedIn()) {
      const profile = await window.liff.getProfile();
      let email = '';
      try {
        const decoded = window.liff.getDecodedIDToken();
        email = decoded?.email || '';
      } catch (e) {
        console.warn('Could not decode LIFF ID token for email', e);
      }

      const lineUser: LineUserProfile = {
        userId: profile.userId,
        displayName: profile.displayName,
        pictureUrl: profile.pictureUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile.displayName)}&backgroundColor=00B900&textColor=ffffff`,
        statusMessage: profile.statusMessage || 'นักเรียน ปวช.1',
        email: email,
      };

      return { success: true, user: lineUser };
    } else {
      return { success: false, message: 'LIFF พร้อมใช้งาน (ยังไม่ได้ Login)' };
    }
  } catch (err: any) {
    console.error('LIFF Init error:', err);
    return { success: false, message: err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ LIFF' };
  }
};

/**
 * Trigger real LINE Login redirect via LIFF
 */
export const loginWithLiff = async (customLiffId?: string): Promise<void> => {
  const liffId = customLiffId || getStoredLiffId();
  if (!window.liff || !liffId) {
    throw new Error('กรุณาระบุ LIFF ID ให้เรียบร้อยก่อน Login');
  }

  if (!window.liff.isLoggedIn()) {
    window.liff.login();
  }
};

/**
 * Logout from LINE LIFF
 */
export const logoutLiff = (): void => {
  if (window.liff && window.liff.isLoggedIn()) {
    window.liff.logout();
  }
};
