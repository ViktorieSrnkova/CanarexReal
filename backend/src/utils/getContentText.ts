function getTiptapText(node: unknown): string {
  if (typeof node === "string") {
    return node;
  }

  if (!node || typeof node !== "object") {
    return "";
  }

  if (Array.isArray(node)) {
    return node.map(getTiptapText).join(" ");
  }

  const value = node as Record<string, unknown>;

  if (value.type === "text") {
    return typeof value.text === "string" ? value.text : "";
  }

  if (Array.isArray(value.content)) {
    return value.content.map(getTiptapText).join(" ");
  }

  return "";
}

export function getContentText(content: unknown): string {
  return getTiptapText(content).replace(/\s+/g, " ").trim();
}
