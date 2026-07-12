export function AppHeader() {
  return (
    <header className="mb-10 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-100">
        <span className="text-2xl" aria-hidden>
          🎙️
        </span>
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
        Pronunciation Scorer
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-zinc-500">
        Upload a 30–45 second English recording. Get an instant score and
        word-by-word feedback on what to improve.
      </p>
    </header>
  );
}
