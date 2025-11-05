const express = require("express");
const {
  createProject,
  getAllProjects,
  applyToProject,
  getAppliedStudents,
  reviewApplication,
  getAcceptedStudents,
} = require("../Controller/projectcontroller.js");
const protect = require("../Middlewares/authMiddleware");

const router = express.Router();

// Professor - create project
router.post("/create", protect, createProject);

// Students - view all projects
router.get("/all", protect, getAllProjects);

// Students - apply to a project
router.post("/:id/apply", protect, applyToProject);

// Professor - get accepted students
router.get("/accepted-students", protect, getAcceptedStudents);

// Professor - view applied students for a specific project
router.get("/:id/applied-students", protect, getAppliedStudents);

// Professor - review application (accept/reject)
router.put("/:id/review/:studentId", protect, reviewApplication);

module.exports = router;
