import { useState } from 'react'

const URLInput = ({ onFetch, loading }) => {
  const [url, setUrl] = useState('')

  const handleSubmit = () => {
    if (url.trim()) onFetch(url.trim())
  }

  return (
    <div className="flex gap-3">
      <input
        type="text"
        placeholder="Paste YouTube URL here..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-red-500 transition-colors"
      />
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-4 rounded-xl text-sm transition-colors whitespace-nowrap cursor-pointer"
      >
        {loading ? 'Fetching...' : 'Get Formats'}
      </button>
    </div>
  )
}

export default URLInput