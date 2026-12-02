import React, { useState } from "react";
import api from "../api/axiosConfig";

export default function AuthPage({ onAuthenticated, initialError }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === "signup";

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setNotice("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      await api.get("/auth/csrf");
      if (isSignup) {
        await api.post("/auth/signup", { fullName, email, password });
        setPassword("");
        setNotice("Your registration is submitted. An administrator must approve your account before you can sign in.");
        setMode("login");
      } else {
        const response = await api.post("/auth/login", { email, password });
        onAuthenticated(response.data);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We couldn't complete your request. Check the connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-layout">
        <div className="auth-photo-panel">
          <img
            src="/swami-samarth.jpg"
            alt="Shree Swami Samarth seated before the hospital"
          />
          <div className="auth-photo-shade" />
          <div className="auth-photo-brand">
            <img src="/hospital-logo.png" alt="" />
            <div>
              <span>SADGURU MOREDADA TRUST</span>
              <strong>Charitable Hospital</strong>
            </div>
          </div>
          <div className="auth-photo-caption">
            <span>॥ श्री स्वामी समर्थ ॥</span>
            <h1>Care with compassion.</h1>
            <p>Ayurvedic healing, Panchakarma care, and thoughtful patient service.</p>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-card">
            <div className="auth-mobile-brand">
              <img src="/hospital-logo.png" alt="" />
              <span>Sadguru Moredada Charitable Hospital</span>
            </div>
            <span className="eyebrow">{isSignup ? "STAFF ACCOUNT" : "CLINIC CONSOLE"}</span>
            <h2>{isSignup ? "Create your account" : "Welcome back"}</h2>
            <p className="auth-intro">
              {isSignup
                ? "Request access to the hospital management system."
                : "Sign in to continue to the hospital management system."}
            </p>

            {(initialError || error) && <div className="auth-message auth-error" role="alert">{error || initialError}</div>}
            {notice && <div className="auth-message auth-success" role="status">{notice}</div>}

            <form className="auth-form" onSubmit={handleSubmit}>
              {isSignup && (
                <div>
                  <label htmlFor="signup-name">Full name</label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    maxLength="150"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    required
                  />
                </div>
              )}
              <div>
                <label htmlFor="auth-email">Email address</label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  maxLength="254"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  minLength={isSignup ? 12 : undefined}
                  maxLength="64"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                {isSignup && <small className="auth-help">Use at least 12 characters. New accounts require admin approval.</small>}
              </div>
              <button className="btn auth-submit" type="submit" disabled={submitting}>
                {submitting ? "Please wait…" : isSignup ? "Request access" : "Sign in"}
                {!submitting && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <p className="auth-switch">
              {isSignup ? "Already have an account?" : "Need staff access?"}{" "}
              <button type="button" onClick={() => changeMode(isSignup ? "login" : "signup")}>
                {isSignup ? "Sign in" : "Create account"}
              </button>
            </p>
          </div>
          <footer className="auth-footer">
            <span>© {new Date().getFullYear()} Sadguru Moredada Charitable Hospital</span>
            <span>Ayurvedic care · Panchakarma</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
