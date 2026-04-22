const pool = require('../../config/database');

/**
 * Subjects Service
 * Handles business logic for subjects and topics management
 */
class SubjectsService {
  /**
   * Get all subjects
   */
  async getAllSubjects() {
    const result = await pool.query(
      'SELECT * FROM subjects ORDER BY name'
    );
    return result.rows;
  }

  /**
   * Get subject by ID with topics
   */
  async getSubjectById(subjectId) {
    const subjectResult = await pool.query(
      'SELECT * FROM subjects WHERE id = $1',
      [subjectId]
    );

    if (!subjectResult.rows.length) {
      throw new Error('Subject not found');
    }

    const topicsResult = await pool.query(
      'SELECT * FROM topics WHERE subject_id = $1 ORDER BY name',
      [subjectId]
    );

    return {
      ...subjectResult.rows[0],
      topics: topicsResult.rows,
    };
  }

  /**
   * Get all subjects with their topics
   */
  async getAllSubjectsWithTopics() {
    const subjectsResult = await pool.query(
      'SELECT * FROM subjects ORDER BY name'
    );

    const subjectsWithTopics = await Promise.all(
      subjectsResult.rows.map(async (subject) => {
        const topicsResult = await pool.query(
          'SELECT * FROM topics WHERE subject_id = $1 ORDER BY name',
          [subject.id]
        );
        return {
          ...subject,
          topics: topicsResult.rows,
        };
      })
    );

    return subjectsWithTopics;
  }

  /**
   * Get topics by subject ID
   */
  async getTopicsBySubject(subjectId) {
    // Verify subject exists
    const subjectResult = await pool.query(
      'SELECT id FROM subjects WHERE id = $1',
      [subjectId]
    );

    if (!subjectResult.rows.length) {
      throw new Error('Subject not found');
    }

    const topicsResult = await pool.query(
      'SELECT * FROM topics WHERE subject_id = $1 ORDER BY name',
      [subjectId]
    );

    return topicsResult.rows;
  }

  /**
   * Create new subject (optional - for future use)
   */
  async createSubject(name, description = null) {
    const result = await pool.query(
      'INSERT INTO subjects (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    return result.rows[0];
  }

  /**
   * Create new topic (optional - for future use)
   */
  async createTopic(subjectId, name, description = null) {
    // Verify subject exists
    const subjectResult = await pool.query(
      'SELECT id FROM subjects WHERE id = $1',
      [subjectId]
    );

    if (!subjectResult.rows.length) {
      throw new Error('Subject not found');
    }

    const result = await pool.query(
      'INSERT INTO topics (subject_id, name, description) VALUES ($1, $2, $3) RETURNING *',
      [subjectId, name, description]
    );
    return result.rows[0];
  }
}

module.exports = new SubjectsService();
