"use client";

import { useState } from "react";
import { authenticatedFetch } from "@/lib/fetch";

export default function FeedbackPage() {
  const [studentId, setStudentId] = useState("");
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [feedback, setFeedback] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [publishSuccess, setPublishSuccess] = useState(false);

  const handleGenerate = async () => {
    if (!studentId) return;
    setGenerating(true);
    setError(null);
    setFeedback(null);
    setPublishSuccess(false);
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/feedback/${studentId}`,
        {
          method: "POST",
          body: JSON.stringify({ period }),
        },
      );
      setFeedback(res.data.feedback);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!feedback) return;
    try {
      await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/publish/${feedback.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ type: "feedback", action: "publish" }),
        },
      );
      setPublishSuccess(true);
      setFeedback((f) => ({ ...f, published_at: new Date().toISOString() }));
    } catch (err) {
      setError("Failed to publish feedback");
    }
  };

  const remedialPlan = feedback?.remedial_plan
    ? typeof feedback.remedial_plan === "string"
      ? JSON.parse(feedback.remedial_plan)
      : feedback.remedial_plan
    : [];

  return (
    <main className='min-h-screen bg-[#0f1117] text-white p-8'>
      <div className='max-w-4xl mx-auto'>
        <div className='mb-10'>
          <p className='text-xs font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-2'>
            Task 4 · Personalized Feedback
          </p>
          <h1 className='text-4xl font-bold tracking-tight'>
            Student Feedback
          </h1>
          <p className='text-[#94a3b8] mt-2 text-sm'>
            AI generates a performance summary and remedial action plan per
            student per period.
          </p>
        </div>

        <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6 mb-8'>
          <h2 className='text-sm font-mono uppercase tracking-widest text-[#6ee7b7] mb-4'>
            Generate Feedback
          </h2>
          <div className='flex gap-3'>
            <div className='flex-1'>
              <label className='block text-xs text-[#94a3b8] mb-1.5 font-mono'>
                Student ID
              </label>
              <input
                type='number'
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder='e.g. 1'
                className='w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#6ee7b7]'
              />
            </div>
            <div className='w-40'>
              <label className='block text-xs text-[#94a3b8] mb-1.5 font-mono'>
                Period
              </label>
              <input
                type='month'
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className='w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#6ee7b7]'
              />
            </div>
            <div className='flex items-end'>
              <button
                onClick={handleGenerate}
                disabled={!studentId || generating}
                className='px-5 py-2.5 bg-[#6ee7b7] text-[#0f1117] rounded-lg text-sm font-bold hover:bg-[#a7f3d0] transition-colors disabled:opacity-40 flex items-center gap-2'>
                {generating ? (
                  <>
                    <span className='animate-spin inline-block w-3.5 h-3.5 border-2 border-[#0f1117] border-t-transparent rounded-full' />{" "}
                    Analysing…
                  </>
                ) : (
                  "⚡ Generate"
                )}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className='mb-6 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm'>
            {error}
          </div>
        )}
        {publishSuccess && (
          <div className='mb-6 px-4 py-3 rounded-lg bg-[#6ee7b7]/10 border border-[#6ee7b7]/30 text-[#6ee7b7] text-sm'>
            ✓ Feedback published — student can now view it on their dashboard
          </div>
        )}

        {feedback && (
          <div className='bg-[#1a1f2e] border border-[#2d3748] rounded-xl overflow-hidden'>
            <div className='flex items-center justify-between px-6 py-4 border-b border-[#2d3748]'>
              <div className='flex items-center gap-3'>
                <div>
                  <p className='text-sm font-semibold text-white'>
                    {feedback.student_name || `Student #${feedback.student_id}`}
                  </p>
                  <p className='text-xs font-mono text-[#4a5568]'>
                    Period: {feedback.period}
                  </p>
                </div>
                {feedback.published_at ? (
                  <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#6ee7b7]/10 text-[#6ee7b7]'>
                    Published
                  </span>
                ) : (
                  <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-400'>
                    Draft
                  </span>
                )}
              </div>
              {!feedback.published_at && (
                <button
                  onClick={handlePublish}
                  className='px-4 py-1.5 bg-[#6ee7b7] text-[#0f1117] rounded text-xs font-bold hover:bg-[#a7f3d0] transition-colors'>
                  ✓ Publish to Student
                </button>
              )}
            </div>

            <div className='px-6 py-5 border-b border-[#2d3748]'>
              <p className='text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-3'>
                Performance Summary
              </p>
              <p className='text-sm text-[#e2e8f0] leading-relaxed'>
                {feedback.summary}
              </p>
            </div>

            <div className='px-6 py-5'>
              <p className='text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-4'>
                Remedial Action Plan
              </p>
              <div className='space-y-4'>
                {remedialPlan.map((item, i) => (
                  <div key={i} className='flex gap-4'>
                    <div className='shrink-0 mt-0.5'>
                      <div className='w-6 h-6 rounded border border-[#6ee7b7]/30 flex items-center justify-center'>
                        <span className='text-[10px] font-mono text-[#6ee7b7]'>
                          {i + 1}
                        </span>
                      </div>
                    </div>
                    <div className='flex-1 bg-[#0f1117] rounded-lg p-4'>
                      <p className='text-sm font-semibold text-white mb-1'>
                        {item.area}
                      </p>
                      <p className='text-xs text-[#94a3b8] mb-2'>
                        {item.suggestion}
                      </p>
                      {item.resources && (
                        <p className='text-xs text-[#4a5568] border-t border-[#1e2535] pt-2 mt-2'>
                          <span className='text-[#6ee7b7]'>Resources:</span>{" "}
                          {item.resources}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!feedback && !generating && !error && (
          <div className='text-center py-20 text-[#4a5568] font-mono text-sm'>
            Enter a student ID to generate personalized feedback.
          </div>
        )}
      </div>
    </main>
  );
}
