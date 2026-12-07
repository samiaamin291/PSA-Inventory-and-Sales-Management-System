import { useState } from "react";
import { ArrowRight, Boxes, Check, Eye, EyeOff, LockKeyhole, Mail, PackageCheck } from "lucide-react";
import { apiFetch, apiUrl } from "../api";
import "./AuthPage.css";

export default function AuthPage({ initialMode = "login", onAuth }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const response = await apiFetch(apiUrl(`auth/${mode}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Please try again.");
      localStorage.setItem("psaInventoryToken", result.token);
      onAuth(result.user);
    } catch (error) {
      setMessage(error.message || "We couldn't connect. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const isSignup = mode === "signup";

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="PSA inventery overview">
        <a className="auth-brand" href="/" aria-label="PSA inventery home"><span className="auth-brand-icon"><Boxes size={20} /></span><span>PSA <b>inventery</b></span></a>
        <div className="auth-story-content">
          <span className="auth-eyebrow"><PackageCheck size={15} /> INVENTORY, MADE CLEAR</span>
          <h1>Everything in its place.<br /><span>Every day in view.</span></h1>
          <p>Keep stock, orders, and deliveries moving together with one clear workspace for your team.</p>
          <div className="auth-benefits"><span><Check size={16} /> See stock across your warehouses</span><span><Check size={16} /> Keep orders and shipments in sync</span><span><Check size={16} /> Make confident, timely decisions</span></div>
        </div>
        <div className="auth-story-footer"><span className="auth-footer-mark" /> Clear operations, from stockroom to doorstep.</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><span className="auth-brand-icon"><Boxes size={19} /></span><span>PSA <b>inventery</b></span></div>
          <div className="auth-heading"><span>{isSignup ? "GET STARTED" : "WELCOME BACK"}</span><h2>{isSignup ? "Create your account" : "Sign in to your workspace"}</h2><p>{isSignup ? "Set up your account to manage your inventory." : "Enter your details to pick up where you left off."}</p></div>
          <form className="auth-form" onSubmit={submit}>
            {isSignup && <label className="auth-field"><span>Your name</span><div><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Jordan Lee" minLength={2} maxLength={80} required /><PackageCheck size={17} /></div></label>}
            <label className="auth-field"><span>Email address</span><div><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required /><Mail size={17} /></div></label>
            <label className="auth-field"><span>Password</span><div><input type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? "At least 8 characters" : "Enter your password"} minLength={isSignup ? 8 : undefined} maxLength={128} required /><button className="auth-password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {isSignup && <p className="auth-password-note"><LockKeyhole size={13} /> Use at least 8 characters for your password.</p>}
            {message && <div className="auth-error" role="alert">{message}</div>}
            <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? "Please wait…" : isSignup ? "Create account" : "Sign in"}<ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">{isSignup ? "Already have an account?" : "New to PSA inventery?"} <button type="button" onClick={() => { setMode(isSignup ? "login" : "signup"); setMessage(""); }}>{isSignup ? "Sign in" : "Create an account"}</button></p>
          <p className="auth-legal">By continuing, you agree to use your account responsibly.</p>
        </div>
      </section>
    </main>
  );
}
