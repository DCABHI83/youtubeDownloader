from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import shutil
from downloader import get_formats, download_video

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class URLRequest(BaseModel):
    url: str

class DownloadRequest(BaseModel):
    url: str
    format_id: str


@app.post("/formats")
def formats(req: URLRequest):
    try:
        data = get_formats(req.url)
      
        return data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/download")
def download(req: DownloadRequest):
    try:
        filepath = download_video(req.url, req.format_id)
        filename = os.path.basename(filepath)
        return FileResponse(
            path=filepath,
            media_type="video/mp4",
            filename=filename
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/upload-cookies")
def upload_cookies(file: UploadFile = File(...)):
    with open("cookies.txt", "wb") as f:
        shutil.copyfileobj(file.file, f)
    return {"message": "Cookies uploaded successfully"}