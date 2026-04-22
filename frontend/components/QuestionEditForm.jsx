'use client';

import { useState, useEffect } from 'react';

export default function QuestionEditForm({ question, onSave, onCancel }) {
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState([]);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [expectedAnswer, setExpectedAnswer] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (question) {
      const content = question.content;
      setQuestionText(content.question || '');

      if (question.type === 'mcq') {
        setOptions(content.options || []);
        setCorrectAnswer(content.correct_answer || '');
      } else {
        setExpectedAnswer(content.expected_answer || '');
      }
    }
  }, [question]);

  const validate = () => {
    const newErrors = {};

    if (!questionText.trim()) {
      newErrors.questionText = 'Question text is required';
    }

    if (question.type === 'mcq') {
      if (options.length < 2) {
        newErrors.options = 'At least 2 options are required';
      }
      if (!correctAnswer) {
        newErrors.correctAnswer = 'Please select the correct answer';
      } else {
        // Check if correct answer matches one of the options
        const optionPrefixes = options.map(opt => opt.charAt(0));
        if (!optionPrefixes.includes(correctAnswer)) {
          newErrors.correctAnswer = 'Correct answer must match one of the options';
        }
      }
    } else {
      if (!expectedAnswer.trim()) {
        newErrors.expectedAnswer = 'Expected answer is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    let content;
    if (question.type === 'mcq') {
      content = {
        question: questionText,
        options: options,
        correct_answer: correctAnswer,
      };
    } else {
      content = {
        question: questionText,
        expected_answer: expectedAnswer,
      };
    }

    onSave(content);
  };

  const addOption = () => {
    const nextLabel = String.fromCharCode(65 + options.length); // A, B, C, D...
    setOptions([...options, `${nextLabel}. `]);
    if (!correctAnswer) {
      setCorrectAnswer(nextLabel);
    }
  };

  const removeOption = (index) => {
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);

    // Update labels for remaining options
    const updatedOptions = newOptions.map((opt, i) => {
      const label = String.fromCharCode(65 + i);
      return opt.startsWith(/^[A-D]\./) ? `${label}. ${opt.substring(3)}` : opt;
    });
    setOptions(updatedOptions);

    // Update correct answer if needed
    if (correctAnswer === String.fromCharCode(65 + index)) {
      setCorrectAnswer('');
    } else if (correctAnswer) {
      const correctIndex = options.findIndex(opt => opt.startsWith(correctAnswer));
      if (correctIndex > index) {
        setCorrectAnswer(String.fromCharCode(64 + correctIndex));
      }
    }
  };

  const updateOption = (index, value) => {
    const label = String.fromCharCode(65 + index);
    const newOptions = [...options];
    newOptions[index] = value.startsWith(/^[A-D]\./) ? value : `${label}. ${value}`;
    setOptions(newOptions);
  };

  const inputClass = (error) =>
    `w-full bg-[#0f1117] border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6ee7b7] resize-none ${
      error ? 'border-red-500/50' : 'border-[#2d3748]'
    }`;

  return (
    <div className="space-y-4">
      {/* Question Type Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-purple-400/10 text-purple-400">
          {question.type === 'mcq' ? 'Multiple Choice Question' : 'Short Answer Question'}
        </span>
      </div>

      {/* Question Text */}
      <div>
        <label className="block text-xs text-[#94a3b8] mb-1.5 font-mono">
          Question Text <span className="text-red-400">*</span>
        </label>
        <textarea
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          rows={3}
          className={inputClass(errors.questionText)}
          placeholder="Enter your question here..."
        />
        {errors.questionText && (
          <p className="text-xs text-red-400 mt-1">{errors.questionText}</p>
        )}
      </div>

      {/* MCQ Options */}
      {question.type === 'mcq' && (
        <div>
          <label className="block text-xs text-[#94a3b8] mb-1.5 font-mono">
            Options <span className="text-red-400">*</span>
          </label>
          <div className="space-y-2 mb-2">
            {options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctAnswer"
                  checked={correctAnswer === String.fromCharCode(65 + index)}
                  onChange={() => setCorrectAnswer(String.fromCharCode(65 + index))}
                  className="w-4 h-4 accent-[#6ee7b7]"
                />
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  className="flex-1 bg-[#0f1117] border border-[#2d3748] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6ee7b7]"
                  placeholder={`${String.fromCharCode(65 + index)}. Option text`}
                />
                {options.length > 2 && (
                  <button
                    onClick={() => removeOption(index)}
                    className="px-2 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          {options.length < 6 && (
            <button
              onClick={addOption}
              className="text-xs text-[#6ee7b7] hover:text-[#a7f3d0] font-mono"
            >
              ➕ Add Option
            </button>
          )}
          {errors.options && (
            <p className="text-xs text-red-400 mt-1">{errors.options}</p>
          )}
          {errors.correctAnswer && (
            <p className="text-xs text-red-400 mt-1">{errors.correctAnswer}</p>
          )}
        </div>
      )}

      {/* Short Answer Expected Answer */}
      {question.type === 'short_answer' && (
        <div>
          <label className="block text-xs text-[#94a3b8] mb-1.5 font-mono">
            Expected Answer <span className="text-red-400">*</span>
          </label>
          <textarea
            value={expectedAnswer}
            onChange={(e) => setExpectedAnswer(e.target.value)}
            rows={3}
            className={inputClass(errors.expectedAnswer)}
            placeholder="Enter the expected answer for reference..."
          />
          {errors.expectedAnswer && (
            <p className="text-xs text-red-400 mt-1">{errors.expectedAnswer}</p>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={handleSave}
          className="px-4 py-1.5 bg-[#6ee7b7] text-[#0f1117] rounded text-xs font-bold hover:bg-[#a7f3d0] transition-colors"
        >
          Save Changes
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-1.5 border border-[#2d3748] rounded text-xs text-[#94a3b8] hover:border-[#4a5568] hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
