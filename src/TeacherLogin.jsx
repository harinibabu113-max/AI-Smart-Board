import AuthPage from './AuthPage';

/**
 * TeacherLogin adapter component pointing to the unified AuthPage.
 */
export default function TeacherLogin({ onLoginSuccess, onBack }) {
  return (
    <AuthPage
      initialMode="login"
      initialRole="teacher"
      onLoginSuccess={(user) => onLoginSuccess(user.email || user)}
      onBack={onBack}
    />
  );
}
