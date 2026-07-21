import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import Landing from "./pages/Landing";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Navbar from "./components/Navbar";

// Session storage means each new browser session starts at the login
// screen; the same tab stays signed in across reloads until logout
// or the token expires.
const TOKEN_KEY = "messmate_token";

function readSession() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      sessionStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return { token, role: decoded.role, name: decoded.name };
  } catch {
    sessionStorage.removeItem(TOKEN_KEY);
    return null;
  }
}

function App() {
  const [session, setSession] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSession(readSession());
    setChecked(true);
  }, []);

  const handleLogin = (token) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    setSession(readSession());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setSession(null);
  };

  if (!checked) return null;

  if (!session) {
    return <Landing onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <Navbar role={session.role} name={session.name} onLogout={handleLogout} />
      <div className="app-main">
        {session.role === "admin" ? <AdminDashboard /> : <StudentDashboard />}
      </div>
    </div>
  );
}

export default App;