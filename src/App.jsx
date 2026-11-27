import { useState } from "react";

import mockTranscript from "./data/mockTranscript.json";

function App() {
  const [currentTime, setCurrentTime] = useState(0);

  return (
    <main>
      <h1>Dual Study Player</h1>
      <video
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        controls
        src="/clip.webm"
      />
      <ul>
        {mockTranscript.map((itemTranscript) => {
          const isActive =
            currentTime >= itemTranscript.start &&
            currentTime < itemTranscript.end;

          return (
            <li
              className={isActive ? "isActive" : ""}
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
