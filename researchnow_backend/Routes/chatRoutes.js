const express = require("express");
const { getChatMessages, sendMessage, getProfessorChats } = require("../Controller/chatcontroller");
const authenticateUser = require("../Middlewares/authMiddleware");

const router = express.Router();

router.get("/professor/chats", authenticateUser, getProfessorChats);
router.get("/:studentId", authenticateUser, getChatMessages);  
router.post("/:chatId", authenticateUser, sendMessage);  

module.exports = router;
