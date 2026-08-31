/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';
import { UserStats } from '../types';
import { QUIZ_CATEGORIES } from '../data/quizData';

// Register Chart.js modules
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

interface AnalyticsTabProps {
  stats: UserStats;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ stats }) => {
  // Extract scores for categories dynamically
  const catScores = QUIZ_CATEGORIES.map((cat) => {
    const data = stats.categoryScores[cat.id];
    return data ? data.bestScore * 10 : 0; // percentage 0 - 100
  });

  const catNames = QUIZ_CATEGORIES.map((c) => {
    if (c.id === 'cat_hardware_identify') return '1. ระบุชื่ออุปกรณ์จากภาพจริง';
    if (c.id === 'cat_workload_select') return '2. เลือกฮาร์ดแวร์ให้เหมาะกับงาน';
    return c.title;
  });

  // Radar Chart Data
  const radarData = {
    labels: catNames,
    datasets: [
      {
        label: 'ระดับความเชี่ยวชาญ (%)',
        data: catScores,
        backgroundColor: 'rgba(14, 165, 233, 0.25)',
        borderColor: '#0ea5e9',
        borderWidth: 2.5,
        pointBackgroundColor: '#ec4899',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        angleLines: { color: 'rgba(0, 0, 0, 0.08)' },
        grid: { color: 'rgba(0, 0, 0, 0.08)' },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: {
          stepSize: 20,
          font: { family: 'Prompt', size: 10 },
          backdropColor: 'transparent',
        },
        pointLabels: {
          font: { family: 'Prompt', size: 12, weight: 'bold' as const },
          color: '#334155',
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  // Bar Chart Data (Total questions answered & correct)
  const categoryKeys = Object.keys(stats.categoryScores);
  let totalAnswered = 0;
  let totalCorrect = 0;
  for (const key of categoryKeys) {
    const item = stats.categoryScores[key];
    if (item) {
      totalAnswered += item.questionsAnswered || 0;
      totalCorrect += item.correctAnswers || 0;
    }
  }
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const barData = {
    labels: catNames,
    datasets: [
      {
        label: 'คะแนนสูงสุดที่ทำได้ (เต็ม 10)',
        data: QUIZ_CATEGORIES.map((cat) => stats.categoryScores[cat.id]?.bestScore || 0),
        backgroundColor: [
          'rgba(14, 165, 233, 0.85)',
          'rgba(99, 102, 241, 0.85)',
          'rgba(236, 72, 153, 0.85)',
          'rgba(217, 70, 239, 0.85)',
        ],
        borderRadius: 12,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
        ticks: { stepSize: 2, font: { family: 'Prompt', size: 11 } },
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
      },
      x: {
        ticks: { font: { family: 'Prompt', size: 11 } },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0ea5e9] via-[#38bdf8] to-[#ec4899] rounded-3xl p-6 sm:p-8 text-white shadow-md glow-dual relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="relative z-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-xs px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
            <i className="fa-solid fa-chart-pie text-sky-200"></i>
            <span>Competency Analytics • วิเคราะห์ทักษะ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            แดชบอร์ดประเมินทักษะฮาร์ดแวร์
          </h2>
          <p className="text-sky-50 text-sm max-w-xl mt-1">
            วิเคราะห์จุดแข็งและหมวดที่ควรทบทวนเพิ่มเติม พร้อมอัตราความแม่นยำในการตอบคำถาม
          </p>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#0ea5e9] flex items-center justify-center text-xl shrink-0">
            <i className="fa-solid fa-bullseye"></i>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1e293b]">{overallAccuracy}%</div>
            <div className="text-xs font-bold text-slate-500">อัตราความแม่นยำรวม</div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-pink-100 text-[#ec4899] flex items-center justify-center text-xl shrink-0">
            <i className="fa-solid fa-square-check"></i>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1e293b]">{totalCorrect} / {totalAnswered || 20}</div>
            <div className="text-xs font-bold text-slate-500">ข้อที่ตอบถูกสะสม</div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-xl shrink-0">
            <i className="fa-solid fa-graduation-cap"></i>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1e293b]">{stats.completedLessons} / {QUIZ_CATEGORIES.length}</div>
            <div className="text-xs font-bold text-slate-500">หมวดที่ผ่านเกณฑ์ (≥70%)</div>
          </div>
        </div>
      </div>

      {/* 2 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Radar Mastery */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-black text-[#1e293b] text-base flex items-center gap-2 mb-1">
              <i className="fa-solid fa-chart-radar text-[#0ea5e9]"></i>
              เรดาร์ความชำนาญรายหมวดหมู่ (Mastery Radar)
            </h3>
            <p className="text-xs text-slate-400 font-medium mb-4">แสดงระดับความเข้าใจในแต่ละหมวดหมู่ฮาร์ดแวร์</p>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>

        {/* Chart 2: Bar Breakdown */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-black text-[#1e293b] text-base flex items-center gap-2 mb-1">
              <i className="fa-solid fa-chart-simple text-[#ec4899]"></i>
              คะแนนสูงสุดรายหมวด (Best Score by Category)
            </h3>
            <p className="text-xs text-slate-400 font-medium mb-4">คะแนนเต็ม 10 ข้อในแต่ละหมวดการเรียนรู้</p>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

      </div>

    </div>
  );
};
