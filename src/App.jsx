import mockTranscript from "./data/mockTranscript.json";

function App() {
  return (
    <main>
      <h1>Dual Study Player</h1>
      <video controls src="/clip.webm" />
      <ul>
        {mockTranscript.map((itemTranscript) => (
          <li key={itemTranscript.id}>
            <p>Original: {itemTranscript.original}</p>
            <p>Translation: {itemTranscript.translation}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
