export function Topbar({
  onVideoUpload,
  onSubtitleUpload,
  onTranslationUpload,
}) {
  return (
    <header className="topbar">
      <h1 className="brand-title">
        amarelo<span className="brand-dot">.</span>
      </h1>
      <div className="upload-group">
        <label className="file-btn">
          Vídeo
          <input
            type="file"
            accept="video/*,audio/*"
            onChange={onVideoUpload}
          />
        </label>

        <label className="file-btn">
          Legenda
          <input type="file" accept=".srt,.vtt" onChange={onSubtitleUpload} />
        </label>

        <label className="file-btn">
          Tradução
          <input
            type="file"
            accept=".srt,.vtt"
            onChange={onTranslationUpload}
          />
        </label>
      </div>
    </header>
  );
}
