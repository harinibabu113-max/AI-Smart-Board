import { useState, useCallback, useEffect } from 'react';
import './AuthPage.css';

export const TEACHER_AUTH_CODE = 'SMARTBOARD2026';

// LocalStorage helpers
export function getStoredTeachers() {
  try {
    const raw = localStorage.getItem('smartboard_teachers');
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to parse teachers from localStorage', err);
    return [];
  }
}

export function saveStoredTeacher(teacher) {
  try {
    const list = getStoredTeachers();
    const existingIdx = list.findIndex(t => t.email.toLowerCase() === teacher.email.toLowerCase());
    if (existingIdx >= 0) {
      list[existingIdx] = { ...list[existingIdx], ...teacher };
    } else {
      list.push(teacher);
    }
    localStorage.setItem('smartboard_teachers', JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save teacher to localStorage', err);
  }
}

export function getStoredStudents() {
  try {
    const raw = localStorage.getItem('smartboard_students');
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to parse students from localStorage', err);
    return [];
  }
}

export function saveStoredStudent(student) {
  try {
    const list = getStoredStudents();
    const existingIdx = list.findIndex(s => s.email.toLowerCase() === student.email.toLowerCase());
    if (existingIdx >= 0) {
      list[existingIdx] = { ...list[existingIdx], ...student };
    } else {
      list.push(student);
    }
    localStorage.setItem('smartboard_students', JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save student to localStorage', err);
  }
}

/**
 * AuthPage — Complete Login & Sign Up system with role management (Teacher / Student)
 * and Teacher Authorization Code verification.
 *
 * Props:
 *  - initialMode     : 'login' | 'signup'
 *  - initialRole     : 'teacher' | 'student'
 *  - onLoginSuccess  : (user: { name: string, email: string, role: 'teacher' | 'student' }) => void
 *  - onBack          : () => void
 */
export default function AuthPage({
  initialMode = 'login',
  initialRole = 'teacher',
  onLoginSuccess,
  onBack,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [role, setRole] = useState(initialRole); // 'teacher' | 'student'
  const [step, setStep] = useState('form');     // 'form' | 'success'

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authCode, setAuthCode] = useState('');

  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState(null);

  // Keep mode in sync if prop changes
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  // Reset errors when switching tab or role
  const handleSwitchMode = (newMode) => {
    setMode(newMode);
    setErrors({});
  };

  const handleSwitchRole = (newRole) => {
    setRole(newRole);
    setErrors({});
  };

  /* ---- Validation ---- */
  const validate = useCallback(() => {
    const errs = {};

    if (mode === 'signup') {
      if (!name.trim()) {
        errs.name = 'Full name is required.';
      }
    }

    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    if (role === 'teacher' || mode === 'signup') {
      if (!password) {
        errs.password = 'Password is required.';
      } else if (password.length < 6) {
        errs.password = 'Password must be at least 6 characters.';
      }
    }

    // Teacher Authorization Code check on Teacher Sign Up
    if (mode === 'signup' && role === 'teacher') {
      const cleanCode = authCode.trim().toUpperCase();
      if (!cleanCode) {
        errs.authCode = 'Teacher Authorization Code is required.';
      } else if (cleanCode !== TEACHER_AUTH_CODE) {
        errs.authCode = 'Invalid authorization code. Only verified educators can create teacher accounts.';
      }
    }

    return errs;
  }, [mode, role, name, email, password, authCode]);

  /* ---- Submit Handler ---- */
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);

      if (mode === 'signup') {
        if (role === 'teacher') {
          // Verify code once more
          if (authCode.trim().toUpperCase() !== TEACHER_AUTH_CODE) {
            setErrors({ authCode: 'Invalid authorization code. Account creation denied.' });
            return;
          }

          const newTeacher = {
            id: `teach-${Date.now()}`,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: password,
            role: 'teacher',
            createdAt: Date.now(),
          };
          saveStoredTeacher(newTeacher);
          setAuthenticatedUser(newTeacher);
          setStep('success');
        } else {
          // Student Sign Up
          const newStudent = {
            id: `stud-${Date.now()}`,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: password || 'student123',
            role: 'student',
            createdAt: Date.now(),
          };
          saveStoredStudent(newStudent);
          setAuthenticatedUser(newStudent);
          setStep('success');
        }
      } else {
        // Mode === 'login'
        if (role === 'teacher') {
          const teachers = getStoredTeachers();
          const match = teachers.find(t => t.email.toLowerCase() === email.trim().toLowerCase());

          // For convenient prototype testing: if none registered yet, accept any valid email
          // or if registered, check password match
          if (match && match.password && match.password !== password) {
            setErrors({ password: 'Incorrect password for this teacher account.' });
            return;
          }

          const teacherUser = match || {
            name: name.trim() || 'Educator',
            email: email.trim(),
            role: 'teacher',
          };
          setAuthenticatedUser(teacherUser);
          setStep('success');
        } else {
          // Student Login
          const students = getStoredStudents();
          const match = students.find(s => s.email.toLowerCase() === email.trim().toLowerCase());
          const studentUser = match || {
            name: name.trim() || 'Student',
            email: email.trim(),
            role: 'student',
          };
          setAuthenticatedUser(studentUser);
          setStep('success');
        }
      }
    }, 600);
  }, [validate, mode, role, name, email, password, authCode]);

  /* ---- Enter workspace ---- */
  const handleEnterWorkspace = () => {
    if (authenticatedUser) {
      onLoginSuccess(authenticatedUser);
    }
  };

  /* ============================================================
     STEP 2: Post-Auth Success Screen
  ============================================================ */
  if (step === 'success' && authenticatedUser) {
    const isTeacher = authenticatedUser.role === 'teacher';

    return (
      <div className="auth-page">
        {/* Chalk particles */}
        <div className="auth-particles" aria-hidden="true">
          {[...Array(12)].map((_, i) => (
            <span key={i} className={`auth-particle auth-particle--${i + 1}`} />
          ))}
        </div>

        <div className="auth-card auth-card--success" role="main">
          <div className="auth-success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div className="auth-brand auth-brand--centered">
            <div className="auth-brand__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="4" width="20" height="14" rx="1" />
                <path d="M8 18v2M16 18v2M6 20h12" />
                <path d="M6 8h12M6 12h8" strokeOpacity="0.55" />
              </svg>
            </div>
            <span className="auth-brand__name">AI Smart Board</span>
          </div>

          <div className={`auth-role-pill auth-role-pill--${isTeacher ? 'teacher' : 'student'}`}>
            {isTeacher ? 'Teacher Account' : 'Student Account'}
          </div>

          <h1 className="auth-heading auth-heading--success">
            {mode === 'signup' ? 'Account Created' : 'Welcome Back'}
            {authenticatedUser.name ? `, ${authenticatedUser.name}` : ''}
          </h1>

          <p className="auth-sub">
            Logged in as <strong className="auth-email-display">{authenticatedUser.email}</strong>.
            {isTeacher
              ? ' Your interactive blackboard workspace is ready.'
              : ' You can now view saved notes and study materials.'}
          </p>

          <button
            className="auth-submit-btn auth-submit-btn--lg"
            onClick={handleEnterWorkspace}
            id="auth-enter-btn"
            aria-label={isTeacher ? 'Enter Smart Board' : 'Access Student Hub'}
          >
            {isTeacher ? (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <rect x="2" y="4" width="20" height="14" rx="1" />
                  <path d="M8 18v2M16 18v2M6 20h12" />
                  <path d="M7 9h10M7 12h6" strokeOpacity="0.7" />
                </svg>
                Enter Smart Board
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                View Saved Notes & Hub
              </>
            )}
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="auth-board-lines" aria-hidden="true">
          {[...Array(6)].map((_, i) => <span key={i} className="auth-board-line" />)}
        </div>
      </div>
    );
  }

  /* ============================================================
     STEP 1: Form Screen (Login / Sign Up)
  ============================================================ */
  return (
    <div className="auth-page">
      {/* Chalk-dust particles */}
      <div className="auth-particles" aria-hidden="true">
        {[...Array(12)].map((_, i) => (
          <span key={i} className={`auth-particle auth-particle--${i + 1}`} />
        ))}
      </div>

      {/* Back button */}
      <button
        className="auth-back-btn"
        onClick={onBack}
        aria-label="Return to landing page"
        id="auth-back-btn"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
        Back
      </button>

      {/* Auth Card */}
      <div className="auth-card" role="main">
        {/* Brand */}
        <div className="auth-brand" aria-label="AI Smart Board">
          <div className="auth-brand__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="4" width="20" height="14" rx="1" />
              <path d="M8 18v2M16 18v2M6 20h12" />
              <path d="M6 8h12M6 12h8" strokeOpacity="0.55" />
            </svg>
          </div>
          <span className="auth-brand__name">AI Smart Board</span>
        </div>

        {/* Mode Switcher Tabs (Login vs Sign Up) */}
        <div className="auth-tabs" role="tablist" aria-label="Authentication type">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
            onClick={() => handleSwitchMode('login')}
            id="tab-login"
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'auth-tab--active' : ''}`}
            onClick={() => handleSwitchMode('signup')}
            id="tab-signup"
          >
            Sign Up
          </button>
        </div>

        {/* Role Selector */}
        <div className="auth-role-selector" role="radiogroup" aria-label="Select role">
          <button
            type="button"
            role="radio"
            aria-checked={role === 'teacher'}
            className={`role-option ${role === 'teacher' ? 'role-option--active' : ''}`}
            onClick={() => handleSwitchRole('teacher')}
            id="role-teacher-btn"
          >
            <div className="role-option__icon">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="role-option__body">
              <div className="role-option__title">Teacher</div>
              <div className="role-option__sub">Full blackboard access</div>
            </div>
            {role === 'teacher' && <span className="role-option__check" aria-hidden="true">✓</span>}
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={role === 'student'}
            className={`role-option ${role === 'student' ? 'role-option--active' : ''}`}
            onClick={() => handleSwitchRole('student')}
            id="role-student-btn"
          >
            <div className="role-option__icon">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
            </div>
            <div className="role-option__body">
              <div className="role-option__title">Student</div>
              <div className="role-option__sub">View notes & study</div>
            </div>
            {role === 'student' && <span className="role-option__check" aria-hidden="true">✓</span>}
          </button>
        </div>

        {/* Heading */}
        <h1 className="auth-heading">
          {mode === 'signup'
            ? (role === 'teacher' ? 'Create Teacher Account' : 'Student Registration')
            : (role === 'teacher' ? 'Teacher Login' : 'Student Login')}
        </h1>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Name Field (Sign Up only) */}
          {mode === 'signup' && (
            <div className={`auth-field ${errors.name ? 'auth-field--error' : ''}`}>
              <label htmlFor="auth-name" className="auth-label">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                className="auth-input"
                value={name}
                onChange={e => {
                  setName(e.target.value);
                  if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                }}
                placeholder={role === 'teacher' ? 'Prof. Sarah Jenkins' : 'Alex Morgan'}
                autoComplete="name"
                aria-invalid={!!errors.name}
              />
              {errors.name && <span className="auth-error" role="alert">{errors.name}</span>}
            </div>
          )}

          {/* Email Address */}
          <div className={`auth-field ${errors.email ? 'auth-field--error' : ''}`}>
            <label htmlFor="auth-email" className="auth-label">
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="auth-input"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
              }}
              placeholder={role === 'teacher' ? 'teacher@school.edu' : 'student@school.edu'}
              autoComplete="email"
              aria-invalid={!!errors.email}
            />
            {errors.email && <span className="auth-error" role="alert">{errors.email}</span>}
          </div>

          {/* Password Field */}
          {(role === 'teacher' || mode === 'signup') && (
            <div className={`auth-field ${errors.password ? 'auth-field--error' : ''}`}>
              <label htmlFor="auth-password" className="auth-label">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                Password
              </label>
              <div className="auth-input-wrap">
                <input
                  id="auth-password"
                  type={showPass ? 'text' : 'password'}
                  className="auth-input auth-input--with-toggle"
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
                  }}
                  placeholder="••••••••"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  className="auth-toggle-pass"
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
                      <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                      <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <span className="auth-error" role="alert">{errors.password}</span>}
            </div>
          )}

          {/* TEACHER AUTHORIZATION CODE FIELD (Strictly on Teacher Sign Up) */}
          {mode === 'signup' && role === 'teacher' && (
            <div className={`auth-field ${errors.authCode ? 'auth-field--error' : ''}`}>
              <div className="auth-label-row">
                <label htmlFor="auth-code" className="auth-label">
                  <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Teacher Authorization Code
                </label>
                <span className="auth-code-badge">Required</span>
              </div>
              <input
                id="auth-code"
                type="text"
                className="auth-input auth-input--code"
                value={authCode}
                onChange={e => {
                  setAuthCode(e.target.value);
                  if (errors.authCode) setErrors(prev => ({ ...prev, authCode: '' }));
                }}
                placeholder="Enter authorization code"
                autoComplete="off"
                spellCheck="false"
                aria-invalid={!!errors.authCode}
              />
              {errors.authCode ? (
                <span className="auth-error" role="alert">{errors.authCode}</span>
              ) : (
                <span className="auth-hint">Prototype code: <strong>{TEACHER_AUTH_CODE}</strong></span>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="auth-submit-btn"
            disabled={submitting}
            id="auth-submit-btn"
          >
            {submitting ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                Processing…
              </>
            ) : (
              <>
                {mode === 'signup'
                  ? (role === 'teacher' ? 'Create Teacher Account' : 'Create Student Account')
                  : (role === 'teacher' ? 'Sign In as Teacher' : 'Enter as Student')}
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Footer switch */}
        <div className="auth-footer-toggle">
          {mode === 'login' ? (
            <p>
              Need an account?{' '}
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => handleSwitchMode('signup')}
                id="switch-to-signup-btn"
              >
                Sign Up here
              </button>
            </p>
          ) : (
            <p>
              Already registered?{' '}
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => handleSwitchMode('login')}
                id="switch-to-login-btn"
              >
                Sign In here
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Decorative board lines */}
      <div className="auth-board-lines" aria-hidden="true">
        {[...Array(6)].map((_, i) => <span key={i} className="auth-board-line" />)}
      </div>
    </div>
  );
}
