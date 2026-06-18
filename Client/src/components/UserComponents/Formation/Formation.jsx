import { Link } from "react-router-dom";
import { useMediaQuery } from "@mui/material";
import "./Formation.css";
import UserIcon from "../images/UserIcon.png";
import { useState, useEffect } from "react";
import axios from "axios";
import useFetchTrainer from "./../utils/useFetchTrainer.jsx";
import GetProfilePicture from "./../utils/GetProfilePicture.jsx";
import unavailableFile from "./../images/unavailableFile.png";

const defaultFormationImage = "/images/images__2_-removebg-preview.png";

const isValidImage = (src) => {
  if (!src || typeof src !== "string") return false;
  return !src.includes("placeholder") && !src.includes("unavailable") && src.length > 10;
};

const Card = ({ formation }) => {
  const [showModal, setShowModal] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getSituationColor = (status) => {
    switch (status) {
      case "upcoming":
        return "#2563eb";
      case "ongoing":
        return "#16a34a";
      case "completed":
        return "#0f766e";
      case "cancelled":
        return "#7c3aed";
      default:
        return "#334155";
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  const HeaderColor =
    formation.title === "php"
      ? "#d946ef"
      : formation.title === "Python"
      ? "#9333ea"
      : formation.title === "Html"
      ? "#ea580c"
      : formation.title === "Java"
      ? "#f59e0b"
      : "#0f172a";

  const trainerId = formation?.InstructorId?._id || formation?.InstructorId;
  const { data } = useFetchTrainer(trainerId);
  const instructorName = data?.lastName || formation?.InstructorId?.name || "Formateur";
  const instructorProfile = data?.profilePicture || formation?.InstructorId?.profilePicture;
  const enrolledCount = formation?.enrolledSeats?.length ?? 0;
  const maxSeats = formation?.maxSeats ?? 0;

  const handleClick = (e) => {
    if (maxSeats > 0 && enrolledCount >= maxSeats) {
      e.preventDefault();
      setShowModal(true);
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  return (
    <>
      <Link
        className="formation-card-link"
        to={`/SkillShareHub/Formation/${formation._id}`}
        onClick={handleClick}
      >
        <div className="formation-card" style={{ borderLeft: `5px solid ${HeaderColor}` }}>
          <div className="formation-card-top">
            <div className="formation-card-icon">
              <img
                src={imageError || !isValidImage(formation.coverImage) ? defaultFormationImage : formation.coverImage}
                alt={formation.title}
                onError={() => setImageError(true)}
              />
            </div>
            <div className="formation-card-main">
              <span className="formation-card-badge">{formation.category || "Formation"}</span>
              <h3 className="formation-card-title">{formation.title}</h3>
              <p className="formation-card-description">{formation.description}</p>
            </div>
          </div>

          <div className="formation-card-meta-row">
            <div className="formation-card-members">
              <img src={UserIcon} alt="User Icon" />
              <span>{enrolledCount} / {maxSeats}</span>
            </div>
            <div className="formation-card-status" style={{ background: getSituationColor(formation.status) }}>
              {formation.status || "N/A"}
            </div>
          </div>

          <div className="formation-card-footer">
            <div className="formation-card-author">
              <GetProfilePicture data={{ ...data, profilePicture: instructorProfile }} className="author-avatar" />
              <div>
                <span className="author-name">{instructorName}</span>
                <p className="author-date">Publiée le {formatDate(formation.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </Link>
      {showModal && <CourseFullModal closeModal={closeModal} />}
    </>
  );
};

const CourseFullModal = ({ closeModal }) => {
  return (
    <>
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="image-container">
            <img
              src={unavailableFile}
              alt="Course Full"
              className="modal-image"
            />
          </div>
          <h2 className="modal-title">Course Full</h2>
          <p className="modal-message">
            Unfortunately, there are no more available seats for this course.
          </p>
          <button className="close-button" onClick={closeModal}>
            Close
          </button>
        </div>
      </div>
    </>
  );
};

const Formation = () => {
  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const isMediumScreen = useMediaQuery("(max-width: 1024px)");
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  
  const token = localStorage.getItem("token");

  const categories = ["all", "Programming", "Web Development", "Data Science", "Mobile"];
  const levels = ["all", "Beginner", "Intermediate", "Advanced"];

  const fetchFormations = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/formations/GetAllFormations",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setFormations(response.data);
      setFilteredFormations(response.data);
    } catch (error) {
      setError("Erreur de chargement des formations");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (search, category, level, sort) => {
    let result = formations;

    if (search) {
      result = result.filter(f =>
        f.title.toLowerCase().includes(search.toLowerCase()) ||
        f.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category !== "all") {
      result = result.filter(f => f.category === category);
    }

    if (sort === "newest") {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === "popular") {
      result.sort((a, b) => b.enrolledSeats?.length - a.enrolledSeats?.length);
    } else if (sort === "available") {
      result.sort((a, b) => (b.maxSeats - b.enrolledSeats?.length) - (a.maxSeats - a.enrolledSeats?.length));
    }

    setFilteredFormations(result);
  };

  useEffect(() => {
    fetchFormations();
  }, []);

  useEffect(() => {
    applyFilters(searchTerm, selectedCategory, selectedLevel, sortBy);
  }, [searchTerm, selectedCategory, selectedLevel, sortBy, formations]);

  return (
    <div className="formation-page-container">
      <div className="formation-header">
        <h1>Formations</h1>
        <p>Discover and explore our curated learning paths</p>
      </div>

      <div className="formation-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search formations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filters-group">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="available">Most Available</option>
          </select>
        </div>
      </div>

      <div
        className="formation-grid"
        style={{
          alignItems: filteredFormations.length === 0 ? "center" : "start",
          minHeight: filteredFormations.length === 0 ? "60vh" : "auto",
        }}
      >
        {filteredFormations.length === 0 ? (
          <div className="FormationPage-empty-state-container" style={{ gridColumn: "1 / -1" }}>
            <img 
              src={unavailableFile} 
              alt="No formations available"
              className="FormationPage-empty-state-image"
            />
            <h2 className="FormationPage-empty-state-title">No Formations Found</h2>
            <p className="FormationPage-empty-state-message">
              Try adjusting your filters or search criteria
            </p>
          </div>
        ) : (
          <>
            {filteredFormations.map((formation, index) => (
              <Card key={index} formation={formation} />
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default Formation;
