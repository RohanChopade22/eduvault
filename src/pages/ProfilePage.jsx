import { Mail, ShieldCheck, UserRound } from "lucide-react";
import Seo from "../components/Seo.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { formatDate } from "../utils/format.js";

export default function ProfilePage() {
  const { currentUser, profile, isPremium, isAdmin } = useAuth();

  return (
    <section className="page-shell max-w-3xl">
      <Seo title="Profile" path="/profile" />
      <div className="panel p-6">
        <div className="flex items-center gap-4">
          {currentUser.photoURL ? (
            <img className="h-16 w-16 rounded-md object-cover" src={currentUser.photoURL} alt={profile?.name} />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-vault-100 text-vault-900 dark:bg-vault-900 dark:text-vault-50">
              <UserRound className="h-7 w-7" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-black text-slate-950 dark:text-white">{profile?.name}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{isAdmin ? "Admin" : "Student"}</p>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <Mail className="h-5 w-5 text-vault-700 dark:text-vault-100" />
            <dt className="mt-3 text-sm font-semibold">Email</dt>
            <dd className="text-slate-600 dark:text-slate-300">{profile?.email}</dd>
          </div>
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <ShieldCheck className="h-5 w-5 text-vault-700 dark:text-vault-100" />
            <dt className="mt-3 text-sm font-semibold">Premium Status</dt>
            <dd className="text-slate-600 dark:text-slate-300">{isPremium ? "Active" : profile?.premiumStatus || "Free"}</dd>
          </div>
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-sm font-semibold">Joined</dt>
            <dd className="text-slate-600 dark:text-slate-300">{formatDate(profile?.joinedDate)}</dd>
          </div>
          <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
            <dt className="text-sm font-semibold">Premium Expires</dt>
            <dd className="text-slate-600 dark:text-slate-300">{formatDate(profile?.premiumExpiresAt)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

