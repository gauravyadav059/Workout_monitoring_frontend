import { useState } from 'react';
import { Barbell, Envelope, Lock, User, SignIn, UserPlus, Check, Circle, WarningCircle } from '@phosphor-icons/react';
import { apiClient } from '../../services/api';

const AuthScreen = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  const [loginError, setLoginError] = useState('');

  const isMinLength = signupPassword.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(signupPassword);
  const hasNumber = /[0-9]/.test(signupPassword);
  const hasSpecialChar = /[^a-zA-Z0-9 ]/.test(signupPassword);
  const isPasswordValid = isMinLength && hasLetter && hasNumber && hasSpecialChar;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoginError('');
      const response = await apiClient.post('/auth/login', {
        email: loginEmail,
        password: loginPassword
      });
      localStorage.setItem('profile_name', response.name || response.user?.name || 'User');
      localStorage.setItem('user_authenticated', 'true');
      const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken;
      if (token) {
        localStorage.setItem('token', token);
      }
      onLoginSuccess();
    } catch (err) {
      console.error('Login error:', err);
      setLoginError(err.message || 'Invalid email or password.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setSignupError('Password must meet all safety requirements before registering.');
      return;
    }
    try {
      setSignupError('');
      const response = await apiClient.post('/auth/signup', {
        name: signupName,
        email: signupEmail,
        password: signupPassword
      });
      localStorage.setItem('profile_name', response.name || signupName);
      localStorage.setItem('user_authenticated', 'true');
      localStorage.setItem('needs_profile_setup', 'true');
      const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken;
      if (token) {
        localStorage.setItem('token', token);
      }
      onLoginSuccess();
    } catch (err) {
      console.error('Signup error:', err);
      setSignupError(err.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="auth-wrapper">
      <div
        className="orb orb-purple"
        style={{
          background: activeTab === 'login' ? 'var(--accent-purple)' : 'var(--accent-green)'
        }}
      ></div>
      <div className="orb orb-blue"></div>

      <div className={`auth-container glass-panel ${activeTab === 'login' ? 'login-glow' : 'signup-glow'}`}>
        <div className="auth-header">
          <div className="logo" style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
            <Barbell weight="fill" />
            Workout<span>Monitoring</span>
          </div>
          <p className="text-muted">Your Premium Fitness Companion</p>
        </div>

        <div className="auth-tabs">
          <div
            className={`auth-tab login-tab ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('login');
              setSignupError('');
              setLoginError('');
            }}
          >
            Login
          </div>
          <div
            className={`auth-tab signup-tab ${activeTab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('signup');
              setSignupError('');
              setLoginError('');
            }}
          >
            Sign Up
          </div>
        </div>

        {/* Login Form */}
        <form
          className={`auth-form ${activeTab === 'login' ? 'active' : ''}`}
          onSubmit={handleLoginSubmit}
        >
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-with-icon">
              <Envelope />
              <input
                type="email"
                id="login-email"
                className="form-control has-icon"
                placeholder="name@example.com"
                required
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (loginError) setLoginError('');
                }}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-with-icon">
              <Lock />
              <input
                type="password"
                id="login-password"
                className="form-control has-icon"
                placeholder="••••••••"
                required
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (loginError) setLoginError('');
                }}
              />
            </div>
          </div>
          {loginError && (
            <div className="form-error-message">
              <WarningCircle weight="fill" size={20} />
              <span>{loginError}</span>
            </div>
          )}
          <button type="submit" className="btn primary w-100" style={{ marginTop: '1rem' }}>
            Sign In <SignIn />
          </button>
        </form>

        {/* Sign Up Form */}
        <form
          className={`auth-form ${activeTab === 'signup' ? 'active' : ''}`}
          onSubmit={handleSignupSubmit}
        >
          <div className="form-group">
            <label htmlFor="signup-name">Full Name</label>
            <div className="input-with-icon">
              <User />
              <input
                type="text"
                id="signup-name"
                className="form-control has-icon"
                placeholder="Your Name"
                required
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="signup-email">Email Address</label>
            <div className="input-with-icon">
              <Envelope />
              <input
                type="email"
                id="signup-email"
                className="form-control has-icon"
                placeholder="name@example.com"
                required
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="signup-password">Password</label>
            <div className="input-with-icon">
              <Lock />
              <input
                type="password"
                id="signup-password"
                className="form-control has-icon"
                placeholder="••••••••"
                required
                value={signupPassword}
                onChange={(e) => {
                  setSignupPassword(e.target.value);
                  if (signupError) setSignupError('');
                }}
              />
            </div>
            {signupPassword && (
              <div className="password-requirements">
                <p className="requirements-title font-medium">Password must contain:</p>
                <ul className="requirements-list">
                  <li className={isMinLength ? 'valid' : 'invalid'}>
                    <span className="req-icon-container">
                      {isMinLength ? <Check weight="bold" className="req-icon text-success" /> : <Circle className="req-icon text-muted" />}
                    </span>
                    <span>Min 8 characters</span>
                  </li>
                  <li className={hasLetter ? 'valid' : 'invalid'}>
                    <span className="req-icon-container">
                      {hasLetter ? <Check weight="bold" className="req-icon text-success" /> : <Circle className="req-icon text-muted" />}
                    </span>
                    <span>Include a letter (a-z, A-Z)</span>
                  </li>
                  <li className={hasNumber ? 'valid' : 'invalid'}>
                    <span className="req-icon-container">
                      {hasNumber ? <Check weight="bold" className="req-icon text-success" /> : <Circle className="req-icon text-muted" />}
                    </span>
                    <span>Include a number (0-9)</span>
                  </li>
                  <li className={hasSpecialChar ? 'valid' : 'invalid'}>
                    <span className="req-icon-container">
                      {hasSpecialChar ? <Check weight="bold" className="req-icon text-success" /> : <Circle className="req-icon text-muted" />}
                    </span>
                    <span>Include a special character</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
          {signupError && (
            <div className="form-error-message">
              <WarningCircle weight="fill" size={20} />
              <span>{signupError}</span>
            </div>
          )}
          <button type="submit" className="btn success w-100" style={{ marginTop: '1rem' }}>
            Create Account <UserPlus />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthScreen;
