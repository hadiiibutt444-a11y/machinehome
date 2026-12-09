import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Star, Trash2, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { uploadImage, validateImage } from "@/lib/admin";

export type Img = { url: string; path?: string | null; alt?: string | null; id?: string; previewUrl?: string };

function useUploader(folder: string) {
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const previews = useRef<string[]>([]);
  useEffect(() => () => {
    previews.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);
  const run = async (files: File[]) => {
    const ok = files.filter((f) => {
      const e = validateImage(f);
      if (e) toast.error(`${f.name}: ${e}`);
      return !e;
    });
    if (!ok.length) return [];
    const out: Img[] = [];
    setBusy({ done: 0, total: ok.length });
    for (const f of ok) {
      try {
        const r = await uploadImage(f, folder);
        const previewUrl = URL.createObjectURL(f);
        previews.current.push(previewUrl);
        out.push({ url: r.url, path: r.path, alt: null, previewUrl });
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`);
      }
      setBusy((b) => (b ? { ...b, done: b.done + 1 } : b));
    }
    setBusy(null);
    return out;
  };
  return { busy, run };
}

function DropZone({ onFiles, multiple, busy, label }: { onFiles: (f: File[]) => void; multiple?: boolean; busy: { done: number; total: number } | null; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles(Array.from(e.dataTransfer.files)); }}
      onClick={() => ref.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && ref.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-6 text-center text-sm transition-colors ${over ? "border-electric bg-accent" : "hover:bg-muted/60"}`}
    >
      <input ref={ref} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={(e) => { onFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      {busy ? (
        <div className="w-full max-w-xs">
          <div className="mb-2 flex items-center justify-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Uploading {busy.done}/{busy.total}</div>
          <Progress value={(busy.done / busy.total) * 100} />
        </div>
      ) : (
        <>
          <ImagePlus className="h-6 w-6 text-muted-foreground" />
          <div className="font-semibold">{label}</div>
          <div className="text-xs text-muted-foreground">Drag & drop or click to browse · JPG, PNG, WEBP · max 10 MB</div>
        </>
      )}
    </div>
  );
}

export function SingleImage({ value, onChange, folder, label = "Upload image" }: { value?: string | null; onChange: (url: string | null) => void; folder: string; label?: string }) {
  const { busy, run } = useUploader(folder);
  const [preview, setPreview] = useState<{ url: string; previewUrl: string } | null>(null);
  return (
    <div className="space-y-2">
      {value && (
        <div className="relative inline-block">
          <img src={preview?.url === value ? preview.previewUrl : value} alt="" className="h-32 rounded-md border object-cover" />
          <button type="button" onClick={() => { setPreview(null); onChange(null); }} className="absolute right-1 top-1 rounded-sm bg-card p-1 shadow" aria-label="Remove image"><Trash2 className="h-4 w-4 text-destructive" /></button>
        </div>
      )}
      <DropZone label={value ? "Replace image" : label} busy={busy} onFiles={async (f) => { const r = await run(f.slice(0, 1)); if (r[0]) { setPreview(r[0].previewUrl ? { url: r[0].url, previewUrl: r[0].previewUrl } : null); onChange(r[0].url); } }} />
    </div>
  );
}

export function Gallery({ images, onChange, folder }: { images: Img[]; onChange: (i: Img[]) => void; folder: string }) {
  const { busy, run } = useUploader(folder);
  const [drag, setDrag] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    const next = [...images];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {images.map((im, i) => (
            <div
              key={im.url}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (drag !== null && drag !== i) move(drag, i); setDrag(null); }}
              className={`group relative aspect-square overflow-hidden rounded-md border-2 bg-muted ${i === 0 ? "border-electric" : "border-transparent"}`}
            >
              <img src={im.previewUrl ?? im.url} alt="" className="h-full w-full object-cover" />
              <div className="absolute left-1 top-1 flex items-center gap-1 rounded-sm bg-card/90 px-1 text-[10px] font-bold">
                <GripVertical className="h-3 w-3" />{i === 0 ? "MAIN" : i + 1}
              </div>
              <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-100 md:opacity-0 md:group-hover:opacity-100">
                {i !== 0 ? <button type="button" onClick={() => move(i, 0)} className="rounded-sm bg-card p-1 shadow" aria-label="Set as main"><Star className="h-3.5 w-3.5" /></button> : <span />}
                <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} className="rounded-sm bg-card p-1 shadow" aria-label="Remove"><Trash2 className="h-3.5 w-3.5 text-destructive" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <DropZone label="Add product images" multiple busy={busy} onFiles={async (f) => { const r = await run(f); if (r.length) onChange([...images, ...r]); }} />
      {images.length > 1 && <p className="text-xs text-muted-foreground">Drag thumbnails to reorder. The first image is the main image.</p>}
    </div>
  );
}
