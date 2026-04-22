"use client";

export default function SubmissionDetailSheet({ submission, scores, onScoreChange }) {
  if (!submission) return null;

  const {
    student_name,
    question_text,
    question_type,
    question_options,
    correct_answer,
    answer,
    ai_score,
    ai_feedback,
    confidence,
    subject_name,
    topic_name,
  } = submission;

  const parsedOptions = question_options
    ? typeof question_options === "string"
      ? JSON.parse(question_options)
      : question_options
    : [];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#2d3748]">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                question_type === "mcq"
                  ? "bg-blue-400/10 text-blue-400"
                  : "bg-purple-400/10 text-purple-400"
              }`}
            >
              {question_type === "mcq" ? "MCQ" : "Short Answer"}
            </span>
            {subject_name && (
              <span className="text-[10px] font-mono text-[#94a3b8]">
                {subject_name}
                {topic_name && ` · ${topic_name}`}
              </span>
            )}
          </div>
          <p className="text-sm text-[#94a3b8] font-mono">Student</p>
          <p className="text-base font-semibold text-white">{student_name}</p>
        </div>
      </div>

      {/* Question Section */}
      <div>
        <p className="text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-3">
          Question
        </p>
        <p className="text-sm text-[#e2e8f0] leading-relaxed whitespace-pre-wrap">
          {question_text}
        </p>
      </div>

      {/* Student Answer Section */}
      <div>
        <p className="text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-3">
          Student Answer
        </p>
        {question_type === "mcq" && parsedOptions.length > 0 ? (
          <div className="space-y-2">
            {parsedOptions.map((option, index) => {
              const isCorrectAnswer = option === correct_answer;
              const isStudentAnswer = option === answer;

              return (
                <div
                  key={index}
                  className={`px-3 py-2 rounded-lg border ${
                    isCorrectAnswer
                      ? "bg-[#6ee7b7]/10 border-[#6ee7b7]/30"
                      : isStudentAnswer
                        ? "bg-red-400/10 border-red-400/30"
                        : "bg-[#0f1117] border-[#2d3748]"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm">
                    <span className={`font-mono ${
                      isCorrectAnswer ? "text-[#6ee7b7]" :
                      isStudentAnswer ? "text-red-400" : "text-[#94a3b8]"
                    }`}>
                      {String.fromCharCode(65 + index)}.
                    </span>
                    <span className={
                      isCorrectAnswer ? "text-[#6ee7b7]" :
                      isStudentAnswer ? "text-red-400" : "text-[#e2e8f0]"
                    }>
                      {option}
                      {isCorrectAnswer && (
                        <span className="ml-2 text-[10px] font-mono uppercase bg-[#6ee7b7]/20 text-[#6ee7b7] px-1.5 py-0.5 rounded">
                          Correct
                        </span>
                      )}
                      {isStudentAnswer && !isCorrectAnswer && (
                        <span className="ml-2 text-[10px] font-mono uppercase bg-red-400/20 text-red-400 px-1.5 py-0.5 rounded">
                          Selected
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#0f1117] border border-[#2d3748] rounded-lg p-4">
            <p className="text-sm text-[#e2e8f0] leading-relaxed whitespace-pre-wrap">
              {answer}
            </p>
          </div>
        )}
      </div>

      {/* AI Analysis Section */}
      {(ai_score !== null || ai_feedback || confidence !== null) && (
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-3">
            AI Analysis
          </p>
          <div className="bg-[#0f1117] border border-[#2d3748] rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#94a3b8]">AI Score</span>
              <div className="flex items-center gap-2">
                {ai_score !== null && (
                  <span className="text-lg font-bold text-[#6ee7b7]">
                    {parseFloat(ai_score).toFixed(1)}%
                  </span>
                )}
                {confidence !== null && (
                  <span className="text-[10px] font-mono text-[#4a5568]">
                    (confidence: {Math.round(confidence * 100)}%)
                  </span>
                )}
              </div>
            </div>

            {ai_feedback && (
              <div className="pt-3 border-t border-[#1e2535]">
                <p className="text-[10px] font-mono text-[#94a3b8] mb-2">Feedback</p>
                <p className="text-xs text-[#e2e8f0] leading-relaxed whitespace-pre-wrap">
                  {ai_feedback}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Grading Section */}
      <div>
        <p className="text-[10px] font-mono uppercase tracking-widest text-[#4a5568] mb-3">
          Final Grading
        </p>
        <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-lg p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-xs text-[#94a3b8] mb-1.5">
                Final Score (0-100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={scores[submission.id] ?? ""}
                onChange={(e) => onScoreChange(submission.id, e.target.value)}
                className="w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[#6ee7b7]"
                placeholder="Enter score..."
              />
            </div>
            <div className="text-right">
              <p className="text-[10px] font-mono text-[#4a5568] mb-1">
                AI Suggested
              </p>
              <p className="text-sm font-semibold text-[#6ee7b7]">
                {ai_score != null ? `${ai_score}%` : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
