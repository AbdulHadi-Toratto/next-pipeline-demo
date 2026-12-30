"use client";

import { useEffect, useState } from "react";

type ApiResult = {
  endpoint: string;
  status: number | "ERR";
  latencyMs: number;
  body: string;
};

async function callEndpoint(
  endpoint: string,
  init?: RequestInit,
): Promise<ApiResult> {
  const startedAt = performance.now();

  try {
    const response = await fetch(endpoint, { cache: "no-store", ...init });
    const text = await response.text();
    let formatted = text;

    try {
      formatted = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Keep raw response text if not valid JSON.
    }

    return {
      endpoint: `${init?.method ?? "GET"} ${endpoint}`,
      status: response.status,
      latencyMs: Math.max(1, Math.round(performance.now() - startedAt)),
      body: formatted,
    };
  } catch (error) {
    return {
      endpoint: `${init?.method ?? "GET"} ${endpoint}`,
      status: "ERR",
      latencyMs: Math.max(1, Math.round(performance.now() - startedAt)),
      body: error instanceof Error ? error.message : "Request failed",
    };
  }
}

export default function Home() {
  const [message, setMessage] = useState("Hello from browser");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  async function runRequest(endpoint: string, init?: RequestInit) {
    setLoading(true);
    const nextResult = await callEndpoint(endpoint, init);
    setResult(nextResult);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;

    void callEndpoint("/api/health").then((initialResult) => {
      if (active) {
        setResult(initialResult);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Next.js Demo</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Simple single-page app to verify Next.js rendering and API routes in
          any environment.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void runRequest("/api/health")}
            className="rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            GET /api/health
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void runRequest(
                `/api/echo?message=${encodeURIComponent(message)}`,
              )
            }
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            GET /api/echo
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void runRequest("/api/echo", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ message }),
            });
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Message for /api/echo"
            className="flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:focus:border-zinc-300"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            POST /api/echo
          </button>
        </form>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span>{result ? result.endpoint : "Loading /api/health..."}</span>
            {result && (
              <span>
                status: {result.status} ({result.latencyMs} ms)
              </span>
            )}
          </div>

          <pre className="overflow-x-auto rounded-lg bg-zinc-100 p-3 font-mono text-xs text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
            {result ? result.body : "..."}
          </pre>
        </div>
      </section>

      <footer className="flex flex-wrap gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
        <a href="/api/health" className="underline underline-offset-4">
          /api/health
        </a>
        <a
          href="/api/echo?message=hello"
          className="underline underline-offset-4"
        >
          /api/echo?message=hello
        </a>
      </footer>
    </main>
  );
}
