export function chunkText(input: string, size = 1200) {
  const normalized = input.replace(/\s+/g, ' ').trim();
  const chunks: string[] = [];
  for (let i = 0; i < normalized.length; i += size) {
    chunks.push(normalized.slice(i, i + size));
  }
  return chunks;
}
