const express = require('express');
const router = express.Router();
const subjectsController = require('./subjects.controller');

/**
 * Subjects Routes
 * All routes are prefixed with /api/subjects
 */

// Get all subjects
router.get('/', subjectsController.getAllSubjects.bind(subjectsController));

// Get all subjects with topics
router.get('/with-topics', subjectsController.getAllSubjectsWithTopics.bind(subjectsController));

// Get single subject with topics
router.get('/:id', subjectsController.getSubjectById.bind(subjectsController));

// Get topics by subject ID
router.get('/:id/topics', subjectsController.getTopicsBySubject.bind(subjectsController));

// Create new subject (optional - for future use)
router.post('/', subjectsController.createSubject.bind(subjectsController));

// Create new topic under a subject (optional - for future use)
router.post('/:id/topics', subjectsController.createTopic.bind(subjectsController));

module.exports = router;
