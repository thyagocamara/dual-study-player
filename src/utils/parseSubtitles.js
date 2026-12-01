export function parseSubtitles(text) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  const blocks = normalized.split(/\n\s*\n/);
  const subtitles = [];

  blocks.forEach((block) => {
    const lines = block.split("\n").map((line) => line.trim());
    const timeLineIndex = lines.findIndex((line) => line.includes("-->"));

    if (timeLineIndex === -1) return;

    const [startRaw, endRaw] = lines[timeLineIndex]
      .split("-->")
      .map((part) => part.trim());

    const start = parseTimestamp(startRaw);
    const end = parseTimestamp(endRaw.split(" ")[0]);

    const content = lines
      .slice(timeLineIndex + 1)
      .join(" ")
      .replace(/<[^>]*>/g, "")
      .trim();

    if (!content || Number.isNaN(start) || Number.isNaN(end)) return;

    subtitles.push({
      id: subtitles.length + 1,
      start,
      end,
      text: content,
    });
  });

  return subtitles;
}

function parseTimestamp(timeStr) {
  const parts = timeStr.replace(",", ".").split(":").map(Number);

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  }

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  }

  return NaN;
}

export function mergeTranslations(transcript, translatedSubs) {
  return transcript.map((item) => {
    const matchingSubs = translatedSubs.filter((sub) => {
      const overlap =
        Math.min(item.end, sub.end) - Math.max(item.start, sub.start);
      return overlap > 0.2;
    });
    const translationText = matchingSubs.map((sub) => sub.text).join(" ");

    return {
      ...item,
      translation: translationText,
    };
  });
}
