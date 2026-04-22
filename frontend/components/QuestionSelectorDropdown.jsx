"use client";

import { useState, useEffect, useRef } from "react";
import { authenticatedFetch } from "@/lib/fetch";

export default function QuestionSelectorDropdown({
  value,
  onChange,
  label = "Select Question",
}) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const res = await authenticatedFetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ai/questions`,
        );
        setQuestions(res.data.questions || []);
      } catch (err) {
        console.error("Failed to fetch questions:", err);
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedQuestion = questions.find((q) => q.id === value);

  const filteredQuestions = questions.filter(
    (q) =>
      q.content?.question?.toLowerCase().includes(search.toLowerCase()) ||
      q.id.toString().includes(search) ||
      q.subject_name?.toLowerCase().includes(search.toLowerCase()) ||
      q.topic_name?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div ref={dropdownRef} className='relative'>
      <label className='block text-xs text-[#94a3b8] mb-1.5 font-mono'>
        {label}
      </label>
      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className='w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-3 py-2 text-sm text-white text-left focus:outline-none focus:border-[#6ee7b7] flex items-center justify-between'>
        <span className='flex-1 truncate'>
          {selectedQuestion ? (
            <span>
              <span className='text-[#6ee7b7] font-mono'>
                #{selectedQuestion.id}
              </span>{" "}
              {selectedQuestion.content?.question?.substring(0, 60)}
              {selectedQuestion.content?.question?.length > 60 ? "..." : ""}
            </span>
          ) : (
            <span className='text-[#4a5568]'>Select a question...</span>
          )}
        </span>
        <svg
          className={`w-4 h-4 text-[#94a3b8] transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M19 9l-7 7-7-7'
          />
        </svg>
      </button>

      {isOpen && (
        <div className='absolute z-10 w-full mt-1 bg-[#1a1f2e] border border-[#2d3748] rounded-lg shadow-xl max-h-96 overflow-hidden'>
          {/* Search Input */}
          <div className='p-2 border-b border-[#2d3748]'>
            <input
              type='text'
              placeholder='Search questions...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full bg-[#0f1117] border border-[#2d3748] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6ee7b7]'
              autoFocus
            />
          </div>

          {/* Question List */}
          <div className='overflow-y-auto max-h-80'>
            {loading ? (
              <div className='px-4 py-8 text-center text-[#4a5568] text-sm'>
                Loading questions...
              </div>
            ) : filteredQuestions.length === 0 ? (
              <div className='px-4 py-8 text-center text-[#4a5568] text-sm'>
                {search ? "No questions found" : "No questions available"}
              </div>
            ) : (
              filteredQuestions.map((q) => (
                <button
                  key={q.id}
                  type='button'
                  onClick={() => {
                    onChange(q.id);
                    setIsOpen(false);
                    setSearch("");
                  }}
                  className={`w-full px-3 py-3 text-left hover:bg-[#2d3748] transition-colors border-b border-[#2d3748] last:border-b-0 ${
                    value === q.id ? "bg-[#6ee7b7]/10" : ""
                  }`}>
                  <div className='flex items-start gap-2'>
                    <span className='text-[#6ee7b7] font-mono text-xs shrink-0'>
                      #{q.id}
                    </span>
                    <div className='flex-1 min-w-0'>
                      <p className='text-sm text-white truncate'>
                        {q.content?.question}
                      </p>
                      <div className='flex items-center gap-2 mt-1'>
                        <span className='text-[10px] text-[#94a3b8]'>
                          {q.subject_name}
                        </span>
                        <span className='text-[#4a5568]'>·</span>
                        <span className='text-[10px] text-[#94a3b8]'>
                          {q.topic_name}
                        </span>
                        <span
                          className={`ml-auto text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                            q.type === "mcq"
                              ? "bg-blue-400/10 text-blue-400"
                              : "bg-purple-400/10 text-purple-400"
                          }`}>
                          {q.type === "mcq" ? "MCQ" : "Short Answer"}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
