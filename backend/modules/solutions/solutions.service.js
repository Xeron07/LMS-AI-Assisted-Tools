const pool = require('../../config/database');
const aiService = require('../../services/ai.service');

/**
 * Solutions Service
 * Handles business logic for solution generation and retrieval
 */
class SolutionsService {
  /**
   * Generate solution for a question
   */
  async generateSolution(questionId) {
    const client = await pool.connect();

    try {
      // Fetch the question
      const questionResult = await client.query(
        'SELECT * FROM questions WHERE id = $1',
        [questionId]
      );

      if (!questionResult.rows.length) {
        throw new Error('Question not found');
      }

      const question = questionResult.rows[0];

      // Call AI through service layer
      const solutionData = await aiService.generateSolution(question.content);

      // Upsert — regeneration replaces the old solution
      const existing = await client.query(
        'SELECT id FROM solutions WHERE question_id = $1',
        [questionId]
      );

      let solution;
      if (existing.rows.length) {
        const result = await client.query(
          `UPDATE solutions
           SET content = $1, steps_json = $2, published_at = NULL
           WHERE question_id = $3
           RETURNING *`,
          [solutionData.explanation, JSON.stringify(solutionData.steps), questionId]
        );
        solution = result.rows[0];
      } else {
        const result = await client.query(
          `INSERT INTO solutions (question_id, content, steps_json)
           VALUES ($1, $2, $3)
           RETURNING *`,
          [questionId, solutionData.explanation, JSON.stringify(solutionData.steps)]
        );
        solution = result.rows[0];
      }

      return {
        solution: {
          id: solution.id,
          question_id: solution.question_id,
          explanation: solution.content,
          steps: solutionData.steps,
          published_at: solution.published_at,
        },
      };
    } finally {
      client.release();
    }
  }

  /**
   * Get solution by question ID
   */
  async getSolution(questionId, isTeacher = false) {
    const query = isTeacher
      ? 'SELECT * FROM solutions WHERE question_id = $1'
      : 'SELECT * FROM solutions WHERE question_id = $1 AND published_at IS NOT NULL';

    const result = await pool.query(query, [questionId]);

    if (!result.rows.length) {
      throw new Error('Solution not found or not yet published');
    }

    const sol = result.rows[0];
    return {
      solution: {
        id: sol.id,
        explanation: sol.content,
        steps: sol.steps_json,
        published_at: sol.published_at,
      },
    };
  }
}

module.exports = new SolutionsService();
