const FormatList = ({ formats, onDownload, downloading }) => {
  if (!formats || formats.length === 0) return null

  const formatSize = (bytes) => {
    if (!bytes) return 'Unknown size'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="mt-6 flex flex-col gap-3">
      <h3 className="text-zinc-400 text-sm font-medium uppercase tracking-widest mb-1">
        Available Formats
      </h3>
      {formats.map((f) => (
        <div
          key={f.id}
          className="flex justify-between items-center bg-zinc-900 border border-zinc-800 hover:border-red-500/50 rounded-xl px-5 py-4 transition-colors"
        >
          <div className="flex items-center gap-4">
            <span className="font-semibold text-sm">{f.label}</span>
            <span className="text-zinc-500 text-xs">{formatSize(f.filesize)}</span>
            <span className="text-zinc-600 text-xs uppercase">{f.ext}</span>
          </div>
          <button
            onClick={() => onDownload(f.id)}
            disabled={downloading}
            className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-sm px-5 py-2 rounded-lg transition-all cursor-pointer"
          >
            {downloading ? 'Downloading...' : '⬇ Download'}
          </button>
        </div>
      ))}
    </div>
  )
}

export default FormatList