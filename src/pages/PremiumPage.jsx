import { Check, Crown } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import Button from "../components/ui/Button.jsx";
import { premiumPlans } from "../config/site.js";
import { useAuth } from "../contexts/AuthContext.jsx";
import { startPremiumCheckout } from "../services/paymentService.js";
import { currency } from "../utils/format.js";

export default function PremiumPage() {
  const { currentUser, isPremium, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState("");
  const [message, setMessage] = useState("");

  async function checkout(planId) {
    if (!currentUser) {
      navigate("/login", { state: { from: "/premium" } });
      return;
    }

    setLoadingPlan(planId);
    setMessage("");
    try {
      await startPremiumCheckout({
        planId,
        user: currentUser,
        onSuccess: async () => {
          await refreshProfile();
          setMessage("Premium activated successfully. Sign out and sign back in if premium files do not unlock immediately.");
        }
      });
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoadingPlan("");
    }
  }

  return (
    <section className="page-shell">
      <Seo title="Premium Membership" path="/premium" />
      <div className="mb-6 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-vault-700 dark:text-vault-100">Premium membership</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">Unlock important questions and premium study material</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Razorpay checkout is verified on Firebase Cloud Functions before membership is activated.</p>
      </div>

      {message && <p className="mb-5 rounded-md bg-vault-50 p-3 text-sm text-vault-900 dark:bg-vault-900 dark:text-vault-50">{message}</p>}

      <div className="grid gap-5 lg:grid-cols-3">
        {premiumPlans.map((plan) => (
          <article key={plan.id} className="panel flex flex-col p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-950 dark:text-white">{plan.name}</h2>
              {plan.id !== "free" && <Crown className="h-5 w-5 text-amber-500" />}
            </div>
            <p className="mt-4 text-3xl font-black text-slate-950 dark:text-white">{plan.price ? currency(plan.price) : "Free"}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{plan.period}</p>
            <ul className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 text-vault-700 dark:text-vault-100" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              {plan.id === "free" ? (
                <Link to="/notes">
                  <Button variant="secondary" className="w-full">Browse Free Notes</Button>
                </Link>
              ) : (
                <Button className="w-full" onClick={() => checkout(plan.id)} loading={loadingPlan === plan.id} disabled={isPremium}>
                  {isPremium ? "Premium Active" : "Upgrade"}
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

