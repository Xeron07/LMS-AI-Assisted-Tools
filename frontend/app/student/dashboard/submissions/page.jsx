"use client";

import { useState, useEffect } from "react";
import { authenticatedFetch } from "@/lib/fetch";
import { getCurrentSession } from "@/lib/session";
import SlideOutSheet from "@/components/SlideOutSheet";
import StudentSolutionViewer from "@/components/StudentSolutionViewer";

export default function StudentSubmissionsPage() {
  const session = getCurrentSession();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, pending, graded
  const [solutionSheetOpen, setSolutionSheetOpen] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/submissions`,
      );

      const data = res.data.submissions || [];
      setSubmissions(data);
    } catch (err) {
      console.error("Failed to fetch submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleShowSolution = (questionId) => {
    setSelectedQuestionId(questionId);
    setSolutionSheetOpen(true);
  };

  const filteredSubmissions = submissions.filter((sub) => {
    if (filter === "all") return true;
    if (filter === "pending") return sub.score === null;
    if (filter === "graded") return sub.score !== null;
    return true;
  });

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <main className='p-8'>
      <div className='max-w-6xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-3xl font-bold tracking-tight text-white mb-2'>
            My Submissions
          </h1>
          <p className='text-[#94a3b8] text-sm'>
            Track all your submitted answers
          </p>
        </div>

        {/* Filter Tabs */}
        <div className='flex gap-2 mb-6'>
          {["all", "pending", "graded"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-[#a78bfa] text-[#0f1117]"
                  : "bg-[#1a1f2e] text-[#94a3b8] hover:text-white border border-[#2d3748]"
              }`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Submissions List */}
        {loading ? (
          <div className='text-center py-20'>
            <div className='animate-spin inline-block w-8 h-8 border-2 border-[#a78bfa] border-t-transparent rounded-full mb-4'></div>
            <p className='text-sm text-[#94a3b8]'>Loading submissions...</p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className='text-center py-20 border border-dashed border-[#2d3748] rounded-xl'>
            <p className='text-[#94a3b8] font-mono text-sm'>
              {filter === "pending" && "No pending submissions"}
              {filter === "graded" && "No graded submissions yet"}
              {filter === "all" && "No submissions yet"}
            </p>
          </div>
        ) : (
          <div className='space-y-3'>
            {filteredSubmissions.map((sub) => (
              <div
                key={sub.id}
                className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-5'>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex-1 min-w-0'>
                    {/* Question info */}
                    <div className='flex items-center gap-2 mb-2'>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                          sub.question_type === "mcq"
                            ? "bg-blue-400/10 text-blue-400"
                            : "bg-purple-400/10 text-purple-400"
                        }`}>
                        {sub.question_type === "mcq"
                          ? "MCQ"
                          : "Short Answer"}
                      </span>
                      <span className='text-[10px] font-mono text-[#94a3b8]'>
                        {sub.subject_name} ·{" "}
                        {sub.topic_name}
                      </span>
                    </div>
                    <p className='text-sm text-white mb-3 line-clamp-2'>
                      {sub.question_text}
                    </p>

                    {/* Student Answer */}
                    <div className='mb-3'>
                      <p className='text-[10px] font-mono uppercase text-[#4a5568] mb-1'>
                        YOUR ANSWER
                      </p>
                      <p className='text-sm text-[#e2e8f0] bg-[#0f1117] rounded-lg p-3'>
                        {sub.answer}
                      </p>
                    </div>

                    {/* Status & Score */}
                    <div className='flex items-center gap-3'>
                      {sub.score === null ? (
                        <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-400'>
                          Pending Grading
                        </span>
                      ) : (
                        <>
                          <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#6ee7b7]/10 text-[#6ee7b7]'>
                            Score: {parseFloat(sub.score).toFixed(1)}%
                          </span>
                          {sub.ai_score !== null && (
                            <span className='text-[10px] font-mono text-[#94a3b8]'>
                              AI Score: {parseFloat(sub.ai_score).toFixed(1)}%
                            </span>
                          )}
                        </>
                      )}
                      <span className='text-[10px] font-mono text-[#4a5568]'>
                        {formatDate(sub.created_at)}
                      </span>
                    </div>

                    {/* AI Feedback for short answers */}
                    {sub.question_type === "short_answer" && sub.feedback && (
                      <div className='mt-3'>
                        <p className='text-[10px] font-mono uppercase text-[#4a5568] mb-1'>
                          AI FEEDBACK
                        </p>
                        <p className='text-xs text-[#94a3b8] bg-[#0f1117] rounded-lg p-3'>
                          {sub.feedback}
                        </p>
                      </div>
                    )}

                    {/* Show Solution Button - Only for graded submissions */}
                    {sub.score !== null && (
                      <button
                        onClick={() => handleShowSolution(sub.question_id)}
                        className='mt-3 px-4 py-2 bg-[#a78bfa]/10 text-[#a78bfa] rounded-lg text-xs font-bold hover:bg-[#a78bfa]/20 transition-colors flex items-center gap-2'>
                        <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' />
                        </svg>
                        View Step-by-Step Solution
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Solution Sheet */}
      <SlideOutSheet
        isOpen={solutionSheetOpen}
        onClose={() => setSolutionSheetOpen(false)}
        title="Solution"
        width="700px"
      >
        <StudentSolutionViewer questionId={selectedQuestionId} />
      </SlideOutSheet>
    </main>
  );
}
