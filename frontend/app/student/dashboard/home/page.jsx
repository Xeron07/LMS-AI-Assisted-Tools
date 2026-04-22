"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authenticatedFetch } from "@/lib/fetch";
import { getCurrentSession } from "@/lib/session";

export default function StudentHomePage() {
  const router = useRouter();
  const session = getCurrentSession();
  const [stats, setStats] = useState({
    totalQuestions: 0,
    pendingQuestions: 0,
    submittedCount: 0,
    gradedCount: 0,
    averageScore: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch student's submissions to calculate stats
      const submissionsRes = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/submissions`,
      );

      const submissions = submissionsRes.data.submissions || [];
      const submittedCount = submissions.length;
      const gradedSubmissions = submissions.filter((s) => s.score !== null);
      const gradedCount = gradedSubmissions.length;
      const averageScore =
        gradedCount > 0
          ? (
              gradedSubmissions.reduce(
                (sum, s) => sum + parseFloat(s.score),
                0,
              ) / gradedCount
            ).toFixed(1)
          : 0;

      // Fetch total published questions count
      const questionsRes = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions?status=published`,
      );
      const totalQuestions = questionsRes.data.questions?.length || 0;

      setStats({
        totalQuestions,
        pendingQuestions: totalQuestions - submittedCount,
        submittedCount,
        gradedCount,
        averageScore,
      });
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: "View Questions",
      description: "Browse and answer available questions",
      icon: "◈",
      href: "/student/dashboard/questions",
      color: "text-[#6ee7b7]",
      bgColor: "bg-[#6ee7b7]/10",
    },
    {
      title: "My Submissions",
      description: "Track your submitted answers",
      icon: "◎",
      href: "/student/dashboard/submissions",
      color: "text-[#a78bfa]",
      bgColor: "bg-[#a78bfa]/10",
    },
    {
      title: "Results & Feedback",
      description: "View grades and teacher feedback",
      icon: "◉",
      href: "/student/dashboard/results",
      color: "text-[#fbbf24]",
      bgColor: "bg-[#fbbf24]/10",
    },
  ];

  return (
    <main className='p-8'>
      <div className='max-w-6xl mx-auto'>
        {/* Header */}
        <div className='mb-10'>
          <p className='text-xs font-mono uppercase tracking-[0.3em] text-[#a78bfa] mb-2'>
            Student Portal
          </p>
          <h1 className='text-4xl font-bold tracking-tight text-white'>
            Welcome back, {session?.studentName || "Student"}!
          </h1>
          <p className='text-[#94a3b8] mt-2 text-sm'>
            Track your progress and continue learning
          </p>
        </div>

        {/* Stats Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10'>
          <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6'>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-[10px] font-mono uppercase text-[#94a3b8]'>
                Total Questions
              </span>
              <span className='text-2xl'>📚</span>
            </div>
            {loading ? (
              <div className='animate-pulse h-8 bg-[#2d3748] rounded'></div>
            ) : (
              <p className='text-3xl font-bold text-white'>
                {stats.totalQuestions}
              </p>
            )}
          </div>

          <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6'>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-[10px] font-mono uppercase text-[#94a3b8]'>
                Pending
              </span>
              <span className='text-2xl'>⏳</span>
            </div>
            {loading ? (
              <div className='animate-pulse h-8 bg-[#2d3748] rounded'></div>
            ) : (
              <p className='text-3xl font-bold text-[#fbbf24]'>
                {stats.pendingQuestions}
              </p>
            )}
          </div>

          <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6'>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-[10px] font-mono uppercase text-[#94a3b8]'>
                Submitted
              </span>
              <span className='text-2xl'>✓</span>
            </div>
            {loading ? (
              <div className='animate-pulse h-8 bg-[#2d3748] rounded'></div>
            ) : (
              <p className='text-3xl font-bold text-[#6ee7b7]'>
                {stats.submittedCount}
              </p>
            )}
          </div>

          <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6'>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-[10px] font-mono uppercase text-[#94a3b8]'>
                Avg Score
              </span>
              <span className='text-2xl'>📊</span>
            </div>
            {loading ? (
              <div className='animate-pulse h-8 bg-[#2d3748] rounded'></div>
            ) : (
              <p className='text-3xl font-bold text-[#a78bfa]'>
                {stats.averageScore > 0 ? `${stats.averageScore}%` : "-"}
              </p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className='text-sm font-mono uppercase tracking-widest text-[#94a3b8] mb-4'>
            Quick Actions
          </h2>
          <div className='grid md:grid-cols-3 gap-4'>
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6 hover:border-[#a78bfa]/50 transition-all group'>
                <div className='flex items-start gap-4'>
                  <div
                    className={`w-12 h-12 ${action.bgColor} rounded-lg flex items-center justify-center shrink-0`}>
                    <span className={`text-2xl ${action.color}`}>
                      {action.icon}
                    </span>
                  </div>
                  <div className='flex-1 min-w-0'>
                    <h3 className='text-lg font-bold text-white mb-1 group-hover:text-[#a78bfa] transition-colors'>
                      {action.title}
                    </h3>
                    <p className='text-sm text-[#94a3b8]'>
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
