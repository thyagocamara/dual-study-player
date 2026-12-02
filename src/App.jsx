import { useEffect, useRef, useState } from "react";

import mockTranscript from "./data/mockTranscript.json";
import { parseSubtitles, mergeTranslations } from "./utils/parseSubtitles";
import { exportToAnki } from "./utils/exportAnki";

function App() {
  const [currentTime, setCurrentTime] = useState(0);

  const [showTranslation, setShowTranslation] = useState(false);

  const [loopedId, setLoopedId] = useState(null);

  const [videoSrc, setVideoSrc] = useState("/clip.webm");

  const [transcript, setTranscript] = useState(mockTranscript);

  const [selectedIds, setSelectedIds] = useState([]);

  const videoRef = useRef(null);

  const activeItemRef = useRef(null);

  const handleTimeUpdate = (e) => {
    if (!videoRef.current) {
      return;
    }

    const now = e.currentTarget.currentTime;
    setCurrentTime(now);

    if (loopedId === null) {
      return;
    }

    const itemTranscript = transcript.find((x) => x.id === loopedId);

    if (!itemTranscript) {
      return;
    }

    if (now > itemTranscript.end + 1) {
      setLoopedId(null);
      return;
    }

    if (now < itemTranscript.start - 0.2) {
      setLoopedId(null);
      return;
    }

    if (now < itemTranscript.end) {
      return;
    }

    videoRef.current.currentTime = itemTranscript.start;
    videoRef.current.play();
  };

  const handleSeek = (time) => {
    if (!videoRef.current) {
      return;
    }
    videoRef.current.currentTime = time;
    videoRef.current.play();
    setLoopedId(null);
  };

  const handleToggleLoop = (e, id, start) => {
    e.stopPropagation();

    if (id === loopedId) {
      setLoopedId(null);
      return;
    }
    handleSeek(start);
    setLoopedId(id);
  };

  const handleToggleSelect = (e, id) => {
    e.stopPropagation();

    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleExportAnki = () => {
    const selectedItems = transcript.filter((item) =>
      selectedIds.includes(item.id),
    );

    if (selectedItems.length === 0) {
      return;
    }

    exportToAnki(selectedItems);
  };

  const activeId = transcript.find(
    (x) => currentTime >= x.start && currentTime < x.end,
  )?.id;

  useEffect(() => {
    if (!activeItemRef.current) {
      return;
    }
    activeItemRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [activeId]);

  useEffect(() => {
    if (!videoSrc.startsWith("blob:")) {
      return;
    }

    return () => URL.revokeObjectURL(videoSrc);
  }, [videoSrc]);

  return (
    <main>
      <h1>Dual Study Player</h1>
      <video
        ref={videoRef}
        onTimeUpdate={(e) => {
          handleTimeUpdate(e);
        }}
        controls
        src={videoSrc}
      />
      <label>
        Vídeo
        <input
          type="file"
          accept="video/*,audio/*"
          onChange={(e) => {
            const file = e.target.files?.[0];

            if (!file) {
              return;
            }

            const url = URL.createObjectURL(file);

            setVideoSrc(url);
            setCurrentTime(0);
            setLoopedId(null);

            e.target.value = "";
          }}
        />
      </label>

      <label>
        Legenda
        <input
          type="file"
          accept=".srt,.vtt"
          onChange={async (e) => {
            const file = e.target.files?.[0];

            if (!file) {
              return;
            }

            const text = await file.text();
            const parsedSubtitles = parseSubtitles(text);

            if (parsedSubtitles.length === 0) return;

            const formattedTranscript = parsedSubtitles.map((item) => ({
              id: item.id,
              start: item.start,
              end: item.end,
              original: item.text,
              translation: "",
            }));

            setTranscript(formattedTranscript);
            setLoopedId(null);
            setSelectedIds([]);

            e.target.value = "";
          }}
        />
      </label>

      <label>
        Tradução
        <input
          type="file"
          accept=".srt,.vtt"
          onChange={async (e) => {
            const file = e.target.files?.[0];

            if (!file) {
              return;
            }

            const text = await file.text();

            const parsedSubtitles = parseSubtitles(text);

            if (parsedSubtitles.length === 0) {
              return;
            }

            setTranscript((prev) => mergeTranslations(prev, parsedSubtitles));

            setShowTranslation(true);
            e.target.value = "";
          }}
        />
      </label>

      <button
        type="button"
        onClick={() => setShowTranslation(!showTranslation)}
      >
        {showTranslation ? "Ocultar tradução" : "Mostrar tradução"}
      </button>
      <p>Frases selecionadas: {selectedIds.length}</p>
      <button
        type="button"
        disabled={selectedIds.length === 0}
        onClick={() => setSelectedIds([])}
      >
        Limpar seleção
      </button>
      <button
        type="button"
        disabled={selectedIds.length === 0}
        onClick={() => handleExportAnki()}
      >
        Exportar para o Anki
      </button>
      <ul>
        {transcript.map((itemTranscript) => {
          const isActive = itemTranscript.id === activeId;

          const isSelected = selectedIds.includes(itemTranscript.id);

          return (
            <li
              className={`${isActive ? "isActive" : ""} ${itemTranscript.id === loopedId ? "locked-loop" : ""} ${isSelected ? "is-selected" : ""}`}
              ref={isActive ? activeItemRef : null}
              onClick={() => handleSeek(itemTranscript.start)}
              key={itemTranscript.id}
            >
              <p>Original: {itemTranscript.original}</p>
              {itemTranscript.translation && (
                <p className={showTranslation ? "" : "hidden-translation"}>
                  Translation: {itemTranscript.translation}
                </p>
              )}
              <button
                type="button"
                className={itemTranscript.id === loopedId ? "locked-loop" : ""}
                onClick={(e) =>
                  handleToggleLoop(e, itemTranscript.id, itemTranscript.start)
                }
              >
                Repetir
              </button>
              <button
                type="button"
                onClick={(e) => handleToggleSelect(e, itemTranscript.id)}
              >
                {isSelected ? "Selecionado" : "Salvar no anki"}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default App;
