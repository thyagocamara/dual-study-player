import { useEffect, useRef, useState } from "react";

import mockTranscript from "./data/mockTranscript.json";

function App() {
  const [currentTime, setCurrentTime] = useState(0);

  const [showTranslation, setShowTranslation] = useState(false);

  const [loopedId, setLoopedId] = useState(null);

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

    const itemTranscript = mockTranscript.find((x) => x.id === loopedId);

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

  const activeId = mockTranscript.find(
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

  return (
    <main>
      <h1>Dual Study Player</h1>
      <video
        ref={videoRef}
        onTimeUpdate={(e) => {
          handleTimeUpdate(e);
        }}
        controls
        src="/clip.webm"
      />
      <button
        type="button"
        onClick={() => setShowTranslation(!showTranslation)}
      >
        {showTranslation ? "Ocultar tradução" : "Mostrar tradução"}
      </button>
      <ul>
        {mockTranscript.map((itemTranscript) => {
          const isActive = itemTranscript.id === activeId;

          return (
            <li
              className={`${isActive ? "isActive" : ""} ${itemTranscript.id === loopedId ? "locked-loop" : ""}`}
              ref={isActive ? activeItemRef : null}
              onClick={() => handleSeek(itemTranscript.start)}
              key={itemTranscript.id}
            >
              <p>Original: {itemTranscript.original}</p>
              <p className={showTranslation ? "" : "hidden-translation"}>
                Translation: {itemTranscript.translation}
              </p>
              <button
                type="button"
                className={itemTranscript.id === loopedId ? "locked-loop" : ""}
                onClick={(e) =>
                  handleToggleLoop(e, itemTranscript.id, itemTranscript.start)
                }
              >
                Repetir
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default App;
