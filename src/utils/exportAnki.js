export function exportToAnki(items) {
  const lines = items.map((item) => {
    const front = item.original.replace(/[\t\r\n]+/g, " ").trim();
    const back = (item.translation || "").replace(/[\t\r\n]+/g, " ").trim();
    return `${front}\t${back}`;
  });

  const content = lines.join("\n");

  const blob = new Blob([content], {
    type: "text/tab-separated-values;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "dual-study-anki.tsv";
  link.click();

  URL.revokeObjectURL(url);
}
