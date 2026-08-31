/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SheetRecordPayload, LeaderboardUser } from '../types';

export const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbwm12wzo32VFWQwCKe7q0qwjT__J3-rqwTHeLQyC3Yxv_NLZd-71Ss4hxlQOBQBuL1Nbw/exec';
export const DEFAULT_SHEET_ID = '1VWEG63C91Vqir2w-a-YxnUdlzRYp6XMlue6_GdJkc1A';

/**
 * Sends a payload to Google Apps Script Web App
 */
export async function sendToGoogleAppsScript(
  payload: SheetRecordPayload,
  scriptUrl: string = DEFAULT_GAS_URL
): Promise<{ success: boolean; message: string }> {
  try {
    const timestamp = new Date().toISOString();
    const dataToSend = {
      ...payload,
      timestamp,
      sheetId: DEFAULT_SHEET_ID,
    };

    // Google Apps Script requires text/plain or no-cors to avoid CORS blocking from browser
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(dataToSend),
    });

    // Also persist in localStorage sync history
    const history = JSON.parse(localStorage.getItem('hw_sync_history') || '[]');
    history.unshift({
      id: Date.now().toString(),
      type: payload.action,
      data: dataToSend,
      status: 'synced',
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    });
    localStorage.setItem('hw_sync_history', JSON.stringify(history.slice(0, 50)));

    return {
      success: true,
      message: 'บันทึกข้อมูลและส่งไปยัง Google Apps Script สำเร็จ',
    };
  } catch (error: any) {
    console.warn('Google Apps Script sync warning (fallback to local state):', error);
    return {
      success: false,
      message: error?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ Google Apps Script (บันทึกในเครื่องเรียบร้อย)',
    };
  }
}

/**
 * Real-time Leaderboard users list (populated by active learners & Google Sheet sync)
 */
export const INITIAL_LEADERBOARD: LeaderboardUser[] = [];

/**
 * Ready-to-use Google Apps Script Code.gs content
 */
export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * Google Apps Script for Hardware Quest Gamified Web App
 * Target Google Sheet ID: 1VWEG63C91Vqir2w-a-YxnUdlzRYp6XMlue6_GdJkc1A
 * Supports: LINE Login, Daily Check-In, Quiz Results & Hardware Catalog
 */

const SPREADSHEET_ID = '1VWEG63C91Vqir2w-a-YxnUdlzRYp6XMlue6_GdJkc1A';

// Initial Setup & doGet endpoint
function doGet(e) {
  try {
    initDatabaseTabs();
    const action = e.parameter ? e.parameter.action : 'info';
    
    if (action === 'leaderboard') {
      const users = getLeaderboardData();
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', data: users }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: 'online',
      appName: 'Hardware Quest Learning System',
      sheetId: SPREADSHEET_ID,
      serverTime: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle Webhook & POST Requests from Web App
function doPost(e) {
  try {
    initDatabaseTabs();
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const action = data.action;
    const now = new Date();
    const formattedDate = Utilities.formatDate(now, 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
    
    // 1. Sync User Profile
    if (action === 'sync_user' || action === 'check_in' || action === 'submit_quiz') {
      updateOrInsertUser(ss, data, formattedDate);
    }
    
    // 2. Record Daily Check-in
    if (action === 'check_in') {
      const checkinSheet = ss.getSheetByName('CheckIns');
      checkinSheet.appendRow([
        formattedDate,
        data.userId || 'GUEST',
        data.displayName || 'Learner',
        data.streakCount || 1,
        data.xpEarned || 50,
        data.totalXP || 0
      ]);
    }
    
    // 3. Record Quiz Submission
    if (action === 'submit_quiz') {
      const quizSheet = ss.getSheetByName('QuizResults');
      quizSheet.appendRow([
        formattedDate,
        data.userId || 'GUEST',
        data.displayName || 'Learner',
        data.quizCategory || 'General',
        data.quizScore || 0,
        data.quizMaxScore || 10,
        (data.quizPercentage || 0) + '%',
        data.totalXP || 0
      ]);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Data logged successfully to Google Sheets',
      timestamp: formattedDate
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Helper: Initialize sheets with headers
function initDatabaseTabs() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  // Tab 1: Users
  let usersSheet = ss.getSheetByName('Users');
  if (!usersSheet) {
    usersSheet = ss.insertSheet('Users');
    usersSheet.appendRow(['UserID', 'LINE Name', 'Picture URL', 'Level', 'Total XP', 'Badges Count', 'Last Active']);
    usersSheet.getRange(1, 1, 1, 7).setBackground('#0284c7').setFontColor('#ffffff').setFontWeight('bold');
  }
  
  // Tab 2: CheckIns
  let checkinSheet = ss.getSheetByName('CheckIns');
  if (!checkinSheet) {
    checkinSheet = ss.insertSheet('CheckIns');
    checkinSheet.appendRow(['Timestamp', 'UserID', 'LINE Name', 'Streak Days', 'XP Earned', 'Total XP']);
    checkinSheet.getRange(1, 1, 1, 6).setBackground('#ec4899').setFontColor('#ffffff').setFontWeight('bold');
  }
  
  // Tab 3: QuizResults
  let quizSheet = ss.getSheetByName('QuizResults');
  if (!quizSheet) {
    quizSheet = ss.insertSheet('QuizResults');
    quizSheet.appendRow(['Timestamp', 'UserID', 'LINE Name', 'Category', 'Score', 'Max Score', 'Percentage', 'Total XP']);
    quizSheet.getRange(1, 1, 1, 8).setBackground('#8b5cf6').setFontColor('#ffffff').setFontWeight('bold');
  }
  
  // Tab 4: HardwareCatalog
  let catalogSheet = ss.getSheetByName('HardwareCatalog');
  if (!catalogSheet) {
    catalogSheet = ss.insertSheet('HardwareCatalog');
    catalogSheet.appendRow(['Hardware ID', 'Component Name', 'Category', 'Key Specs', 'Suitable Workload']);
    catalogSheet.getRange(1, 1, 1, 5).setBackground('#059669').setFontColor('#ffffff').setFontWeight('bold');
    
    // Seed sample catalog
    catalogSheet.appendRow(['HW01', 'Mechanical Keyboard', 'Input', 'Tactile/Linear Switches', 'Office, Coding, Gaming']);
    catalogSheet.appendRow(['HW02', 'IPS/OLED Color Monitor', 'Output', '100% sRGB, Delta E < 2', 'Graphic Design, Video Grading']);
    catalogSheet.appendRow(['HW03', 'Intel Core i9 / AMD Ryzen 9', 'Processing', '16-24 Cores, 5.8GHz', '3D Render, AI, Video 4K']);
    catalogSheet.appendRow(['HW04', 'NVIDIA RTX 4090 24GB', 'Processing', '24GB GDDR6X, Tensor Cores', 'Deep Learning, 3D VFX, 4K Gaming']);
    catalogSheet.appendRow(['HW05', 'M.2 NVMe Gen4/5 SSD', 'Storage', '7,500 - 14,000 MB/s', 'OS Boot, Video Scratch Disk']);
    catalogSheet.appendRow(['HW06', 'Managed Switch 10GbE & PoE', 'Network', 'Layer 2/3, 802.3at PoE', 'Enterprise, IP Cameras, Wi-Fi AP']);
  }
}

// Helper: Upsert User Row
function updateOrInsertUser(ss, data, timestamp) {
  const usersSheet = ss.getSheetByName('Users');
  const values = usersSheet.getDataRange().getValues();
  const userId = data.userId;
  let foundRow = -1;
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === userId) {
      foundRow = i + 1;
      break;
    }
  }
  
  if (foundRow > 0) {
    usersSheet.getRange(foundRow, 2).setValue(data.displayName || values[foundRow-1][1]);
    usersSheet.getRange(foundRow, 3).setValue(data.pictureUrl || values[foundRow-1][2]);
    usersSheet.getRange(foundRow, 4).setValue(data.level || values[foundRow-1][3]);
    usersSheet.getRange(foundRow, 5).setValue(data.totalXP || values[foundRow-1][4]);
    usersSheet.getRange(foundRow, 6).setValue(data.badgesCount || values[foundRow-1][5]);
    usersSheet.getRange(foundRow, 7).setValue(timestamp);
  } else {
    usersSheet.appendRow([
      userId,
      data.displayName || 'Learner',
      data.pictureUrl || '',
      data.level || 1,
      data.totalXP || 0,
      data.badgesCount || 0,
      timestamp
    ]);
  }
}
`;
