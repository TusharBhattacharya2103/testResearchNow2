import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProfessorDashboard.css";

const ProfessorDashboard = () => {
  const navigate = useNavigate();
  const [professor, setProfessor] = useState(null);
  const [editable, setEditable] = useState(false);
  const [updatedData, setUpdatedData] = useState({});
  const [projects, setProjects] = useState([]);
  const [chat, setChat] = useState([]);
  const [chatUsers, setChatUsers] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [message, setMessage] = useState("");

  // 1) Fetch professor profile on mount
  useEffect(() => {
    const fetchProfessorData = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await axios.get("http://localhost:8000/api/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.role !== "professor") {
          navigate("/login");
          return;
        }

        setProfessor(response.data);
        setUpdatedData(response.data);
      } catch (error) {
        console.error("Error fetching professor data:", error);
        navigate("/login");
      }
    };

    fetchProfessorData();
  }, [navigate]);

  // 2) Fetch all projects and filter for those created by this professor
  useEffect(() => {
    if (!professor) return;

    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const res = await axios.get("http://localhost:8000/api/project/all", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // backend returns projects with professor populated (see your controller)
        const allProjects = Array.isArray(res.data) ? res.data : [];
        // compare professor id — sometimes populated professor is object, sometimes id
        const myProjects = allProjects.filter((p) => {
          if (!p.professor) return false;
          // p.professor might be object or id string
          const pid = typeof p.professor === "object" ? p.professor._id : p.professor;
          return pid === professor._id || pid === professor.id;
        });

        // also include any localStorage professorProjects if you use them
        const localProjects = JSON.parse(localStorage.getItem("professorProjects")) || [];
        setProjects([...myProjects, ...localProjects]);
      } catch (err) {
        console.error("Error fetching projects:", err);
      }
    };

    fetchProjects();
  }, [professor]);

  // 3) Fetch accepted students (chats) for this professor
//   useEffect(() => {
//     const fetchAcceptedStudents = async () => {
//       try {
//         const token = localStorage.getItem("authToken");
//         const res = await axios.get("http://localhost:8000/api/project/accepted-students", {
//   headers: { Authorization: `Bearer ${token}` },
// });


//         // controller returns: { acceptedStudents: [...] }
//         setChatUsers(res.data.acceptedStudents || []);
//       } catch (err) {
//         console.error("Error fetching accepted students:", err);
//       }
//     };

//     if (professor) fetchAcceptedStudents();
//   }, [professor, chatId]);
// Replace this in your useEffect for fetching accepted students
useEffect(() => {
  if (!professor) return;

  const fetchAcceptedStudents = async () => {
    try {
      const token = localStorage.getItem("authToken");
      
      // TEMP MOCK DATA for development without DB
      const mockAcceptedStudents = [
        {
          _id: "1",
          name: "Alice Johnson",
          email: "alice@example.com",
          skills: ["React", "Node.js"],
          lastMessage: "Hello professor!"
        },
        {
          _id: "2",
          name: "Bob Smith",
          email: "bob@example.com",
          skills: ["Python", "ML"],
          lastMessage: null
        }
      ];

      // Comment this if you want to use mock data only
      // const res = await axios.get("http://localhost:8000/api/project/accepted-students", {
      //   headers: { Authorization: `Bearer ${token}` },
      // });

      // setChatUsers(res.data.acceptedStudents || []);
      setChatUsers(mockAcceptedStudents); // <-- use mock
    } catch (err) {
      console.error("Error fetching accepted students:", err);
    }
  };

  fetchAcceptedStudents();
}, [professor]);


  // 4) Open chat with student
  // const openChat = async (studentId) => {
  //   try {
  //     const token = localStorage.getItem("authToken");
  //     // your existing chat route: GET /api/chat/:studentId
  //     const res = await axios.get(`http://localhost:8000/api/chat/${studentId}`, {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });

  //     if (res.data) {
  //       setChat(res.data.messages || []);
  //       setChatId(res.data.chatId || res.data.chatId);
  //       setSelectedChat(studentId);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching chat:", error);
  //   }
  // };
  const openChat = async (studentId) => {
  // TEMP MOCK CHAT
  const mockChat = {
    chatId: studentId,
    messages: [
      { sender: { name: "Alice Johnson" }, content: "Hi Professor!" },
      { sender: { name: "You" }, content: "Hello Alice, how are you?" },
    ]
  };

  setSelectedChat(studentId);
  setChat(mockChat.messages);
  setChatId(mockChat.chatId);

  // Comment out real API call for now
  // try {
  //   const token = localStorage.getItem("authToken");
  //   const res = await axios.get(`http://localhost:8000/api/chat/${studentId}`, {
  //     headers: { Authorization: `Bearer ${token}` },
  //   });
  //   if (res.data) {
  //     setChat(res.data.messages || []);
  //     setChatId(res.data.chatId);
  //   }
  // } catch (error) {
  //   console.error("Error fetching chat:", error);
  // }
};


  // 5) Send message
  // const sendMessage = async () => {
  //   if (!chatId || !message.trim()) return;
  //   try {
  //     const token = localStorage.getItem("authToken");
  //     await axios.post(
  //       `http://localhost:8000/api/chat/${chatId}`,
  //       { content: message },
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );

  //     // append locally so UI updates immediately
  //     setChat((prev) => [...prev, { sender: { name: "You" }, content: message }]);
  //     setMessage("");
  //   } catch (error) {
  //     console.error("Error sending message:", error);
  //   }
  // };
  const sendMessage = async () => {
  if (!chatId || !message.trim()) return;

  // TEMP: Append locally only
  const newMsg = { sender: { name: "You" }, content: message };
  setChat((prev) => [...prev, newMsg]);
  setMessage("");

  // Later, uncomment to send to backend
  // try {
  //   const token = localStorage.getItem("authToken");
  //   await axios.post(`http://localhost:8000/api/chat/${chatId}`, { content: message }, {
  //     headers: { Authorization: `Bearer ${token}` }
  //   });
  // } catch (error) {
  //   console.error("Error sending message:", error);
  // }
};


  // 6) Profile edit handlers
  const handleChange = (e) => setUpdatedData({ ...updatedData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.put("http://localhost:8000/api/dashboard", updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfessor(updatedData);
      setEditable(false);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile. Please try again.");
    }
  };

  if (!professor) return <p>Loading...</p>;

  return (
    <div className="professor-dashboard-container">
      {/* LEFT - Profile */}
      <div className="professor-left">
        <div className="profile-card">
          <h2>{editable ? "Edit Profile" : professor.name}</h2>

          <p>
            <strong>Email:</strong> {professor.email}
          </p>

          <p>
            <strong>Department:</strong>{" "}
            {editable ? (
              <input type="text" name="department" value={updatedData.department || ""} onChange={handleChange} />
            ) : (
              professor.department || "N/A"
            )}
          </p>

          <p>
            <strong>Specialization:</strong>{" "}
            {editable ? (
              <input type="text" name="specialization" value={updatedData.specialization || ""} onChange={handleChange} />
            ) : (
              professor.specialization || "N/A"
            )}
          </p>

          <p>
            <strong>Contact:</strong>{" "}
            {editable ? (
              <input type="text" name="contact" value={updatedData.contact || ""} onChange={handleChange} />
            ) : (
              professor.contact || "N/A"
            )}
          </p>

          <p>
            <strong>About Me:</strong>{" "}
            {editable ? (
              <textarea name="about" value={updatedData.about || ""} onChange={handleChange} />
            ) : (
              professor.about || "No description yet."
            )}
          </p>

          {editable ? (
            <button className="savebtn" onClick={handleSave}>
              Save
            </button>
          ) : (
            <button className="editbtn" onClick={() => setEditable(true)}>
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* MIDDLE - Projects */}
      {/* MIDDLE - Projects */}
<div className="professor-middle">
  <div className="projects-section">
    <div className="projects-header">
      <h2>My Projects</h2>
      <button className="explorebtn" onClick={() => navigate("/addproject")}>
        + Add Project
      </button>
    </div>

    {projects.length > 0 ? (
      <ul>
        {projects.map((project) => (
          <li key={project._id} className="project-card">
            <h3>{project.title}</h3>

            <button
              className="viewbtn"
              onClick={() => navigate(`/applied-students/${project._id}`)}
            >
              View Applied Students
            </button>
          </li>
        ))}
      </ul>
    ) : (
      <p>No projects yet.</p>
    )}
  </div>
</div>


      {/* RIGHT - Chat */}
      <div className="professor-right">
        <div className="chat-section">
          <h3>Chats</h3>

          <div style={{ marginBottom: 12 }}>
            <p className="font-medium">Accepted Students</p>
            {chatUsers.length > 0 ? (
              chatUsers.map((u) => (
                <div key={u._id} className="chat-student-row">
                  <div>
                    <div style={{ fontWeight: 600 }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: "#555" }}>{u.email}</div>
                  </div>
                  <div>
                    <button className="chat-btn" onClick={() => openChat(u._id)}>
                      Chat
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p>No accepted students yet.</p>
            )}
          </div>

          {/* Chat window */}
          {selectedChat && (
            <div className="chatbox">
              <div className="chat-messages">
                {chat.map((msg, i) => (
                  <div key={i} className={`chat-message ${msg.sender?.name === "You" ? "self" : "other"}`}>
                    <p>
                      <strong>{msg.sender?.name || "You"}:</strong> {msg.content}
                    </p>
                  </div>
                ))}
              </div>

              <div className="chat-input">
                <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message..." />
                <button onClick={sendMessage}>Send</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfessorDashboard;
