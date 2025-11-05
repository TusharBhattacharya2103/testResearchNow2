import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ViewAppliedStudents.css";

const ViewAppliedStudents = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [projectTitle, setProjectTitle] = useState("");

  useEffect(() => {
    const fetchAppliedStudents = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          `http://localhost:8000/api/project/${id}/applied-students`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setStudents(response.data.appliedStudents || []);
        setProjectTitle(response.data.projectTitle || "Project");
      } catch (error) {
        console.error("Error fetching applied students:", error);
      }
    };

    fetchAppliedStudents();
  }, [id]);

  const handleReview = async (studentId, status) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.put(
        `http://localhost:8000/api/project/${id}/review/${studentId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setStudents((prev) =>
        prev.map((s) =>
          s.student?._id === studentId ? { ...s, status } : s
        )
      );

      alert(`Student ${status} successfully`);
    } catch (error) {
      console.error("Error updating student status:", error);
      alert("Failed to update student status. Please try again.");
    }
  };

  return (
    <div className="applied-students-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <h2>Applied Students for: {projectTitle}</h2>

      {students.length > 0 ? (
        <div className="students-list">
          {students.map((studentData) => (
            <div
              className="student-card"
              key={studentData.student?._id}
            >
              <p><strong>Name:</strong> {studentData.student?.name}</p>
              <p><strong>Email:</strong> {studentData.student?.email}</p>
              <p><strong>Skills:</strong> {studentData.student?.skills?.join(", ")}</p>
              <p><strong>Status:</strong> {studentData.status}</p>

              {studentData.status === "pending" && (
                <div className="student-actions">
                  <button
                    className="accept-btn"
                    onClick={() => handleReview(studentData.student?._id, "accepted")}
                  >
                    Accept
                  </button>
                  <button
                    className="reject-btn"
                    onClick={() => handleReview(studentData.student?._id, "rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="no-students">No students have applied yet.</p>
      )}
    </div>
  );
};

export default ViewAppliedStudents;
