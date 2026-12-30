import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Search, Users } from "lucide-react";
import "./Formation.css";
import "./FormationCatalog.css";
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
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString("en-GB", options);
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
  const instructorName =
    [data?.name, data?.lastName].filter(Boolean).join(" ") || formation?.InstructorId?.name || "Trainer";
  const instructorProfile = data?.profilePicture || formation?.InstructorId?.profilePicture;
  const enrolledCount = formation?.enrolledSeats?.length ?? 0;
  const maxSeats = formation?.maxSeats ?? 0;

  const hasCover = !imageError && isValidImage(formation.coverImage);
  const isFull = maxSeats > 0 && enrolledCount >= maxSeats;
  const seatsPercent = maxSeats > 0 ? Math.min(100, Math.round((enrolledCount / maxSeats) * 100)) : 0;

  const handleClick = (e) => {
    if (isFull) {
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
        className="fc-card"
        to={`/SkillShareHub/Formation/${formation._id}`}
        onClick={handleClick}
      >
        <div className="fc-card-cover" style={{ "--fc-tint": HeaderColor }}>
          <img
            src={hasCover ? formation.coverImage : defaultFormationImage}
            alt={formation.title}
            className={hasCover ? "" : "fc-cover-fallback"}
            onError={() => setImageError(true)}
          />
          <span className="fc-card-category">{formation.category || "Formation"}</span>
          <span className="fc-card-status" style={{ background: getSituationColor(formation.status) }}>
            {formation.status || "N/A"}
          </span>
        </div>

        <div className="fc-card-body">
          <h3 className="fc-card-title">{formation.title}</h3>
          <p className="fc-card-description">{formation.description}</p>

          <div className="fc-seats">
            <div className="fc-seats-label">
              <span>
                <Users size={15} /> {enrolledCount} / {maxSeats} {isFull ? "· Full" : "seats"}
              </span>
              <span>{seatsPercent}%</span>
            </div>
            <div className="fc-seats-bar">
              <span style={{ width: `${seatsPercent}%` }} className={isFull ? "full" : ""} />
            </div>
          </div>
        </div>

        <div className="fc-card-footer">
          <GetProfilePicture data={{ ...data, profilePicture: instructorProfile }} className="fc-avatar" />
          <div className="fc-author">
            <span className="fc-author-name">{instructorName}</span>
            <span className="fc-author-date">Published {formatDate(formation.createdAt)}</span>
          </div>
          <span className="fc-card-arrow">
            <ArrowRight size={18} />
          </span>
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
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  
  const token = localStorage.getItem("token");

  const categories = ["all", ...new Set(formations.map((f) => f.category).filter(Boolean))];

  const fetchFormations = async () => {
    try {
      const response = await axios.get(
        "/api/formations/GetAllFormations",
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

  const applyFilters = (search, category, sort) => {
    let result = [...formations];

    if (search) {
      result = result.filter(f =>
        f.title?.toLowerCase().includes(search.toLowerCase()) ||
        f.description?.toLowerCase().includes(search.toLowerCase())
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
    applyFilters(searchTerm, selectedCategory, sortBy);
  }, [searchTerm, selectedCategory, sortBy, formations]);

  return (
    <div className="fc-page">
      <header className="fc-hero">
        <div>
          <span className="fc-hero-eyebrow">
            <BookOpen size={16} /> Course catalog
          </span>
          <h1>Find your next skill</h1>
          <p>Discover and explore our curated learning paths, built by expert trainers.</p>
        </div>
        <div className="fc-hero-count">
          <strong>{formations.length}</strong>
          <span>courses available</span>
        </div>
      </header>

      <div className="fc-toolbar">
        <div className="fc-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search formations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="fc-select"
        >
          <option value="newest">Newest First</option>
          <option value="popular">Most Popular</option>
          <option value="available">Most Available</option>
        </select>
      </div>

      {categories.length > 1 && (
        <div className="fc-chips">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`fc-chip ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === "all" ? "All Categories" : cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="fc-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="fc-card fc-skeleton" />
          ))}
        </div>
      ) : filteredFormations.length === 0 ? (
        <div className="FormationPage-empty-state-container">
          <img
            src={unavailableFile}
            alt="No formations available"
            className="FormationPage-empty-state-image"
          />
          <h2 className="FormationPage-empty-state-title">{error || "No Formations Found"}</h2>
          <p className="FormationPage-empty-state-message">
            Try adjusting your filters or search criteria
          </p>
        </div>
      ) : (
        <div className="fc-grid">
          {filteredFormations.map((formation) => (
            <Card key={formation._id} formation={formation} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Formation;
