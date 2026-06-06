import { Link } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import Seo from "../components/Seo.jsx";

export default function NotFound() {
  return (
    <section className="page-shell flex min-h-[60vh] items-center justify-center text-center">
      <Seo title="Page Not Found" path="/404" />
      <div>
        <h1 className="text-4xl font-black text-slate-950 dark:text-white">Page not found</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">The page may have moved or the URL is incorrect.</p>
        <Link to="/" className="mt-6 inline-block">
          <Button>Go home</Button>
        </Link>
      </div>
    </section>
  );
}

