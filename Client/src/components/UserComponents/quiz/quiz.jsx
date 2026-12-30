import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import QuizRunner from "./QuizRunner.jsx";
import "./QuizRunner.css";

const Quiz = () => {
  // Récupération des paramètres (LessonId et FormationId)
  const location = useLocation();
  const { LessonId, FormationId } = location.state || {};

  const [quizData, setQuizData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");
  const backTo = FormationId ? `/SkillShareHub/Formation/${FormationId}` : "/SkillShareHub/Formations";

  // Chargement du quiz généré pour la leçon
  useEffect(() => {
    setLoading(true);
    fetch(`/api/quiz/generer-quiz/${LessonId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: LessonId }),
    })
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data ?? data?.quiz;
        if (!Array.isArray(list)) {
          console.error("Format de données inattendu :", data);
          setError("We couldn't load this quiz.");
          return;
        }
        setQuizData(
          list.map((q) => ({ text: q.question, options: q.options, reponse: q.reponse }))
        );
      })
      .catch((err) => {
        console.error("Erreur lors du chargement du quiz :", err);
        setError("We couldn't load this quiz.");
      })
      .finally(() => setLoading(false));
  }, [LessonId]);

  // Sauvegarde de la note et mise à jour de la progression
  const saveQuizResults = useCallback(
    async (score, totalQuestions) => {
      try {
        const note = Math.round((score / totalQuestions) * 100);
        const response = await fetch("/api/progress/mark-complete", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ note, formationId: FormationId, lessonId: LessonId }),
        });
        if (!response.ok) throw new Error("Échec de la mise à jour de la progression");
      } catch (err) {
        console.error("Erreur lors de la sauvegarde :", err);
        setError("Your score couldn't be saved. Please try again later.");
      }
    },
    [token, FormationId, LessonId]
  );

  if (loading) {
    return (
      <div className="qz-page">
        <div className="qz-card qz-state">
          <div className="qz-spinner" />
          <p className="qz-muted">Preparing your exam questions…</p>
        </div>
      </div>
    );
  }

  if (!quizData.length) {
    return (
      <div className="qz-page">
        <div className="qz-card qz-state">
          <span className="qz-empty-icon">
            <Sparkles size={30} />
          </span>
          <h2>{error || "No questions available"}</h2>
          <Link to={backTo} className="qz-btn qz-btn-ghost">
            <ArrowLeft size={18} /> Back to course
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {error && <p className="qz-page qz-ko">{error}</p>}
      <QuizRunner
        title="Lesson exam"
        subtitle="Test what you learned"
        questions={quizData}
        onFinish={saveQuizResults}
        backTo={backTo}
        backLabel="Back to course"
        allowRetry={false}
      />
    </>
  );
};

export default Quiz;
