const express = require('express');
const router = express.Router();
const studentsController = require('./students.controller');

/**
 * Students Routes
 * All routes are prefixed with /api/students
 */

// Get all students
router.get('/', studentsController.getStudents.bind(studentsController));

// Get single student
router.get('/:id', studentsController.getStudent.bind(studentsController));

// Get student's submissions
router.get('/:id/submissions', studentsController.getStudentSubmissions.bind(studentsController));

// Get student's grades
router.get('/:id/grades', studentsController.getStudentGrades.bind(studentsController));

module.exports = router;
