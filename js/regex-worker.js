self.addEventListener("message", (event) => {
  const { pattern, sample } = event.data;
  try {
    const expression = new RegExp(pattern, "g");
    const matches = [];
    let match;
    while ((match = expression.exec(sample)) !== null) {
      matches.push(match.index);
      if (matches.length === 50) {
        self.postMessage({ matches, truncated: true });
        return;
      }
      if (match[0].length === 0) expression.lastIndex += 1;
    }
    self.postMessage({ matches, truncated: false });
  } catch {
    self.postMessage({ error: "Invalid regular expression." });
  }
});
