"use client";

import { useRouter } from "next/navigation";
import { useState, type DragEvent, type FormEvent } from "react";
import { CATEGORIES, CATEGORY_LABELS, LOCATIONS, type Category, type Location } from "@/lib/constants";
import type { AiEvaluation } from "@/lib/types";

async function compressImage(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please upload a clear image of the product.");
  }

  const bitmap = await createImageBitmap(file);
  const max = 720;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Please upload a clear image of the product.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.65);
}

function samplePhoto() {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 480;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const gradient = context.createLinearGradient(0, 0, 720, 480);
  gradient.addColorStop(0, "#e6f3ec");
  gradient.addColorStop(1, "#f3f0e8");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 720, 480);
  context.fillStyle = "#1a6b4a";
  context.font = "600 32px Geist, Arial, sans-serif";
  context.fillText("Dell Latitude 5420", 48, 230);
  context.fillStyle = "#66756c";
  context.font = "20px Geist, Arial, sans-serif";
  context.fillText("Sample listing photo for Loop", 48, 270);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function SellForm() {
  const router = useRouter();
  const [category, setCategory] = useState<Category>("Laptops");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [age, setAge] = useState("");
  const [specifications, setSpecifications] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [location, setLocation] = useState<Location>("Yangon");
  const [images, setImages] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    try {
      const next = await Promise.all(Array.from(files).slice(0, 3).map(compressImage));
      setImages(next);
    } catch {
      setError("Please upload a clear image of the product.");
    }
  }

  function fillSample() {
    setCategory("Laptops");
    setBrand("Dell");
    setModel("Latitude 5420");
    setAge("4 years");
    setSpecifications("14-inch business laptop. Keyboard and ports look complete. Suitable for study and office work.");
    setAdditionalInfo("Lid has light wear. Screen is intact. Storage and RAM not verified.");
    setLocation("Yangon");
    setImages([samplePhoto()]);
    setError("");
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    void onFiles(event.dataTransfer.files);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!images.length || !brand.trim() || !model.trim()) {
      setError("Add a photo, brand, and model before requesting an evaluation.");
      return;
    }

    setPending(true);
    setError("");

    try {
      const evaluateResponse = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images,
          category,
          brand,
          model,
          age,
          specifications,
          additionalInfo,
        }),
      });
      const evaluateData = (await evaluateResponse.json().catch(() => ({}))) as {
        error?: string;
        evaluation?: AiEvaluation;
        recommendedCoins?: number;
      };

      if (!evaluateResponse.ok || !evaluateData.evaluation || !evaluateData.recommendedCoins) {
        setError(evaluateData.error ?? "We couldn't analyze this product. Please try again.");
        return;
      }

      const createResponse = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          brand,
          model,
          age,
          specifications,
          additionalInfo,
          images,
          location,
          evaluation: evaluateData.evaluation,
          recommendedCoins: evaluateData.recommendedCoins,
        }),
      });
      const createData = (await createResponse.json().catch(() => ({}))) as {
        error?: string;
        item?: { id: string };
      };

      if (!createResponse.ok || !createData.item) {
        setError(createData.error ?? "The listing could not be created.");
        return;
      }

      router.push(`/sell/evaluation?id=${createData.item.id}`);
      router.refresh();
    } catch {
      setError("The listing could not be created. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="surface-card p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          Photos
        </p>
        <h2 className="mt-2 text-lg font-semibold">Show the product clearly</h2>
        <p className="field-hint">Up to 3 photos. Front, back, and any wear help AI.</p>
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-5 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-[1.25rem] border-2 border-dashed px-4 py-8 text-center transition ${
            dragging
              ? "border-accent bg-accent-soft"
              : "border-line bg-background hover:border-accent"
          }`}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => onFiles(event.target.files)}
            className="sr-only"
            required={images.length === 0}
          />
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
              <path
                d="M4 16.5 8.5 12l3 3 3.5-4.5L20 16.5M8 8.5h.01"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="3.5"
                y="4.5"
                width="17"
                height="15"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </span>
          <span className="mt-3 text-sm font-medium">Drop photos here or browse</span>
          <span className="mt-1 text-xs text-muted">JPG or PNG, up to 3 images</span>
        </label>
        {images.length > 0 ? (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {images.map((src, index) => (
              <img
                key={`${index}-${src.slice(0, 24)}`}
                src={src}
                alt={`Product preview ${index + 1}`}
                className="h-24 w-full rounded-xl object-cover"
              />
            ))}
          </div>
        ) : null}
      </section>

      <section className="surface-card space-y-5 p-5 sm:p-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
            Details
          </p>
          <h2 className="mt-2 text-lg font-semibold">Tell Loop what you are selling</h2>
          <p className="field-hint">Photo, brand, and model are required.</p>
          <button type="button" onClick={fillSample} className="btn-secondary mt-4 text-sm">
            Use sample laptop listing
          </button>
        </div>

        <div>
          <p className="field-label">Category</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {CATEGORIES.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setCategory(name)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  category === name
                    ? "bg-accent text-white"
                    : "border border-line bg-background text-foreground hover:border-accent"
                }`}
              >
                {CATEGORY_LABELS[name]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field-label">
            Brand
            <input
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              className="field-input"
              placeholder="Apple, Samsung, Dell"
              required
            />
          </label>
          <label className="field-label">
            Model
            <input
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="field-input"
              placeholder="iPhone 13, Latitude 5420"
              required
            />
          </label>
          <label className="field-label">
            Age
            <input
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="3 years"
              className="field-input"
            />
          </label>
          <label className="field-label">
            Location
            <select
              value={location}
              onChange={(event) => setLocation(event.target.value as Location)}
              className="field-input"
            >
              {LOCATIONS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field-label">
          Specifications
          <span className="field-hint block font-normal">Storage, size, accessories, or specs.</span>
          <textarea
            value={specifications}
            onChange={(event) => setSpecifications(event.target.value)}
            rows={3}
            className="field-input"
          />
        </label>
        <label className="field-label">
          Additional information
          <span className="field-hint block font-normal">
            Wear, repairs, or anything AI should know.
          </span>
          <textarea
            value={additionalInfo}
            onChange={(event) => setAdditionalInfo(event.target.value)}
            rows={3}
            className="field-input"
          />
        </label>

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60">
          {pending ? "Analyzing product..." : "Request AI evaluation"}
        </button>
      </section>
    </form>
  );
}
