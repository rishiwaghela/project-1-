'use client';

import { Music2, UploadCloud } from 'lucide-react';
import { useRef, useState } from 'react';

type Props = {
  onFilesSelected: (files: File[]) => void;
};

const acceptedTypes = ['audio/mpeg', 'audio/wav', 'audio/flac', 'audio/x-flac'];

export function UploadDropzone({ onFilesSelected }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid = Array.from(incoming).filter((file) => acceptedTypes.includes(file.type) || /\.(mp3|wav|flac)$/i.test(file.name));
    onFilesSelected(valid);
  };

  return (
    <section
      className={`glass rounded-3xl p-8 transition-all duration-300 ${isDragging ? 'scale-[1.01] border-violet-300/70 bg-violet-400/10' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".mp3,.wav,.flac,audio/*"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 rounded-2xl border border-violet-300/40 bg-violet-400/10 p-4">
          <UploadCloud className="size-10 text-violet-200" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">Drop your songs here</h2>
        <p className="mt-2 max-w-xl text-sm text-slate-300">
          Upload MP3, WAV, or FLAC files and let AutoDJ Pro build a seamless, radio-ready mix.
        </p>
        <button
          type="button"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:scale-[1.02]"
          onClick={() => inputRef.current?.click()}
        >
          <Music2 className="size-4" />
          Select Tracks
        </button>
      </div>
    </section>
  );
}
