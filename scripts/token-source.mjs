import { readFileSync } from "node:fs";

export function loadTokenPairs() {
  const { sources } = JSON.parse(readFileSync("src/theme/tokens.json", "utf8"));
  const tokenPairs = Object.assign(
    {},
    ...sources.map((file) =>
      JSON.parse(readFileSync(`src/theme/${file}`, "utf8")),
    ),
  );
  return tokenPairs;
}
