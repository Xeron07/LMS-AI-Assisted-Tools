"use client";

import { useState, useEffect } from "react";
import QuestionCard from "@/components/QuestionCard";
import GenerateForm from "@/components/GenerateForm";
import { authenticatedFetch } from "@/lib/fetch";

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [filter, setFilter] = useState("draft");

  const fetchQuestions = async (status = filter) => {
    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions?status=${status}`,
      );
      setQuestions(res.data.questions || []);
    } catch (err) {
      setError("Failed to load questions");
    }
  };

  useEffect(() => {
    fetchQuestions(filter);
  }, [filter]);

  const handleGenerate = async ({ subject_id, topic_id }) => {
    setGenerating(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/generate`,
        {
          method: "POST",
          body: JSON.stringify({ subject_id, topic_id }),
        },
      );

      setSuccessMsg(
        `${res.data.questions.length} questions generated for "${res.data.topic}"`,
      );
      fetchQuestions("draft");
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async (questionId) => {
    try {
      await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/publish/${questionId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ type: "question", action: "publish" }),
        },
      );
      fetchQuestions(filter);
    } catch (err) {
      setError("Failed to publish question");
    }
  };

  const handleReject = async (questionId) => {
    try {
      await authenticatedFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions/publish/${questionId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ type: "question", action: "reject" }),
        },
      );
      fetchQuestions(filter);
    } catch (err) {
      setError("Failed to reject question");
    }
  };

  return (
    <div className='p-8'>
      <div className='max-w-5xl'>
        {/* Header */}
        <div className='mb-10'>
          <p className='text-xs font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-2'>
            Neo Nexor LMS · AI Tools
          </p>
          <h1 className='text-4xl font-bold tracking-tight text-white'>
            Question Bank
          </h1>
          <p className='text-[#94a3b8] mt-2 text-sm'>
            Generate, review, and publish AI-crafted questions for your
            students.
          </p>
        </div>

        {/* Generate Form */}
        <GenerateForm onGenerate={handleGenerate} generating={generating} />

        {/* Alerts */}
        {error && (
          <div className='mt-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm'>
            {error}
          </div>
        )}
        {successMsg && (
          <div className='mt-4 px-4 py-3 rounded-lg bg-[#6ee7b7]/10 border border-[#6ee7b7]/30 text-[#6ee7b7] text-sm'>
            ✓ {successMsg}
          </div>
        )}

        {/* Filter Tabs */}
        <div className='flex gap-2 mt-10 mb-6'>
          {["draft", "published", "rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all ${
                filter === s
                  ? "bg-[#6ee7b7] text-[#0f1117] font-bold"
                  : "border border-[#2d3748] text-[#94a3b8] hover:border-[#6ee7b7]/50"
              }`}>
              {s}
            </button>
          ))}
        </div>

        {/* Questions List */}
        {questions.length === 0 ? (
          <div className='text-center py-20 text-[#4a5568] font-mono text-sm'>
            No {filter} questions yet.
          </div>
        ) : (
          <div className='space-y-4'>
            {questions.map((q) => (
              <QuestionCard
                key={q.id}
                question={q}
                onPublish={() => handlePublish(q.id)}
                onReject={() => handleReject(q.id)}
                onUpdate={() => fetchQuestions(filter)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
