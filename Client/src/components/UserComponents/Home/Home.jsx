import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  GraduationCap,
  MessagesSquare,
  Puzzle,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import "./Home.css";
import headerImage from "./../images/HomePageImage.png";
import useFetchUser from "./../utils/useFetchUser.jsx";

const defaultFormationImage = "/images/images__2_-removebg-preview.png";

const FEATURES = [
  { key: "courses", icon: BookOpen, color: "primary", to: "/SkillShareHub/Formations" },
  { key: "puzzles", icon: Puzzle, color: "accent", to: "/SkillShareHub/Puzzle" },
  { key: "community", icon: MessagesSquare, color: "info", to: "/SkillShareHub/FAQ" },
  { key: "events", icon: CalendarDays, color: "pink", to: "/SkillShareHub/Calendar" },
];

function Home() {
  const { t } = useTranslation();
  const { data: user } = useFetchUser();

  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    instructors: 0,
  });
  const [formations, setFormations] = useState([]);
  const [myCourses, setMyCourses] = useState([]);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const statsRes = await axios.get("/api/home");
        setStats(statsRes.data);
      } catch (err) {
        console.error("Error fetching home data:", err);
      }
    };

    const fetchFormations = async () => {
      try {
        const response = await axios.get(
          "/api/formations/GetAllFormations",
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
        setFormations(response.data);
      } catch (err) {
        console.error("Error fetching formations:", err);
      }
    };

    fetchHomeData();
    fetchFormations();
  }, []);

  // userId est peuplé par l'API profil ({ _id, email })
  const currentUserId = user?.userId?._id ?? user?.userId;

  // Formations suivies par l'utilisateur + sa progression dans chacune
  useEffect(() => {
    if (!currentUserId || formations.length === 0) return;

    const enrolled = formations.filter((f) =>
      f.enrolledSeats?.some((seat) => String(seat.userId) === String(currentUserId))
    );

    const fetchProgress = async () => {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      const withProgress = await Promise.all(
        enrolled.map(async (formation) => {
          try {
            const res = await axios.get(
              `/api/progress/${formation._id}`,
              { headers }
            );
            return { formation, completed: res.data };
          } catch {
            return { formation, completed: [] };
          }
        })
      );
      setMyCourses(withProgress);
    };

    fetchProgress();
  }, [currentUserId, formations]);

  const popularFormations = [...formations]
    .sort((a, b) => (b.enrolledSeats?.length ?? 0) - (a.enrolledSeats?.length ?? 0))
    .slice(0, 4);

  const coursesInProgress = myCourses
    .map(({ formation, completed }) => {
      const total = formation.lessons?.length || 0;
      const done = Math.min(completed.length, total);
      return { formation, done, total, percent: total ? Math.round((done / total) * 100) : 0 };
    })
    .sort((a, b) => (a.percent === 100) - (b.percent === 100) || b.percent - a.percent);

  const allNotes = myCourses.flatMap(({ completed }) => completed.map((c) => c.note || 0));
  const lessonsDone = allNotes.length;
  const averageScore = lessonsDone
    ? Math.round(allNotes.reduce((sum, note) => sum + note, 0) / lessonsDone)
    : 0;
  const coursesCompleted = coursesInProgress.filter((c) => c.percent === 100).length;

  const statItems = [
    { icon: BookOpen, value: stats.courses, label: t("Home.availableCourses"), color: "primary" },
    { icon: Users, value: stats.students, label: t("Home.students"), color: "info" },
    { icon: GraduationCap, value: stats.instructors, label: t("Home.expertInstructors"), color: "accent" },
  ];

  return (
    <div className="hm-page">
      {/* Hero Section */}
      <section className="hm-hero">
        <div className="hm-hero-content">
          <span className="hm-eyebrow">
            <Sparkles size={16} />
            {user?.name
              ? t("Home.welcomeBack", { name: user.name })
              : t("Home.welcome")}
          </span>
          <h1 className="hm-title">
            {t("Home.title")}
          </h1>
          <p className="hm-subtitle">{t("Home.subtitle")}</p>

          <div className="hm-actions">
            <Link to="/SkillShareHub/Formations" className="hm-btn hm-btn-primary">
              {t("Home.startNow")}
              <ArrowRight size={18} />
            </Link>
            <Link to="/SkillShareHub/Puzzle" className="hm-btn hm-btn-ghost">
              <Puzzle size={18} />
              {t("Home.practice")}
            </Link>
          </div>

          <div className="hm-stats">
            {statItems.map(({ icon: Icon, value, label, color }) => (
              <div className="hm-stat" key={label}>
                <span className={`hm-icon-tile hm-${color}`}>
                  <Icon size={20} />
                </span>
                <div>
                  <span className="hm-stat-number">{value}</span>
                  <span className="hm-stat-label">{label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hm-hero-visual">
          <div className="hm-hero-blob" />
          <div className="hm-hero-card">
            <img src={headerImage} alt={t("Home.heroImageAlt")} />
          </div>
          <div className="hm-float hm-float-top">
            <span className="hm-icon-tile hm-success">
              <Trophy size={18} />
            </span>
            <div>
              <strong>
                {lessonsDone
                  ? t("Home.floatLessons", { count: lessonsDone })
                  : t("Home.floatQuizTitle")}
              </strong>
              <span>
                {lessonsDone
                  ? t("Home.floatAverage", { score: averageScore })
                  : t("Home.floatQuizText")}
              </span>
            </div>
          </div>
          <div className="hm-float hm-float-bottom">
            <span className="hm-icon-tile hm-accent">
              <Award size={18} />
            </span>
            <div>
              <strong>
                {coursesCompleted
                  ? t("Home.floatCertificates", { count: coursesCompleted })
                  : t("Home.floatCertTitle")}
              </strong>
              <span>
                {coursesCompleted
                  ? t("Home.floatCertReady")
                  : t("Home.floatCertText")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Continue learning */}
      {coursesInProgress.length > 0 && (
        <section className="hm-section">
          <div className="hm-section-head hm-section-head-row">
            <div>
              <h2>{t("Home.continueTitle")}</h2>
              <p>{t("Home.continueSubtitle")}</p>
            </div>
          </div>
          <div className="hm-progress-list">
            {coursesInProgress.map(({ formation, done, total, percent }) => (
              <Link
                to={`/SkillShareHub/Formation/${formation._id}`}
                className="hm-progress-card"
                key={formation._id}
              >
                <img
                  src={formation.coverImage || defaultFormationImage}
                  alt=""
                  className="hm-progress-thumb"
                />
                <div className="hm-progress-body">
                  <span className="hm-progress-category">{formation.category}</span>
                  <h3>{formation.title}</h3>
                  <div className="hm-progress-bar">
                    <span
                      style={{ width: `${percent}%` }}
                      className={percent === 100 ? "done" : ""}
                    />
                  </div>
                  <span className="hm-progress-meta">
                    {t("Home.lessonsProgress", { done, total })} · {percent}%
                  </span>
                </div>
                <span className={`hm-progress-action ${percent === 100 ? "done" : ""}`}>
                  {percent === 100 ? <Award size={18} /> : <ArrowRight size={18} />}
                  {percent === 100 ? t("Home.review") : t("Home.continue")}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Ways to learn */}
      <section className="hm-section">
        <div className="hm-section-head">
          <h2>{t("Home.featuresTitle")}</h2>
          <p>{t("Home.featuresSubtitle")}</p>
        </div>
        <div className="hm-features">
          {FEATURES.map(({ key, icon: Icon, color, to }) => (
            <Link to={to} className="hm-feature" key={key}>
              <span className={`hm-icon-tile hm-icon-lg hm-${color}`}>
                <Icon size={26} />
              </span>
              <h3>{t(`Home.features.${key}.title`)}</h3>
              <p>{t(`Home.features.${key}.text`)}</p>
              <span className="hm-feature-link">
                {t("Home.go")} <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular courses */}
      {popularFormations.length > 0 && (
        <section className="hm-section">
          <div className="hm-section-head hm-section-head-row">
            <div>
              <h2>{t("Home.popularTitle")}</h2>
              <p>{t("Home.popularSubtitle")}</p>
            </div>
            <Link to="/SkillShareHub/Formations" className="hm-see-all">
              {t("Home.seeAll")} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hm-courses">
            {popularFormations.map((formation) => {
              const enrolled = formation.enrolledSeats?.length ?? 0;
              return (
                <Link
                  to={`/SkillShareHub/Formation/${formation._id}`}
                  className="hm-course"
                  key={formation._id}
                >
                  <div className="hm-course-cover">
                    <img
                      src={formation.coverImage || defaultFormationImage}
                      alt={formation.title}
                      className={formation.coverImage ? "" : "hm-cover-fallback"}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = defaultFormationImage;
                        e.currentTarget.className = "hm-cover-fallback";
                      }}
                    />
                    {formation.category && (
                      <span className="hm-course-chip">{formation.category}</span>
                    )}
                  </div>
                  <div className="hm-course-body">
                    <h3>{formation.title}</h3>
                    <p>{formation.description}</p>
                    <span className="hm-course-meta">
                      <Users size={15} />
                      {t("Home.learners", { count: enrolled })}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Call to action */}
      <section className="hm-cta">
        <div>
          <h2>{t("Home.ctaTitle")}</h2>
          <p>{t("Home.ctaText")}</p>
        </div>
        <Link to="/SkillShareHub/Formations" className="hm-btn hm-btn-light">
          {t("Home.exploreCourses")}
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}

export default Home;
