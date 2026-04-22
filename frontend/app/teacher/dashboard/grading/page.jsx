"use client";

import { useState, useEffect } from "react";
import { authenticatedFetch } from "@/lib/fetch";
import SlideOutSheet from "@/components/SlideOutSheet";
import SubmissionDetailSheet from "@/components/SubmissionDetailSheet";

export default function GradingPage() {
  const [submissions, setSubmissions] = useState([]);
  const [scores, setScores] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const fetchPending = async (p = 1) => {
    setLoading(true);
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/grading/pending?page=${p}&limit=20`,
      );
      setSubmissions(res.data.submissions || []);
      setPagination(res.data.pagination);
      // Pre-fill scores with AI scores
      const prefilled = {};
      for (const sub of res.data.submissions || []) {
        prefilled[sub.id] = sub.ai_score ?? "";
      }
      setScores(prefilled);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending(page);
  }, [page]);

  const handleBulkSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const payload = Object.entries(scores)
        .filter(([_, score]) => score !== "")
        .map(([submission_id, score]) => ({
          submission_id: parseInt(submission_id),
          score: parseFloat(score),
        }));

      await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/grading/bulk-save`,
        {
          method: "PATCH",
          body: JSON.stringify({ scores: payload }),
        },
      );
      setSaveSuccess(true);
      fetchPending(page);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleScoreChange = (submissionId, value) => {
    setScores((s) => ({ ...s, [submissionId]: value }));
  };

  const handleRowClick = (submission) => {
    setSelectedSubmission(submission);
  };

  return (
    <main className='min-h-screen bg-[#0f1117] text-white p-8'>
      <div className='max-w-5xl mx-auto'>
        <div className='mb-10'>
          <p className='text-xs font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-2'>
            Task 6 · Bulk Grading
          </p>
          <h1 className='text-4xl font-bold tracking-tight'>Bulk Grading</h1>
          <p className='text-[#94a3b8] mt-2 text-sm'>
            AI pre-fills scores for auto-gradable items. Override any score
            inline, then save all at once.
          </p>
        </div>

        {saveSuccess && (
          <div className='mb-6 px-4 py-3 rounded-lg bg-[#6ee7b7]/10 border border-[#6ee7b7]/30 text-[#6ee7b7] text-sm'>
            ✓ All scores saved successfully
          </div>
        )}

        {/* Table */}
        <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl overflow-hidden'>
          <div className='flex items-center justify-between px-5 py-4 border-b border-[#2d3748]'>
            <p className='text-sm font-mono text-[#94a3b8]'>
              {pagination
                ? `${pagination.total} pending submissions`
                : "Loading…"}
            </p>
            <button
              onClick={handleBulkSave}
              disabled={saving || submissions.length === 0}
              className='px-5 py-1.5 bg-[#6ee7b7] text-[#0f1117] rounded text-xs font-bold hover:bg-[#a7f3d0] transition-colors disabled:opacity-40 flex items-center gap-2'>
              {saving ? (
                <>
                  <span className='animate-spin inline-block w-3 h-3 border-2 border-[#0f1117] border-t-transparent rounded-full' />{" "}
                  Saving…
                </>
              ) : (
                "✓ Save All Scores"
              )}
            </button>
          </div>

          {loading ? (
            <div className='text-center py-16 text-[#4a5568] font-mono text-sm'>
              Loading submissions…
            </div>
          ) : submissions.length === 0 ? (
            <div className='text-center py-16 text-[#4a5568] font-mono text-sm'>
              No pending submissions ✓
            </div>
          ) : (
            <table className='w-full text-sm'>
              <thead>
                <tr className='border-b border-[#2d3748]'>
                  {[
                    "Student",
                    "Question",
                    "Type",
                    "Answer",
                    "AI Score",
                    "Final Score",
                  ].map((h) => (
                    <th
                      key={h}
                      className='px-4 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-[#4a5568]'>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr
                    key={sub.id}
                    onClick={() => handleRowClick(sub)}
                    className={`border-b border-[#1e2535] hover:bg-[#1e2535]/50 transition-colors cursor-pointer ${
                      selectedSubmission?.id === sub.id
                        ? "bg-[#6ee7b7]/10 border-l-2 border-l-[#6ee7b7]"
                        : ""
                    }`}>
                    <td className='px-4 py-3 text-[#e2e8f0]'>
                      {sub.student_name}
                    </td>
                    <td className='px-4 py-3 text-[#94a3b8] max-w-xs truncate'>
                      {sub.question_text}
                    </td>
                    <td className='px-4 py-3'>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                          sub.question_type === "mcq"
                            ? "bg-blue-400/10 text-blue-400"
                            : "bg-purple-400/10 text-purple-400"
                        }`}>
                        {sub.question_type}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-[#94a3b8] max-w-xs truncate'>
                      {sub.answer}
                    </td>
                    <td className='px-4 py-3'>
                      <span className='font-mono text-[#6ee7b7] text-xs'>
                        {sub.ai_score != null ? `${sub.ai_score}` : "—"}
                      </span>
                    </td>
                    <td className='px-4 py-3' onClick={(e) => e.stopPropagation()}>
                      <input
                        type='number'
                        min='0'
                        max='100'
                        value={scores[sub.id] ?? ""}
                        onChange={(e) =>
                          setScores((s) => ({ ...s, [sub.id]: e.target.value }))
                        }
                        className='w-20 bg-[#0f1117] border border-[#2d3748] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-[#6ee7b7] text-center'
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className='flex items-center justify-center gap-2 px-5 py-4 border-t border-[#2d3748]'>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className='px-3 py-1 border border-[#2d3748] rounded text-xs text-[#94a3b8] disabled:opacity-40 hover:border-[#6ee7b7]/50'>
                ← Prev
              </button>
              <span className='text-xs font-mono text-[#4a5568]'>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() =>
                  setPage((p) => Math.min(pagination.pages, p + 1))
                }
                disabled={page === pagination.pages}
                className='px-3 py-1 border border-[#2d3748] rounded text-xs text-[#94a3b8] disabled:opacity-40 hover:border-[#6ee7b7]/50'>
                Next →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Slide-out Sheet for Submission Details */}
      <SlideOutSheet
        isOpen={selectedSubmission !== null}
        onClose={() => setSelectedSubmission(null)}
        title="Submission Details"
        width="640px"
      >
        <SubmissionDetailSheet
          submission={selectedSubmission}
          scores={scores}
          onScoreChange={handleScoreChange}
        />
      </SlideOutSheet>
    </main>
  );
}
