'use client';

import { useState, useEffect } from 'react';
import { authenticatedFetch } from '@/lib/fetch';
import { getCurrentSession } from '@/lib/session';

export default function StudentResultsPage() {
  const session = getCurrentSession();
  const [grades, setGrades] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch submissions
      const subRes = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/submissions`
      );
      setSubmissions(subRes.data.submissions || []);

      // Fetch grades
      const gradeRes = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/grades`
      );
      setGrades(gradeRes.data.grades || []);

      // Fetch feedback
      const feedbackRes = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/feedback/${session.studentId}`
      );
      setFeedback(feedbackRes.data.feedback || null);
    } catch (err) {
      console.error('Failed to fetch results:', err);
    } finally {
      setLoading(false);
    }
  };

  const gradedSubmissions = submissions.filter(s => s.score !== null);
  const averageScore = gradedSubmissions.length > 0
    ? (gradedSubmissions.reduce((sum, s) => sum + parseFloat(s.score), 0) / gradedSubmissions.length).toFixed(1)
    : 0;

  return (
    <main className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
            Results & Feedback
          </h1>
          <p className="text-[#94a3b8] text-sm">
            View your grades and teacher feedback
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin inline-block w-8 h-8 border-2 border-[#a78bfa] border-t-transparent rounded-full mb-4"></div>
            <p className="text-sm text-[#94a3b8]">Loading results...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Grade Summary */}
            <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6">
              <h2 className="text-sm font-mono uppercase tracking-widest text-[#a78bfa] mb-4">
                Performance Summary
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-[10px] font-mono uppercase text-[#94a3b8] mb-1">Average Score</p>
                  <p className="text-3xl font-bold text-[#6ee7b7]">
                    {averageScore > 0 ? `${averageScore}%` : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase text-[#94a3b8] mb-1">Total Submissions</p>
                  <p className="text-3xl font-bold text-white">{submissions.length}</p>
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase text-[#94a3b8] mb-1">Graded</p>
                  <p className="text-3xl font-bold text-[#6ee7b7]">{gradedSubmissions.length}</p>
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase text-[#94a3b8] mb-1">Pending</p>
                  <p className="text-3xl font-bold text-[#fbbf24]">
                    {submissions.length - gradedSubmissions.length}
                  </p>
                </div>
              </div>
            </div>

            {/* Teacher Feedback */}
            {feedback && (
              <div>
                <h2 className="text-sm font-mono uppercase tracking-widest text-[#94a3b8] mb-4">
                  Teacher Feedback
                </h2>
                <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs font-mono text-[#4a5568]">PERIOD</p>
                      <p className="text-sm text-white font-medium">{feedback.period}</p>
                    </div>
                    {feedback.published_at && (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#6ee7b7]/10 text-[#6ee7b7]">
                        Published
                      </span>
                    )}
                  </div>

                  {feedback.summary && (
                    <div className="mb-4">
                      <p className="text-[10px] font-mono uppercase text-[#4a5568] mb-2">SUMMARY</p>
                      <p className="text-sm text-[#e2e8f0]">{feedback.summary}</p>
                    </div>
                  )}

                  {feedback.remedial_plan && feedback.remedial_plan.length > 0 && (
                    <div>
                      <p className="text-[10px] font-mono uppercase text-[#4a5568] mb-2">RECOMMENDATIONS</p>
                      <div className="space-y-2">
                        {(Array.isArray(feedback.remedial_plan) ? feedback.remedial_plan : JSON.parse(feedback.remedial_plan || '[]')).map((plan, idx) => (
                          <div key={idx} className="bg-[#0f1117] rounded-lg p-3">
                            <p className="text-sm font-medium text-white mb-1">{plan.area}</p>
                            <p className="text-xs text-[#94a3b8] mb-2">{plan.suggestion}</p>
                            {plan.resources && (
                              <p className="text-[10px] text-[#6ee7b7]">
                                📚 {plan.resources}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Grades Table */}
            {grades.length > 0 && (
              <div>
                <h2 className="text-sm font-mono uppercase tracking-widest text-[#94a3b8] mb-4">
                  Recent Grades
                </h2>
                <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-[#0f1117]">
                      <tr>
                        <th className="px-6 py-3 text-left text-[10px] font-mono uppercase text-[#94a3b8]">Assessment</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono uppercase text-[#94a3b8]">Score</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono uppercase text-[#94a3b8]">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2d3748]">
                      {grades.map((grade) => (
                        <tr key={grade.id} className="hover:bg-[#1a1f2e]/50">
                          <td className="px-6 py-4 text-sm text-white">{grade.assessment_title || 'Assessment'}</td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-bold text-[#6ee7b7]">
                              {parseFloat(grade.score).toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-[#94a3b8] font-mono">
                            {new Date(grade.graded_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
