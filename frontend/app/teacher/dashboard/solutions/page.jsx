'use client';

import { useState } from 'react';
import QuestionSelectorDropdown from '@/components/QuestionSelectorDropdown';
import SlideOutSheet from '@/components/SlideOutSheet';
import SolutionSheet from '@/components/SolutionSheet';

export default function SolutionsPage() {
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [showSolutionSheet, setShowSolutionSheet] = useState(false);

  const handleQuestionSelect = (questionId) => {
    setSelectedQuestionId(questionId);
    setShowSolutionSheet(true);
  };

  return (
    <main className="min-h-screen bg-[#0f1117] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-2">
            Task 3 · Solution Generation
          </p>
          <h1 className="text-4xl font-bold tracking-tight">
            Step-by-Step Solutions
          </h1>
          <p className="text-[#94a3b8] mt-2 text-sm">
            Generate detailed worked solutions using AI. Publish them to make the solutions visible to students.
          </p>
        </div>

        <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl p-6">
          <h2 className="text-sm font-mono uppercase tracking-widest text-[#6ee7b7] mb-4">
            Select Question
          </h2>
          <QuestionSelectorDropdown
            value={selectedQuestionId}
            onChange={handleQuestionSelect}
            label="Search and select a question"
          />
          <p className="mt-3 text-xs text-[#4a5568]">
            Select a question to generate or view its step-by-step solution
          </p>
        </div>
      </div>

      {/* Solution Sheet */}
      <SlideOutSheet
        isOpen={showSolutionSheet}
        onClose={() => setShowSolutionSheet(false)}
        title="Solution Management"
        width="700px"
      >
        <SolutionSheet
          questionId={selectedQuestionId}
          onClose={() => setShowSolutionSheet(false)}
        />
      </SlideOutSheet>
    </main>
  );
}
