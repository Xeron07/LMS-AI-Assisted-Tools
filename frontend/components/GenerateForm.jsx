'use client';

import { useState, useEffect } from 'react';
import { authenticatedFetch } from '@/lib/fetch';

export default function GenerateForm({ onGenerate, generating }) {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');

  useEffect(() => {
    authenticatedFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/subjects`)
      .then((res) => setSubjects(res.data.subjects || []))
      .catch(() => setSubjects([]));
  }, []);

  useEffect(() => {
    if (!subjectId) return;
    setTopicId('');
    authenticatedFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ai/subjects/${subjectId}/topics`)
      .then((res) => setTopics(res.data.topics || []))
      .catch(() => setTopics([]));
  }, [subjectId]);

  const handleSubmit = () => {
    if (!subjectId || !topicId) return;
    onGenerate({ subject_id: parseInt(subjectId), topic_id: parseInt(topicId) });
  };

  const selectClass =
    'w-full bg-[#1a1f2e] border border-[#2d3748] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#6ee7b7] transition-colors appearance-none';

  return (
    <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6">
      <h2 className="text-sm font-mono uppercase tracking-widest text-[#6ee7b7] mb-4">
        Generate Questions
      </h2>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs text-[#94a3b8] mb-1.5 font-mono">Subject</label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className={selectClass}
          >
            <option value="">Select subject…</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-xs text-[#94a3b8] mb-1.5 font-mono">Topic</label>
          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            disabled={!subjectId}
            className={`${selectClass} disabled:opacity-40`}
          >
            <option value="">Select topic…</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleSubmit}
            disabled={!subjectId || !topicId || generating}
            className="px-6 py-2.5 bg-[#6ee7b7] text-[#0f1117] rounded-lg text-sm font-bold
                       hover:bg-[#a7f3d0] transition-colors disabled:opacity-40 disabled:cursor-not-allowed
                       flex items-center gap-2 whitespace-nowrap"
          >
            {generating ? (
              <>
                <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-[#0f1117] border-t-transparent rounded-full" />
                Generating…
              </>
            ) : (
              '⚡ Generate'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
