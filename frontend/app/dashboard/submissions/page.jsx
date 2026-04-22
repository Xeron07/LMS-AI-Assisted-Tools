"use client";

import { useState, useEffect } from "react";
import { authenticatedFetch } from "@/lib/fetch";

export default function SubmissionsPage() {
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  // Demo: answer submission form
  const [demoQuestionId, setDemoQuestionId] = useState("");
  const [demoStudentId, setDemoStudentId] = useState("1");
  const [demoAnswer, setDemoAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  const fetchFlagged = async () => {
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/submissions/flagged`,
      );
      setFlagged(res.data.flagged_submissions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlagged();
  }, []);

  const handleSubmitAnswer = async () => {
    if (!demoQuestionId || !demoAnswer) return;
    setSubmitting(true);
    setSubmitResult(null);
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/check-answer`,
        {
          method: "POST",
          body: JSON.stringify({
            question_id: parseInt(demoQuestionId),
            student_id: parseInt(demoStudentId),
            answer: demoAnswer,
          }),
        },
      );
      setSubmitResult(res.data);
      fetchFlagged();
    } catch (err) {
      setSubmitResult({ error: err.response?.data?.error || err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const confidenceBar = (confidence) => {
    const pct = Math.round((confidence || 0) * 100);
    const color = pct >= 75 ? "#6ee7b7" : pct >= 50 ? "#fbbf24" : "#f87171";
    return (
      <div className='flex items-center gap-2'>
        <div className='flex-1 h-1.5 bg-[#2d3748] rounded-full overflow-hidden'>
          <div
            style={{ width: `${pct}%`, backgroundColor: color }}
            className='h-full rounded-full transition-all'
          />
        </div>
        <span className='text-xs font-mono' style={{ color }}>
          {pct}%
        </span>
      </div>
    );
  };

  return (
    <main className='min-h-screen bg-[#0f1117] text-white p-8'>
      <div className='max-w-5xl mx-auto'>
        {/* Header */}
        <div className='mb-10'>
          <p className='text-xs font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-2'>
            Task 2 · AI Answer Checking
          </p>
          <h1 className='text-4xl font-bold tracking-tight'>Submissions</h1>
          <p className='text-[#94a3b8] mt-2 text-sm'>
            MCQs are auto-graded. Short answers are AI-evaluated and flagged
            below threshold.
          </p>
        </div>

        {/* Demo submission panel */}
        <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6 mb-8'>
          <h2 className='text-sm font-mono uppercase tracking-widest text-[#6ee7b7] mb-4'>
            Submit an Answer (Demo)
          </h2>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
            <div>
              <label className='block text-xs text-[#94a3b8] mb-1.5 font-mono'>
                Question ID
              </label>
              <input
                type='number'
                value={demoQuestionId}
                onChange={(e) => setDemoQuestionId(e.target.value)}
                placeholder='e.g. 1'
                className='w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6ee7b7]'
              />
            </div>
            <div>
              <label className='block text-xs text-[#94a3b8] mb-1.5 font-mono'>
                Student ID
              </label>
              <input
                type='number'
                value={demoStudentId}
                onChange={(e) => setDemoStudentId(e.target.value)}
                placeholder='e.g. 1'
                className='w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6ee7b7]'
              />
            </div>
            <div>
              <label className='block text-xs text-[#94a3b8] mb-1.5 font-mono'>
                Answer
              </label>
              <input
                type='text'
                value={demoAnswer}
                onChange={(e) => setDemoAnswer(e.target.value)}
                placeholder='Student answer…'
                className='w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6ee7b7]'
              />
            </div>
          </div>
          <button
            onClick={handleSubmitAnswer}
            disabled={submitting || !demoQuestionId || !demoAnswer}
            className='mt-3 px-5 py-2 bg-[#6ee7b7] text-[#0f1117] rounded-lg text-sm font-bold
                       hover:bg-[#a7f3d0] transition-colors disabled:opacity-40 flex items-center gap-2'>
            {submitting ? (
              <>
                <span className='animate-spin inline-block w-3.5 h-3.5 border-2 border-[#0f1117] border-t-transparent rounded-full' />{" "}
                Evaluating…
              </>
            ) : (
              "→ Submit Answer"
            )}
          </button>

          {/* Result */}
          {submitResult && (
            <div
              className={`mt-4 p-4 rounded-lg border text-sm ${
                submitResult.error
                  ? "bg-red-500/10 border-red-500/30 text-red-400"
                  : "bg-[#0f1117] border-[#2d3748]"
              }`}>
              {submitResult.error ? (
                <p>{submitResult.error}</p>
              ) : (
                <div className='space-y-2'>
                  <div className='flex items-center gap-3'>
                    <span className='text-[#4a5568] font-mono text-xs'>
                      TYPE
                    </span>
                    <span className='text-white font-mono text-xs'>
                      {submitResult.submission?.question_type}
                    </span>
                    <span className='text-[#4a5568] font-mono text-xs ml-4'>
                      AI SCORE
                    </span>
                    <span className='text-[#6ee7b7] font-mono text-xs'>
                      {submitResult.submission?.ai_score ?? "N/A"}
                    </span>
                    {submitResult.submission?.flagged && (
                      <span className='ml-2 text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-400'>
                        Flagged for review
                      </span>
                    )}
                  </div>
                  {submitResult.submission?.feedback && (
                    <p className='text-[#94a3b8] text-xs'>
                      {submitResult.submission.feedback}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Flagged Queue */}
        <div>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-sm font-mono uppercase tracking-widest text-[#6ee7b7]'>
              Flagged Submissions
            </h2>
            <span className='text-xs font-mono text-[#4a5568]'>
              {flagged.length} pending review
            </span>
          </div>

          {loading ? (
            <div className='text-center py-16 text-[#4a5568] font-mono text-sm'>
              Loading…
            </div>
          ) : flagged.length === 0 ? (
            <div className='text-center py-16 text-[#4a5568] font-mono text-sm'>
              No flagged submissions. All clear ✓
            </div>
          ) : (
            <div className='space-y-3'>
              {flagged.map((sub) => (
                <div
                  key={sub.submission_id}
                  className={`bg-[#1a1f2e] border rounded-xl p-5 cursor-pointer transition-colors ${
                    selected === sub.submission_id
                      ? "border-[#6ee7b7]/50"
                      : "border-[#2d3748] hover:border-[#3d4f6e]"
                  }`}
                  onClick={() =>
                    setSelected(
                      selected === sub.submission_id ? null : sub.submission_id,
                    )
                  }>
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-2 mb-1'>
                        <span className='text-xs font-mono text-[#6ee7b7]'>
                          {sub.student_name}
                        </span>
                        <span className='text-[#4a5568] text-xs'>·</span>
                        <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-400/10 text-purple-400'>
                          {sub.question_type}
                        </span>
                        <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-400'>
                          flagged
                        </span>
                      </div>
                      <p className='text-sm text-[#e2e8f0] truncate'>
                        {sub.question_text}
                      </p>
                    </div>
                    <div className='w-28 shrink-0'>
                      {confidenceBar(sub.confidence)}
                    </div>
                  </div>

                  {selected === sub.submission_id && (
                    <div className='mt-4 pt-4 border-t border-[#2d3748] space-y-3'>
                      <div>
                        <p className='text-[10px] font-mono uppercase text-[#4a5568] mb-1'>
                          Student Answer
                        </p>
                        <p className='text-sm text-white bg-[#0f1117] rounded-lg p-3'>
                          {sub.answer}
                        </p>
                      </div>
                      {sub.ai_feedback && (
                        <div>
                          <p className='text-[10px] font-mono uppercase text-[#4a5568] mb-1'>
                            AI Feedback
                          </p>
                          <p className='text-sm text-[#94a3b8] bg-[#0f1117] rounded-lg p-3'>
                            {sub.ai_feedback}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
