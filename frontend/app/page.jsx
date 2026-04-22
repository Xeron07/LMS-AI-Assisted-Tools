'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StudentSelectModal from '@/components/StudentSelectModal';
import { loginTeacher } from '@/lib/session';

export default function HomePage() {
  const router = useRouter();
  const [showStudentModal, setShowStudentModal] = useState(false);

  const handleTeacherClick = () => {
    loginTeacher();
    router.push('/teacher/dashboard/questions');
  };

  const handleStudentClick = () => {
    setShowStudentModal(true);
  };

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-2">
            Neo Nexor LMS · AI Tools
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-3">
            Welcome to LMS
          </h1>
          <p className="text-[#94a3b8] text-sm md:text-base">
            AI-Powered Learning Management System
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Teacher Card */}
          <button
            onClick={handleTeacherClick}
            className="group bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-8 text-left hover:border-[#6ee7b7]/50 transition-all hover:shadow-lg hover:shadow-[#6ee7b7]/5"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#6ee7b7]/10 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-[#6ee7b7]/20 transition-colors">
                <svg className="w-6 h-6 text-[#6ee7b7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white mb-2">Teacher Portal</h2>
                <p className="text-sm text-[#94a3b8] leading-relaxed">
                  Generate questions, review submissions, provide feedback, and manage student assessments
                </p>
                <div className="mt-4 flex items-center text-[#6ee7b7] text-sm font-medium group-hover:translate-x-1 transition-transform">
                  Access Dashboard
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </button>

          {/* Student Card */}
          <button
            onClick={handleStudentClick}
            className="group bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-8 text-left hover:border-[#a78bfa]/50 transition-all hover:shadow-lg hover:shadow-[#a78bfa]/5"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#a78bfa]/10 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-[#a78bfa]/20 transition-colors">
                <svg className="w-6 h-6 text-[#a78bfa]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white mb-2">Student Portal</h2>
                <p className="text-sm text-[#94a3b8] leading-relaxed">
                  View questions, submit answers, track progress, and access teacher feedback
                </p>
                <div className="mt-4 flex items-center text-[#a78bfa] text-sm font-medium group-hover:translate-x-1 transition-transform">
                  Access Dashboard
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Demo Notice */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1f2e] border border-[#2d3748] rounded-lg">
            <svg className="w-4 h-4 text-[#fbbf24]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-[#94a3b8]">
              Demo Mode: No authentication required
            </p>
          </div>
        </div>
      </div>

      {/* Student Selection Modal */}
      <StudentSelectModal
        isOpen={showStudentModal}
        onClose={() => setShowStudentModal(false)}
      />
    </div>
  );
}
