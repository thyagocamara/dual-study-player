import { useEffect, useRef, useState } from "react";

import mockTranscript from "./data/mockTranscript.json";

function App() {
  const [currentTime, setCurrentTime] = useState(0);

  const videoRef = useRef(null);

  const activeItemRef = useRef(null);

  const handleSeek = (time) => {
    if (!videoRef.current) {
      return;
    }
    videoRef.current.currentTime = time;
    videoRef.current.play();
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
          setCurrentTime(e.currentTarget.currentTime);
        }}
        controls
        src="/clip.webm"
      />
      <ul>
        {mockTranscript.map((itemTranscript) => {
          const isActive = itemTranscript.id === activeId;

          return (
            <li
              className={isActive ? "isActive" : ""}
              ref={isActive ? activeItemRef : null}
              onClick={() => handleSeek(itemTranscript.start)}
              key={itemTranscript.id}
            >
              <p>Original: {itemTranscript.original}</p>
              <p>Translation: {itemTranscript.translation}</p>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default App;
