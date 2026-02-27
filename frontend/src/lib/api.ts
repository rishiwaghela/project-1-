import { MixResponse, UploadedTrack } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export async function createMix(tracks: UploadedTrack[]): Promise<MixResponse> {
  const formData = new FormData();
  tracks.forEach((track) => formData.append('files', track.file));

  const response = await fetch(`${API_BASE}/api/mix`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || 'Failed to create mix');
  }

  return response.json() as Promise<MixResponse>;
}
