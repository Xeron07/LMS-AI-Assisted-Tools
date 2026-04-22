const pool = require('../../config/database');
const aiService = require('../../services/ai.service');

/**
 * Questions Service
 * Handles business logic for question generation and management
 */
class QuestionsService {
  /**
   * Generate questions using AI
   */
  async generateQuestions(subjectId, topicId) {
    const client = await pool.connect();

    try {
      // Fetch subject and topic names
      const subjectResult = await client.query(
        'SELECT name FROM subjects WHERE id = $1',
        [subjectId]
      );
      const topicResult = await client.query(
        'SELECT name FROM topics WHERE id = $1 AND subject_id = $2',
        [topicId, subjectId]
      );

      if (!subjectResult.rows.length) {
        throw new Error('Subject not found');
      }
      if (!topicResult.rows.length) {
        throw new Error('Topic not found or does not belong to subject');
      }

      const subjectName = subjectResult.rows[0].name;
      const topicName = topicResult.rows[0].name;

      // Call AI service
      const generatedQuestions = await aiService.generateQuestions(subjectName, topicName);

      // Insert all generated questions into DB
      const insertedQuestions = [];
      for (const q of generatedQuestions) {
        const result = await client.query(
          `INSERT INTO questions (subject_id, topic_id, type, content, source, status)
           VALUES ($1, $2, $3, $4, 'ai', 'draft')
           RETURNING *`,
          [subjectId, topicId, q.type, JSON.stringify(q.content)]
        );
        insertedQuestions.push(result.rows[0]);
      }

      return {
        questions: insertedQuestions,
        subject: subjectName,
        topic: topicName,
      };
    } finally {
      client.release();
    }
  }

  /**
   * Fetch questions with filters
   */
  async getQuestions(filters = {}) {
    const { status, subject_id, topic_id } = filters;

    const conditions = [];
    const values = [];
    let idx = 1;

    if (status) {
      conditions.push(`q.status = $${idx++}`);
      values.push(status);
    }
    if (subject_id) {
      conditions.push(`q.subject_id = $${idx++}`);
      values.push(subject_id);
    }
    if (topic_id) {
      conditions.push(`q.topic_id = $${idx++}`);
      values.push(topic_id);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT q.*, s.name AS subject_name, t.name AS topic_name
       FROM questions q
       JOIN subjects s ON q.subject_id = s.id
       JOIN topics t ON q.topic_id = t.id
       ${where}
       ORDER BY q.created_at DESC`,
      values
    );

    return result.rows;
  }

  /**
   * Fetch a single question by ID with optional solution
   */
  async getQuestionById(id) {
    const client = await pool.connect();

    try {
      // Fetch question with subject and topic names
      const questionResult = await client.query(
        `SELECT q.*, s.name AS subject_name, t.name AS topic_name
         FROM questions q
         JOIN subjects s ON q.subject_id = s.id
         JOIN topics t ON q.topic_id = t.id
         WHERE q.id = $1`,
        [id]
      );

      if (!questionResult.rows.length) {
        throw new Error('Question not found');
      }

      const question = questionResult.rows[0];

      // Fetch solution if exists (for demo purposes, return all solutions)
      const solutionResult = await client.query(
        'SELECT id, content as explanation, steps_json as steps, published_at FROM solutions WHERE question_id = $1',
        [id]
      );

      // Attach solution if exists
      if (solutionResult.rows.length) {
        question.solution = solutionResult.rows[0];
      }

      return question;
    } finally {
      client.release();
    }
  }

  /**
   * Update a draft question
   */
  async updateQuestion(id, content) {
    const result = await pool.query(
      `UPDATE questions
       SET content = $1, updated_at = NOW()
       WHERE id = $2 AND status = 'draft'
       RETURNING *`,
      [JSON.stringify(content), id]
    );

    if (!result.rows.length) {
      throw new Error('Draft question not found');
    }

    return result.rows[0];
  }

  /**
   * Publish or reject content
   */
  async publishContent(contentId, type, action) {
    const tableMap = {
      question: 'questions',
      solution: 'solutions',
      feedback: 'student_feedback',
    };

    const table = tableMap[type];
    if (!table) {
      throw new Error('Invalid type. Must be question, solution, or feedback');
    }

    let query;
    let values;

    if (type === 'solution' || type === 'feedback') {
      // These use published_at timestamp instead of status
      query = `UPDATE ${table} SET published_at = ${action === 'publish' ? 'NOW()' : 'NULL'} WHERE id = $1 RETURNING *`;
      values = [contentId];
    } else {
      const newStatus = action === 'publish' ? 'published' : 'rejected';
      query = `UPDATE ${table} SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`;
      values = [newStatus, contentId];
    }

    const result = await pool.query(query, values);

    if (!result.rows.length) {
      throw new Error('Content not found');
    }

    return result.rows[0];
  }
}

module.exports = new QuestionsService();
