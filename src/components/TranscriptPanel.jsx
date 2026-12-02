function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function TranscriptPanel({
  transcript,
  searchTerm,
  onSearchChange,
  activeId,
  loopedId,
  selectedIds,
  showTranslation,
  activeItemRef,
  onSeek,
  onToggleLoop,
  onToggleSelect,
}) {
  return (
    <aside className="transcript-panel">
      <div className="panel-header">
        <h2>Transcrição</h2>
        <input
          type="search"
          className="search-input"
          placeholder="Buscar frase ou tradução..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <ul className="transcript-list">
        {transcript.length === 0 && (
          <li className="empty-state">Nenhuma frase encontrada.</li>
        )}

        {transcript.map((item) => {
          const isActive = item.id === activeId;
          const isSelected = selectedIds.includes(item.id);
          const isLooped = item.id === loopedId;

          return (
            <li
              className={`transcript-item ${isActive ? "isActive" : ""} ${isLooped ? "locked-loop" : ""} ${isSelected ? "is-selected" : ""}`}
              ref={isActive ? activeItemRef : null}
              onClick={() => onSeek(item.start)}
              key={item.id}
            >
              <div className="line-text">
                <span className="timestamp">{formatTime(item.start)}</span>
                <p className="original-text">{item.original}</p>
                {item.translation && (
                  <p
                    className={`translation-text ${showTranslation ? "" : "hidden-translation"}`}
                  >
                    {item.translation}
                  </p>
                )}
              </div>

              <div className="line-actions">
                <button
                  type="button"
                  className={`action-btn ${isLooped ? "locked-loop" : ""}`}
                  onClick={(e) => onToggleLoop(e, item.id, item.start)}
                >
                  {isLooped ? "Em loop" : "Repetir"}
                </button>
                <button
                  type="button"
                  className={`action-btn ${isSelected ? "is-selected" : ""}`}
                  onClick={(e) => onToggleSelect(e, item.id)}
                >
                  {isSelected ? "No Anki" : "Salvar"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
