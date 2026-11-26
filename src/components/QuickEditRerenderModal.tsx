import { useState } from "react";
import { X, Loader2, RefreshCw } from "lucide-react";

const PALETTE_OPTIONS = [
  { id: "auto", label: "Автоматична (според темата)" },
  { id: "emerald_royal", label: "Изумрудена джамия" },
  { id: "midnight_sapphire", label: "Среднощен сапфир" },
  { id: "desert_amber", label: "Топъл кехлибар" },
  { id: "parchment_scholar", label: "Светъл ръкопис" },
  { id: "obsidian_glow", label: "Тъмно сияние" },
];

export function QuickEditRerenderModal(props: {
  job: any;
  onClose: () => void;
  onSubmit: (payload: {
    id: string;
    title: string;
    bulgarian?: string;
    motionPalette?: string;
  }) => Promise<void>;
}) {
  const initialTitle = String(props.job?.data?.topic || props.job?.title || "").trim();
  const initialBulgarian = String(props.job?.data?.bulgarian || "").trim();
  const initialPalette = String(props.job?.data?.motionPalette || "auto");

  const [title, setTitle] = useState(initialTitle);
  const [bulgarian, setBulgarian] = useState(initialBulgarian);
  const [motionPalette, setMotionPalette] = useState(initialPalette);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await props.onSubmit({
        id: props.job.id,
        title: title.trim() || initialTitle,
        bulgarian: bulgarian.trim() || undefined,
        motionPalette,
      });
      props.onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-foreground">
            ✏️ Бърза редакция и повторен рендер
          </h3>
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              Горно заглавие на видеото
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">
              Цветова палитра (Motion Graphics)
            </label>
            <select
              value={motionPalette}
              onChange={(e) => setMotionPalette(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {PALETTE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {initialBulgarian && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Текст на субтитрите / озвучаването (по желание)
              </label>
              <textarea
                rows={5}
                value={bulgarian}
                onChange={(e) => setBulgarian(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Отказ
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 transition cursor-pointer"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
            Запази и рендирай пак
          </button>
        </div>
      </div>
    </div>
  );
}
