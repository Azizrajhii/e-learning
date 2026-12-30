import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import "./FormationDetails.css";
import "./LessonContainer.css";
import "./CongratulationsModal.css";
import "./FormationDetailsPage.css";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Lock,
  PlayCircle,
  Star,
  Users,
} from "lucide-react";
import axios from "axios";
import useFetchTrainer from "./../utils/useFetchTrainer.jsx";
import GetProfilePicture from "./../utils/GetProfilePicture.jsx";
import LessonIcon from "./../images/LessonIcon.png";
import confetti from "canvas-confetti";
import { useTranslation } from "react-i18next";
import learning from "./../images/learning.png";



const CongratulationsModal = ({ onClose }) => {
  const { t, i18n } = useTranslation();
  const { FormationId } = useParams();
  const [averageScore, setAverageScore] = useState(0);

  const fetchMyProgress = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await axios.get(
        `/api/progress/fetchUserProgress/${FormationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log(response.data)
      setAverageScore(Math.round(response.data.average));
      if (response.data.average < 50) {
        return;
      } else {
        const response = await axios.post(
          `/api/progress/certificates/generate/${FormationId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        console.log(response.data);
      }

    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    fetchMyProgress();
  }, []);

  useEffect(() => {
    if (averageScore >= 50) {
      const duration = 3 * 5000;
      const animationEnd = Date.now() + duration;
      const defaults = {
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        zIndex: 9999,
      };

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
          clearInterval(interval);
          return;
        }

        confetti(
          Object.assign({}, defaults, {
            particleCount: 60,
            origin: { x: Math.random(), y: Math.random() - 0.2 },
          })
        );
      }, 250);

      return () => clearInterval(interval);
    }
  }, [averageScore]);

  const isHighScore = averageScore >= 50;

  return (
    <motion.div
      className="unique-congrats-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="unique-congrats-modal"
        initial={{ scale: 0.8, y: 50, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <div className="unique-congrats-modal-content">
          {isHighScore ? (
            <>
              <div className="unique-congrats-modal-trophy-icon">
                <span>🎉</span>
              </div>
              <h2>{t("FormationDetails.amazingAchievement")}</h2>
              <p className="unique-congrats-modal-subtitle">
                {t("FormationDetails.masteredLessons")}
              </p>
            </>
          ) : (
            <>
              <div className="unique-congrats-modal-trophy-icon">
                <span>💪</span>
              </div>
              <h2>{t("FormationDetails.keepGoing") || "Keep Going!"}</h2>
              <p className="unique-congrats-modal-subtitle">
                {t("FormationDetails.youreMakingProgress") || "You're making progress! Every step counts."}
              </p>
            </>
          )}

          <div className="unique-congrats-modal-score-display">
            <div className="unique-congrats-modal-score-circle">
              <span>{averageScore}</span>
              <div className="unique-congrats-modal-score-label">
                {t("FormationDetails.average")}
              </div>
            </div>
            <div className="unique-congrats-modal-score-description">
              {isHighScore ? (
                <>
                  <p>{t("FormationDetails.dedicationPaidOff")}</p>
                  <p>{t("FormationDetails.keepUpGreatWork")}</p>
                </>
              ) : (
                <>
                  <p>{t("FormationDetails.learningIsProcess") || "Learning is a process - you're on the right track!"}</p>
                  <p>{t("FormationDetails.nextTimeBetter") || "With more practice, you'll do even better next time."}</p>
                </>
              )}
            </div>
          </div>

          {isHighScore && (
            <div className="unique-congrats-modal-stars">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="unique-congrats-modal-star"
                  style={{
                    animationDelay: `${i * 0.2}s`,
                  }}
                >
                  ★
                </div>
              ))}
            </div>
          )}

          <button
            className="unique-congrats-modal-close-button"
            onClick={onClose}
          >
            {t("FormationDetails.continueLearning")}
            <svg viewBox="0 0 24 24">
              <path d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z" />
            </svg>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
const LessonContainer = ({
  Lesson,
  index,
  FormationId,
  onAccountCompleted,
  allLessons,
}) => {
  const { t, i18n } = useTranslation();
  const [theme, setTheme] = useState(
    localStorage.getItem("theme-mode") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [showDescription, setShowDescription] = useState(false);
  const [LessonPassed, setLessonPassed] = useState(false);
  const [examNote, setExamNote] = useState(0);
  const [isLocked, setIsLocked] = useState(index > 0);

  const fetchCompletedLessons = async () => {
    try {
      const res = await axios.get(
        `/api/progress/${FormationId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setCompletedLessons(res.data);
      onAccountCompleted(res.data?.length);
      if (index > 0) {
        const previousLesson = allLessons[index - 1];
        const isPreviousCompleted = res.data.some(
          (completedLesson) => completedLesson.LessonId === previousLesson._id
        );
        setIsLocked(!isPreviousCompleted);
      } else {
        setIsLocked(false); // First lesson is never locked
      }
    } catch (err) {
      console.error("Error fetching completed lessons:", err);
    }
  };

  const checkIfThisLessonCompleted = () => {
    completedLessons.forEach((completedLesson) => {
      if (completedLesson.LessonId === Lesson._id) {
        setLessonPassed(true);
        setExamNote(completedLesson.note);
      }
    });
  };

  const toggleDescription = () => {
    setShowDescription(!showDescription);
  };

  const calculTotalRating = (ratingTab) => {
    if (!ratingTab || ratingTab.length === 0) return 0;
    let ratingMoy = 0;
    ratingTab.forEach((rating) => {
      ratingMoy += rating.value;
    });
    return ratingMoy / ratingTab.length;
  };

  const scoreLevel = (note) => {
    if (note >= 90) return "excellent";
    if (note >= 70) return "good";
    if (note >= 50) return "pass";
    return "low";
  };

  useEffect(() => {
    fetchCompletedLessons();
  }, [FormationId]);

  useEffect(() => {
    checkIfThisLessonCompleted();
  }, [completedLessons, Lesson]);

  const rating = calculTotalRating(Lesson.rating);
  const state = LessonPassed ? "done" : isLocked ? "locked" : "open";

  return (
    <motion.div
      className={`fd-lesson fd-lesson-${state}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <div className="fd-lesson-index">
        {LessonPassed ? <CheckCircle2 size={22} /> : isLocked ? <Lock size={18} /> : index + 1}
      </div>

      <div className="fd-lesson-main">
        <h3 className="fd-lesson-title">{Lesson.title}</h3>
        <div className="fd-lesson-meta">
          <span>
            <Clock size={14} /> {Lesson.duration} {t("FormationDetails.hours")}
          </span>
          <span>
            <Star size={14} className="fd-star" /> {rating ? rating.toFixed(1) : "–"}
            <small>
              ({Lesson?.rating?.length ?? 0} {t("FormationDetails.reviews")})
            </small>
          </span>
        </div>

        {showDescription && (
          <motion.p
            className="fd-lesson-description"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.15 }}
          >
            {Lesson.description}
          </motion.p>
        )}
      </div>

      <div className="fd-lesson-actions">
        {LessonPassed && (
          <span className={`fd-score fd-score-${scoreLevel(examNote)}`} title="Quiz score">
            <Award size={15} /> {examNote}/100
          </span>
        )}

        {!LessonPassed &&
          (isLocked ? (
            <span className="fd-btn fd-btn-locked">
              <Lock size={15} /> {t("FormationDetails.locked")}
            </span>
          ) : (
            <Link
              to={`/SkillShareHub/Formation/${FormationId}/Lesson/${Lesson._id}`}
              className="fd-btn fd-btn-primary"
            >
              <PlayCircle size={16} /> {t("FormationDetails.start")}
            </Link>
          ))}
        <button
          className={`fd-icon-btn ${showDescription ? "active" : ""}`}
          onClick={toggleDescription}
          aria-label={showDescription ? "Hide description" : "Show description"}
        >
          <ChevronDown size={18} />
        </button>
      </div>
    </motion.div>
  );
};

const MeetingSection = ({ formationId }) => {
  const { t } = useTranslation();

  // Mock data for meetings
  const mockMeetings = [
    {
      _id: "1",
      title: "Q&A Session",
      date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow (À venir)
      duration: 60,
      maxParticipants: 15,
    },
    {
      _id: "2",
      title: "Project Review",
      date: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago (En cours)
      duration: 120, // 2 hour meeting
      maxParticipants: 10,
    },
    {
      _id: "3",
      title: "Weekly Discussion",
      date: new Date(Date.now() - 86400000).toISOString(), // Yesterday (Passé)
      duration: 30,
      maxParticipants: 20,
    },
  ];

  const [meetings, setMeetings] = useState(mockMeetings);
  const [isOpen, setIsOpen] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    title: "",
    date: "",
    duration: 60,
    maxParticipants: 10,
  });

  const handleCreateMeeting = () => {
    const mockNewMeeting = {
      _id: Math.random().toString(36).substring(7),
      ...newMeeting,
    };
    setMeetings([...meetings, mockNewMeeting]);
    setIsOpen(false);
    setNewMeeting({
      title: "",
      date: "",
      duration: 60,
      maxParticipants: 10,
    });
  };

  const formatDate = (dateString) => {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getMeetingStatus = (meeting) => {
    const now = new Date();
    const startTime = new Date(meeting.date);
    const endTime = new Date(startTime.getTime() + meeting.duration * 60000);

    if (now < startTime) {
      return "upcoming";
    } else if (now >= startTime && now <= endTime) {
      return "in-progress";
    } else {
      return "completed";
    }
  };

  return (
    <section className="meeting-section">
      <div className="meeting-section-header">
        <h2>{t("MeetingSection.liveSessions")}</h2>
        <p>{t("MeetingSection.joinInteractive")}</p>
      </div>

      {isOpen && (
        <motion.div
          className="meeting-form"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <h3>{t("MeetingSection.scheduleSession")}</h3>
          <div className="form-group">
            <label>{t("MeetingSection.title")}</label>
            <input
              type="text"
              value={newMeeting.title}
              onChange={(e) =>
                setNewMeeting({ ...newMeeting, title: e.target.value })
              }
              placeholder={t("MeetingSection.titlePlaceholder")}
            />
          </div>
          <div className="form-group">
            <label>{t("MeetingSection.dateTime")}</label>
            <input
              type="datetime-local"
              value={newMeeting.date}
              onChange={(e) =>
                setNewMeeting({ ...newMeeting, date: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label>{t("MeetingSection.duration")} (minutes)</label>
            <input
              type="number"
              value={newMeeting.duration}
              onChange={(e) =>
                setNewMeeting({ ...newMeeting, duration: e.target.value })
              }
              min="30"
              max="180"
            />
          </div>
          <button
            className="meeting-submit-button"
            onClick={handleCreateMeeting}
            disabled={!newMeeting.title || !newMeeting.date}
          >
            {t("MeetingSection.createSession")}
          </button>
        </motion.div>
      )}

      <div className="meeting-cards-container">
        {meetings.length === 0 ? (
          <div className="no-meetings">
            <img
              src="https://cdn-icons-png.flaticon.com/512/4076/4076478.png"
              alt="No meetings"
            />
            <p>{t("MeetingSection.noScheduled")}</p>
          </div>
        ) : (
          meetings.map((meeting) => {
            const status = getMeetingStatus(meeting);
            return (
              <div key={meeting._id} className="meeting-card">
                <div className="meeting-status-indicator">
                  <span className={`status-dot ${status}`}></span>
                  {status === "upcoming"
                    ? t("MeetingSection.upcoming")
                    : status === "in-progress"
                      ? t("MeetingSection.inProgress")
                      : t("MeetingSection.completed")}
                </div>
                <h3>{meeting.title}</h3>
                <div className="meeting-meta">
                  <div className="meta-item">
                    <i className="far fa-calendar-alt"></i>
                    <span>{formatDate(meeting.date)}</span>
                  </div>
                  <div className="meta-item">
                    <i className="far fa-clock"></i>
                    <span>
                      {meeting.duration} {t("MeetingSection.minutes")}
                    </span>
                  </div>
                </div>
                <div className="meeting-actions">
                  {status === "in-progress" ? (
                    <button className="join-button active">
                      {t("MeetingSection.joinNow")}
                    </button>
                  ) : status === "upcoming" ? (
                    <button className="join-button disabled" disabled>
                      {t("MeetingSection.comingSoon")}
                    </button>
                  ) : (
                    <button className="review-button">
                      {t("MeetingSection.viewRecording")}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

const JoinModal = ({ setShowJoinModal, onJoinSuccess }) => {
  const { FormationId } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleJoin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `/api/formations/JoinToFormation/${FormationId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      console.log(response.data)
      setShowJoinModal(false);
      onJoinSuccess();
    } catch (error) {
      console.error("Error joining formation:", error);
      setError(
        error.response?.data?.message || t("FormationDetails.joinError")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div className="FormationDetails-join-modal-overlay">
      <motion.div className="FormationDetails-join-modal">
        <img src={learning} alt="" />
        <h2>{t("FormationDetails.joinFormation")}</h2>
        <p>{t("FormationDetails.joinFormationMessage")}</p>

        <div className="FormationDetails-join-modal-buttons">
          <button
            className="FormationDetails-join-button"
            onClick={handleJoin}
            disabled={isLoading}
          >
            {isLoading
              ? t("FormationDetails.joining")
              : t("FormationDetails.joinNow")}
          </button>
          <button
            className="FormationDetails-cancel-button"
            onClick={() => setShowJoinModal(false)}
            disabled={isLoading}
          >
            {t("FormationDetails.backToFormations")}
          </button>
        </div>
        {error && <p className="FormationDetails-join-error">{error}</p>}
      </motion.div>
    </motion.div>
  );
};

const FormationDetails = () => {
  const { t, i18n } = useTranslation();
  const { FormationId } = useParams();
  const [formation, setFormation] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [completed, setCompleted] = useState(0);
  const [nbLessons, setNbLessons] = useState(0);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [isUserEnrolled, setIsUserEnrolled] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [loadingEnrollmentCheck, setLoadingEnrollmentCheck] = useState(true);
  const [theme, setTheme] = useState(
    localStorage.getItem("theme-mode") || "light"
  );

  const handleJoinSuccess = () => {
    setIsUserEnrolled(true);
    setShowJoinModal(false);
    fetchFormation();
  };

  const handleOpenJoinModal = () => {
    if (isUserEnrolled) return;

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setShowJoinModal(true);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const fetchFormation = async () => {
    try {
      const response = await axios.get(
        `/api/formations/${FormationId}`
      );
      setFormation(response.data);
      fetchLessons();
    } catch (error) {
      console.error("Erreur de chargement des formation", error);
    }
  };

  const checkUserEnrollment = async () => {
    try {
      setLoadingEnrollmentCheck(true);
      const token = localStorage.getItem("token");

      if (!token) {
        setIsUserEnrolled(false);
        return;
      }

      const response = await axios.get(
        `/api/formations/checkIfUserJoinedFormation/${FormationId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setIsUserEnrolled(response.data.isEnrolled);
    } catch (error) {
      console.error("Error checking enrollment:", error);
      setIsUserEnrolled(false);
    } finally {
      setLoadingEnrollmentCheck(false);
    }
  };

  const fetchLessons = async () => {
    try {
      const response = await axios.get(
        `/api/lessons/${FormationId}`
      );
      setLessons(response.data);
      setNbLessons(response.data?.length);
    } catch (error) {
      console.error("Error fetching lessons:", error);
    }
  };

  const handleChangeCompleted = (value) => {
    if (nbLessons) setCompleted((value / nbLessons) * 100);
  };

  useEffect(() => {
    fetchFormation();
  }, [FormationId]);

  useEffect(() => {
    checkUserEnrollment();
  }, [FormationId]);

  // La fenêtre de félicitations ne s'affiche qu'une fois par formation
  useEffect(() => {
    if (completed !== 100) return;
    const seenKey = `congrats-seen-${FormationId}`;
    try {
      if (localStorage.getItem(seenKey)) return;
      localStorage.setItem(seenKey, "1");
    } catch {
      // stockage indisponible : on affiche quand même
    }
    setShowCongratulations(true);
  }, [completed, FormationId]);

  const { data, loading, error } = useFetchTrainer(formation?.InstructorId);

  return (
    <>
      {showJoinModal && !isUserEnrolled && (
        <JoinModal
          setShowJoinModal={setShowJoinModal}
          onJoinSuccess={handleJoinSuccess}
          FormationId={FormationId}

        />
      )}
      <div className="fd-page">
        <header className="fd-hero">
          <div className="fd-hero-content">
            <div className="fd-breadcrumbs">
              <Link to="/SkillShareHub/Formations">
                {t("FormationDetails.formations")}
              </Link>
              <ChevronRight size={14} />
              <span>{formation?.title}</span>
            </div>

            <div className="fd-chips">
              {formation?.category && <span className="fd-chip">{formation.category}</span>}
              {formation?.status && (
                <span className={`fd-chip fd-status-${formation.status}`}>{formation.status}</span>
              )}
            </div>

            <h1 className="fd-title">{formation?.title}</h1>
            <p className="fd-description">{formation?.description}</p>

            <div className="fd-stats">
              <span>
                <BookOpen size={18} />
                <strong>{formation?.lessons?.length ?? 0}</strong> {t("FormationDetails.lessons")}
              </span>
              <span>
                <Clock size={18} />
                <strong>{formation?.totalHours ?? 0}</strong> {t("FormationDetails.hoursLabel")}
              </span>
              <span>
                <Star size={18} className="fd-star" />
                <strong>{formation?.averageRating ? formation.averageRating.toFixed(1) : "–"}</strong>{" "}
                {t("FormationDetails.Rating")}
              </span>
              <span>
                <Users size={18} />
                <strong>
                  {formation?.enrolledSeats?.length ?? 0}/{formation?.maxSeats}
                </strong>{" "}
                {t("FormationDetails.learners")}
              </span>
            </div>

            <div className="fd-hero-footer">
              <div className="fd-trainer-mini">
                <GetProfilePicture data={data} className="fd-avatar" />
                <div>
                  <small>{t("FormationDetails.taughtBy")}</small>
                  <strong>
                    {data?.name} {data?.lastName}
                  </strong>
                </div>
              </div>
              <button
                className={`fd-btn fd-btn-lg ${isUserEnrolled ? "fd-btn-success" : "fd-btn-primary"}`}
                onClick={handleOpenJoinModal}
                disabled={loadingEnrollmentCheck || isUserEnrolled}
              >
                {isUserEnrolled ? <CheckCircle2 size={18} /> : <PlayCircle size={18} />}
                {isUserEnrolled
                  ? t("FormationDetails.youAreEnrolled")
                  : t("FormationDetails.JoinNow")}
              </button>
            </div>
          </div>

          <div className="fd-hero-cover">
            <img
              src={formation?.coverImage || "/images/default_formation.svg"}
              alt={formation?.title}
            />
          </div>
        </header>

        <main className="fd-layout">
          <section className="fd-curriculum">
            <div className="fd-section-head">
              <h2>{t("FormationDetails.CourseCurriculum")}</h2>
              <span className="fd-muted">
                {nbLessons} {t("FormationDetails.lessons").toLowerCase()} · {formation?.totalHours ?? 0}{" "}
                {t("FormationDetails.hours")}
              </span>
            </div>

            <div className="fd-lessons">
              {lessons.map((lesson, index) => (
                <LessonContainer
                  Lesson={lesson}
                  key={lesson._id}
                  index={index}
                  FormationId={FormationId}
                  onAccountCompleted={handleChangeCompleted}
                  allLessons={lessons}
                />
              ))}
            </div>
          </section>

          <aside className="fd-sidebar">
            <div className="fd-card fd-progress-card">
              <div
                className="fd-ring"
                style={{ "--fd-progress": Math.round(completed) }}
              >
                <span>{Math.round(completed)}%</span>
              </div>
              <div>
                <h3>{t("FormationDetails.yourProgress")}</h3>
                <p className="fd-muted">
                  {Math.round((completed / 100) * nbLessons)} / {nbLessons}{" "}
                  {t("FormationDetails.lessonsDone")}
                </p>
              </div>
            </div>

            {!isUserEnrolled && !loadingEnrollmentCheck && (
              <div className="fd-card fd-join-card">
                <span className="fd-join-icon">
                  <Users size={24} />
                </span>
                <h3>{t("FormationDetails.JoinOurCommunity")}</h3>
                <p className="fd-muted">{t("FormationDetails.connectWithOthers")}</p>
                <button className="fd-btn fd-btn-primary fd-btn-block" onClick={handleOpenJoinModal}>
                  {t("FormationDetails.JoinNow")}
                </button>
              </div>
            )}

            <div className="fd-card fd-instructor-card">
              <h3>{t("FormationDetails.AbouttheInstructor")}</h3>
              <Link to={`/SkillShareHub/Profile/${data?._id}`} className="fd-instructor">
                <GetProfilePicture data={data} className="fd-avatar fd-avatar-lg" />
                <div>
                  <strong>
                    {data?.name} {data?.lastName}
                  </strong>
                  <span className="fd-muted">{data?.specialty}</span>
                </div>
              </Link>
              <p className="fd-muted">{data?.bio}</p>
            </div>
          </aside>
        </main>
        {showCongratulations && (
          <CongratulationsModal
            onClose={() => setShowCongratulations(false)}
          />
        )}
      </div>
    </>
  );
};

export default FormationDetails;
