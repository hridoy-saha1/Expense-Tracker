"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] p-6 text-center dark:bg-gray-950"><div><h1 className="text-2xl font-bold">Something went wrong</h1><p className="mt-2 text-zinc-500">We could not complete your request.</p><button onClick={reset} className="mt-6 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Try again</button></div></main>;
}
