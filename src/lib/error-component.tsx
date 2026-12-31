import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";

const FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main
      className={
        "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center " +
        "bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50"
      }
    >
      <span className="text-red-500" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={2} />
      </span>
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400">
        {errorMessage(error)}
      </p>
      {/* Playtest-15: a router-level error (e.g. a failed JS chunk)
          used to be a dead message. Give the same exits as the
          in-game boundary: reload, or text mode without 3D. */}
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          autoFocus
          className="min-h-11 rounded-full bg-zinc-900 px-5 font-medium text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
        <a
          className="inline-flex min-h-11 items-center rounded-full border border-zinc-300 px-5 dark:border-zinc-700"
          href="/?text=1"
        >
          Text mode (no 3D)
        </a>
      </div>
    </main>
  );
}
