"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { adminFetch, pagesFor, type AdminProduct } from "../../adminApi";

const DOODLES = [
  { value: "chilli", label: "Chilli" },
  { value: "leaf", label: "Leaf" },
  { value: "seed", label: "Seeds" },
  { value: "garlic", label: "Garlic" },
  { value: "wheat", label: "Wheat" },
] as const;

const FIELD =
  "mt-1 w-full rounded-lg border border-[#6E2D1F]/25 bg-white px-3 py-2.5 outline-none focus:border-[#C33130] focus:ring-2 focus:ring-[#C33130]/20";
const BTN_PRIMARY =
  "cursor-pointer rounded-lg bg-[#C33130] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#A82827] disabled:cursor-wait disabled:opacity-60";
const BTN_QUIET =
  "cursor-pointer rounded-lg border border-[#6E2D1F]/25 px-4 py-2.5 text-sm font-semibold transition hover:bg-[#C33130]/10";

/* ------------------------------------------------------------------------ */
/*  Add / edit form                                                          */
/* ------------------------------------------------------------------------ */

function ProductForm({
  products,
  editing,
  onClose,
  onSaved,
}: {
  products: AdminProduct[];
  editing: AdminProduct | null;
  onClose: () => void;
  onSaved: (products: AdminProduct[]) => void;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [line, setLine] = useState(editing?.line ?? "");
  const [desc, setDesc] = useState(editing?.desc ?? "");
  const [color, setColor] = useState(editing?.color ?? "#C33130");
  const [notes, setNotes] = useState<string[]>(editing?.notes ?? []);
  const [noteDraft, setNoteDraft] = useState("");
  const [pair, setPair] = useState(editing?.pair ?? "");
  const [doodle, setDoodle] = useState<string>(editing?.doodle ?? "chilli");
  const [position, setPosition] = useState(editing?.position ?? products.length + 1);
  const [pouchFile, setPouchFile] = useState<File | null>(null);
  const [discFile, setDiscFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const pouchPreview = useMemo(() => (pouchFile ? URL.createObjectURL(pouchFile) : null), [pouchFile]);
  const discPreview = useMemo(() => (discFile ? URL.createObjectURL(discFile) : null), [discFile]);
  useEffect(() => () => { if (pouchPreview) URL.revokeObjectURL(pouchPreview); }, [pouchPreview]);
  useEffect(() => () => { if (discPreview) URL.revokeObjectURL(discPreview); }, [discPreview]);

  /* The other flavours, and where this one would sit among them */
  const others = products.filter((p) => p._id !== editing?._id);
  const slots = others.length + 1;
  const occupant = others[position - 1];
  const order = [...others.map((p) => p.name)];
  order.splice(position - 1, 0, name.trim() || (editing ? editing.name : "New product"));

  function addNote() {
    const n = noteDraft.trim();
    if (!n) return;
    if (notes.length >= 6) return setError("A flavour can have up to 6 ingredient pills.");
    if (!notes.includes(n)) setNotes([...notes, n]);
    setNoteDraft("");
    setError("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const allNotes = noteDraft.trim() ? [...notes, noteDraft.trim()] : notes;
    if (!editing && (!pouchFile || !discFile)) return setError("Upload both the pack image and the khakhra image.");
    if (allNotes.length === 0) return setError("Add at least one ingredient pill.");

    const body = new FormData();
    body.set("name", name);
    body.set("line", line);
    body.set("desc", desc);
    body.set("color", color);
    body.set("pair", pair);
    body.set("doodle", doodle);
    body.set("position", String(position));
    body.set("notes", JSON.stringify(allNotes));
    if (pouchFile) body.set("pouch", pouchFile);
    if (discFile) body.set("disc", discFile);

    setBusy(true);
    try {
      const res = await adminFetch<{ products: AdminProduct[] }>(
        editing ? `/api/admin/products/${editing._id}` : "/api/admin/products",
        { method: editing ? "PUT" : "POST", body },
      );
      onSaved(res.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product.");
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#2B1810]/55 p-4 md:p-8" role="dialog" aria-modal="true" aria-label={editing ? `Edit ${editing.name}` : "Add product"}>
      <form onSubmit={submit} className="mx-auto w-full max-w-2xl rounded-2xl bg-[#FFFBF2] p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-krisha text-4xl leading-none text-[#C33130]">{editing ? `Edit ${editing.name}` : "Add product"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-1.5 hover:bg-[#C33130]/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Name
            <input className={FIELD} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required placeholder="Masala" />
          </label>
          <label className="text-sm font-semibold">
            Tagline
            <input className={FIELD} value={line} onChange={(e) => setLine(e.target.value)} maxLength={60} required placeholder="the spicy one" />
          </label>
        </div>

        <label className="mt-4 block text-sm font-semibold">
          Description
          <textarea className={`${FIELD} min-h-24`} value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={300} required />
        </label>

        <div className="mt-4">
          <p className="text-sm font-semibold">Ingredient pills <span className="font-normal text-[#6B5E52]">({notes.length}/6)</span></p>
          <div className="mt-2 flex flex-wrap gap-2">
            {notes.map((n) => (
              <span key={n} className="flex items-center gap-1.5 rounded-full border border-[#6E2D1F]/25 bg-white py-1 pr-1.5 pl-3 text-sm">
                {n}
                <button type="button" onClick={() => setNotes(notes.filter((x) => x !== n))} aria-label={`Remove ${n}`} className="cursor-pointer rounded-full p-0.5 hover:bg-[#C33130]/15">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              className={`${FIELD} mt-0`}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addNote();
                }
              }}
              maxLength={40}
              placeholder="Type an ingredient and press Enter"
              aria-label="New ingredient pill"
            />
            <button type="button" onClick={addNote} className={BTN_QUIET}>Add</button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-semibold">
            Best with
            <input className={FIELD} value={pair} onChange={(e) => setPair(e.target.value)} maxLength={40} required placeholder="Masala chai" />
          </label>
          <label className="text-sm font-semibold">
            Doodle
            <select className={FIELD} value={doodle} onChange={(e) => setDoodle(e.target.value)}>
              {DOODLES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </label>
          <div className="text-sm font-semibold">
            Page colour
            <div className="mt-1 flex items-center gap-2">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Page colour" className="h-[42px] w-12 cursor-pointer rounded-lg border border-[#6E2D1F]/25 bg-white p-1" />
              <code className="text-xs text-[#6B5E52]">{color.toUpperCase()}</code>
            </div>
            <p className="mt-1 text-xs font-normal text-[#6B5E52]">Use a dark colour: light text sits on it.</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {([
            { label: "Pack image", file: pouchFile, set: setPouchFile, preview: pouchPreview, current: editing?.pouch },
            { label: "Khakhra round image", file: discFile, set: setDiscFile, preview: discPreview, current: editing?.disc },
          ] as const).map((f) => {
            const shown = f.preview ?? f.current;
            return (
              <div key={f.label} className="text-sm font-semibold">
                {f.label}
                <div className="mt-1 flex items-center gap-3 rounded-lg border border-dashed border-[#6E2D1F]/30 bg-white p-3">
                  {shown ? (
                    <Image src={shown} alt="" width={56} height={56} unoptimized className="h-14 w-14 shrink-0 rounded-md bg-[#F2E4D6] object-contain" />
                  ) : (
                    <span className="h-14 w-14 shrink-0 rounded-md bg-[#F2E4D6]" />
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => f.set(e.target.files?.[0] ?? null)}
                    aria-label={f.label}
                    className="min-w-0 text-xs font-normal"
                  />
                </div>
                <p className="mt-1 text-xs font-normal text-[#6B5E52]">
                  {editing ? "Leave empty to keep the current image. " : ""}PNG, JPG or WebP, up to 5 MB. A transparent PNG or WebP looks best.
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-[#6E2D1F]/15 bg-[#F2E4D6]/60 p-4">
          <label className="text-sm font-semibold">
            Where in the notebook
            <select className={FIELD} value={position} onChange={(e) => setPosition(Number(e.target.value))}>
              {Array.from({ length: slots }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  Flavour {n} &mdash; pages {pagesFor(n)}
                  {others[n - 1] ? ` (now ${others[n - 1].name})` : n === slots ? " (at the end)" : ""}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-sm text-[#4A3729]">
            {occupant
              ? `This takes pages ${pagesFor(position)}. ${occupant.name} and every flavour after it move forward by two pages.`
              : `This goes at the end of the flavours, on pages ${pagesFor(position)}.`}
          </p>
          <p className="mt-2 text-xs text-[#6B5E52]">
            Resulting order: {order.map((n, i) => (
              <span key={i} className={i === position - 1 ? "font-bold text-[#C33130]" : ""}>{i ? " \u2192 " : ""}{n}</span>
            ))}
          </p>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-[#C33130]/10 px-3 py-2 text-sm text-[#8F1F1E]">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className={BTN_QUIET}>Cancel</button>
          <button type="submit" disabled={busy} className={BTN_PRIMARY}>
            {busy ? "Saving\u2026" : editing ? "Save changes" : "Add to notebook"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/*  Products page                                                            */
/* ------------------------------------------------------------------------ */

export default function ProductsAdminPage() {
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState<{ editing: AdminProduct | null } | null>(null);
  const [removing, setRemoving] = useState<AdminProduct | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    adminFetch<{ products: AdminProduct[] }>("/api/admin/products")
      .then((r) => alive && setProducts(r.products))
      .catch((e) => alive && setError(e instanceof Error ? e.message : "Could not load the products."));
    return () => {
      alive = false;
    };
  }, []);

  async function confirmRemove() {
    if (!removing) return;
    setRemoveBusy(true);
    try {
      const r = await adminFetch<{ products: AdminProduct[] }>(`/api/admin/products/${removing._id}`, { method: "DELETE" });
      setProducts(r.products);
      setRemoving(null);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove the product.");
      setRemoving(null);
    }
    setRemoveBusy(false);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-krisha text-5xl leading-none text-[#C33130]">Products</h1>
          <p className="mt-2 text-[#6B5E52]">
            These are the flavours in the notebook on the Products page, in page order. Each takes two pages.
          </p>
        </div>
        <button type="button" onClick={() => setForm({ editing: null })} disabled={!products} className={`${BTN_PRIMARY} flex items-center gap-2`}>
          <Plus className="h-4 w-4" strokeWidth={2.6} /> Add product
        </button>
      </div>

      {error && <p role="alert" className="mt-6 rounded-lg bg-[#C33130]/10 px-4 py-3 text-sm text-[#8F1F1E]">{error}</p>}
      {!products && !error && <p className="mt-6 text-[#6B5E52]">Loading&hellip;</p>}

      {products && products.length === 0 && (
        <p className="mt-6 rounded-2xl border border-[#6E2D1F]/15 bg-[#FFFBF2] p-6 text-[#6B5E52]">
          The notebook has no flavours yet, so visitors see &ldquo;New flavours are on the way&rdquo;. Add the first product, or run{" "}
          <code className="rounded bg-[#F2E4D6] px-1.5 py-0.5">npm run seed-products</code> in the backend folder to load the five original flavours.
        </p>
      )}

      {products && products.length > 0 && (
        <ul className="mt-6 space-y-3">
          {products.map((p) => (
            <li key={p._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#6E2D1F]/15 bg-[#FFFBF2] p-4">
              <div className="w-20 shrink-0 text-center">
                <p className="text-[11px] tracking-wide text-[#6B5E52] uppercase">Pages</p>
                <p className="font-krisha text-3xl leading-none" style={{ color: p.color }}>{pagesFor(p.position)}</p>
              </div>
              <Image src={p.pouch} alt="" width={56} height={64} unoptimized className="h-16 w-14 shrink-0 object-contain" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="flex items-center gap-2 font-bold">
                  <i className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: p.color }} />
                  {p.name} <span className="font-normal text-[#6B5E52]">&middot; {p.line}</span>
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-[#4A3729]">{p.desc}</p>
                <p className="mt-1.5 flex flex-wrap gap-1.5">
                  {p.notes.map((n) => <span key={n} className="rounded-full bg-[#F2E4D6] px-2.5 py-0.5 text-xs">{n}</span>)}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm({ editing: p })} className={`${BTN_QUIET} flex items-center gap-1.5`}>
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                <button type="button" onClick={() => setRemoving(p)} className={`${BTN_QUIET} flex items-center gap-1.5 text-[#8F1F1E]`}>
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {form && products && (
        <ProductForm
          products={products}
          editing={form.editing}
          onClose={() => setForm(null)}
          onSaved={(list) => {
            setProducts(list);
            setForm(null);
            setError("");
          }}
        />
      )}

      {removing && products && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1810]/55 p-4" role="alertdialog" aria-modal="true" aria-label={`Remove ${removing.name}`}>
          <div className="w-full max-w-md rounded-2xl bg-[#FFFBF2] p-6 shadow-2xl">
            <h2 className="text-xl font-bold">Remove {removing.name}?</h2>
            <p className="mt-2 text-sm text-[#4A3729]">
              Its pages {pagesFor(removing.position)} are taken out of the Products notebook
              {removing.position < products.length ? ", and the flavours after it move forward by two pages" : ""}. Nothing else on the website changes.
              This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setRemoving(null)} className={BTN_QUIET}>Keep it</button>
              <button type="button" onClick={confirmRemove} disabled={removeBusy} className={BTN_PRIMARY}>
                {removeBusy ? "Removing\u2026" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
