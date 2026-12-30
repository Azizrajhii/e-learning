import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  RotateCcw,
  Target,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import "./QuizRunner.css";

const SECONDS_PER_QUESTION = 20;
const LETTERS = ["A", "B", "C", "D", "E", "F"];

// La bonne réponse est stockée soit en texte ("def"), soit en lettre ("C")
export const resolveCorrectIndex = (options, reponse) => {
  if (reponse == null) return -1;
  const answer = String(reponse).trim();
  const byText = options.findIndex((option) => String(option).trim() === answer);
  if (byText !== -1) return byText;
  const byLetter = LETTERS.indexOf(answer.toUpperCase());
  return byLetter < options.length ? byLetter : -1;
};

const resultTier = (percent) => {
  if (percent >= 80) return { key: "excellent", title: "Excellent work!", text: "You really know this topic." };
  if (percent >= 50) return { key: "good", title: "Nice job!", text: "A little more practice and you'll master it." };
  return { key: "low", title: "Keep practicing", text: "Review the lessons and try again — you've got this." };
};

const TimerRing = ({ timeLeft }) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const ratio = timeLeft / SECONDS_PER_QUESTION;
  const level = timeLeft > 10 ? "ok" : timeLeft > 5 ? "warn" : "danger";

  return (
    <div className={`qz-timer qz-timer-${level}`} aria-label={`${timeLeft} seconds left`}>
      <svg viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={radius} className="qz-timer-track" />
        <circle
          cx="26"
          cy="26"
          r={radius}
          className="qz-timer-value"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
        />
      </svg>
      <span>{timeLeft}</span>
    </div>
  );
};

/**
 * Écran de quiz partagé.
 * questions : [{ text, options, reponse }]
 * onFinish(score, total) : appelé une fois à la fin (peut être async)
 */
const QuizRunner = ({ title, subtitle, questions, onFinish, backTo, backLabel, allowRetry = true }) => {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]); // { selected, correct, isCorrect, time }
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const [finished, setFinished] = useState(false);
  const finishCalled = useRef(false);

  const question = questions[current];
  const correctIndex = question ? resolveCorrectIndex(question.options, question.reponse) : -1;
  const revealed = selected !== null;
  const isLast = current + 1 === questions.length;
  const score = answers.filter((a) => a.isCorrect).length;

  const lockAnswer = useCallback(
    (index) => {
      if (revealed || finished) return;
      setSelected(index);
      setAnswers((prev) => [
        ...prev,
        {
          selected: index,
          correct: correctIndex,
          isCorrect: index === correctIndex,
          time: SECONDS_PER_QUESTION - timeLeft,
        },
      ]);
    },
    [revealed, finished, correctIndex, timeLeft]
  );

  const goNext = useCallback(() => {
    if (!revealed) return;
    if (isLast) {
      setFinished(true);
      return;
    }
    setCurrent((c) => c + 1);
    setSelected(null);
    setTimeLeft(SECONDS_PER_QUESTION);
  }, [revealed, isLast]);

  // Compte à rebours ; à zéro la question compte comme ratée (-1 = pas de réponse)
  useEffect(() => {
    if (finished || revealed) return;
    if (timeLeft === 0) {
      lockAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, finished, revealed, lockAnswer]);

  // Raccourcis clavier : A-D / 1-4 pour répondre, Entrée pour continuer
  useEffect(() => {
    const onKey = (e) => {
      if (finished || !question) return;
      if (e.key === "Enter") {
        goNext();
        return;
      }
      const key = e.key.toUpperCase();
      const index = /^[1-9]$/.test(key) ? Number(key) - 1 : LETTERS.indexOf(key);
      if (index >= 0 && index < question.options.length) lockAnswer(index);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finished, question, goNext, lockAnswer]);

  useEffect(() => {
    if (!finished || finishCalled.current) return;
    finishCalled.current = true;
    const percent = Math.round((score / questions.length) * 100);
    if (percent >= 80) {
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
    }
    onFinish?.(score, questions.length);
  }, [finished, score, questions.length, onFinish]);

  const restart = () => {
    finishCalled.current = false;
    setCurrent(0);
    setAnswers([]);
    setSelected(null);
    setTimeLeft(SECONDS_PER_QUESTION);
    setFinished(false);
  };

  const header = (
    <div className="qz-topbar">
      {backTo ? (
        <Link to={backTo} className="qz-back">
          <ArrowLeft size={18} /> {backLabel}
        </Link>
      ) : (
        <span />
      )}
      <div className="qz-heading">
        <span className="qz-eyebrow">{subtitle}</span>
        <h1>{title}</h1>
      </div>
      <span />
    </div>
  );

  if (finished) {
    const total = questions.length;
    const percent = Math.round((score / total) * 100);
    const tier = resultTier(percent);
    const avgTime = Math.round(answers.reduce((sum, a) => sum + a.time, 0) / total);

    return (
      <div className="qz-page">
        {header}
        <section className={`qz-card qz-results qz-tier-${tier.key}`}>
          <div className="qz-score-ring" style={{ "--qz-percent": percent }}>
            <div>
              <strong>{percent}%</strong>
              <span>
                {score}/{total} correct
              </span>
            </div>
          </div>
          <span className="qz-results-icon">
            {tier.key === "low" ? <Target size={22} /> : <Trophy size={22} />}
          </span>
          <h2>{tier.title}</h2>
          <p className="qz-muted">{tier.text}</p>

          <div className="qz-stats">
            <div>
              <CheckCircle2 size={18} className="qz-ok" />
              <strong>{score}</strong>
              <span>Correct</span>
            </div>
            <div>
              <XCircle size={18} className="qz-ko" />
              <strong>{total - score}</strong>
              <span>Missed</span>
            </div>
            <div>
              <Clock size={18} />
              <strong>{avgTime}s</strong>
              <span>Avg. time</span>
            </div>
          </div>

          <div className="qz-actions">
            {allowRetry && (
              <button type="button" className="qz-btn qz-btn-ghost" onClick={restart}>
                <RotateCcw size={18} /> Try again
              </button>
            )}
            {backTo && (
              <Link to={backTo} className="qz-btn qz-btn-primary">
                {backLabel} <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </section>

        <section className="qz-card qz-review">
          <h3>Review your answers</h3>
          <ol>
            {questions.map((q, i) => {
              const a = answers[i];
              return (
                <li key={i} className={a?.isCorrect ? "is-correct" : "is-wrong"}>
                  <span className="qz-review-icon">
                    {a?.isCorrect ? <Check size={16} /> : <X size={16} />}
                  </span>
                  <div>
                    <p className="qz-review-question">{q.text}</p>
                    {!a?.isCorrect && (
                      <p className="qz-review-answer qz-ko">
                        Your answer: {a?.selected >= 0 ? q.options[a.selected] : "No answer (time out)"}
                      </p>
                    )}
                    <p className="qz-review-answer qz-ok">
                      Correct answer: {q.options[a?.correct] ?? "—"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="qz-page">
      {header}

      <div className="qz-progress" aria-hidden="true">
        {questions.map((_, i) => {
          const a = answers[i];
          const state = a ? (a.isCorrect ? "ok" : "ko") : i === current ? "current" : "";
          return <span key={i} className={`qz-segment ${state}`} />;
        })}
      </div>

      <section className="qz-card" key={current}>
        <div className="qz-question-head">
          <span className="qz-count">
            Question {current + 1} <small>of {questions.length}</small>
          </span>
          <TimerRing timeLeft={timeLeft} />
        </div>

        <h2 className="qz-question">{question.text}</h2>

        <div className="qz-options">
          {question.options.map((option, index) => {
            let state = "";
            if (revealed) {
              if (index === correctIndex) state = "correct";
              else if (index === selected) state = "wrong";
              else state = "dimmed";
            }
            return (
              <button
                type="button"
                key={index}
                className={`qz-option ${state}`}
                onClick={() => lockAnswer(index)}
                disabled={revealed}
              >
                <span className="qz-letter">
                  {state === "correct" ? <Check size={16} /> : state === "wrong" ? <X size={16} /> : LETTERS[index]}
                </span>
                <span className="qz-option-text">{option}</span>
              </button>
            );
          })}
        </div>

        <div className={`qz-footer ${revealed ? "revealed" : ""}`}>
          {revealed ? (
            <div className={`qz-feedback ${selected === correctIndex ? "ok" : "ko"}`}>
              {selected === correctIndex ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <span>
                {selected === correctIndex
                  ? "Correct! Well done."
                  : selected === -1
                    ? "Time's up!"
                    : "Not quite."}
                {selected !== correctIndex && correctIndex >= 0 && (
                  <> The answer is <strong>{question.options[correctIndex]}</strong>.</>
                )}
              </span>
            </div>
          ) : (
            <span className="qz-hint">
              Press <kbd>A</kbd>–<kbd>{LETTERS[question.options.length - 1]}</kbd> to answer
            </span>
          )}
          <button
            type="button"
            className="qz-btn qz-btn-primary"
            onClick={goNext}
            disabled={!revealed}
          >
            {isLast ? "See results" : "Next question"} <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default QuizRunner;
