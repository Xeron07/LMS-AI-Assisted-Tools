'use client';

import { useState } from 'react';
import { authenticatedFetch } from '@/lib/fetch';

export default function SolutionSheet({ questionId, onClose, onUpdate }) {
  const [solution, setSolution] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [question, setQuestion] = useState(null);

  const fetchQuestionAndSolution = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch question details
      const questionRes = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/${questionId}`
      );
      setQuestion(questionRes.data.question);

      // Try to fetch existing solution
      try {
        const solutionRes = await authenticatedFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/solutions/${questionId}`
        );
        setSolution(solutionRes.data.solution);
      } catch (err) {
        // Solution doesn't exist yet, that's okay
        setSolution(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load question');
    } finally {
      setLoading(false);
    }
  };

  // Load question and solution when sheet opens
  useState(() => {
    if (questionId && questionId !== null) {
      fetchQuestionAndSolution();
    }
  });

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setSolution(null);
    setPublishSuccess(false);
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/solutions/generate`,
        {
          method: 'POST',
          body: JSON.stringify({ question_id: parseInt(questionId) }),
        }
      );
      setSolution(res.data.solution);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to generate solution');
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!solution) return;
    try {
      await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/solutions/publish/${solution.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ type: 'solution', action: 'publish' }),
        }
      );
      setPublishSuccess(true);
      setSolution((s) => ({ ...s, published_at: new Date().toISOString() }));
      if (onUpdate) onUpdate();
    } catch (err) {
      setError('Failed to publish solution');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-2 border-[#6ee7b7] border-t-transparent rounded-full mb-4"></div>
          <p className="text-[#94a3b8] font-mono text-sm">Loading question...</p>
        </div>
      </div>
    );
  }

  if (error && !solution) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-red-400 font-mono text-sm mb-4">{error}</p>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-[#2d3748] text-[#94a3b8] rounded-lg text-sm hover:border-[#4a5568] hover:text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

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

      {/* Solution Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex-1 px-4 py-2.5 bg-[#6ee7b7] text-[#0f1117] rounded-lg text-sm font-bold hover:bg-[#a7f3d0] transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {generating ? (
            <>
              <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-[#0f1117] border-t-transparent rounded-full" />
              Generating...
            </>
          ) : solution ? (
            '🔄 Regenerate Solution'
          ) : (
            '⚡ Generate Solution'
          )}
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {publishSuccess && (
        <div className="px-4 py-3 rounded-lg bg-[#6ee7b7]/10 border border-[#6ee7b7]/30 text-[#6ee7b7] text-sm">
          ✓ Solution published — students can now view it
        </div>
      )}

      {/* Solution Content */}
      {solution && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono text-[#4a5568]">Solution #{solution.id}</span>
              {solution.published_at ? (
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#6ee7b7]/10 text-[#6ee7b7]">
                  Published
                </span>
              ) : (
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-400">
                  Draft
                </span>
              )}
            </div>
            {!solution.published_at && (
              <button
                onClick={handlePublish}
                className="px-4 py-1.5 bg-[#6ee7b7] text-[#0f1117] rounded text-xs font-bold hover:bg-[#a7f3d0] transition-colors"
              >
                ✓ Publish
              </button>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#6ee7b7] mb-2">
                Overview
              </p>
              <p className="text-sm text-[#e2e8f0] leading-relaxed">{solution.content || solution.explanation}</p>
            </div>

            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#6ee7b7] mb-4">
                Step-by-Step Solution
              </p>
              <div className="space-y-3">
                {(solution.steps_json || solution.steps || []).map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="shrink-0 w-7 h-7 rounded-full border border-[#6ee7b7]/40 flex items-center justify-center">
                      <span className="text-[10px] font-mono text-[#6ee7b7]">{step.step_number || i + 1}</span>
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
      )}

      {!solution && !generating && (
        <div className="text-center py-12 text-[#4a5568] font-mono text-sm">
          Click "Generate Solution" to create a step-by-step solution for this question using AI.
        </div>
      )}
    </div>
  );
}
