"use client";

import { useState } from "react";
import { authenticatedFetch } from "@/lib/fetch";

export default function QuestionDrawer({
  isOpen,
  onClose,
  question,
  onSubmit,
}) {
  const [selectedOption, setSelectedOption] = useState("");
  const [shortAnswer, setShortAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !question) return null;

  const content = question.content;
  const isMCQ = question.type === "mcq";

  const handleSubmit = async () => {
    setError(null);

    if (isMCQ && !selectedOption) {
      setError("Please select an answer");
      return;
    }

    if (!isMCQ && !shortAnswer.trim()) {
      setError("Please enter your answer");
      return;
    }

    setSubmitting(true);

    try {
      const answer = isMCQ ? selectedOption : shortAnswer.trim();

      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/submissions/check-answer`,
        {
          method: "POST",
          body: JSON.stringify({
            question_id: question.id,
            student_id: parseInt(
              localStorage.getItem("lms_session")
                ? JSON.parse(localStorage.getItem("lms_session")).studentId
                : 1,
            ),
            answer,
          }),
        },
      );

      onSubmit(res.data);
      handleClose();
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || "Failed to submit answer",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedOption("");
    setShortAnswer("");
    setError(null);
    onClose();
  };

  return (
    <div className='fixed inset-0 bg-black/50 flex justify-end z-50'>
      <div className='w-full max-w-2xl bg-[#0f1117] border-l border-[#2d3748] h-full overflow-y-auto'>
        {/* Header */}
        <div className='sticky top-0 bg-[#0f1117] border-b border-[#2d3748] px-6 py-4 z-10'>
          <div className='flex items-center justify-between'>
            <div>
              <div className='flex items-center gap-2 mb-1'>
                <span
                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                    isMCQ
                      ? "bg-blue-400/10 text-blue-400"
                      : "bg-purple-400/10 text-purple-400"
                  }`}>
                  {isMCQ ? "MCQ" : "Short Answer"}
                </span>
                <span className='text-[10px] font-mono uppercase text-[#94a3b8]'>
                  {question.subject_name} · {question.topic_name}
                </span>
              </div>
              <h2 className='text-lg font-bold text-white'>Answer Question</h2>
            </div>
            <button
              onClick={handleClose}
              className='p-2 hover:bg-[#1a1f2e] rounded-lg transition-colors'>
              <svg
                className='w-5 h-5 text-[#94a3b8]'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M6 18L18 6M6 6l12 12'
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className='p-6'>
          {/* Question */}
          <div className='mb-8'>
            <label className='block text-xs font-mono text-[#94a3b8] mb-2'>
              QUESTION
            </label>
            <p className='text-lg text-white leading-relaxed'>
              {content.question}
            </p>
          </div>

          {/* Answer Options */}
          {isMCQ ? (
            <div className='mb-6'>
              <label className='block text-xs font-mono text-[#94a3b8] mb-3'>
                SELECT YOUR ANSWER
              </label>
              <div className='space-y-3'>
                {content.options?.map((option, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedOption === option
                        ? "border-[#6ee7b7] bg-[#6ee7b7]/5"
                        : "border-[#2d3748] hover:border-[#4a5568]"
                    }`}>
                    <input
                      type='radio'
                      name='answer'
                      value={option}
                      checked={selectedOption === option}
                      onChange={(e) => setSelectedOption(e.target.value)}
                      className='w-4 h-4 text-[#6ee7b7] bg-[#1a1f2e] border-[#4a5568] focus:ring-[#6ee7b7]'
                    />
                    <span className='text-white'>{option}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className='mb-6'>
              <label className='block text-xs font-mono text-[#94a3b8] mb-2'>
                YOUR ANSWER
              </label>
              <textarea
                value={shortAnswer}
                onChange={(e) => setShortAnswer(e.target.value)}
                placeholder='Type your answer here...'
                rows={8}
                className='w-full bg-[#1a1f2e] border border-[#2d3748] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#6ee7b7] transition-colors resize-none'
              />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className='mb-6 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm'>
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className='w-full px-6 py-3 bg-[#6ee7b7] text-[#0f1117] rounded-lg font-bold
                       hover:bg-[#a7f3d0] transition-colors disabled:opacity-40 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2'>
            {submitting ? (
              <>
                <span className='animate-spin inline-block w-4 h-4 border-2 border-[#0f1117] border-t-transparent rounded-full' />
                Submitting...
              </>
            ) : (
              "Submit Answer"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
