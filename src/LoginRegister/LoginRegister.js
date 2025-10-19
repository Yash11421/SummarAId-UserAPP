import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./LoginRegister.css";
import Footer from "../Footer/Footer";
import logo from "./SummarAId_4.svg";


function LoginRegister() {
  const [mode, setMode] = useState("login");
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [adminapprovalmessage, setAdminApprovalMessage] = useState("");
  const [showForm, setShowForm] = useState(false); 
  const [confirmPassword, setConfirmPassword] = useState("");
const [passwordError, setPasswordError] = useState("");
const [email, setEmail] = useState("");
const [emailError, setEmailError] = useState("");

// validate password match in real-time
useEffect(() => {
  if (mode === "register-password") {
    if (confirmPassword && password !== confirmPassword) {
      setPasswordError("Passwords do not match ❌");
    } else {
      setPasswordError("");
    }
  }
}, [password, confirmPassword, mode]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setMessage("");
    setUsername("");
    setPassword("");
    setError("");
    setAdminApprovalMessage("");
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
  
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !emailRegex.test(value)) {
      setEmailError("Email must be like 'tempuser@abc.com' ");
    } else {
      setEmailError("");
    }
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await axios.post("http://localhost:5000/login", {
          username,
          password,
        });
        console.log('LOGIN DATA', res.data)
        if (res.data?.status === "Active") {
          console.log("User is active");
          localStorage.setItem("isLoggedIn", "true");
          navigate("/dashboard", { state: { userName: username } });
        } else {
          console.log("User is not active");
          setMessage('Admin Approval Required')
        }
      } else {
        const res = await axios.post("http://localhost:5000/register", {
          username,
          email,
          password
        });
        setAdminApprovalMessage("Thanks for registering, please wait for admin to activate your account");
      }
    } catch (err) {
      console.log('ERROR', err);
      setError(err.response.data.error);
    } finally {
      setLoading(false);
    }
  };

  const goback = () => {
    setMode("register");
    setPasswordError("")
    setConfirmPassword("")
    setPassword("")

  }

  const closeForm = () => {
    setShowForm(false);
    setUsername("");
    setPassword("");
    setError("");
    setMessage("");
    setAdminApprovalMessage("");
  };

  return (
    <div className="login-page">
      {loading && (
        <div className="loader-overlay">
          <div className="spinner"></div>
        </div>
      )}

      {/* Navigation Header */}
      <nav className="navbar-loginregister">
        <div className="navbar-brand">
          <h1>
            <img src={logo} alt="SummarAId logo" className="logo-icon" />
             Summar
             <span className="sub-header">AI</span>
             d
          </h1>
        </div>
        <div className="navbar-auth">
          <button
            className="auth-btn"
            onClick={() => setShowForm(true)}
          >
            Join Us
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h2>Transform your documents into clear, actionable summaries 🪄</h2>
          <p>Powered by advanced 🧠 AI technology</p>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <div className="features-header">
          <span className="subheader-span1">What we offer <span className="subheader-span2">(summaries that work as hard as you do)</span></span>
        </div>
        <div className="features-container">
          <div className="feature-card">
            <div className="feature-icon">📄</div>
            <h3>Upload PDF Documents</h3>
            <p>Easily upload your PDF files and get instant access to intelligent document processing</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI-Powered Summaries</h3>
            <p>Get comprehensive summaries of your documents using advanced artificial intelligence</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Chat History Sessions</h3>
            <p>Maintain organized chat sessions for each document with complete conversation history</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Export Summaries</h3>
            <p>Export your summarized documents in various formats for easy sharing and reference</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Export Chat History</h3>
            <p>Download complete chat histories for each session with condensed summaries</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Secure & Private</h3>
            <p>Your documents and conversations are kept secure with enterprise-grade encryption</p>
          </div>
        </div>
      </div>

      {/* Login/Register Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="form-container" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeForm}>×</button>
            
            {/* Toggle buttons inside modal */}
            <div className="toggle-buttons">
              <button
                className={`auth-btn ${mode === "login" ? "active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Login
              </button>
              <button
                className={`auth-btn ${mode === "register" || mode === "register-password" ? "active" : ""}`}
                onClick={() => switchMode("register")}
              >
                Register
              </button>
            </div>

            <h2>
              {adminapprovalmessage
                ? adminapprovalmessage
                : mode === "login"
                  ? (error ? <span className="error-message">TRY AGAIN 😟</span> : "Welcome Back")
                  : mode === "register"
                    ? "Get Started"
                    : "Set Your Password"}
            </h2>

            {!adminapprovalmessage && (
              <>
                {/* LOGIN SCREEN */}
                {mode === "login" && (
                  <>
                    <label>Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username"
                    />

                    <label>Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                    />

                    <button className="submit-btn" onClick={handleSubmit}>
                      🚀 Sign In
                    </button>
                  </>
                )}

                {/* REGISTER STEP 1 (Username) */}
                {mode === "register" && (
                  <>
                    <label>Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose a username"
                    />
                    <label>Email</label>
                    <input
                      type="text"
                      value={email}
                      onChange={handleEmailChange}
                      placeholder="Enter your email"
                    />
                    {emailError && <p className="error-message">{emailError}</p>}

                    <button 
                      className="submit-btn" 
                      onClick={() => setMode("register-password")}
                      disabled={!!emailError || !username || !email}
                    >
                      Next ➡
                    </button>
                  </>
                )}

                {/* REGISTER STEP 2 (Password + Confirm Password) */}
                {mode === "register-password" && (
                  <>
                    <label>Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                    />

                    <label>Confirm Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                    />

                    {passwordError && <p className="error-message">{passwordError}</p>}

                    <div className="form-actions">
                      <button className="back-btn" onClick={() => goback()}>
                        ⬅ Back
                      </button>
                      <button
                        className="submit-btn"
                        onClick={handleSubmit}
                        disabled={!!passwordError || !password || !confirmPassword}
                      >
                        🚀 Register
                      </button>
                    </div>
                  </>
                )}

                {/* Error & Messages */}
                {error && <p className="error-message">⚠ {error}</p>}
                {message && <p className="error-message">! {message}</p>}
              </>
            )}
          </div>
        </div>
)}


      {/* Footer */}
      <div className="footer-section">
        <Footer />
      </div>
    </div>
  );
}

export default LoginRegister;