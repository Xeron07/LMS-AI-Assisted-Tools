'use client';

import { useState, useEffect } from 'react';
import { authenticatedFetch } from '@/lib/fetch';

export default function StudentSolutionViewer({ questionId }) {
  const [solution, setSolution] = useState(null);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSolution = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch question details
        const questionRes = await authenticatedFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/${questionId}`
        );
        setQuestion(questionRes.data.question);

        // Try to fetch solution
        try {
          const solutionRes = await authenticatedFetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/ai/solutions/${questionId}`
          );
          setSolution(solutionRes.data.solution);
        } catch (err) {
          // Solution doesn't exist or not published
          setError('No solution available for this question');
        }
      } catch (err) {
        setError('Failed to load solution');
      } finally {
        setLoading(false);
      }
    };

    if (questionId) {
      fetchSolution();
    }
  }, [questionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-2 border-[#a78bfa] border-t-transparent rounded-full mb-4"></div>
          <p className="text-[#94a3b8] font-mono text-sm">Loading solution...</p>
        </div>
      </div>
    );
  }

  if (error || !solution) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-[#94a3b8] font-mono text-sm mb-2">No Solution Available</p>
          <p className="text-xs text-[#4a5568]">The teacher hasn't published a solution for this question yet.</p>
        </div>
      </div>
    );
  }

  const remedialPlan = solution.remedial_plan
    ? typeof solution.remedial_plan === "string"
      ? JSON.parse(solution.remedial_plan)
      : solution.remedial_plan
    : [];

  return (
    <div className="space-y-6">
      {/* Question Info */}
      {question && (
        <div className="bg-[#0f1117] border border-[#2d3748] rounded-lg p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-2">
            Question #{question.id}
          </p>
          <p className="text-sm text-white mb-2">{question.content?.question}</p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#94a3b8]">{question.subject_name}</span>
            <span className="text-[#4a5568]">·</span>
            <span className="text-[10px] text-[#94a3b8]">{question.topic_name}</span>
            {question.type === 'mcq' ? (
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-400/10 text-blue-400">
                MCQ
              </span>
            ) : (
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-400/10 text-purple-400">
                Short Answer
              </span>
            )}
          </div>
        </div>
      )}

      {/* Solution Content */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono text-[#4a5568]">Solution #{solution.id}</span>
          {solution.published_at && (
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#6ee7b7]/10 text-[#6ee7b7]">
              Published
            </span>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#a78bfa] mb-2">
              Overview
            </p>
            <p className="text-sm text-[#e2e8f0] leading-relaxed">{solution.content || solution.explanation}</p>
          </div>

          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#a78bfa] mb-4">
              Step-by-Step Solution
            </p>
            <div className="space-y-3">
              {(solution.steps_json || solution.steps || []).map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="shrink-0 w-7 h-7 rounded-full border border-[#a78bfa]/40 flex items-center justify-center">
                    <span className="text-[10px] font-mono text-[#a78bfa]">{step.step_number || i + 1}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white mb-1">{step.title}</p>
                    <p className="text-sm text-[#94a3b8] leading-relaxed">{step.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
