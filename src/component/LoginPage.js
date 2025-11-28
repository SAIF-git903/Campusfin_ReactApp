import React, { useState } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid'; // npm install uuid
import { FaEye, FaEyeSlash } from 'react-icons/fa'; // 👁️ Eye icons
import './LoginPage.css';

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // 👁️ toggle state
  const navigate = useNavigate();
  const { country } = useParams();

  // Function to get or generate device ID
  const getDeviceId = () => {
    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
      deviceId = uuidv4(); // generate a new UUID
      localStorage.setItem('device_id', deviceId);
    }
    return deviceId;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please enter email and password.');
      return;
    }

    setLoading(true);
    setError('');

    const deviceId = getDeviceId(); // Get or generate device ID

    // ✅ Log the data being sent
    console.log('Sending login data:', { email, password, device_id: deviceId });

    try {
      const response = await fetch('https://test.shahryarinfo.com/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email, password, device_id: deviceId }),
      });

      const data = await response.json();

      // ✅ Log API response
      console.log('Response from API:', data);

      if (response.ok && data.success) {
        // Save user and dailyReward in localStorage
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('dailyReward', JSON.stringify(data.dailyReward));

        // Pass to parent
        onLogin({ user: data.user, dailyReward: data.dailyReward });

        // Navigate to dashboard
        navigate(`/${country}/user`);
      } else {
        setError(data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <form onSubmit={handleLogin} className="login-card">
        <h2 className="login-title">Sign in</h2>
        <p className="login-subtitle">To access your MCQ platform.</p>

        {error && <p className="error-text">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="login-input"
        />

        {/* Password field with eye icon */}
        <div className="password-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
          />
          <span
            className="eye-icon"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        {/* <div className="login-footer">
          <a href="#" className="forgot-password">Forgot Password?</a>
        </div> */}

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? 'Signing In...' : 'Sign In'}
        </button>

        <div className="register-footer">
          <p style={{ color: 'black' }}>
            Don't have an account? <Link to={`/${country}/register`}>Register</Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
