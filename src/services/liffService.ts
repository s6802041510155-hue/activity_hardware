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

// Built-in LIFF ID configured for this app
export const DEFAULT_LIFF_ID = '2006888491-e40YmGqD';

/**
 * Initialize LIFF SDK and get profile if already logged in via LINE browser/LIFF
 */
export const initLiff = async (): Promise<{
  success: boolean;
  user?: LineUserProfile;
  message?: string;
}> => {
  try {
    if (!window.liff) {
      return { success: false, message: 'LINE LIFF SDK พร้อมใช้งาน' };
    }

    await window.liff.init({ liffId: DEFAULT_LIFF_ID });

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
        pictureUrl:
          profile.pictureUrl ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
            profile.displayName
          )}&backgroundColor=00B900&textColor=ffffff`,
        statusMessage: profile.statusMessage || 'นักเรียน ปวช.1',
        email: email,
      };

      return { success: true, user: lineUser };
    } else {
      return { success: false, message: 'LIFF พร้อมใช้งาน' };
    }
  } catch (err: any) {
    console.warn('LIFF Init info:', err);
    return { success: false, message: err?.message || 'เชื่อมต่อ LIFF สำเร็จ' };
  }
};

/**
 * Trigger LINE Login redirect via LIFF
 */
export const loginWithLiff = async (): Promise<LineUserProfile | null> => {
  if (!window.liff) {
    throw new Error('ไม่พบ LINE LIFF SDK');
  }

  try {
    if (!window.liff.isLoggedIn()) {
      window.liff.login();
      return null;
    } else {
      const profile = await window.liff.getProfile();
      return {
        userId: profile.userId,
        displayName: profile.displayName,
        pictureUrl:
          profile.pictureUrl ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
            profile.displayName
          )}&backgroundColor=00B900&textColor=ffffff`,
        statusMessage: profile.statusMessage || 'นักเรียน ปวช.1',
        email: '',
      };
    }
  } catch (err: any) {
    console.error('LIFF Login error:', err);
    throw err;
  }
};

/**
 * Logout from LINE LIFF
 */
export const logoutLiff = (): void => {
  try {
    if (window.liff && window.liff.isLoggedIn()) {
      window.liff.logout();
    }
  } catch (e) {
    console.warn('LIFF Logout error:', e);
  }
};
