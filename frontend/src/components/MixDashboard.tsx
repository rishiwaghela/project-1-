'use client';

import { Download, Link2, Loader2, PlayCircle, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { createMix } from '@/lib/api';
import { MixResponse, UploadedTrack } from '@/lib/types';
import { UploadDropzone } from './UploadDropzone';

function formatSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MixDashboard() {
  const [tracks, setTracks] = useState<UploadedTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MixResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasTracks = tracks.length > 0;

  const totalSize = useMemo(() => tracks.reduce((sum, t) => sum + t.file.size, 0), [tracks]);

  const addFiles = (files: File[]) => {
    setError(null);
    const mapped = files.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(16).slice(2)}`,
      file
    }));
    setTracks((prev) => [...prev, ...mapped]);
  };

  const removeTrack = (id: string) => {
    setTracks((prev) => prev.filter((track) => track.id !== id));
  };

  const runMix = async () => {
    if (tracks.length < 2) {
      setError('Please upload at least 2 songs for a real DJ mix.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await createMix(tracks);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mix generation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-10 md:px-8">
      <header className="space-y-4 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-violet-300/40 bg-violet-400/10 px-4 py-1 text-xs uppercase tracking-[0.24em] text-violet-100">
          <Sparkles className="size-3.5" />
          Fully Automatic Online DJ
        </p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">AutoDJ Pro</h1>
        <p className="mx-auto max-w-2xl text-slate-300">
          Upload tracks. Press Mix. Get a polished DJ set with beat-matching, transitions, and pro-level effects generated automatically.
        </p>
      </header>

      <UploadDropzone onFilesSelected={addFiles} />

      <section className="glass rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-medium">Track Queue</h2>
            <p className="text-sm text-slate-300">{hasTracks ? `${tracks.length} tracks • ${formatSize(totalSize)}` : 'No tracks selected yet.'}</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full bg-violet-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={runMix}
            disabled={loading || !hasTracks}
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <PlayCircle className="size-4" />}
            {loading ? 'Mixing...' : 'Mix Tracks'}
          </button>
        </div>

        <ul className="mt-4 space-y-2">
          {tracks.map((track) => (
            <li key={track.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">
              <div>
                <p className="font-medium">{track.file.name}</p>
                <p className="text-xs text-slate-400">{formatSize(track.file.size)}</p>
              </div>
              <button className="text-sm text-violet-200 hover:text-violet-100" onClick={() => removeTrack(track.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>

        {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
      </section>

      {result && (
        <section className="glass rounded-3xl p-6">
          <h3 className="text-xl font-medium">Your AI DJ Mix is Ready</h3>
          <p className="mt-1 text-sm text-slate-300">Duration: {Math.round(result.duration_seconds)} seconds</p>

          <audio controls src={result.mix_url} className="mt-4 w-full" />

          <div className="mt-4 flex flex-wrap gap-3">
            <a href={result.download_url} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10" download>
              <Download className="size-4" />
              Download Mix
            </a>
            <button
              onClick={() => navigator.clipboard.writeText(result.mix_url)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
            >
              <Link2 className="size-4" />
              Copy Share Link
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
