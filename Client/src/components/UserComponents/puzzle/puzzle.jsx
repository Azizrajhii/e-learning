import { Link } from "react-router-dom";
import { ArrowRight, Brain, HelpCircle, Puzzle as PuzzleIcon, Search, Timer } from "lucide-react";
import "./puzzle.css";
import "../Formation/Formation.css";
import "../Formation/FormationCatalog.css";
import { useState, useEffect } from "react";
import axios from "axios";
import useFetchTrainer from "./../utils/useFetchTrainer.jsx";
import unavailableFile from "./../images/unavailableFile.png";

const defaultPuzzleImage = "/images/images__2_-removebg-preview.png";

const isValidImage = (src) => {
  if (!src || typeof src !== "string") return false;
  return !src.includes("placeholder") && !src.includes("unavailable") && src.length > 10;
};

const Card = ({ Puzzle }) => {
  const [showModal, setShowModal] = useState(false);
  const [imageError, setImageError] = useState(false);


  const getSituationColor = (status) => {
    switch (status) {
      case "upcoming":
        return "blue";
      case "ongoing":
        return "green";
      case "completed":
        return "red";
      case "cancelled":
        return "purple";
      default:
        return "black";
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  const HeaderColor =
    Puzzle.title === "php"
      ? "red"
      : Puzzle.title === "Python"
      ? "rgb(195, 0, 255)"
      : Puzzle.title === "Html"
      ? "rgb(158, 117, 41)"
      : Puzzle.title === "Java"
      ? "orange"
      : "black";

  const { data, loading, error } = useFetchTrainer(Puzzle.InstructorId);
  
  const handleClick = (e) => {
    if (Puzzle.enrolledSeats === Puzzle.maxSeats) {
      e.preventDefault();
      setShowModal(true); // Afficher le modal si le nombre de places est atteint
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const hasCover = !imageError && isValidImage(Puzzle.coverImage);

  return (
    <>
      <Link
        to={`/SkillShareHub/questionnaires/${encodeURIComponent(Puzzle.title)}`}
        onClick={handleClick}
        className="fc-card pz-card"
      >
        <div className="fc-card-cover">
          <img
            src={hasCover ? Puzzle.coverImage : defaultPuzzleImage}
            alt={Puzzle.title}
            className={hasCover ? "" : "fc-cover-fallback"}
            onError={() => setImageError(true)}
          />
          <span className="fc-card-category">{Puzzle.category || "Quiz"}</span>
        </div>
        <div className="fc-card-body">
          <h3 className="fc-card-title">{Puzzle.title}</h3>
          <p className="pz-meta">
            <HelpCircle size={15} /> 5 questions · <Timer size={15} /> ~3 min
          </p>
        </div>
        <div className="fc-card-footer pz-footer">
          <span className="pz-cta">
            <Brain size={17} /> Take the quiz
          </span>
          <span className="fc-card-arrow">
            <ArrowRight size={18} />
          </span>
        </div>
      </Link>
      {showModal && <CourseFullModal closeModal={closeModal} />}
    </>
  );
};

const Puzzle = () => {
  const [Puzzles, setPuzzles] = useState([]);
  const [filteredPuzzles, setFilteredPuzzles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const categories = ["all", ...new Set(Puzzles.map((p) => p.category).filter(Boolean))];

  const fetchPuzzles = async () => {
    try {
      const response = await axios.get("/api/Formations/all");
      setPuzzles(response.data);
      setFilteredPuzzles(response.data);
    } catch (error) {
      setError("Erreur de chargement des Puzzles");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (search, category, sort) => {
    let result = [...Puzzles];

    if (search) {
      result = result.filter(p =>
        p.title?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category !== "all") {
      result = result.filter(p => p.category === category);
    }

    if (sort === "newest") {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === "popular") {
      result.sort((a, b) => b.enrolledSeats?.length - a.enrolledSeats?.length);
    }

    setFilteredPuzzles(result);
  };

  useEffect(() => {
    fetchPuzzles();
  }, []);

  useEffect(() => {
    applyFilters(searchTerm, selectedCategory, sortBy);
  }, [searchTerm, selectedCategory, sortBy, Puzzles]);

  return (
    <div className="fc-page">
      <header className="fc-hero pz-hero">
        <div>
          <span className="fc-hero-eyebrow">
            <PuzzleIcon size={16} /> Quizzes &amp; puzzles
          </span>
          <h1>Test what you know</h1>
          <p>Short quizzes for every course. Five questions, instant feedback, no pressure.</p>
        </div>
        <div className="fc-hero-count">
          <strong>{Puzzles.length}</strong>
          <span>quizzes available</span>
        </div>
      </header>

      <div className="fc-toolbar">
        <div className="fc-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search quizzes..."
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
      ) : filteredPuzzles.length === 0 ? (
        <div className="FormationPage-empty-state-container">
          <span className="pz-empty-icon">
            <PuzzleIcon size={36} />
          </span>
          <h2 className="FormationPage-empty-state-title">{error || "No quizzes found"}</h2>
          <p className="FormationPage-empty-state-message">
            Try another search or category.
          </p>
        </div>
      ) : (
        <div className="fc-grid">
          {filteredPuzzles.map((puzzle) => (
            <Card key={puzzle._id} Puzzle={puzzle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Puzzle;
