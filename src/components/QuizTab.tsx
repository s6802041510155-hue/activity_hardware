/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import Swal from 'sweetalert2';
import { LineUserProfile, UserStats, Question, QuizCategory } from '../types';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from '../data/quizData';
import { sendToGoogleAppsScript } from '../services/gasService';

interface QuizTabProps {
  user: LineUserProfile | null;
  stats: UserStats;
  onUpdateStats: (updater: (prev: UserStats) => UserStats) => void;
  onUnlockBadge: (badgeId: string) => void;
  playSound: (type: 'success' | 'click' | 'levelup') => void;
  onOpenLoginModal?: () => void;
}

export const QuizTab: React.FC<QuizTabProps> = ({
  user,
  stats,
  onUpdateStats,
  onUnlockBadge,
  playSound,
  onOpenLoginModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  // Filter questions for the selected category
  const categoryQuestions: Question[] = selectedCategory
    ? QUIZ_QUESTIONS.filter((q) => q.categoryId === selectedCategory.id)
    : [];

  const currentQuestion = categoryQuestions[currentQuestionIndex];

  // Start Quiz for a Category
  const handleStartCategory = (category: QuizCategory) => {
    setSelectedCategory(category);
    setCurrentQuestionIndex(0);
    setSelectedOptionId(null);
    setIsAnswered(false);
    setScore(0);
    setIsQuizCompleted(false);
    playSound('click');
  };

  // Submit Answer
  const handleSelectOption = (optionId: string) => {
    if (isAnswered) return;

    setSelectedOptionId(optionId);
    setIsAnswered(true);

    const isCorrect = optionId === currentQuestion.correctAnswerId;
    if (isCorrect) {
      setScore((prev) => prev + 1);
      playSound('success');
    } else {
      playSound('click');
    }
  };

  // Next Question or Finish
  const handleNextQuestion = () => {
    playSound('click');
    if (currentQuestionIndex + 1 < categoryQuestions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  // Complete Quiz
  const finishQuiz = async () => {
    setIsQuizCompleted(true);
    const finalScore = score + (selectedOptionId === currentQuestion.correctAnswerId ? 1 : 0);
    const totalQ = categoryQuestions.length;
    const percentage = Math.round((finalScore / totalQ) * 100);

    // Calculate Earned XP
    const xpPerQ = selectedCategory?.xpPerQuestion || 20;
    const bonus = finalScore === totalQ ? (selectedCategory?.bonusXP || 100) : 0;
    const totalEarnedXP = finalScore * xpPerQ + bonus;

    if (percentage >= 80) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#0ea5e9', '#ec4899', '#f59e0b', '#10b981'],
      });
      playSound('success');
    }

    // Update Stats
    onUpdateStats((prev) => {
      const newTotalXP = prev.totalXP + totalEarnedXP;
      const newLevelXP = prev.currentLevelXP + totalEarnedXP;
      let newLevel = prev.level;
      let newNextXP = prev.nextLevelXP;
      let newCurrentXP = newLevelXP;

      if (newLevelXP >= prev.nextLevelXP) {
        newLevel += 1;
        newCurrentXP = newLevelXP - prev.nextLevelXP;
        newNextXP = Math.round(prev.nextLevelXP * 1.3);
        playSound('levelup');
      }

      // Record category scores
      const catId = selectedCategory?.id || 'general';
      const existingCat = prev.categoryScores[catId] || {
        bestScore: 0,
        totalAttempts: 0,
        lastScore: 0,
        questionsAnswered: 0,
        correctAnswers: 0,
      };

      const updatedCategoryScores = {
        ...prev.categoryScores,
        [catId]: {
          bestScore: Math.max(existingCat.bestScore, finalScore),
          totalAttempts: existingCat.totalAttempts + 1,
          lastScore: finalScore,
          questionsAnswered: existingCat.questionsAnswered + totalQ,
          correctAnswers: existingCat.correctAnswers + finalScore,
        },
      };

      const completedLessonsCount = Object.keys(updatedCategoryScores).filter(
        (key) => updatedCategoryScores[key].bestScore >= 7
      ).length;

      return {
        ...prev,
        totalXP: newTotalXP,
        level: newLevel,
        currentLevelXP: newCurrentXP,
        nextLevelXP: newNextXP,
        completedLessons: Math.max(prev.completedLessons, completedLessonsCount),
        completedMissions: prev.completedMissions + finalScore,
        categoryScores: updatedCategoryScores,
      };
    });

    // Check Badge unlocks
    if (finalScore === totalQ) {
      onUnlockBadge('badge_perfect_score');
    }
    if (selectedCategory?.id === 'cat_hardware_identify') onUnlockBadge('badge_identify_master');
    if (selectedCategory?.id === 'cat_workload_select') onUnlockBadge('badge_workload_architect');

    // Check if both categories completed
    const completedAll = QUIZ_CATEGORIES.every(
      (c) => (stats.categoryScores[c.id]?.bestScore || 0) >= 7 || (c.id === selectedCategory?.id && finalScore >= 7)
    );
    if (completedAll) {
      onUnlockBadge('badge_all_quizzes_clear');
    }

    // Sync result to Google Sheet if user is logged in
    if (user) {
      await sendToGoogleAppsScript({
        action: 'submit_quiz',
        userId: user.userId,
        displayName: user.displayName,
        pictureUrl: user.pictureUrl,
        totalXP: stats.totalXP + totalEarnedXP,
        level: stats.level,
        badgesCount: stats.unlockedBadges.length,
        quizCategory: selectedCategory?.title,
        quizScore: finalScore,
        quizMaxScore: totalQ,
        quizPercentage: percentage,
      });
    }
  };

  // 1. Category Selection View
  if (!selectedCategory) {
    return (
      <div className="space-y-6">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] rounded-3xl p-6 sm:p-8 text-white shadow-md glow-dual relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-xs px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
              <i className="fa-solid fa-graduation-cap text-yellow-300"></i>
              <span>Hardware Mastery Quiz • 2 หมวดหมู่หลัก (20 ข้อ) ระดับ ปวช.1</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Quiz ทบทวนและตอบคำถามฮาร์ดแวร์ (ปวช.1)
            </h2>
            <p className="text-sky-50 text-sm max-w-2xl mt-1">
              ฝึกระบุชื่ออุปกรณ์ฮาร์ดแวร์จากภาพหรือของจริง พร้อมวิเคราะห์เลือกใช้อุปกรณ์ให้เหมาะสมกับลักษณะงาน ตอบถูกรับแต้ม XP สะสม และเฉลยพร้อมเหตุผลอย่างละเอียดทันที
            </p>
          </div>
        </div>

        {/* 4 Category Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {QUIZ_CATEGORIES.map((cat, idx) => {
            const catScore = stats.categoryScores[cat.id];
            const isCompleted = catScore && catScore.bestScore >= 7;

            return (
              <div
                key={cat.id}
                onClick={() => handleStartCategory(cat)}
                className="bg-white rounded-3xl border-2 border-slate-100 hover:border-[#0ea5e9]/40 p-6 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between group relative overflow-hidden active:scale-[0.99]"
              >
                {/* Top Accent Line */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${cat.color}`}></div>

                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform`}>
                      <i className={cat.icon}></i>
                    </div>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-black px-3 py-1 rounded-full">
                        <i className="fa-solid fa-circle-check"></i>
                        ผ่านแล้ว ({catScore.bestScore}/10)
                      </span>
                    ) : (
                      <span className="bg-sky-50 text-[#0ea5e9] text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full border border-sky-200">
                        หมวดที่ 0{idx + 1}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-black text-[#1e293b] group-hover:text-[#0ea5e9] transition-colors mb-1">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    <span className="font-bold text-[#1e293b]">{cat.totalQuestions} ข้อ</span> • สูงสุด <strong className="text-[#ec4899]">+{((cat.totalQuestions * cat.xpPerQuestion) + cat.bonusXP)} XP</strong>
                  </div>
                  <button className="text-xs font-black text-[#ec4899] group-hover:text-pink-700 flex items-center gap-1.5 uppercase tracking-wider">
                    <span>เริ่มทำแบบทดสอบ</span>
                    <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </button>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    );
  }

  // 2. Quiz Completed Result View
  if (isQuizCompleted) {
    const finalScore = score;
    const totalQ = categoryQuestions.length;
    const percentage = Math.round((finalScore / totalQ) * 100);
    const isPassed = percentage >= 70;

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl p-6 sm:p-10 text-center space-y-6">
        
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] p-1 shadow-lg glow-dual">
          <div className="w-full h-full bg-white rounded-[22px] flex items-center justify-center text-3xl">
            {isPassed ? '🏆' : '💪'}
          </div>
        </div>

        <div>
          <span className="bg-sky-100 text-[#0ea5e9] text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full">
            {selectedCategory.title}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1e293b] mt-2">
            {isPassed ? 'ยอดเยี่ยมมาก! คุณผ่านการทดสอบ' : 'พยายามได้ดีมาก! มาทบทวนอีกรอบนะ'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {isPassed 
              ? 'คุณมีความเข้าใจในการระบุและเลือกใช้อุปกรณ์ฮาร์ดแวร์ในหมวดนี้เป็นอย่างดี' 
              : 'สามารถกดทำซ้ำเพื่อฝึกฝนและทำความเข้าใจเหตุผลของแต่ละอุปกรณ์เพิ่มเติมได้'}
          </p>
        </div>

        {/* Score & XP Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-sky-50 rounded-2xl p-4 border border-sky-100">
            <div className="text-2xl sm:text-3xl font-black text-[#0ea5e9]">{finalScore} / {totalQ}</div>
            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">คะแนนที่ได้</div>
          </div>
          <div className="bg-pink-50 rounded-2xl p-4 border border-pink-100">
            <div className="text-2xl sm:text-3xl font-black text-[#ec4899]">{percentage}%</div>
            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">ความแม่นยำ</div>
          </div>
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
            <div className="text-2xl sm:text-3xl font-black text-amber-600">
              +{((finalScore * selectedCategory.xpPerQuestion) + (finalScore === totalQ ? selectedCategory.bonusXP : 0))}
            </div>
            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">XP ที่ได้รับ</div>
          </div>
        </div>

        {user ? (
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800">
            <i className="fa-solid fa-cloud-arrow-up text-emerald-600 text-sm"></i>
            <span>ผลคะแนนถูกบันทึกลง Google Sheet แท็บ <strong>QuizResults</strong> เรียบร้อยแล้ว</span>
          </div>
        ) : (
          <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <i className="fa-brands fa-line text-emerald-600 text-lg"></i>
              <span>เข้าสู่ระบบด้วย LINE เพื่อบันทึกผลคะแนนและชื่อของคุณลง Google Sheet ทางการ</span>
            </div>
            {onOpenLoginModal && (
              <button
                onClick={onOpenLoginModal}
                className="px-4 py-2 rounded-xl bg-[#00B900] hover:bg-[#009e00] text-white font-black shrink-0 active:scale-95 transition-all shadow-xs"
              >
                เข้าสู่ระบบด้วย LINE
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => handleStartCategory(selectedCategory)}
            className="px-6 py-3.5 rounded-2xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all flex items-center justify-center gap-2 text-sm active:scale-95"
          >
            <i className="fa-solid fa-rotate-right"></i>
            <span>ทำแบบทดสอบนี้ซ้ำ</span>
          </button>
          <button
            onClick={() => setSelectedCategory(null)}
            className="px-8 py-3.5 rounded-2xl font-black bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] hover:opacity-95 text-white shadow-md glow-dual transition-all flex items-center justify-center gap-2 text-sm active:scale-95"
          >
            <i className="fa-solid fa-list-ul"></i>
            <span>เลือกทำหมวดอื่นต่อ</span>
          </button>
        </div>

      </div>
    );
  }

  // 3. Active Quiz Question View
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      
      {/* Top Quiz Header & Progress Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs flex items-center justify-between gap-4">
        <button
          onClick={() => {
            Swal.fire({
              title: 'ออกจากแบบทดสอบ?',
              text: 'คะแนนในรอบนี้จะไม่ถูกบันทึก คุณต้องการออกใช่หรือไม่?',
              icon: 'warning',
              showCancelButton: true,
              confirmButtonColor: '#ef4444',
              cancelButtonColor: '#64748b',
              confirmButtonText: 'ออกจากแบบทดสอบ',
              cancelButtonText: 'ทำต่อ',
            }).then((res) => {
              if (res.isConfirmed) setSelectedCategory(null);
            });
          }}
          className="text-xs font-bold text-slate-500 hover:text-[#1e293b] flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-slate-100 transition-all active:scale-95"
        >
          <i className="fa-solid fa-arrow-left"></i>
          <span>ย้อนกลับ</span>
        </button>

        <div className="flex-1 max-w-xs text-center">
          <div className="text-xs font-black text-[#1e293b] mb-1 uppercase tracking-wider">
            ข้อที่ {currentQuestionIndex + 1} จาก {categoryQuestions.length}
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#0ea5e9] to-[#ec4899] h-full transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / categoryQuestions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="text-xs font-black text-[#0ea5e9] bg-sky-50 px-3.5 py-1.5 rounded-xl border border-sky-200">
          คะแนน: {score}/{currentQuestionIndex}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 sm:p-8 space-y-6">
        
        {/* Question Text */}
        <div>
          <span className="inline-block bg-pink-100 text-[#ec4899] text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full mb-2">
            หมวด: {selectedCategory.title}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#1e293b] leading-snug">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Hardware Photo Preview (Click to Zoom) */}
        {currentQuestion.imageUrl && (
          <div className="relative group rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 max-h-72 flex items-center justify-center">
            <img
              src={currentQuestion.imageUrl}
              alt="Hardware Item"
              className="w-full h-56 sm:h-64 object-cover cursor-pointer group-hover:scale-105 transition-transform duration-500"
              onClick={() => setZoomImage(currentQuestion.imageUrl || null)}
              referrerPolicy="no-referrer"
            />
            <button
              onClick={() => setZoomImage(currentQuestion.imageUrl || null)}
              className="absolute bottom-3 right-3 bg-[#1e293b]/80 hover:bg-[#1e293b] text-white text-xs px-3 py-1.5 rounded-xl backdrop-blur-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
            >
              <i className="fa-solid fa-magnifying-glass-plus"></i>
              <span>คลิกเพื่อซูมดูภาพชัดๆ</span>
            </button>
          </div>
        )}

        {/* 4 Options Grid */}
        <div className="space-y-3">
          {currentQuestion.options.map((opt) => {
            let optionStyles = 'border-slate-200 hover:border-[#0ea5e9] hover:bg-sky-50/40 bg-slate-50/70';

            if (isAnswered) {
              if (opt.id === currentQuestion.correctAnswerId) {
                optionStyles = 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs ring-2 ring-emerald-400/30';
              } else if (selectedOptionId === opt.id) {
                optionStyles = 'border-rose-500 bg-rose-50 text-rose-900';
              } else {
                optionStyles = 'opacity-50 border-slate-200 bg-slate-50';
              }
            }

            return (
              <button
                key={opt.id}
                onClick={() => handleSelectOption(opt.id)}
                disabled={isAnswered}
                className={`w-full p-4 rounded-2xl border-2 text-left font-semibold transition-all duration-200 flex items-center gap-3.5 active:scale-[0.99] ${optionStyles}`}
              >
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                  isAnswered && opt.id === currentQuestion.correctAnswerId
                    ? 'bg-emerald-500 text-white'
                    : isAnswered && selectedOptionId === opt.id
                    ? 'bg-rose-500 text-white'
                    : 'bg-white border border-slate-300 text-slate-700 shadow-2xs'
                }`}>
                  {opt.id}
                </span>
                <span className="text-sm leading-relaxed flex-1 text-[#1e293b]">
                  {opt.text}
                </span>
                {isAnswered && opt.id === currentQuestion.correctAnswerId && (
                  <i className="fa-solid fa-circle-check text-emerald-600 text-lg shrink-0"></i>
                )}
                {isAnswered && selectedOptionId === opt.id && opt.id !== currentQuestion.correctAnswerId && (
                  <i className="fa-solid fa-circle-xmark text-rose-500 text-lg shrink-0"></i>
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Detailed Explanation & Rationale Box (เฉลยและให้เหตุผล) */}
        {isAnswered && (
          <div className="bg-gradient-to-br from-sky-50 to-pink-50 border-2 border-sky-200 rounded-2xl p-5 space-y-3 animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                selectedOptionId === currentQuestion.correctAnswerId
                  ? 'bg-emerald-500 text-white'
                  : 'bg-rose-500 text-white'
              }`}>
                {selectedOptionId === currentQuestion.correctAnswerId ? '✓ ตอบถูกต้อง!' : '✗ ยังไม่ถูกต้อง'}
              </span>
              <span className="font-black text-[#1e293b] text-sm">
                เฉลย: ข้อ {currentQuestion.correctAnswerId} ({currentQuestion.hardwareName})
              </span>
            </div>

            <div className="text-xs text-slate-700 leading-relaxed bg-white/90 p-4 rounded-xl border border-sky-100 shadow-2xs">
              <strong className="text-[#0ea5e9] block mb-1 text-sm font-bold">💡 คำอธิบายและเหตุผล:</strong>
              {currentQuestion.explanation}
            </div>

            {currentQuestion.suitableWorkload && (
              <div className="flex items-center gap-2 text-xs text-slate-700 font-bold bg-white/70 px-3 py-2 rounded-lg border border-pink-100">
                <i className="fa-solid fa-briefcase text-[#ec4899]"></i>
                <span><strong>เหมาะกับลักษณะงาน:</strong> {currentQuestion.suitableWorkload}</span>
              </div>
            )}
          </div>
        )}

        {/* Next Question / Finish Button */}
        {isAnswered && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleNextQuestion}
              className="px-8 py-4 rounded-2xl font-black bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] hover:opacity-95 text-white shadow-md glow-dual transition-all flex items-center gap-2 text-sm active:scale-95"
            >
              <span>{currentQuestionIndex + 1 < categoryQuestions.length ? 'ข้อถัดไป ➔' : 'ดูผลคะแนนรวม 🏆'}</span>
            </button>
          </div>
        )}

      </div>

      {/* Image Zoom Modal */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-3xl p-3 shadow-2xl">
            <button
              onClick={() => setZoomImage(null)}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-[#ec4899] text-white flex items-center justify-center shadow-lg font-bold hover:bg-pink-600 active:scale-95"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <img
              src={zoomImage}
              alt="Zoomed Hardware"
              className="max-h-[80vh] w-auto rounded-2xl object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}

    </div>
  );
};
