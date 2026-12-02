const speeds = [0.5, 0.75, 1, 1.25];

export function VideoStage({
  videoRef,
  videoSrc,
  onTimeUpdate,
  transcript,
  showTranslation,
  onToggleTranslation,
  playbackRate,
  onChangePlaybackRate,
  autoPause,
  onToggleAutoPause,
  selectedCount,
  onClearSelection,
  onExportAnki,
}) {
  return (
    <section className="stage">
      <video
        ref={videoRef}
        onTimeUpdate={onTimeUpdate}
        controls
        src={videoSrc}
      />

      <div className="study-bar">
        <div className="study-actions">
          <button
            type="button"
            className="btn"
            disabled={transcript?.[0].translation === ""}
            onClick={onToggleTranslation}
          >
            {showTranslation ? "Ocultar tradução" : "Mostrar tradução"}
          </button>

          <button
            type="button"
            className={`btn ${autoPause ? "btn-active" : ""}`}
            onClick={onToggleAutoPause}
          >
            {autoPause ? "Pausa automática: ON" : "Pausa automática"}
          </button>

          <div className="speed-controls">
            {speeds.map((speed) => (
              <button
                type="button"
                key={speed}
                className={`btn ${playbackRate === speed ? "btn-active" : ""}`}
                onClick={() => onChangePlaybackRate(speed)}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        <div className="anki-controls">
          <span className="selection-count">Selecionadas: {selectedCount}</span>
          <button
            type="button"
            className="btn"
            disabled={selectedCount === 0}
            onClick={onClearSelection}
          >
            Limpar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={selectedCount === 0}
            onClick={onExportAnki}
          >
            Exportar Anki (.tsv)
          </button>
        </div>
      </div>
      <p className="shortcuts-hint">
        Atalhos: Espaço (play/pause) · ←/→ (frases) · T (tradução) · L (loop)
      </p>
    </section>
  );
}
