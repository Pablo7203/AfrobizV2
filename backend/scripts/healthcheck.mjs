import { existsSync, readFileSync } from "node:fs";

function loadLocalEnv() {
  if (!existsSync(".env")) {
    return {};
  }

  return Object.fromEntries(
    readFileSync(".env", "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      }),
  );
}

const localEnv = loadLocalEnv();
const baseUrl = process.env.PUBLIC_URL || localEnv.PUBLIC_URL || "http://localhost:8055";

async function main() {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/server/health`);
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Directus health check failed: ${response.status} ${text}`);
  }

  console.log(`Directus is healthy at ${baseUrl}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
