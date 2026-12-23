// Login / Sign up popup. Both forms are controlled forms with validation.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { DASHBOARD_PATH } from "../config";
import useForm from "../hooks/useForm";
import { validateLogin, validateSignup } from "../utils/validators";
import FormField from "./FormField";

// accounts made by the seed file, so the evaluator can try every role quickly
const DEMO_ACCOUNTS = [
  { label: "Student", username: "aarav", password: "student123" },
  { label: "Club admin", username: "dhwani", password: "dhwani123" },
  { label: "Super admin", username: "admin", password: "@admin123" },
];

function LoginForm({ onDone }) {
  const { login } = useAuth();
  const form = useForm({ username: "", password: "" }, validateLogin);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const usernameRef = useRef(null);

  // put the cursor in the username box when the popup opens
  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  async function submit(values) {
    setLoading(true);
    setServerError("");
    const result = await login(values.username, values.password);
    setLoading(false);

    if (result.error) setServerError(result.error);
    else onDone(result.user);
  }

  function fillDemo(account) {
    form.reset({ username: account.username, password: account.password });
  }

  return (
    <>
      <form className="auth-form" onSubmit={form.handleSubmit(submit)} noValidate>
        <FormField
          label="Username"
          name="username"
          ref={usernameRef}
          value={form.values.username}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorOf("username")}
          placeholder="Enter username"
          autoComplete="username"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={form.values.password}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          error={form.errorOf("password")}
          placeholder="Enter password"
          autoComplete="current-password"
        />

        {serverError && <p className="auth-error">{serverError}</p>}

        <button className="primary-button auth-submit" type="submit" disabled={loading}>
          {loading ? "Checking..." : "Log in"} <span>→</span>
        </button>
      </form>

      <div className="demo-box">
        <p>Demo accounts (click to fill)</p>
        {DEMO_ACCOUNTS.map((account) => (
          <button type="button" key={account.username} onClick={() => fillDemo(account)}>
            {account.label}: <b>{account.username}</b>
          </button>
        ))}
      </div>
    </>
  );
}

function SignupForm({ onDone }) {
  const { signup } = useAuth();
  const form = useForm({ name: "", username: "", email: "", password: "" }, validateSignup);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(values) {
    setLoading(true);
    setServerError("");
    const result = await signup(values);
    setLoading(false);

    if (result.error) setServerError(result.error);
    else onDone(result.user);
  }

  const common = { onChange: form.handleChange, onBlur: form.handleBlur };

  return (
    <form className="auth-form" onSubmit={form.handleSubmit(submit)} noValidate>
      <FormField label="Full name" name="name" value={form.values.name} error={form.errorOf("name")} placeholder="Your name" {...common} />
      <FormField label="Username" name="username" value={form.values.username} error={form.errorOf("username")} placeholder="Choose a username" autoComplete="username" {...common} />
      <FormField label="College email" name="email" type="email" value={form.values.email} error={form.errorOf("email")} placeholder="yourname@chitkara.edu.in" {...common} />
      <FormField label="Password" name="password" type="password" value={form.values.password} error={form.errorOf("password")} placeholder="At least 6 characters" autoComplete="new-password" {...common} />

      {serverError && <p className="auth-error">{serverError}</p>}

      <button className="primary-button auth-submit" type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create account"} <span>→</span>
      </button>
    </form>
  );
}

function AuthModal() {
  const { closeLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");

  // after login / signup go to the dashboard of that role
  function handleDone(user) {
    closeLogin();
    showToast(`Welcome, ${user.name.split(" ")[0]}!`);
    navigate(DASHBOARD_PATH[user.role]);
  }

  return (
    <div className="auth-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeLogin()}>
      <section className="auth-panel" role="dialog" aria-label="Login or sign up">
        <button className="auth-close" onClick={closeLogin} aria-label="Close">
          ×
        </button>

        <div className="auth-mark">C</div>
        <p className="eyebrow">YOUR CAMPUS. YOUR COMMUNITY.</p>
        <h2>{mode === "login" ? "Welcome back" : "Join CampusX"}</h2>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Log in as student, club admin or super admin."
            : "Create a student account and find your community."}
        </p>

        {mode === "login" ? <LoginForm onDone={handleDone} /> : <SignupForm onDone={handleDone} />}

        <p className="auth-switch">
          {mode === "login" ? "New to CampusX?" : "Already have an account?"}{" "}
          <button type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </section>
    </div>
  );
}

export default AuthModal;
