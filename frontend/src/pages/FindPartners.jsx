
import { useEffect, useState } from "react";
import API from "../services/api";

function FindPartners() {
  const [partners, setPartners] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [message, setMessage] = useState("Finding learning partners...");
  const [loading, setLoading] = useState(true);

  // Fetch Learning Partners
  const fetchPartners = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await API.get("/skills/find-partners", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setPartners(response.data.partners || []);
      setMessage(
        response.data.message || "No matching partners found yet."
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to find partners."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  // Get All Available Skills
  const allSkills = [
    ...new Set(
      partners.flatMap((partner) => partner.skillsToTeach || [])
    )
  ];

  // Search and Filter Partners
  const filteredPartners = partners.filter((partner) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      partner.name.toLowerCase().includes(searchText) ||
      (partner.skillsToTeach || []).some((skill) =>
        skill.toLowerCase().includes(searchText)
      );

    const matchesSkill = selectedSkill
      ? (partner.skillsToTeach || []).some(
          (skill) =>
            skill.toLowerCase() === selectedSkill.toLowerCase()
        )
      : true;

    return matchesSearch && matchesSkill;
  });

  // Sort Partners
  const sortedPartners = [...filteredPartners].sort((a, b) => {
    if (sortBy === "az") {
      return a.name.localeCompare(b.name);
    }

    if (sortBy === "za") {
      return b.name.localeCompare(a.name);
    }

    if (sortBy === "newest") {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }

    return 0;
  });

  // Send Request
  const handleSendRequest = async (partner) => {
    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/requests/send",
        {
          receiverId: partner._id,
          skill: partner.matchedSkills[0],
          message: "I would like to learn this skill from you."
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Request sent successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to send request."
      );
    }
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h2 className="logo">SkillSwap</h2>
      </nav>

      <section className="dashboard-content">
        <h1>Find Learning Partners 🤝</h1>

        <p>
          Connect with people who can teach the skills you want to learn.
        </p>

        {/* Search, Filter and Sort */}
        <div className="partner-search">
          <input
            type="text"
            placeholder="Search by name or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Skill Filter */}
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
          >
            <option value="">All Skills</option>

            {allSkills.map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>

          {/* Sort Options */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Recently Joined</option>
            <option value="az">Name: A–Z</option>
            <option value="za">Name: Z–A</option>
          </select>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setSearch("");
              setSelectedSkill("");
              setSortBy("newest");
            }}
          >
            Clear
          </button>
        </div>

        {/* Loading and Partner Results */}
        {loading ? (
          <p>{message}</p>
        ) : partners.length === 0 ? (
          <p>{message}</p>
        ) : sortedPartners.length === 0 ? (
          <p>No partners found. Try another search or skill.</p>
        ) : (
          <>
            <p className="partner-count">
              Found {sortedPartners.length} partner(s).
            </p>

            <div className="dashboard-cards">
              {sortedPartners.map((partner) => (
                <div
                  className="dashboard-card partner-card"
                  key={partner._id}
                >
                  {/* Profile Image */}
                  <div className="partner-profile-image">
                    {partner.profileImage ? (
                      <img
                        src={`http://localhost:5000/${partner.profileImage}`}
                        alt={partner.name}
                      />
                    ) : (
                      <div className="partner-avatar">
                        {partner.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                    )}
                  </div>

                  <h3>{partner.name}</h3>

                  <p>
                    <strong>Email:</strong> {partner.email}
                  </p>

                  <p>
                    <strong>Can Teach:</strong>
                  </p>

                  <p>
                    {(partner.skillsToTeach || []).join(", ")}
                  </p>

                  <p>
                    <strong>Matching Skills:</strong>
                  </p>

                  <p className="matching-skills">
                    {(partner.matchedSkills || []).join(", ")}
                  </p>

                  <button
                    onClick={() => handleSendRequest(partner)}
                  >
                    Send Request
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default FindPartners;
