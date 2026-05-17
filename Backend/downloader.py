import yt_dlp
import os

COOKIES_PATH = "cookies.txt"
FFMPEG_PATH = r"C:\Users\Abhishek\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1.1-full_build\bin"

def base_opts():
    opts = {
        "quiet": True,
        "no_warnings": True,
        "verbose": True,  # temporarily add this to see what's happening
        "js_runtimes": {"deno": {"path": r"C:\Users\Abhishek\AppData\Local\Microsoft\WinGet\Links\deno.exe"}},  # paste your deno path here
    }
    if os.path.exists(COOKIES_PATH):
        opts["cookiefile"] = COOKIES_PATH
    return opts


def get_formats(url: str):
    print('url is here',url)
    ydl_opts = base_opts()

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
         
       
        # Find best audio format ID
        best_audio_id = None
        best_abr = 0
        for f in info["formats"]:
            if f.get("acodec") != "none" and f.get("vcodec") == "none":
                abr = f.get("abr") or 0
                if abr > best_abr:
                    best_abr = abr
                    best_audio_id = f["format_id"]

        # Pick best format per resolution
        best_per_height = {}
        for f in info["formats"]:
            if f.get("ext") == "mhtml":
                continue
            height = f.get("height")
            if height and f.get("vcodec") != "none":
                tbr = f.get("tbr") or 0
                if height not in best_per_height or tbr > (best_per_height[height].get("tbr") or 0):
                    best_per_height[height] = f

        formats = []

        # Video formats
        for height, f in sorted(best_per_height.items(), reverse=True):
            has_audio = f.get("acodec") != "none"
            format_string = f"{f['format_id']}+{best_audio_id}" if not has_audio and best_audio_id else f["format_id"]
            formats.append({
                "id": format_string,
                "label": f"{height}p",
                "ext": "mp4",
                "filesize": f.get("filesize") or f.get("filesize_approx"),
                "height": height,
                "abr": None,
            })

        # Audio only formats
        audio_seen = set()
        for f in info["formats"]:
            if f.get("acodec") != "none" and f.get("vcodec") == "none":
                abr = int(f.get("abr") or 0)
                ext = f.get("ext")
                key = f"{abr}-{ext}"
                if key in audio_seen:
                    continue
                audio_seen.add(key)
                formats.append({
                    "id": f["format_id"],
                    "label": f"Audio {abr}kbps ({ext})",
                    "ext": ext,
                    "filesize": f.get("filesize") or f.get("filesize_approx"),
                    "height": None,
                    "abr": abr,
                })

        return {
            "title": info.get("title"),
            "thumbnail": info.get("thumbnail"),
            "duration": info.get("duration"),
            "formats": formats
        }


def download_video(url: str, format_id: str, output_path: str = "downloads"):
    print(f"DEBUG format_id received: {format_id}")
    os.makedirs(output_path, exist_ok=True)

    ydl_opts = base_opts()
    ydl_opts.update({
        "format": format_id,
        "outtmpl": f"{output_path}/%(title)s.%(ext)s",
        "merge_output_format": "mp4",
        "quiet": False,
    })

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)
        filename = ydl.prepare_filename(info).replace(".webm", ".mp4").replace(".mkv", ".mp4")
        return filename