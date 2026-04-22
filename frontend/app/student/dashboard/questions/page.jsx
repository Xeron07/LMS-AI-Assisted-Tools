"use client";

import { useState, useEffect } from "react";
import { authenticatedFetch } from "@/lib/fetch";
import { getCurrentSession } from "@/lib/session";
import QuestionDrawer from "@/components/QuestionDrawer";

export default function StudentQuestionsPage() {
  const session = getCurrentSession();
  const [activeTab, setActiveTab] = useState("pending");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [activeTab]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      if (activeTab === "pending") {
        // Fetch published questions that student hasn't submitted
        const [questionsRes, submissionsRes] = await Promise.all([
          authenticatedFetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions?status=published`,
          ),
          authenticatedFetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/submissions`,
          ),
        ]);

        const allQuestions = questionsRes.data.questions || [];
        const submittedIds = new Set(
          submissionsRes.data.submissions?.map((s) => s.question_id) || [],
        );
        const pending = allQuestions.filter((q) => !submittedIds.has(q.id));
        setQuestions(pending);
      } else if (activeTab === "submitted") {
        // Fetch student's submissions that are pending grading (score IS NULL)
        const res = await authenticatedFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/submissions`,
        );
        const submissions = res.data.submissions || [];

        // Get pending submissions (not graded yet)
        const pendingSubmissions = submissions.filter((s) => s.score === null);

        // Enrich with question data
        const enriched = await Promise.all(
          pendingSubmissions.map(async (sub) => {
            const qRes = await authenticatedFetch(
              `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions?question_id=${sub.question_id}`,
            );
            const question = qRes.data.questions?.[0];
            return { ...sub, question };
          }),
        );

        setQuestions(enriched);
      } else if (activeTab === "results") {
        // Fetch student's graded submissions
        const res = await authenticatedFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/students/${session.studentId}/submissions`,
        );
        const submissions = res.data.submissions || [];

        // Get graded submissions only
        const graded = submissions.filter((s) => s.score !== null);

        // Enrich with question data
        const enriched = await Promise.all(
          graded.map(async (sub) => {
            const qRes = await authenticatedFetch(
              `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions?question_id=${sub.question_id}`,
            );
            const question = qRes.data.questions?.[0];
            return { ...sub, question };
          }),
        );

        setQuestions(enriched);
      }
    } catch (err) {
      console.error("Failed to fetch questions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionClick = (question) => {
    setSelectedQuestion(question);
    setDrawerOpen(true);
  };

  const handleSubmission = (result) => {
    // Refresh the questions list
    fetchQuestions();
  };

  const tabs = [
    {
      id: "pending",
      label: "Pending",
      count: activeTab === "pending" ? questions.length : undefined,
    },
    {
      id: "submitted",
      label: "Submitted",
      count: activeTab === "submitted" ? questions.length : undefined,
    },
    {
      id: "results",
      label: "Results",
      count: activeTab === "results" ? questions.length : undefined,
    },
  ];

  return (
    <main className='p-8'>
      <div className='max-w-6xl mx-auto'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-3xl font-bold tracking-tight text-white mb-2'>
            Questions
          </h1>
          <p className='text-[#94a3b8] text-sm'>
            View and answer available questions
          </p>
        </div>

        {/* Tabs */}
        <div className='flex gap-2 mb-6'>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-[#a78bfa] text-[#0f1117]"
                  : "bg-[#1a1f2e] text-[#94a3b8] hover:text-white border border-[#2d3748]"
              }`}>
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={`ml-2 px-2 py-0.5 rounded text-xs ${
                    activeTab === tab.id ? "bg-[#0f1117]/20" : "bg-[#2d3748]"
                  }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Questions List */}
        {loading ? (
          <div className='text-center py-20'>
            <div className='animate-spin inline-block w-8 h-8 border-2 border-[#a78bfa] border-t-transparent rounded-full mb-4'></div>
            <p className='text-sm text-[#94a3b8]'>Loading questions...</p>
          </div>
        ) : questions.length === 0 ? (
          <div className='text-center py-20 border border-dashed border-[#2d3748] rounded-xl'>
            <p className='text-[#94a3b8] font-mono text-sm'>
              {activeTab === "pending" && "No pending questions"}
              {activeTab === "submitted" && "No submitted questions"}
              {activeTab === "results" && "No graded questions yet"}
            </p>
          </div>
        ) : (
          <div className='space-y-3'>
            {questions.map((item) => {
              const question = activeTab === "pending" ? item : item.question;
              if (!question) return null;

              return (
                <button
                  key={question.id}
                  onClick={() => handleQuestionClick(question)}
                  disabled={activeTab !== "pending"}
                  className={`w-full bg-[#1a1f2e] border rounded-xl p-5 text-left transition-all
                    ${
                      activeTab === "pending"
                        ? "border-[#2d3748] hover:border-[#a78bfa]/50 cursor-pointer"
                        : "border-[#2d3748] cursor-default"
                    }`}>
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-2 mb-2'>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                            question.type === "mcq"
                              ? "bg-blue-400/10 text-blue-400"
                              : "bg-purple-400/10 text-purple-400"
                          }`}>
                          {question.type === "mcq" ? "MCQ" : "Short Answer"}
                        </span>
                        <span className='text-[10px] font-mono text-[#94a3b8]'>
                          {question.subject_name} · {question.topic_name}
                        </span>
                      </div>
                      <p className='text-sm text-white truncate'>
                        {question.content.question}
                      </p>

                      {activeTab === "submitted" && (
                        <div className='mt-2 flex items-center gap-2'>
                          <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-400'>
                            Pending Grading
                          </span>
                        </div>
                      )}

                      {activeTab === "results" && item.score !== null && (
                        <div className='mt-2 flex items-center gap-3'>
                          <span className='text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#6ee7b7]/10 text-[#6ee7b7]'>
                            Score: {parseFloat(item.score).toFixed(1)}%
                          </span>
                          {item.ai_score !== null && (
                            <span className='text-[10px] font-mono text-[#94a3b8]'>
                              AI: {parseFloat(item.ai_score).toFixed(1)}%
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {activeTab === "pending" && (
                      <svg
                        className='w-5 h-5 text-[#4a5568] shrink-0'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'>
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M9 5l7 7-7 7'
                        />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Question Drawer */}
      <QuestionDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        question={selectedQuestion}
        onSubmit={handleSubmission}
      />
    </main>
  );
}
