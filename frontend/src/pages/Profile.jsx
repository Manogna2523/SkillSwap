
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    bio: "",
    skillsToTeach: [],
    skillsToLearn: [],
    profileImage: ""
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });

        setProfile(response.data.user);
      } catch (error) {
        setMessage("Unable to load profile.");
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Image size must be below 2 MB.");
      return;
    }

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      setMessage("Please select an image first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("profileImage", selectedImage);

      const response = await API.post(
        "/profile/upload-image",
        formData,
        {
          headers: {
  Authorization: `Bearer ${token}`,
  "Content-Type": "multipart/form-data"
}
        }
      );

      setProfile({
        ...profile,
        profileImage: response.data.profileImage
      });

      setSelectedImage(null);
      setPreview("");
      setMessage("Profile picture uploaded successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Image upload failed."
      );
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const response = await API.put(
        "/profile/update",
        { name: profile.name, bio: profile.bio },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProfile({
        ...profile,
        ...response.data.user
      });

      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update profile."
      );
    }
  };

  const imageUrl = preview
    ? preview
    : profile.profileImage
    ? `http://localhost:5000/${profile.profileImage}`
    : "";

  return (
    <div className="profile-page">
      <nav className="navbar">
        <h2 className="logo">SkillSwap</h2>
        <button onClick={() => navigate("/dashboard")}>
          Dashboard
        </button>
      </nav>

      <div className="profile-card">
        <div className="profile-heading">
          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <div className="profile-photo-section">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Profile"
              className="profile-photo"
            />
          ) : (
            <div className="profile-photo-placeholder">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
            </div>
          )}

          <label className="profile-upload-label">
            Choose Profile Picture
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              hidden
            />
          </label>

          <button
            type="button"
            className="profile-upload-btn"
            onClick={handleImageUpload}
            disabled={!selectedImage}
          >
            Upload Picture
          </button>
        </div>

        <form onSubmit={handleUpdate} className="profile-form">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input type="email" value={profile.email} disabled />

          <label>About Me</label>
          <textarea
            name="bio"
            value={profile.bio || ""}
            onChange={handleChange}
            placeholder="Tell something about yourself..."
            rows="4"
          />

          <label>Skills I Can Teach</label>
          <div className="profile-skills">
            {profile.skillsToTeach?.length
              ? profile.skillsToTeach.join(", ")
              : "No skills added yet"}
          </div>

          <label>Skills I Want to Learn</label>
          <div className="profile-skills">
            {profile.skillsToLearn?.length
              ? profile.skillsToLearn.join(", ")
              : "No skills added yet"}
          </div>

          <button type="submit" className="profile-update-btn">
            Update Profile
          </button>

          {message && <p className="profile-message">{message}</p>}
        </form>
      </div>
    </div>
  );
}

export default Profile;
