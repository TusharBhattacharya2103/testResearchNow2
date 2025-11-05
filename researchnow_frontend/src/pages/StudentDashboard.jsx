import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./StudentDashboard.css";
import axios from "axios";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [editable, setEditable] = useState(false);
  const [updatedData, setUpdatedData] = useState({});
  const [chat, setChat] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await axios.get("http://localhost:8000/api/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.role !== "student") {
          navigate("/login");
          return;
        }

        setStudent(response.data);
        setUpdatedData(response.data);
      } catch (error) {
        console.error("Error fetching student data:", error);
        navigate("/login");
      }
    };

    fetchStudentData();
  }, [chatId]);

  const openChat = async (professor) => {
    try {
      const token = localStorage.getItem("authToken");
      const professorId = typeof professor === "object" ? professor._id : professor;
      const response = await axios.get(`http://localhost:8000/api/chat/${professorId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.chatId) {
        setChat(response.data.messages);
        setChatId(response.data.chatId);
        setSelectedChat(professorId);
      }
    } catch (error) {
      console.error("Error fetching chat:", error);
    }
  };

  const sendMessage = async () => {
    if (!chatId || !message.trim()) return;
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `http://localhost:8000/api/chat/${chatId}`,
        { content: message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChat([...chat, { sender: { name: "You" }, content: message }]);
      setMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleChange = (e) => {
    setUpdatedData({ ...updatedData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.put("http://localhost:8000/api/dashboard", updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudent(updatedData);
      setEditable(false);
      alert("Profile updated successfully!");
    } catch (error) {
      alert("Failed to update profile. Please try again.");
    }
  };

  if (!student) return <p>Loading...</p>;

  return (
    <div className="student-dashboard-container">
      {/* LEFT - Profile Section */}
      <div className="student-left">
        <div className="profile-card">
          <h2>{editable ? "Edit Profile" : student.name}</h2>

          <p><strong>Email:</strong> {student.email}</p>
          <p><strong>Branch:</strong> {editable ? (
            <input type="text" name="branch" value={updatedData.branch || ""} onChange={handleChange} />
          ) : (
            student.branch || "N/A"
          )}</p>

          <p><strong>Skills:</strong> {editable ? (
            <input type="text" name="skills" value={updatedData.skills || ""} onChange={handleChange} />
          ) : (
            student.skills || "N/A"
          )}</p>

          <p><strong>Resume:</strong>{" "}
            {editable ? (
              <input type="text" name="resume" value={updatedData.resume || ""} onChange={handleChange} />
            ) : student.resume ? (
              <a href={student.resume} target="_blank" rel="noopener noreferrer">View Resume</a>
            ) : "Not uploaded"}
          </p>

          <p><strong>About Me:</strong>{" "}
            {editable ? (
              <textarea name="about" value={updatedData.about || ""} onChange={handleChange} />
            ) : (
              student.about || "No description yet."
            )}
          </p>

          {editable ? (
            <button className="savebtn" onClick={handleSave}>Save</button>
          ) : (
            <button className="editbtn" onClick={() => setEditable(true)}>Edit Profile</button>
          )}
        </div>
      </div>

      {/* MIDDLE - Projects Section */}
      <div className="student-middle">
        <div className="projects-section">
          <div className="projects-header">
            <h2>My Projects</h2>
            <button className="explorebtn" onClick={() => navigate("/opportunities")}>+ Explore</button>
          </div>

          {student.projects && student.projects.length > 0 ? (
            <ul>
              {student.projects.map((project) => (
                <li key={project._id}>
                  <h3>{project.title}</h3>
                  <button className="chatbtn" onClick={() => openChat(project.professor)}>
                    Chat with Professor
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No projects enrolled yet.</p>
          )}
        </div>
      </div>

      {/* RIGHT - Chat Section */}
      <div className="student-right">
        <div className="chatbox">
          <h3>Chat</h3>
          {selectedChat ? (
            <>
              <div className="chat-messages">
                {chat.map((msg, i) => (
                  <div key={i} className={`chat-message ${msg.sender.name === "You" ? "self" : "other"}`}>
                    <p><strong>{msg.sender.name || "You"}:</strong> {msg.content}</p>
                  </div>
                ))}
              </div>
              <div className="chat-input">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message..."
                />
                <button onClick={sendMessage}>Send</button>
              </div>
            </>
          ) : (
            <p>Select a project to start chatting with your professor.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
