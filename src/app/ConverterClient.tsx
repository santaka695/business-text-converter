"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ToneId } from "@/lib/tones";
import { TONES } from "@/lib/tones";

type ConvertResult = { subject: string; body: string };

export function ConverterClient() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [toneId, setToneId] = useState<ToneId>(TONES[0]!.id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [copyHint, setCopyHint] = useState<string | null>(null);

  const selectedTone = TONES.find((t) => t.id === toneId);

  async function runConvert() {
    setError(null);
    setCopyHint(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setError("本文を入力してください。");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, toneId }),
      });
      const data = (await res.json()) as {
        subject?: string;
        body?: string;
        error?: { message?: string };
      };
      if (!res.ok) {
        setResult(null);
        setError(data.error?.message ?? "変換に失敗しました。");
        return;
      }
      if (typeof data.subject !== "string" || typeof data.body !== "string") {
        setResult(null);
        setError("変換結果の形式が正しくありません。");
        return;
      }
      setResult({ subject: data.subject, body: data.body });
    } catch {
      setResult(null);
      setError("通信に失敗しました。ネットワークを確認してください。");
    } finally {
      setLoading(false);
    }
  }

  function clearAll() {
    setText("");
    setError(null);
    setResult(null);
    setCopyHint(null);
  }

  async function copyResult() {
    if (!result) return;
    const block = `件名: ${result.subject}\n\n${result.body}`;
    try {
      await navigator.clipboard.writeText(block);
      setCopyHint("コピーしました");
      window.setTimeout(() => setCopyHint(null), 2000);
    } catch {
      setCopyHint("コピーに失敗しました");
      window.setTimeout(() => setCopyHint(null), 2000);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            ビジネスメール文体変換
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            本文とトーンを選び、件名と本文を生成します。
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="text-sm text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-400"
        >
          ログアウト
        </button>
      </header>

      <section className="space-y-6" aria-labelledby="input-heading">
        <h2 id="input-heading" className="sr-only">
          入力
        </h2>
        <div>
          <label
            htmlFor="mail-body"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            メール本文
          </label>
          <textarea
            id="mail-body"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            disabled={loading}
            placeholder="変換したいメールの本文を貼り付けてください。"
            className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-foreground outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-foreground">
            トーン
          </legend>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            現在の選択:{" "}
            <span className="font-medium text-foreground">
              {selectedTone?.label ?? toneId}
            </span>
          </p>
          <ul className="space-y-2">
            {TONES.map((t) => (
              <li key={t.id}>
                <label className="flex cursor-pointer gap-3 rounded-lg border border-zinc-200 p-3 has-[:checked]:border-zinc-900 has-[:checked]:bg-zinc-50 dark:border-zinc-700 dark:has-[:checked]:border-zinc-300 dark:has-[:checked]:bg-zinc-900/50">
                  <input
                    type="radio"
                    name="tone"
                    value={t.id}
                    checked={toneId === t.id}
                    onChange={() => setToneId(t.id)}
                    disabled={loading}
                    className="mt-1"
                  />
                  <span>
                    <span className="font-medium text-foreground">
                      {t.label}
                    </span>
                    <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
                      {t.description}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void runConvert()}
            disabled={loading}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? "変換中…" : "変換"}
          </button>
          <button
            type="button"
            onClick={() => void runConvert()}
            disabled={loading || !text.trim()}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800/50"
          >
            再変換
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={loading}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800/50"
          >
            クリア
          </button>
        </div>
      </section>

      <section
        className="space-y-4 border-t border-zinc-200 pt-10 dark:border-zinc-800"
        aria-labelledby="result-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="result-heading" className="text-lg font-semibold text-foreground">
            結果
          </h2>
          <button
            type="button"
            onClick={() => void copyResult()}
            disabled={!result || loading}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800/50"
          >
            件名と本文をコピー
          </button>
        </div>
        {copyHint ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
            {copyHint}
          </p>
        ) : null}
        {result ? (
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                件名
              </h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                {result.subject}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                本文
              </h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                {result.body}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            変換すると、ここに件名と本文が表示されます。
          </p>
        )}
      </section>
    </div>
  );
}
