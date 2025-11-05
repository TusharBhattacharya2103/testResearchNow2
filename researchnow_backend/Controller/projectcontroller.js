const Project = require("../Models/ProjectSchema");
const Chat = require("../Models/ChatSchema");
const User = require("../Models/UserSchema");
const mongoose = require("mongoose");

exports.createProject = async (req, res) => {
  try {
    const { title, domain, description, requiredSkills, professor } = req.body;

    if (req.user.role !== "professor") {
      return res
        .status(403)
        .json({ message: "Access denied. Only professors can create projects." });
    }

    if (!professor) {
      return res.status(400).json({ message: "Professor ID is required." });
    }

    const project = new Project({
      title,
      domain,
      description,
      requiredSkills,
      professor,
    });

    await project.save();
    res.status(201).json({
      message: "Project created successfully!",
      project,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().populate("professor", "name");
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

exports.applyToProject = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "student") {
      return res
        .status(401)
        .json({ message: "Unauthorized. Please log in as a student." });
    }

    const { id } = req.params;
    const studentId = req.user.id.toString();

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found!" });
    }

    if (!Array.isArray(project.appliedStudents)) {
      project.appliedStudents = [];
    }

    const alreadyApplied = project.appliedStudents.some(
      (app) => app.student && app.student.toString() === studentId
    );
    if (alreadyApplied) {
      return res
        .status(400)
        .json({ message: "You have already applied for this project!" });
    }

    project.appliedStudents.push({
      student: new mongoose.Types.ObjectId(studentId),
      status: "pending",
    });

    await project.save();

    res.status(200).json({ message: "Application submitted successfully!" });
  } catch (error) {
    console.error("Error in applyToProject:", error);
    res.status(500).json({ message: "Internal Server Error", error });
  }
};

exports.getAppliedStudents = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id).populate({
      path: "appliedStudents.student",
      model: "User",
      select: "name email skills",
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({
      projectTitle: project.title,
      appliedStudents: project.appliedStudents || [],
    });
  } catch (error) {
    console.error("Error fetching applied students:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

exports.reviewApplication = async (req, res) => {
  try {
    const { id, studentId } = req.params; // project ID, student ID
    const { status } = req.body;
    const professorId = req.user.id;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.professor.toString() !== professorId.toString()) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const application = project.appliedStudents.find(
      (app) => app.student.toString() === studentId
    );

    if (!application) {
      return res
        .status(404)
        .json({ message: "Student has not applied for this project" });
    }

    // Update the application status
    application.status = status;

    // If accepted, set as selectedStudent and create chat
    if (status === "accepted") {
      project.selectedStudent = studentId;

      await User.findByIdAndUpdate(studentId, { $addToSet: { projects: id } });

      const existingChat = await Chat.findOne({
        professor: professorId,
        student: studentId,
      });

      if (!existingChat) {
        const chat = new Chat({
          professor: professorId,
          student: studentId,
          messages: [],
        });
        await chat.save();
      }
    }

    await project.save();

    return res.status(200).json({ message: `Student ${status} successfully!` });
  } catch (error) {
    console.error("Error reviewing application:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

exports.getAcceptedStudents = async (req, res) => {
  try {
    const professorId = req.user._id;

    const chats = await Chat.find({ professor: professorId })
      .populate("student", "name email skills")
      .sort({ updatedAt: -1 });

    const acceptedStudents = chats.map((chat) => ({
      _id: chat.student._id,
      name: chat.student.name,
      email: chat.student.email,
      skills: chat.student.skills,
      lastMessage: chat.messages?.length
        ? chat.messages[chat.messages.length - 1].content
        : null,
    }));

    res.status(200).json({ acceptedStudents });
  } catch (error) {
    console.error("Error fetching accepted students:", error);
    res.status(500).json({ message: "Server error", error });
  }
};
