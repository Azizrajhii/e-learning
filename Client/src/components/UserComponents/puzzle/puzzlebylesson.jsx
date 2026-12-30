import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Puzzle } from "lucide-react";
import QuizRunner from "../quiz/QuizRunner.jsx";
import "../quiz/QuizRunner.css";

const Puzzlebylesson = () => {
  const { name } = useParams();
  const [quizData, setQuizData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Charger les questions du quiz par nom
  useEffect(() => {
    setLoading(true);
    fetch(`/api/questionnaire/getQuestionnaire/${encodeURIComponent(name)}`)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data ?? data?.quiz ?? [];
        if (!Array.isArray(list)) console.error("Format de données inattendu :", data);
        setQuizData(
          (Array.isArray(list) ? list : []).map((q) => ({
            text: q.text,
            options: q.options,
            reponse: q.reponse,
          }))
        );
      })
      .catch((err) => console.error("Erreur lors du chargement du quiz :", err))
      .finally(() => setLoading(false));
  }, [name]);

  if (loading) {
    return (
      <div className="qz-page">
        <div className="qz-card qz-state">
          <div className="qz-spinner" />
          <p className="qz-muted">Loading quiz…</p>
        </div>
      </div>
    );
  }

  if (!quizData.length) {
    return (
      <div className="qz-page">
        <div className="qz-card qz-state">
          <span className="qz-empty-icon">
            <Puzzle size={32} />
          </span>
          <h2>No questions yet</h2>
          <p className="qz-muted">The quiz for “{name}” doesn&apos;t have any questions yet.</p>
          <Link to="/SkillShareHub/Puzzle" className="qz-btn qz-btn-ghost">
            <ArrowLeft size={18} /> All quizzes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <QuizRunner
      title={name}
      subtitle="Course quiz"
      questions={quizData}
      backTo="/SkillShareHub/Puzzle"
      backLabel="All quizzes"
    />
  );
};

export default Puzzlebylesson;
