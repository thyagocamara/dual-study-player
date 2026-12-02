import { useEffect, useRef, useState } from "react";

import mockTranscript from "./data/mockTranscript.json";
import { parseSubtitles, mergeTranslations } from "./utils/parseSubtitles";
import { exportToAnki } from "./utils/exportAnki";
import { Topbar } from "./components/Topbar";
import { VideoStage } from "./components/VideoStage";
import { TranscriptPanel } from "./components/TranscriptPanel";

import "@fontsource/fraunces/600-italic.css";

function App() {
  const [currentTime, setCurrentTime] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [loopedId, setLoopedId] = useState(null);
  const [videoSrc, setVideoSrc] = useState("/clip.webm");
  const [transcript, setTranscript] = useState(mockTranscript);
  const [selectedIds, setSelectedIds] = useState([]);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [autoPause, setAutoPause] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const videoRef = useRef(null);
  const activeItemRef = useRef(null);
  const lastActiveRef = useRef(null);

  const handleVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setCurrentTime(0);
    setLoopedId(null);
    setPlaybackRate(1);
    lastActiveRef.current = null;
    e.target.value = "";
  };

  const handleSubtitleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const text = await file.text();
    const parsedSubtitles = parseSubtitles(text);
    if (parsedSubtitles.length === 0) {
      return;
    }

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
    setSearchTerm("");
    lastActiveRef.current = null;
    e.target.value = "";
  };

  const handleTranslationUpload = async (e) => {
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
    e.target.value = "";
  };

  const handleTimeUpdate = (e) => {
    if (!videoRef.current) {
      return;
    }

    const now = e.currentTarget.currentTime;
    setCurrentTime(now);

    if (loopedId !== null) {
      const itemTranscript = transcript.find((x) => x.id === loopedId);

      if (!itemTranscript) {
        return;
      }

      if (now > itemTranscript.end + 1 || now < itemTranscript.start - 0.2) {
        setLoopedId(null);
        return;
      }

      if (now < itemTranscript.end) {
        return;
      }

      videoRef.current.currentTime = itemTranscript.start;
      videoRef.current.play();
      return;
    }

    const prevItem = lastActiveRef.current;

    if (
      autoPause &&
      prevItem &&
      now >= prevItem.end &&
      now < prevItem.end + 1
    ) {
      videoRef.current.pause();
      lastActiveRef.current = null;
      return;
    }

    const currentItem = transcript.find((x) => now >= x.start && now < x.end);

    if (currentItem) {
      lastActiveRef.current = currentItem;
    }
  };

  const handleSeek = (time) => {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.currentTime = time;
    videoRef.current.play();
    setLoopedId(null);
    lastActiveRef.current = null;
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

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredTranscript = normalizedSearch
    ? transcript.filter((item) => {
        const matchesOriginal = item.original
          .toLowerCase()
          .includes(normalizedSearch);
        const matchesTranslation = (item.translation || "")
          .toLowerCase()
          .includes(normalizedSearch);

        return matchesOriginal || matchesTranslation;
      })
    : transcript;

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

  useEffect(() => {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tagName = e.target.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA") {
        return;
      }

      if (e.code === "Space") {
        if (!videoRef.current) {
          return;
        }

        e.preventDefault();
        if (videoRef.current.paused) {
          videoRef.current.play();
        } else {
          videoRef.current.pause();
        }
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        const currentIndex = transcript.findIndex((x) => x.id === activeId);

        if (currentIndex > 0) {
          handleSeek(transcript[currentIndex - 1].start);
          return;
        }

        const prevLine = [...transcript]
          .reverse()
          .find((x) => x.start < currentTime - 0.5);

        if (prevLine) {
          handleSeek(prevLine.start);
        }
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        const currentIndex = transcript.findIndex((x) => x.id === activeId);

        if (currentIndex !== -1 && currentIndex < transcript.length - 1) {
          handleSeek(transcript[currentIndex + 1].start);
          return;
        }

        const nextLine = transcript.find((x) => x.start > currentTime);
        if (nextLine) {
          handleSeek(nextLine.start);
        }
        return;
      }

      if (e.key.toLowerCase() === "t") {
        setShowTranslation((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === "l") {
        if (loopedId !== null) {
          setLoopedId(null);
          return;
        }

        if (activeId) {
          setLoopedId(activeId);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [transcript, currentTime, activeId, loopedId]);

  return (
    <div className="app-layout">
      <Topbar
        onVideoUpload={handleVideoUpload}
        onSubtitleUpload={handleSubtitleUpload}
        onTranslationUpload={handleTranslationUpload}
      />

      <main className="workspace">
        <VideoStage
          videoRef={videoRef}
          videoSrc={videoSrc}
          onTimeUpdate={handleTimeUpdate}
          transcript={transcript}
          showTranslation={showTranslation}
          onToggleTranslation={() => setShowTranslation((prev) => !prev)}
          playbackRate={playbackRate}
          onChangePlaybackRate={setPlaybackRate}
          autoPause={autoPause}
          onToggleAutoPause={() => setAutoPause((prev) => !prev)}
          selectedCount={selectedIds.length}
          onClearSelection={() => setSelectedIds([])}
          onExportAnki={handleExportAnki}
        />

        <TranscriptPanel
          transcript={filteredTranscript}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          activeId={activeId}
          loopedId={loopedId}
          selectedIds={selectedIds}
          showTranslation={showTranslation}
          activeItemRef={activeItemRef}
          onSeek={handleSeek}
          onToggleLoop={handleToggleLoop}
          onToggleSelect={handleToggleSelect}
        />
      </main>
    </div>
  );
}

export default App;
