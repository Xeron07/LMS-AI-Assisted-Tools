/**
 * aiService.js
 * ─────────────────────────────────────────────────────────────
 * All AI provider calls are centralised here.
 * Route handlers NEVER call the AI provider directly.
 * To swap providers: update AI_BASE_URL + AI_MODEL in .env only.
 * ─────────────────────────────────────────────────────────────
 */

const axios = require("axios");

const AI_BASE_URL = process.env.AI_BASE_URL || "https://openrouter.ai/api/v1";
const AI_PROVIDER_KEY = process.env.AI_PROVIDER_KEY;
const AI_CONFIDENCE_THRESHOLD = parseFloat(
  process.env.AI_CONFIDENCE_THRESHOLD || "0.75",
);

/**
 * Model cascade — tried in order until one succeeds.
 * All IDs verified against OpenRouter's current free model list (April 2026).
 * openrouter/free is last resort: always picks whatever is live right now.
 */
const MODEL_CASCADE = [
  process.env.AI_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
  "deepseek/deepseek-chat:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "google/gemma-3-27b-it:free",
  "openrouter/free",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Try one model. Returns raw text or throws.
 */
const tryModel = async (model, systemPrompt, userPrompt) => {
  const response = await axios.post(
    `${AI_BASE_URL}/chat/completions`,
    {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_PROVIDER_KEY}`,
        "HTTP-Referer": "https://lms.neonexor.com",
        "X-Title": "Neo Nexor LMS",
      },
      timeout: 30000,
    },
  );
  return response.data.choices?.[0]?.message?.content || "";
};

/**
 * Core call — walks the model cascade.
 * Retries next model on: 400 (bad model id), 404 (not found), 429 (rate limit), 503 (unavailable).
 * Throws only if every model in the cascade fails.
 */
const callAI = async (systemPrompt, userPrompt) => {
  let lastError;

  for (let i = 0; i < MODEL_CASCADE.length; i++) {
    const model = MODEL_CASCADE[i];
    try {
      console.log(`[aiService] Trying model: ${model}`);
      const result = await tryModel(model, systemPrompt, userPrompt);
      console.log(`[aiService] Success with model: ${model}`);
      return result;
    } catch (error) {
      const status = error.response?.status;
      // Retry on any of these — all mean "this model isn't usable right now"
      const isRetryable = [400, 404, 429, 503].includes(status);

      console.warn(
        `[aiService] Model "${model}" failed (${status ?? error.message}).`,
      );
      lastError = error;

      if (isRetryable && i < MODEL_CASCADE.length - 1) {
        await sleep(800);
        continue; // try next model
      }

      // Non-retryable (e.g. 401 auth error) — fail fast, no point trying others
      if (!isRetryable) {
        if (error.response) {
          throw new Error(
            `AI provider error ${status}: ${JSON.stringify(error.response.data)}`,
          );
        }
        throw new Error(`AI request failed: ${error.message}`);
      }
    }
  }

  // All models exhausted
  const status = lastError?.response?.status;
  if (lastError?.response) {
    throw new Error(
      `AI provider error ${status}: ${JSON.stringify(lastError.response.data)}`,
    );
  }
  throw new Error("All AI models in cascade failed. Please try again shortly.");
};

/**
 * Safely parse JSON from AI response.
 * Strips markdown code fences if present.
 */
const parseJSON = (raw) => {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
};

// ─────────────────────────────────────────────────────────────
// Task 1 — Auto Question Generation
// ─────────────────────────────────────────────────────────────
const generateQuestions = async (subjectName, topicName) => {
  const system = `You are an expert academic question generator for a Learning Management System.
You must respond with ONLY valid JSON — no explanation, no markdown, no preamble.`;

  const user = `Generate exactly 3 MCQ and 2 short-answer questions for:
Subject: ${subjectName}
Topic: ${topicName}

Return this exact JSON structure:
{
  "questions": [
    {
      "type": "mcq",
      "content": {
        "question": "...",
        "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
        "correct_answer": "A"
      }
    },
    {
      "type": "short_answer",
      "content": {
        "question": "...",
        "expected_answer": "..."
      }
    }
  ]
}`;

  const raw = await callAI(system, user);
  const parsed = parseJSON(raw);

  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error("AI returned invalid question structure");
  }

  return parsed.questions;
};

// ─────────────────────────────────────────────────────────────
// Task 2 — AI Answer Checking (short answers only)
// ─────────────────────────────────────────────────────────────
const checkShortAnswer = async (question, expectedAnswer, studentAnswer) => {
  const system = `You are an academic answer evaluator.
You must respond with ONLY valid JSON — no explanation, no markdown, no preamble.`;

  const user = `Evaluate this student answer:

Question: ${question}
Expected answer: ${expectedAnswer}
Student answer: ${studentAnswer}

Return this exact JSON structure:
{
  "confidence": 0.85,
  "feedback": "The student correctly identified X but missed Y..."
}

confidence must be a decimal between 0.0 and 1.0.`;

  const raw = await callAI(system, user);
  const parsed = parseJSON(raw);

  if (typeof parsed.confidence !== "number" || !parsed.feedback) {
    throw new Error("AI returned invalid evaluation structure");
  }

  parsed.flagged = parsed.confidence < AI_CONFIDENCE_THRESHOLD;
  return parsed;
};

// ─────────────────────────────────────────────────────────────
// Task 3 — Step-by-Step Solution Generation
// ─────────────────────────────────────────────────────────────
const generateSolution = async (questionContent) => {
  const questionText =
    questionContent.question || JSON.stringify(questionContent);

  const system = `You are an expert academic tutor who creates clear, detailed solutions.
You must respond with ONLY valid JSON — no explanation, no markdown, no preamble.`;

  const user = `Generate a step-by-step solution for this question:
"${questionText}"

Return this exact JSON structure:
{
  "explanation": "Brief overall explanation of approach...",
  "steps": [
    { "step_number": 1, "title": "Understand the problem", "explanation": "..." },
    { "step_number": 2, "title": "...", "explanation": "..." }
  ]
}`;

  const raw = await callAI(system, user);
  const parsed = parseJSON(raw);

  if (!parsed.steps || !Array.isArray(parsed.steps)) {
    throw new Error("AI returned invalid solution structure");
  }

  return parsed;
};

// ─────────────────────────────────────────────────────────────
// Task 4 — Personalized Student Feedback
// ─────────────────────────────────────────────────────────────
const generateStudentFeedback = async (studentName, scores) => {
  const system = `You are a caring academic advisor generating personalised student feedback.
You must respond with ONLY valid JSON — no explanation, no markdown, no preamble.`;

  const user = `Generate personalised feedback for student: ${studentName}

Their recent performance data:
${JSON.stringify(scores, null, 2)}

Return this exact JSON structure:
{
  "summary": "Overall performance summary in 2-3 sentences...",
  "remedial_plan": [
    {
      "area": "Topic or subject needing improvement",
      "suggestion": "Specific actionable advice...",
      "resources": "Recommended study approach or materials..."
    }
  ]
}`;

  const raw = await callAI(system, user);
  const parsed = parseJSON(raw);

  if (!parsed.summary || !parsed.remedial_plan) {
    throw new Error("AI returned invalid feedback structure");
  }

  return parsed;
};

module.exports = {
  generateQuestions,
  checkShortAnswer,
  generateSolution,
  generateStudentFeedback,
  AI_CONFIDENCE_THRESHOLD,
};
