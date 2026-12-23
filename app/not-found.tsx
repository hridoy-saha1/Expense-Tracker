export default function NotFound() {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] p-6 text-center dark:bg-gray-950"><div><p className="text-6xl font-bold text-indigo-600">404</p><h1 className="mt-3 text-2xl font-bold">Page not found</h1><p className="mt-2 text-zinc-500">The page you requested does not exist.</p><a href="/dashboard" className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Back to dashboard</a></div></main>;
}
