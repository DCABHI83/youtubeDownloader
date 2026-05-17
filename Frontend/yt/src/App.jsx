import { useState } from 'react'
import URLInput from './components/URLInput'
import FormatList from './components/FormatList'

const BACKEND = 'http://localhost:8000'

function App() {
  const [videoInfo, setVideoInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState(null)
  const [url, setUrl] = useState('')

  const handleFetch = async (inputUrl) => {
    setLoading(true)
    setError(null)
    setVideoInfo(null)
    setUrl(inputUrl)
    try {
      const res = await fetch(`${BACKEND}/formats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: inputUrl })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail)
      setVideoInfo(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (formatId) => {
    setDownloading(true)
    try {
      const res = await fetch(`${BACKEND}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, format_id: formatId })
      })
      if (!res.ok) throw new Error('Download failed')
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = videoInfo?.title || 'video.mp4'
      a.click()
      URL.revokeObjectURL(a.href)
    } catch (err) {
      setError(err.message)
    } finally {
      setDownloading(false)
    }
  }

  const formatDuration = (sec) => {
    if (!sec) return ''
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-6xl font-black tracking-tight">
            YT<span className="text-red-500">Down</span>
          </h1>
          <p className="text-zinc-500 mt-3 text-base">
            Download YouTube videos in any quality
          </p>
        </div>

        {/* URL Input */}
        <URLInput onFetch={handleFetch} loading={loading} />

        {/* Error */}
        {error && (
          <div className="mt-5 bg-red-500/10 border border-red-500/40 text-red-400 rounded-xl px-5 py-4 text-sm">
            ⚠ {error}
          </div>
        )}

        {/* Video Info */}
        {videoInfo && (
          <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex gap-5 items-center">
            <img
              src={videoInfo.thumbnail}
              alt="thumbnail"
              className="w-40 rounded-xl object-cover"
            />
            <div>
              <h2 className="font-semibold text-lg leading-snug">
                {videoInfo.title}
              </h2>
              <p className="text-zinc-500 text-sm mt-2">
                ⏱ {formatDuration(videoInfo.duration)}
              </p>
            </div>
          </div>
        )}

        {/* Format List */}
        {videoInfo?.formats && (
          <FormatList
            formats={videoInfo.formats}
            onDownload={handleDownload}
            downloading={downloading}
          />
        )}

      </div>
    </div>
  )
}

export default App