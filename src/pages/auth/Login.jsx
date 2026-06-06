import { Chrome } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";

export default function Login() {
  const { login, loginWithGoogle, authErrorMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const redirect = location.state?.from || "/dashboard";

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    setLoading(true);
    setError("");
    try {
      await loginWithGoogle();
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-shell max-w-xl">
      <Seo title="Login" path="/login" />
      <div className="panel p-6">
        <h1 className="text-2xl font-black text-slate-950 dark:text-white">Login</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="label">Email</span>
            <input className="field mt-1" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input className="field mt-1" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </label>
          {error && <p className="rounded-md bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-100">{error}</p>}
          <Button type="submit" loading={loading} className="w-full">Login</Button>
        </form>
        <Button variant="secondary" onClick={google} loading={loading} className="mt-3 w-full">
          <Chrome className="h-4 w-4" />
          Continue with Google
        </Button>
        <div className="mt-5 flex justify-between text-sm">
          <Link to="/forgot-password" className="font-semibold text-vault-700 dark:text-vault-100">Forgot password?</Link>
          <Link to="/signup" className="font-semibold text-vault-700 dark:text-vault-100">Create account</Link>
        </div>
      </div>
    </section>
  );
}
