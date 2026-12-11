
import { useEffect, useState } from "react";
import API from "../services/api";

function Materials() {
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState("");
  const [materials, setMaterials] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Load accepted learning partners
  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    try {
      const response = await API.get("/requests/my-requests");

      const sentRequests = response.data.sentRequests || [];
      const receivedRequests = response.data.receivedRequests || [];

      const partnersMap = new Map();

      sentRequests.forEach((request) => {
        if (request.status === "accepted" && request.receiver) {
          partnersMap.set(
            request.receiver._id,
            request.receiver
          );
        }
      });

      receivedRequests.forEach((request) => {
        if (request.status === "accepted" && request.sender) {
          partnersMap.set(
            request.sender._id,
            request.sender
          );
        }
      });

      setPartners(Array.from(partnersMap.values()));

    } catch (error) {
      console.log("Partner loading error:", error);
      setMessage("Unable to load learning partners.");
    }
  };

  // Load materials for selected partner
  const fetchMaterials = async (partnerId) => {
    try {
      const response = await API.get(`/materials/${partnerId}`);

      setMaterials(response.data.materials || []);

    } catch (error) {
      console.log("Materials loading error:", error);
      setMaterials([]);
      setMessage("Unable to load shared materials.");
    }
  };

  // Select partner
  const handlePartnerChange = (partnerId) => {
    setSelectedPartner(partnerId);
    setMaterials([]);
    setMessage("");

    if (partnerId) {
      fetchMaterials(partnerId);
    }
  };

  // Upload material
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedPartner || !title.trim() || !file) {
      setMessage("Please select partner, enter title and choose a file.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const formData = new FormData();

      formData.append("receiverId", selectedPartner);
      formData.append("title", title.trim());
      formData.append("material", file);

      await API.post("/materials/upload", formData);

      setMessage("Material shared successfully!");

      setTitle("");
      setFile(null);
      e.target.reset();

      await fetchMaterials(selectedPartner);

    } catch (error) {
      console.log("Upload error:", error);
      setMessage(
        error.response?.data?.message || "Material upload failed."
      );

    } finally {
      setLoading(false);
    }
  };

  // Download material
  const handleDownload = async (material) => {
    try {
      setMessage("");

      const response = await API.get(
        `/materials/download/${material._id}`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;
      link.download = material.fileName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    }  catch (error) {
  console.log("UPLOAD STATUS:", error.response?.status);
  console.log("UPLOAD RESPONSE:", error.response?.data);

  setMessage(
    error.response?.data?.message || "Material upload failed."
  );
} finally {
  setLoading(false);
}
  };

  return (
    <div className="materials-page">

      <h2>📚 Study Materials</h2>

      <p>
        Share notes, PDFs and learning resources with your partners.
      </p>

      {message && (
        <p className="materials-message">
          {message}
        </p>
      )}

      <form onSubmit={handleUpload}>

        <label>Select Learning Partner</label>

        <select
          value={selectedPartner}
          onChange={(e) => handlePartnerChange(e.target.value)}
        >
          <option value="">Choose a partner</option>

          {partners.map((partner) => (
            <option key={partner._id} value={partner._id}>
              {partner.name}
            </option>
          ))}

        </select>

        {partners.length === 0 && (
          <p>No accepted learning partners found.</p>
        )}

        <label>Material Title</label>

        <input
          type="text"
          placeholder="Enter material title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label>Choose File (Max 5 MB)</label>

        <input
          type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt"
          onChange={(e) => setFile(e.target.files[0] || null)}
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload & Share"}
        </button>

      </form>

      <div className="materials-list">

        <h3>📁 Shared Materials</h3>

        {!selectedPartner ? (

          <p>Select a partner to view shared materials.</p>

        ) : materials.length === 0 ? (

          <p>No materials shared yet.</p>

        ) : (

          materials.map((material) => (

            <div className="material-card" key={material._id}>

              <h4>📄 {material.title}</h4>

              <p>
                File: {material.fileName}
              </p>

              <p>
                Shared by: {material.sender?.name || "Partner"}
              </p>

              <button
                type="button"
                onClick={() => handleDownload(material)}
              >
                ⬇ Download
              </button>

            </div>

          ))

        )}

      </div>

    </div>
  );
}

export default Materials;
