import { X } from "lucide-react";
import Button from "../ui/Button.jsx";

export default function PdfViewer({ title, url, onClose }) {
  if (!url) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 p-3 backdrop-blur">
      <div className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="truncate text-sm font-semibold sm:text-base">{title}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close PDF viewer">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <iframe className="pdf-frame w-full flex-1 bg-slate-100 dark:bg-slate-950" src={url} title={title} />
      </div>
    </div>
  );
}

