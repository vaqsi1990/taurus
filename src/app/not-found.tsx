import Link from "next/link";

export default function NotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-6 text-center text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <h1 className="text-4xl font-bold tracking-tight">404</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Page not found.
        </p>
        <Link
          href="/ka"
          className="mt-6 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Go home
        </Link>
      </body>
    </html>
  );
}
