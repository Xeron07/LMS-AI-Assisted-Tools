'use client';

import { useState } from 'react';
import { authenticatedFetch } from '@/lib/fetch';
import QuestionEditForm from '@/components/QuestionEditForm';
import SlideOutSheet from '@/components/SlideOutSheet';

export default function QuestionCard({ question, onPublish, onReject, onUpdate }) {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState(null);

  const content = question.content;
  const isDraft = question.status === 'draft';

  const handleSave = async (newContent) => {
    setSaving(true);
    setError(null);
    try {
      await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/${question.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ content: newContent }),
        }
      );
      setShowEditSheet(false);
      // Call the update callback to refresh the question list
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const typeColor = question.type === 'mcq' ? 'text-blue-400 bg-blue-400/10' : 'text-purple-400 bg-purple-400/10';
  const statusColor = {
    draft: 'text-yellow-400 bg-yellow-400/10',
    published: 'text-[#6ee7b7] bg-[#6ee7b7]/10',
    rejected: 'text-red-400 bg-red-400/10',
  }[question.status];

  return (
    <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl overflow-hidden hover:border-[#3d4f6e] transition-colors">
      {/* Card Header */}
      <div
        className="flex items-center gap-3 px-5 py-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded ${typeColor}`}>
          {question.type === 'mcq' ? 'MCQ' : 'Short Answer'}
        </span>
        <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded ${statusColor}`}>
          {question.status}
        </span>

        <p className="flex-1 text-sm text-[#e2e8f0] truncate ml-2">
          {content.question}
        </p>

        <div className="flex items-center gap-2 text-xs text-[#4a5568] font-mono shrink-0">
          <span>{question.subject_name}</span>
          <span>·</span>
          <span>{question.topic_name}</span>
          <span className="ml-2 text-[#6ee7b7]">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-5 pb-5 border-t border-[#2d3748]">
          <div className="mt-4 space-y-3">
            <p className="text-sm text-white">{content.question}</p>

            {question.type === 'mcq' && content.options && (
              <ul className="space-y-1.5">
                {content.options.map((opt, i) => (
                  <li
                    key={i}
                    className={`text-xs px-3 py-2 rounded-lg font-mono ${
                      opt.startsWith(content.correct_answer)
                        ? 'bg-[#6ee7b7]/10 border border-[#6ee7b7]/40 text-[#6ee7b7]'
                        : 'bg-[#0f1117] border border-[#2d3748] text-[#94a3b8]'
                    }`}
                  >
                    {opt}
                    {opt.startsWith(content.correct_answer) && (
                      <span className="ml-2 text-[#6ee7b7]">✓ correct</span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {question.type === 'short_answer' && content.expected_answer && (
              <div className="bg-[#0f1117] border border-[#2d3748] rounded-lg p-3">
                <p className="text-[10px] font-mono uppercase text-[#4a5568] mb-1">
                  Expected Answer
                </p>
                <p className="text-xs text-[#94a3b8]">{content.expected_answer}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          {isDraft && (
            <div className="flex gap-2 mt-5 pt-4 border-t border-[#2d3748]">
              <button
                onClick={onPublish}
                className="px-4 py-1.5 bg-[#6ee7b7] text-[#0f1117] rounded text-xs font-bold hover:bg-[#a7f3d0] transition-colors"
              >
                ✓ Publish
              </button>
              <button
                onClick={() => setShowEditSheet(true)}
                className="px-4 py-1.5 border border-[#2d3748] text-[#94a3b8] rounded text-xs hover:border-[#6ee7b7]/50 hover:text-white transition-colors"
              >
                ✎ Edit
              </button>
              <button
                onClick={onReject}
                className="px-4 py-1.5 border border-red-500/30 text-red-400 rounded text-xs hover:border-red-500/60 transition-colors"
              >
                ✕ Reject
              </button>
            </div>
          )}
        </div>
      )}

      {/* Slide-Out Edit Sheet */}
      <SlideOutSheet
        isOpen={showEditSheet}
        onClose={() => {
          setShowEditSheet(false);
          setError(null);
        }}
        title="Edit Question"
      >
        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}
        <QuestionEditForm
          question={question}
          onSave={handleSave}
          onCancel={() => {
            setShowEditSheet(false);
            setError(null);
          }}
        />
      </SlideOutSheet>
    </div>
  );
}
