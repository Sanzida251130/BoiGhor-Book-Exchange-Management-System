import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, register, user, bootstrapping } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const redirectTo =
    typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/browse";
  const composeReceiverId = location.state?.compose?.receiverId;
  const composeBookId = location.state?.compose?.bookId;
  const postAuthRouterState = useMemo(() => {
    if (!composeReceiverId) return undefined;
    return {
      compose: {
        receiverId: String(composeReceiverId),
        ...(composeBookId ? { bookId: String(composeBookId) } : {}),
      },
    };
  }, [composeReceiverId, composeBookId]);
  const [mode, setMode] = useState("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regUserType, setRegUserType] = useState("Student");
  const [regInstitution, setRegInstitution] = useState("");
  const [regArea, setRegArea] = useState("");
  const [regContact, setRegContact] = useState("");
  const [regPicture, setRegPicture] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (location.hash === "#register") {
      setMode("register");
    }
  }, [location.hash]);

  useEffect(() => {
    if (!bootstrapping && user) {
      navigate(redirectTo, { replace: true, state: postAuthRouterState });
    }
  }, [bootstrapping, user, navigate, redirectTo, postAuthRouterState]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(loginEmail.trim(), loginPassword);
      navigate(redirectTo, { replace: true, state: postAuthRouterState });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        userType: regUserType,
        institution: regInstitution.trim(),
        area: regArea.trim(),
        contactNumber: regContact.trim(),
        profilePicture: regPicture.trim() || undefined,
      });
      navigate(redirectTo, { replace: true, state: postAuthRouterState });
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (bootstrapping) {
    return (
      <main className="container">
        <p className="book-text">Loading…</p>
      </main>
    );
  }

  return (
    <main className="container">
      <section aria-labelledby="auth-title">
        <div className="section-title">
          <h2 id="auth-title">{mode === "login" ? "Login" : "Create account"}</h2>
          <p>BoiGhor — sign in or register to exchange books</p>
        </div>

        <div className="auth-mode-toggle" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`btn ${mode === "login" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`btn ${mode === "register" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Register
          </button>
        </div>

        {error ? (
          <p className="form-message form-message--error" role="alert">
            {error}
          </p>
        ) : null}

        {mode === "login" ? (
          <div className="form-card">
            <form onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={submitting}>
                  {submitting ? "Signing in…" : "Login"}
                </button>
                <Link className="btn btn-ghost" to="/">
                  Back to home
                </Link>
              </div>
            </form>
          </div>
        ) : (
          <div className="form-card">
            <form onSubmit={handleRegister}>
              <div className="field">
                <label htmlFor="reg-name">Full name</label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="reg-password">Password</label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
                <p className="help-text">At least 6 characters</p>
              </div>

              <div className="field">
                <label htmlFor="reg-user-type">User type</label>
                <select
                  id="reg-user-type"
                  name="userType"
                  required
                  value={regUserType}
                  onChange={(e) => setRegUserType(e.target.value)}
                >
                  <option value="Student">Student</option>
                  <option value="Public">Public</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="reg-institution">Institution name</label>
                <input
                  id="reg-institution"
                  name="institution"
                  type="text"
                  required
                  value={regInstitution}
                  onChange={(e) => setRegInstitution(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="reg-area">Area name</label>
                <input
                  id="reg-area"
                  name="area"
                  type="text"
                  required
                  value={regArea}
                  onChange={(e) => setRegArea(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="reg-contact">Contact number</label>
                <input
                  id="reg-contact"
                  name="contactNumber"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={regContact}
                  onChange={(e) => setRegContact(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="reg-picture">Profile picture URL (optional)</label>
                <input
                  id="reg-picture"
                  name="profilePicture"
                  type="url"
                  placeholder="https://…"
                  value={regPicture}
                  onChange={(e) => setRegPicture(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={submitting}>
                  {submitting ? "Creating account…" : "Register"}
                </button>
                <Link className="btn btn-ghost" to="/">
                  Back to home
                </Link>
              </div>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
