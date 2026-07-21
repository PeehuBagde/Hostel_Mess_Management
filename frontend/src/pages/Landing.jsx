import { useState } from "react";
import axios from "axios";

const API = "https://messmate-liat.onrender.com";

function Landing({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [adminSecret, setAdminSecret] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        await axios.post(`${API}/api/auth/register`, {
          name,
          email,
          password,
          adminSecret: isAdmin ? adminSecret : undefined,
        });
        setIsSignup(false);
        setError("");
        setPassword("");
        alert("Account created — you can log in now.");
      } else {
        const res = await axios.post(`${API}/api/auth/login`, { email, password });
        onLogin(res.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-mark">M</div>
          <div>
            <h1 className="auth-title">MessMate</h1>
          </div>
        </div>
        <p className="auth-tagline">Your hostel mess, sorted — menu, meals & bill in one place.</p>

        <div className="auth-toggle">
          <button
            type="button"
            className={!isAdmin ? "active" : ""}
            onClick={() => setIsAdmin(false)}
          >
            Student
          </button>
          <button
            type="button"
            className={isAdmin ? "active" : ""}
            onClick={() => setIsAdmin(true)}
          >
            Mess Admin
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <div className="field">
              <label>Full name</label>
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@hostel.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isAdmin && isSignup && (
            <div className="field">
              <label>Admin secret</label>
              <input
                type="text"
                placeholder="Given by your mess office"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                required
              />
            </div>
          )}

          {error && (
            <p style={{ color: "var(--chili)", fontSize: 13.5, marginBottom: 14 }}>
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Please wait…" : isSignup ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to MessMate?"}{" "}
          <span onClick={() => { setIsSignup(!isSignup); setError(""); }}>
            {isSignup ? "Log in" : "Sign up"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Landing;