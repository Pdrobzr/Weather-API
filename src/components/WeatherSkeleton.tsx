export function WeatherSkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Carregando dados do clima">
      <div className="rounded-3xl bg-white/10 border border-white/10 p-6 sm:p-8 h-64" />
      <div className="rounded-3xl bg-white/10 border border-white/10 p-6 h-44" />
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 rounded-3xl bg-white/10 border border-white/10 h-72" />
        <div className="lg:col-span-2 rounded-3xl bg-white/10 border border-white/10 h-72" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-white/10 border border-white/10 h-36" />
        <div className="rounded-3xl bg-white/10 border border-white/10 h-36" />
        <div className="rounded-3xl bg-white/10 border border-white/10 h-36" />
      </div>
    </div>
  );
}
