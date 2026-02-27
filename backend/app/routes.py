from fastapi import APIRouter, File, HTTPException, Request, UploadFile

from app.audio_engine import build_mix

router = APIRouter()


@router.post('/mix')
def create_mix(request: Request, files: list[UploadFile] = File(...)) -> dict:
    try:
        result = build_mix(files)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f'Failed to mix tracks: {exc}') from exc

    base_url = str(request.base_url).rstrip('/')
    mix_url = f"{base_url}/mixes/{result['mix_filename']}"

    return {
        'mix_id': result['mix_id'],
        'mix_url': mix_url,
        'download_url': mix_url,
        'duration_seconds': result['duration_seconds'],
        'analysis': result['analysis'],
    }
