export type UploadedTrack = {
  id: string;
  file: File;
  bpm?: number;
  key?: string;
  genre?: string;
};

export type MixResponse = {
  mix_id: string;
  mix_url: string;
  download_url: string;
  duration_seconds: number;
  analysis: Array<{
    filename: string;
    bpm: number;
    key: string;
    genre: string;
  }>;
};
