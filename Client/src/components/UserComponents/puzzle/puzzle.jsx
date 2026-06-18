import { Link } from "react-router-dom";
import { Box, useMediaQuery } from "@mui/material";
import "./Puzzle.css";
import UserIcon from "../images/UserIcon.png";
import { useState, useEffect } from "react";
import axios from "axios";
import useFetchTrainer from "./../utils/useFetchTrainer.jsx";
import GetProfilePicture from "./../utils/GetProfilePicture.jsx";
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

  return (
    <>
      <Link to={`/SkillShareHub/questionnaires/${Puzzle.title}`} onClick={handleClick}>
        <Box className="Puzzle-card-container">
        <Box
            className="Puzzle-card-header"
            style={{ background: HeaderColor }}
          >
            <img 
              src={imageError || !isValidImage(Puzzle.coverImage) ? defaultPuzzleImage : `/src/components/UserComponents/images/${Puzzle.coverImage}`} 
              alt={Puzzle.title}
              onError={() => setImageError(true)}
            />
          </Box>
          <Box className="Puzzle-card-content">
            <Box className="Puzzle-card-Title">
              <p>{Puzzle.title}</p>
                
                
            </Box>
  
          </Box>
        </Box>
      </Link>
      {showModal && <CourseFullModal closeModal={closeModal} />}
    </>
  );
};



const Puzzle = () => {
  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const isMediumScreen = useMediaQuery("(max-width: 1024px)");
  const [Puzzles, setPuzzles] = useState([]);
  const [filteredPuzzles, setFilteredPuzzles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const categories = ["all", "Programming", "Logic", "Math", "Problem Solving"];

  const fetchPuzzles = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/Formations/all");
      setPuzzles(response.data);
      setFilteredPuzzles(response.data);
    } catch (error) {
      setError("Erreur de chargement des Puzzles");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (search, category, sort) => {
    let result = Puzzles;

    if (search) {
      result = result.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase())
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
    <div className="puzzle-page-container">
      <div className="puzzle-header">
        <h1>Puzzles & Challenges</h1>
        <p>Test your skills with challenging puzzles and coding problems</p>
      </div>

      <div className="puzzle-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search puzzles..."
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
          </select>
        </div>
      </div>

      <Box
        sx={{
          padding: isSmallScreen ? "20px" : isMediumScreen ? "30px 40px" : "30px 40px",
          display: "grid",
          gridTemplateColumns: isSmallScreen ? "1fr" : isMediumScreen ? "repeat(2, 1fr)" : "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "28px",
          alignItems: filteredPuzzles.length === 0 ? "center" : "start",
          minHeight: filteredPuzzles.length === 0 ? "60vh" : "auto",
        }}
      >
        {filteredPuzzles.length === 0 ? (
          <div className="Puzzle-empty-state-container" style={{ gridColumn: "1 / -1" }}>
            <h2 className="Puzzle-empty-state-title">No Puzzles Found</h2>
            <p className="Puzzle-empty-state-message">
              Try adjusting your filters or search criteria
            </p>
          </div>
        ) : (
          <>
            {filteredPuzzles.map((Puzzle, index) => (
              <Card key={index} Puzzle={Puzzle} />
            ))}
          </>
        )}
      </Box>
    </div>
  );
};

export default Puzzle;
