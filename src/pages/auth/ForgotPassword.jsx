import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../../components/Seo.jsx";
import Button from "../../components/ui/Button.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";

export default function ForgotPassword() {
  const { resetPassword, authErrorMessage } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await resetPassword(email);
      setMessage("Password reset email sent.");
    } catch (err) {
      setMessage(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-shell max-w-xl">
      <Seo title="Forgot Password" path="/forgot-password" />
      <div className="panel p-6">
        <h1 className="text-2xl font-black text-slate-950 dark:text-white">Reset password</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="label">Email</span>
            <input className="field mt-1" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          {message && <p className="rounded-md bg-vault-50 p-3 text-sm text-vault-900 dark:bg-vault-900 dark:text-vault-50">{message}</p>}
          <Button type="submit" loading={loading} className="w-full">Send reset link</Button>
        </form>
        <Link to="/login" className="mt-5 inline-block text-sm font-semibold text-vault-700 dark:text-vault-100">Back to login</Link>
      </div>
    </section>
  );
}
