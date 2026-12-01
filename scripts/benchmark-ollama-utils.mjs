import { readFile } from "node:fs/promises";

export async function loadLocalEnv() {
  try {
    const contents = await readFile(".env.local", "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(
        /^\s*(OLLAMA_LOCAL_BASE_URL|OLLAMA_LOCAL_MODEL)\s*=\s*(.*)\s*$/,
      );
      if (!match || process.env[match[1]]) continue;
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  } catch {}
}

export function seconds(nanoseconds) {
  return typeof nanoseconds === "number"
    ? `${(nanoseconds / 1e9).toFixed(2)}s`
    : "not reported";
}

