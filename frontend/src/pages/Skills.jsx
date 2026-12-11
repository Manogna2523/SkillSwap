
import { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Skills() {
  const navigate = useNavigate();

  const [skillsToTeach, setSkillsToTeach] = useState("");
  const [skillsToLearn, setSkillsToLearn] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await API.get("/skills/my-skills", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setSkillsToTeach(
          response.data.user.skillsToTeach.join(", ")
        );

        setSkillsToLearn(
          response.data.user.skillsToLearn.join(", ")
        );
      } catch (error) {
        setMessage("Unable to load skills.");
      }
    };

    fetchSkills();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const response = await API.put(
        "/skills/update",
        {
          skillsToTeach: skillsToTeach
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean),

          skillsToLearn: skillsToLearn
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update skills."
      );
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>My Skills</h2>
        <p>Add skills you want to teach and learn.</p>

        {message && <div className="auth-message">{message}</div>}

        <label>Skills I Can Teach</label>
        <textarea
          value={skillsToTeach}
          onChange={(e) => setSkillsToTeach(e.target.value)}
          placeholder="Example: Java, Python, HTML"
          rows="4"
        />

        <label>Skills I Want to Learn</label>
        <textarea
          value={skillsToLearn}
          onChange={(e) => setSkillsToLearn(e.target.value)}
          placeholder="Example: React, Node.js, MongoDB"
          rows="4"
        />

        <button type="submit">Save My Skills</button>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          style={{ background: "#777" }}
        >
          Back to Dashboard
        </button>
      </form>
    </div>
  );
}

export default Skills;
