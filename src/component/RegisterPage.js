import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./LoginPage.css";

function RegisterPage() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Step 1 fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 2 fields
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  const [error, setError] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const referralCode = searchParams.get("ref");

  // ✅ Generate or load device ID
  useEffect(() => {
    const storedDeviceId = localStorage.getItem("device_id");
    if (storedDeviceId) {
      setDeviceId(storedDeviceId);
    } else {
      const newDeviceId = uuidv4();
      localStorage.setItem("device_id", newDeviceId);
      setDeviceId(newDeviceId);
    }
  }, []);

  // ✅ Step 1 validation
  const handleNext = () => {
    if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
      setError("Please fill all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setStep(2);
  };

  // ✅ Final registration
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!country || !state || !city || !address) {
      setError("Please fill all address fields.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("https://test.shahryarinfo.com/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: firstName + " " + lastName,
          email,
          phone,
          password,
          device_id: deviceId,
          referral_code: referralCode || null,
          country,
          state,
          city,
          address,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed");
      } else {
        console.log("✅ Registered:", data);
        navigate("/pakistan/login");
      }
    } catch (err) {
      console.error("❌ Error:", err);
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <form onSubmit={handleRegister} className="login-card">
        <h2 className="login-title">Register</h2>
        <p className="login-subtitle">Create your account to access the platform.</p>

        {error && <p className="error-text">{error}</p>}

        {/* ✅ Step 1 - Basic Info */}
        {step === 1 && (
          <>
            <div className="double-row">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="login-input"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="login-input"
              />
            </div>

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
            />

            <input
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="login-input"
            />

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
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

            <div className="password-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="login-input"
              />
              <span
                className="eye-icon"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button type="button" className="login-btn" onClick={handleNext}>
              Next →
            </button>
          </>
        )}

        {/* ✅ Step 2 - Address Info */}
        {step === 2 && (
          <>
            <div className="double-row">
              <input
                type="text"
                placeholder="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="login-input"
              />
              <input
                type="text"
                placeholder="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="login-input"
              />
            </div>

            <div className="double-row">
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="login-input"
              />
              <textarea
                placeholder="Full Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="login-input"
                style={{ height: "45px", resize: "none" }}
              ></textarea>
            </div>

          {/* ✅ Back & Register buttons in one column */}
<div className="button-column">
  <button
    type="button"
    className="login-btn back-btn"
    onClick={() => setStep(1)}
    disabled={isLoading}
  >
    ← Back
  </button>

  <button type="submit" className="login-btn" disabled={isLoading}>
    {isLoading ? "Registering..." : "Register"}
  </button>
</div>

          </>
        )}

        <div className="register-footer">
          <p style={{ color: "black" }}>
            Already have an account? <Link to="/pakistan/login">Login</Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default RegisterPage;
