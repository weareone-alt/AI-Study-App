export function cleanResponse(raw: string): string {
  let text = raw.trim();

  text = stripMarkdownFences(text);
  text = extractJSONBlock(text);
  text = fixTrailingCommas(text);
  text = fixControlChars(text);
  text = repairTruncated(text);

  return text;
}

function stripMarkdownFences(text: string): string {
  const jsonFence = text.match(/```json\s*([\s\S]*?)```/);
  if (jsonFence?.[1]) return jsonFence[1].trim();
  const anyFence = text.match(/```\s*([\s\S]*?)```/);
  if (anyFence?.[1]) return anyFence[1].trim();
  return text;
}

function extractJSONBlock(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    const arrStart = text.indexOf("[");
    const arrEnd = text.lastIndexOf("]");
    if (arrStart !== -1 && arrEnd > arrStart) {
      return text.slice(arrStart, arrEnd + 1);
    }
    return text;
  }

  return text.slice(start, end + 1);
}

function fixTrailingCommas(text: string): string {
  return text
    .replace(/,\s*}/g, "}")
    .replace(/,\s*]/g, "]");
}

function fixControlChars(text: string): string {
  return text.replace(/"(?:[^"\\]|\\.)*"/g, (match) =>
    match
      .replace(/(?<!\\)\t/g, "\\t")
      .replace(/(?<!\\)\n/g, "\\n")
      .replace(/(?<!\\)\r/g, "\\r")
  );
}

function repairTruncated(text: string): string {
  let repaired = text;

  let braces = 0;
  let brackets = 0;
  let inString = false;
  let escaped = false;

  for (const ch of repaired) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{") braces++;
    else if (ch === "}") braces--;
    else if (ch === "[") brackets++;
    else if (ch === "]") brackets--;
  }

  if (inString) repaired += '"';

  while (brackets > 0) {
    repaired += "]";
    brackets--;
  }
  while (braces > 0) {
    repaired += "}";
    braces--;
  }

  repaired = repaired.replace(/,\s*}/g, "}").replace(/,\s*]/g, "]");

  return repaired;
}
