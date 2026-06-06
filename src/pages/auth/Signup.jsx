import { Chrome } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";

export default function Signup() {
  const { signup, loginWithGoogle, authErrorMessage } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signup(form);
      navigate("/dashboard", { replace: true });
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
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-shell max-w-xl">
      <Seo title="Signup" path="/signup" />
      <div className="panel p-6">
        <h1 className="text-2xl font-black text-slate-950 dark:text-white">Create account</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="label">Name</span>
            <input className="field mt-1" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label className="block">
            <span className="label">Email</span>
            <input className="field mt-1" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input className="field mt-1" type="password" minLength="8" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </label>
          {error && <p className="rounded-md bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-100">{error}</p>}
          <Button type="submit" loading={loading} className="w-full">Create account</Button>
        </form>
        <Button variant="secondary" onClick={google} loading={loading} className="mt-3 w-full">
          <Chrome className="h-4 w-4" />
          Continue with Google
        </Button>
        <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
          Already registered? <Link to="/login" className="font-semibold text-vault-700 dark:text-vault-100">Login</Link>
        </p>
      </div>
    </section>
  );
}
