export function VideoStage({
  videoRef,
  videoSrc,
  onTimeUpdate,
  showTranslation,
  onToggleTranslation,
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
        <button type="button" className="btn" onClick={onToggleTranslation}>
          {showTranslation ? "Ocultar tradução" : "Mostrar tradução"}
        </button>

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
    </section>
  );
}
