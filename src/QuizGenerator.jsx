import { useState, useCallback } from 'react';
import './QuizGenerator.css';

/* ============================================================
   Pure-JS Quiz Generation Engine
   ============================================================ */

const STOP_WORDS = new Set([
  'the','a','an','is','are','was','were','be','been','being',
  'have','has','had','do','does','did','will','would','could',
  'should','may','might','shall','can','of','in','on','at','to',
  'for','with','by','from','as','into','through','during','before',
  'after','above','below','between','each','more','most','other',
  'some','such','no','nor','not','only','so','than','too','very',
  'just','but','and','or','if','because','that','this','these',
  'those','then','when','where','while','how','what','which',
  'who','whom','its','it','their','they','he','she','we','you',
  'i','me','my','our','your','his','her','us','them','also',
  'about','been','its','there','here','all','any','both','each',
]);

const FALLBACK_DISTRACTORS = [
  'Molecules', 'Energy', 'Photosynthesis', 'Equation', 'Gravity',
  'Velocity', 'Hypothesis', 'Membrane', 'Electrons', 'Structure',
  'Nucleus', 'Reactions', 'Thermodynamics', 'Frequency', 'Function'
];

/** Extract candidate keywords from a sentence */
function getKeywords(sentence) {
  return sentence
    .split(/\s+/)
    .map((w, idx) => ({ raw: w, clean: w.replace(/[^a-zA-Z0-9]/g, ''), idx }))
    .filter(({ clean }) => clean.length >= 3 && !STOP_WORDS.has(clean.toLowerCase()))
    .sort((a, b) => b.clean.length - a.clean.length);
}

/** Pick the best word to blank out in a sentence */
function pickBlank(sentence) {
  const words = sentence.split(/\s+/);
  let best = null, bestScore = 0;

  words.forEach((w, i) => {
    const clean = w.replace(/[^a-zA-Z0-9]/g, '');
    if (clean.length < 3 || STOP_WORDS.has(clean.toLowerCase())) return;
    const posScore = (i > 0 && i < words.length - 1) ? 3 : 0;
    const score = clean.length + posScore;
    if (score > bestScore) {
      best = { raw: w, clean, idx: i };
      bestScore = score;
    }
  });

  return best;
}

/** Shuffle an array (Fisher-Yates) */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * generateQuiz(text) → Array<Question>
 * Pure client-side NLP question synthesis.
 */
export function generateQuiz(text) {
  if (!text || text.trim().length < 15) return [];

  // Split into sentences or lines
  let sentences = text
    .split(/(?<=[.!?])\s+|\n+|;\s+/)
    .map(s => s.trim().replace(/\s+/g, ' '))
    .filter(s => s.split(/\s+/).length >= 3);

  if (sentences.length === 0) {
    sentences = [text.trim()];
  }

  const questions = [];
  const used = new Set();

  // ── Fill-in-the-blank questions (up to 4) ──────────────────
  for (const sentence of sentences) {
    if (questions.filter(q => q.type === 'fill').length >= 4) break;
    const blank = pickBlank(sentence);
    if (!blank) continue;
    const words = sentence.split(/\s+/);
    const blanked = words.map((w, i) => (i === blank.idx ? '________' : w)).join(' ');
    questions.push({ type: 'fill', q: blanked, answer: blank.clean });
    used.add(sentence);
  }

  // Collect candidate keywords
  const allKeywords = sentences
    .flatMap(s => getKeywords(s).map(k => k.clean))
    .filter((w, i, a) => a.indexOf(w) === i);

  // ── Multiple-choice questions (up to 4) ────────────────────
  for (const sentence of sentences) {
    if (questions.filter(q => q.type === 'mcq').length >= 4) break;

    const blank = pickBlank(sentence);
    if (!blank) continue;

    const correct = blank.clean;
    let candidates = allKeywords.filter(w => w.toLowerCase() !== correct.toLowerCase());

    // Enrich with fallback distractors if text is short
    if (candidates.length < 3) {
      const extra = FALLBACK_DISTRACTORS.filter(w => w.toLowerCase() !== correct.toLowerCase());
      candidates = [...candidates, ...extra];
    }

    const distractors = shuffle(candidates).slice(0, 3);
    const options = shuffle([...distractors, correct]);
    const words = sentence.split(/\s+/);
    const stem = words.map((w, i) => (i === blank.idx ? '________' : w)).join(' ');

    questions.push({
      type: 'mcq',
      q: `Which term best completes: "${stem}"`,
      options,
      answer: correct,
    });
  }

  return questions;
}

/* Sample pre-loaded topics for instant testing */
const SAMPLE_TOPICS = [
  {
    id: 'sample-bio',
    title: 'Biology: Photosynthesis',
    text: 'Photosynthesis converts solar light into biochemical energy within plant chloroplasts. Chlorophyll molecules capture photons and initiate light-dependent reactions in thylakoid membranes. Water molecules are oxidized to release oxygen gas into the atmosphere. The Calvin cycle fixes carbon dioxide into high-energy glucose molecules used for cellular respiration.',
  },
  {
    id: 'sample-physics',
    title: "Physics: Newton's Laws",
    text: "Newton's first law states that an object remains at rest or moves at constant velocity unless acted upon by a net external force. The second law defines force as the product of mass and acceleration. For every interaction, the third law dictates that action and reaction forces are equal in magnitude and opposite in direction. Momentum is conserved in an isolated mechanical system.",
  }
];

/**
 * QuizGenerator — panel for building, taking, and exporting quizzes.
 */
export default function QuizGenerator({ savedNotes = [] }) {
  const [selectedId, setSelectedId]   = useState('');
  const [customText, setCustomText]   = useState('');
  const [quiz,       setQuiz]         = useState(null);
  const [revealed,   setRevealed]     = useState({});
  const [userAnswers, setUserAnswers] = useState({});
  const [generating, setGenerating]   = useState(false);
  const [copied,     setCopied]       = useState(false);
  const [submitted,  setSubmitted]    = useState(false);

  // All note choices: saved notes + sample topics
  const allNotes = [
    ...savedNotes.map(n => ({
      id: n.id,
      title: `Saved Note [${new Date(n.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]`,
      text: n.text,
      isSaved: true,
    })),
    ...SAMPLE_TOPICS.map(s => ({
      id: s.id,
      title: `Sample: ${s.title}`,
      text: s.text,
      isSample: true,
    })),
  ];

  const currentSelected = allNotes.find(n => n.id === selectedId) || null;

  /* ---- Generate Quiz ---- */
  const handleGenerate = useCallback(() => {
    const textToUse = currentSelected ? currentSelected.text : customText;
    if (!textToUse || textToUse.trim().length < 15) return;

    setGenerating(true);
    setRevealed({});
    setUserAnswers({});
    setCopied(false);
    setSubmitted(false);

    setTimeout(() => {
      const result = generateQuiz(textToUse);
      setQuiz(result);
      setGenerating(false);
    }, 500);
  }, [currentSelected, customText]);

  /* ---- Answer interaction ---- */
  const handleSelectOption = (qIdx, option) => {
    setUserAnswers(prev => ({ ...prev, [qIdx]: option }));
  };

  const toggleReveal = useCallback((idx) => {
    setRevealed(prev => ({ ...prev, [idx]: !prev[idx] }));
  }, []);

  /* ---- Handle fill-in-the-blank text input ---- */
  const handleFillAnswer = (qIdx, value) => {
    setUserAnswers(prev => ({ ...prev, [qIdx]: value }));
  };

  /* ---- Submit Quiz ---- */
  const handleSubmitQuiz = useCallback(() => {
    if (!quiz) return;
    setSubmitted(true);
    // Reveal all answers on submission
    const all = {};
    quiz.forEach((_, i) => { all[i] = true; });
    setRevealed(all);
  }, [quiz]);

  /* ---- Export for Students (Formatted Text) ---- */
  const buildExportText = () => {
    if (!quiz) return '';
    const title = currentSelected ? currentSelected.title : 'AI Smart Board Topic';
    const lines = [
      `====================================================`,
      `  AI SMART BOARD — STUDENT REVIEW QUIZ`,
      `  Topic: ${title}`,
      `  Date: ${new Date().toLocaleDateString()}`,
      `====================================================\n`,
      `INSTRUCTIONS: Answer all questions below to review the topic.\n`,
    ];

    quiz.forEach((q, i) => {
      lines.push(`Q${i + 1}. [${q.type === 'fill' ? 'Fill-in-the-blank' : 'Multiple Choice'}]`);
      lines.push(`    ${q.q}`);
      if (q.type === 'mcq') {
        q.options.forEach((opt, oi) => {
          lines.push(`    (${String.fromCharCode(65 + oi)}) ${opt}`);
        });
      }
      lines.push('');
    });

    lines.push(`\n----------------------------------------------------`);
    lines.push(`TEACHER ANSWER KEY:`);
    lines.push(`----------------------------------------------------`);
    quiz.forEach((q, i) => {
      lines.push(`Q${i + 1}: ${q.answer}`);
    });

    return lines.join('\n');
  };

  const handleCopyForStudents = () => {
    const text = buildExportText();
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadTxt = () => {
    const text = buildExportText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `quiz-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleReset = useCallback(() => {
    setQuiz(null);
    setRevealed({});
    setUserAnswers({});
    setCopied(false);
    setSubmitted(false);
  }, []);

  // Compute student score across all question types
  const totalQuestions = quiz ? quiz.length : 0;
  const correctCount = quiz
    ? quiz.reduce((acc, q, i) => {
        if (q.type === 'mcq' && userAnswers[i] === q.answer) return acc + 1;
        if (q.type === 'fill') {
          const userAns = (userAnswers[i] || '').trim().toLowerCase();
          const correctAns = q.answer.trim().toLowerCase();
          if (userAns === correctAns) return acc + 1;
        }
        return acc;
      }, 0)
    : 0;

  return (
    <div className="quiz-panel">
      {/* Header */}
      <div className="app-section-header">
        <div>
          <h1 className="app-section-title">AI Quiz Generator</h1>
          <p className="app-section-sub">
            Generate quizzes from saved notes or sessions to test and review student understanding.
          </p>
        </div>
      </div>

      {/* ── Quiz Setup / Selector ── */}
      {!quiz && (
        <div className="quiz-setup">
          <div className="quiz-setup__field">
            <label htmlFor="quiz-note-select" className="quiz-label">
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
              Select a Saved Note or Sample Topic
            </label>

            <select
              id="quiz-note-select"
              className="quiz-select"
              value={selectedId}
              onChange={e => {
                setSelectedId(e.target.value);
                setCustomText('');
              }}
              aria-label="Select note or topic"
            >
              <option value="">— Select a saved note or sample topic —</option>
              {allNotes.map(n => (
                <option key={n.id} value={n.id}>
                  {n.title} ({n.text.slice(0, 45)}…)
                </option>
              ))}
            </select>
          </div>

          {/* Note Preview */}
          {currentSelected && (
            <div className="quiz-note-preview" aria-label="Selected note preview">
              <div className="quiz-note-preview__label">{currentSelected.title}</div>
              <p className="quiz-note-preview__text">{currentSelected.text}</p>
            </div>
          )}

          {/* Or Paste text option */}
          {!currentSelected && (
            <div className="quiz-setup__field" style={{ marginTop: '0.75rem' }}>
              <label htmlFor="quiz-custom-text" className="quiz-label">
                Or paste lesson text directly:
              </label>
              <textarea
                id="quiz-custom-text"
                className="quiz-textarea"
                rows="4"
                placeholder="Paste class notes, lesson summary, or textbook excerpt here…"
                value={customText}
                onChange={e => setCustomText(e.target.value)}
              />
            </div>
          )}

          <div className="quiz-setup__actions">
            <button
              id="quiz-generate-btn"
              className="quiz-generate-btn"
              onClick={handleGenerate}
              disabled={(!selectedId && !customText.trim()) || generating}
              aria-label="Generate quiz"
            >
              {generating ? (
                <>
                  <span className="quiz-spinner" aria-hidden="true" />
                  Generating Quiz Questions…
                </>
              ) : (
                <>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                    <path fillRule="evenodd" d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.298.231-.487.434-.674C13.479 12.44 14 11.292 14 10a4 4 0 10-8 0c0 1.292.521 2.44 1.566 3.326.203.187.419.376.434.674h4z" clipRule="evenodd" />
                  </svg>
                  Generate Quiz
                </>
              )}
            </button>

            {/* Quick pre-select buttons if no notes */}
            {savedNotes.length === 0 && (
              <div className="quiz-quick-samples">
                <span className="quiz-quick-samples__title">Quick Try:</span>
                <button
                  type="button"
                  className="quiz-sample-btn"
                  onClick={() => {
                    setSelectedId('sample-bio');
                    setCustomText('');
                  }}
                >
                  🌱 Biology Sample
                </button>
                <button
                  type="button"
                  className="quiz-sample-btn"
                  onClick={() => {
                    setSelectedId('sample-physics');
                    setCustomText('');
                  }}
                >
                  ⚡ Physics Sample
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Generated Quiz Display ── */}
      {quiz && (
        <div className="quiz-result" aria-label="Generated quiz">
          <div className="quiz-result__toolbar">
            <div className="quiz-result__meta">
              <span className="quiz-result__badge">{quiz.length} Questions</span>
              <span className="quiz-result__types">
                {quiz.filter(q => q.type === 'fill').length} Fill-in-the-blank ·{' '}
                {quiz.filter(q => q.type === 'mcq').length} Multiple Choice
              </span>
              {submitted && (
                <span className="quiz-result__score">
                  Score: {correctCount}/{totalQuestions}
                </span>
              )}
            </div>

            <div className="quiz-result__actions">
              {/* Copy / Export for Students */}
              <button
                className="quiz-action-btn quiz-action-btn--primary"
                onClick={handleCopyForStudents}
                id="quiz-export-btn"
                aria-label="Copy quiz for students"
                title="Copy formatted worksheet to clipboard"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                  <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                </svg>
                {copied ? 'Copied to Clipboard!' : 'Copy for Students'}
              </button>

              {/* Download as .txt file */}
              <button
                className="quiz-action-btn"
                onClick={handleDownloadTxt}
                id="quiz-download-btn"
                aria-label="Download quiz as text file"
                title="Download text file"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Download .txt
              </button>


              {/* Print */}
              <button
                className="quiz-action-btn"
                onClick={handlePrint}
                id="quiz-print-btn"
                aria-label="Print quiz"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a1 1 0 001 1h8a1 1 0 001-1v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a1 1 0 00-1-1H6a1 1 0 00-1 1zm2 0h6v3H7V4zm-1 9h8v4H6v-4zm8-4a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                Print
              </button>

              {/* New Quiz */}
              <button
                className="quiz-action-btn quiz-action-btn--ghost"
                onClick={handleReset}
                id="quiz-reset-btn"
                aria-label="Generate a new quiz"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
                New Quiz
              </button>
            </div>
          </div>

          {/* Question List */}
          <ol className="quiz-questions" aria-label="Quiz questions">
            {quiz.map((q, i) => {
              const hasAnswered = userAnswers[i] !== undefined && userAnswers[i] !== '';
              const isMcqCorrect = q.type === 'mcq' && userAnswers[i] === q.answer;
              const isFillCorrect = q.type === 'fill' && (userAnswers[i] || '').trim().toLowerCase() === q.answer.trim().toLowerCase();
              const isCorrect = isMcqCorrect || isFillCorrect;

              return (
                <li key={i} className={`quiz-question quiz-question--${q.type}${submitted ? (isCorrect ? ' quiz-question--correct-result' : ' quiz-question--incorrect-result') : ''}`}>
                  <div className="quiz-question__header">
                    <span className="quiz-question__num" aria-hidden="true">Q{i + 1}</span>
                    <span className="quiz-question__type-badge">
                      {q.type === 'fill' ? 'Fill in the blank' : 'Multiple choice'}
                    </span>
                    {submitted && (
                      <span className={`quiz-question__result-badge ${isCorrect ? 'quiz-question__result-badge--correct' : 'quiz-question__result-badge--incorrect'}`}>
                        {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    )}
                  </div>

                  <p className="quiz-question__text">{q.q}</p>

                  {/* MCQ Options with Interactive Selection */}
                  {q.type === 'mcq' && (
                    <ul className="quiz-options" role="list" aria-label="Answer options">
                      {q.options.map((opt, oi) => {
                        const isSelected = userAnswers[i] === opt;
                        const isTheCorrectOne = opt === q.answer;
                        let optionClass = 'quiz-option';

                        if (submitted) {
                          if (isTheCorrectOne) {
                            optionClass += ' quiz-option--correct';
                          } else if (isSelected && !isCorrect) {
                            optionClass += ' quiz-option--incorrect';
                          }
                        } else if (isSelected) {
                          optionClass += ' quiz-option--selected';
                        }

                        return (
                          <li
                            key={oi}
                            className={optionClass}
                            onClick={() => !submitted && handleSelectOption(i, opt)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Option ${String.fromCharCode(65 + oi)}: ${opt}`}
                            style={submitted ? { cursor: 'default' } : undefined}
                          >
                            <span className="quiz-option__letter" aria-hidden="true">
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span>{opt}</span>
                            {submitted && isTheCorrectOne && (
                              <svg className="quiz-option__check" viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {/* Fill-in-the-blank text input */}
                  {q.type === 'fill' && (
                    <div className="quiz-fill-input-wrap">
                      <input
                        type="text"
                        className={`quiz-fill-input${submitted ? (isCorrect ? ' quiz-fill-input--correct' : ' quiz-fill-input--incorrect') : ''}`}
                        placeholder="Type your answer here…"
                        value={userAnswers[i] || ''}
                        onChange={(e) => handleFillAnswer(i, e.target.value)}
                        disabled={submitted}
                        autoComplete="off"
                        spellCheck="false"
                        aria-label={`Answer for question ${i + 1}`}
                      />
                      {submitted && !isCorrect && (
                        <span className="quiz-fill-correct-answer">Correct answer: {q.answer}</span>
                      )}
                    </div>
                  )}

                  {/* Answer Reveal Button — only shown after submission */}
                  {submitted && (
                    <button
                      className={`quiz-reveal-btn${revealed[i] ? ' quiz-reveal-btn--revealed' : ''}`}
                      onClick={() => toggleReveal(i)}
                      aria-expanded={!!revealed[i]}
                      aria-label={revealed[i] ? 'Hide answer' : 'Show answer'}
                      id={`quiz-reveal-${i}`}
                    >
                      {revealed[i] ? (
                        <>
                          <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden="true">
                            <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                            <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                          </svg>
                          Hide Answer
                          <span className="quiz-answer-text" aria-label={`Answer: ${q.answer}`}>&nbsp;— {q.answer}</span>
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden="true">
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                          </svg>
                          Show Answer
                        </>
                      )}
                    </button>
                  )}
                </li>
              );
            })}
          </ol>

          {/* Submit Quiz Button — shown before submission */}
          {!submitted && (
            <div className="quiz-submit-wrap">
              <button
                className="quiz-submit-btn"
                onClick={handleSubmitQuiz}
                id="quiz-submit-btn"
                aria-label="Submit quiz and see results"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Submit Quiz
              </button>
            </div>
          )}

          {/* Score Summary — shown after submission */}
          {submitted && (
            <div className="quiz-score-summary">
              <div className="quiz-score-summary__header">Quiz Results</div>
              <div className="quiz-score-summary__score">
                {correctCount} / {totalQuestions}
              </div>
              <div className="quiz-score-summary__label">
                {correctCount === totalQuestions
                  ? 'Perfect Score! 🎉'
                  : correctCount >= totalQuestions * 0.7
                  ? 'Great Job! 👏'
                  : correctCount >= totalQuestions * 0.4
                  ? 'Keep Practicing! 📚'
                  : 'Review the material and try again 💪'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
