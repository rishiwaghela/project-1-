from __future__ import annotations

import os
import uuid
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from fastapi import UploadFile
from pydub import AudioSegment
from pydub.effects import normalize

try:
    import librosa
except Exception:  # pragma: no cover
    librosa = None

MIX_DIR = Path('storage/mixes')
MIX_DIR.mkdir(parents=True, exist_ok=True)


@dataclass
class TrackAnalysis:
    filename: str
    bpm: float
    key: str
    genre: str


def _infer_genre(bpm: float) -> str:
    if bpm < 95:
        return 'Hip-Hop'
    if bpm < 120:
        return 'Pop'
    if bpm < 132:
        return 'House'
    return 'EDM'


def _infer_key(chroma: np.ndarray) -> str:
    key_names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    idx = int(np.argmax(chroma.mean(axis=1)))
    return key_names[idx]


def analyze_track(path: Path) -> TrackAnalysis:
    default = TrackAnalysis(filename=path.name, bpm=120.0, key='C', genre='House')
    if librosa is None:
        return default

    try:
        y, sr = librosa.load(path.as_posix(), sr=None, mono=True)
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        bpm = float(tempo if np.isfinite(tempo) else 120.0)
        key = _infer_key(chroma)
        genre = _infer_genre(bpm)
        return TrackAnalysis(filename=path.name, bpm=bpm, key=key, genre=genre)
    except Exception:
        return default


def _apply_dj_effects(segment: AudioSegment, idx: int) -> AudioSegment:
    segment = normalize(segment)
    filtered = segment.low_pass_filter(14000).high_pass_filter(70)
    if idx % 2 == 0:
        filtered = filtered + 1
    else:
        filtered = filtered - 1
    return filtered.fade_in(300).fade_out(300)


def build_mix(upload_files: list[UploadFile]) -> dict:
    if len(upload_files) < 2:
        raise ValueError('At least 2 tracks are required for mixing.')

    temp_paths: list[Path] = []
    analyses: list[TrackAnalysis] = []
    prepared: list[AudioSegment] = []

    for file in upload_files:
        ext = Path(file.filename or 'track').suffix.lower() or '.mp3'
        temp_path = MIX_DIR / f'{uuid.uuid4().hex}{ext}'
        with temp_path.open('wb') as out:
            out.write(file.file.read())
        temp_paths.append(temp_path)

        analysis = analyze_track(temp_path)
        analyses.append(analysis)

        audio = AudioSegment.from_file(temp_path.as_posix())
        audio = _apply_dj_effects(audio, len(prepared))
        prepared.append(audio)

    mix = prepared[0]
    transition_ms = 8000

    for segment in prepared[1:]:
        overlap = min(transition_ms, len(mix) // 4, len(segment) // 4)
        overlap = max(overlap, 2000)
        mix = mix.append(segment, crossfade=overlap)

    mix_id = uuid.uuid4().hex
    mix_filename = f'{mix_id}.mp3'
    mix_path = MIX_DIR / mix_filename
    mix.export(mix_path.as_posix(), format='mp3', bitrate='192k')

    for path in temp_paths:
        try:
            os.remove(path)
        except OSError:
            pass

    return {
        'mix_id': mix_id,
        'mix_filename': mix_filename,
        'duration_seconds': round(len(mix) / 1000, 2),
        'analysis': [a.__dict__ for a in analyses],
    }
