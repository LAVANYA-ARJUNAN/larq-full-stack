import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getApiErrorMessage, validateEmail } from '../utils/validators';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email, password });
      showToast(`Welcome back, ${data.user.name}.`);
      if (data.user.role === 'admin' && from === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-visual">
        <img src="/images/auth-editorial.jpg" alt="AERA Hydration Vessel in dark water ripples" style={{ objectPosition: 'center' }} />
        <div className="auth-visual-content">
          <span className="eyebrow" style={{ color: '#e4e4e7' }}>
            <span className="uv-dot" /> AERA Member Access
          </span>
          <h2 className="heading-lg">
            Pure hydration, <span className="serif-italic">refined</span>.
          </h2>
        </div>
        <div className="auth-visual-content" style={{ fontSize: '0.88rem', color: '#d4d4d8' }}>
          Manage orders, track shipments, and synchronize your bag seamlessly across devices.
        </div>
      </div>

      <div className="auth-form-pane">
        <div className="auth-card">
          <span className="eyebrow">Welcome Back</span>
          <h1 className="heading-lg" style={{ marginBottom: '8px' }}>Sign In</h1>
          <p className="text-secondary" style={{ fontSize: '0.92rem', marginBottom: '26px' }}>
            Enter your credentials to access your AERA account.
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">Password</label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '22px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            New to AERA?{' '}
            <Link to="/register" style={{ fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'underline' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
