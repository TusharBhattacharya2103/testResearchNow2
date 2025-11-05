import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import socket from "../socket";
import "./ChatPage.css";

const ChatPage = () => {
  const { studentId } = useParams();
  const [messages, setMessages] = useState([]);
  const [student, setStudent] = useState(null);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("authToken");

    // Fetch existing chat history
    const fetchChat = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/api/chats/${studentId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages(res.data.messages || []);
        setStudent(res.data.student);
      } catch (error) {
        console.error("Error fetching chat:", error);
      }
    };
    fetchChat();

    // Join chat room for this student
    socket.emit("joinChat", studentId);

    // Listen for incoming messages
    socket.on("receiveMessage", (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [studentId]);

  const handleSend = async () => {
    if (!message.trim()) return;

    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.post(
        `http://localhost:8000/api/chats/${studentId}`,
        { content: message },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Emit message via socket
      socket.emit("sendMessage", {
        chatId: res.data.chatId,
        senderId: res.data.senderId,
        content: res.data.content,
      });

      setMessages((prev) => [...prev, res.data]);
      setMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="chatpage-container">
      <div className="chatpage-header">
        <button onClick={() => navigate("/professor-dashboard")}>← Back</button>
        <h2>{student?.name || "Chat"}</h2>
      </div>

      <div className="chatpage-messages">
        {messages.length > 0 ? (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`chat-bubble ${
                msg.senderRole === "professor" ? "sent" : "received"
              }`}
            >
              {msg.content}
            </div>
          ))
        ) : (
          <p className="no-msg">No messages yet</p>
        )}
      </div>

      <div className="chatpage-input">
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default ChatPage;
