/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LineUserProfile {
  userId: string;
  displayName: string;
  pictureUrl: string;
  statusMessage?: string;
  email?: string;
}

export interface UserStats {
  totalXP: number;
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  completedLessons: number;
  completedMissions: number;
  unlockedBadges: string[]; // Badge IDs
  checkInStreak: number;
  lastCheckInDate: string | null;
  rank: number;
  categoryScores: {
    [categoryId: string]: {
      bestScore: number;
      totalAttempts: number;
      lastScore: number;
      questionsAnswered: number;
      correctAnswers: number;
    };
  };
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface Question {
  id: number;
  categoryId: string;
  question: string;
  imageUrl?: string;
  options: QuizOption[];
  correctAnswerId: string;
  explanation: string;
  hardwareName: string;
  suitableWorkload: string;
}

export interface QuizCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  description: string;
  totalQuestions: number;
  xpPerQuestion: number;
  bonusXP: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'checkin' | 'quiz' | 'level' | 'mastery';
  xpReward: number;
  requirement: string;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface CheckInReward {
  day: number;
  xp: number;
  badgeId?: string;
  specialTitle?: string;
}

export interface LeaderboardUser {
  rank: number;
  userId: string;
  displayName: string;
  pictureUrl: string;
  level: number;
  totalXP: number;
  badgesCount: number;
  isCurrentUser?: boolean;
}

export interface SheetRecordPayload {
  action: 'sync_user' | 'check_in' | 'submit_quiz';
  userId: string;
  displayName: string;
  pictureUrl: string;
  totalXP: number;
  level: number;
  badgesCount: number;
  streakCount?: number;
  quizCategory?: string;
  quizScore?: number;
  quizMaxScore?: number;
  quizPercentage?: number;
  timestamp?: string;
}

export interface SyncStatus {
  lastSynced: string | null;
  isSyncing: boolean;
  status: 'idle' | 'success' | 'error' | 'offline';
  message: string;
}
