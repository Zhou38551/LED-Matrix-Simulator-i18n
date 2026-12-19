import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve(process.cwd());
const DIST_DIR = path.join(ROOT, "dist");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");

const RELEASE_VERSION = "v1.2.0-beta.1";

const MIRROR_BASE = {
  github:
    "https://github.com/Zhou38551/LED-Matrix-Simulator-i18n/releases/download",
  codeberg:
    "https://codeberg.org/zhou38551/LED-Matrix-Simulator-i18n/releases/download",
  gitee:
    "https://gitee.com/jr93-1/led-matrix-simulator-i18n/releases/download"
};

function sha256File(filePath) {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function getRegionIds() {
  const regionsDir = path.join(ROOT, "regions");

  return fs
    .readdirSync(regionsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function buildMirrorUrl(platform, regionId) {
  return `${MIRROR_BASE[platform]}/${RELEASE_VERSION}/${regionId}.zip`;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error("dist/ directory not found. Run build-zip.js first.");
  }

  const manifest = fs.existsSync(MANIFEST_PATH)
    ? readJson(MANIFEST_PATH)
    : {
        schemaVersion: 1,
        version: RELEASE_VERSION,
        minAppVersion: "v1.2.0-beta",
        publishedAt: "2026-12-19T00:00:00+08:00",
        regions: {}
      };

  manifest.schemaVersion = manifest.schemaVersion || 1;
  manifest.version = RELEASE_VERSION;
  manifest.minAppVersion = manifest.minAppVersion || "v1.2.0-beta";
  manifest.publishedAt =
    manifest.publishedAt || "2026-12-19T00:00:00+08:00";
  manifest.regions = manifest.regions || {};

  for (const regionId of getRegionIds()) {
    const zipPath = path.join(DIST_DIR, `${regionId}.zip`);
    const regionJsonPath = path.join(ROOT, "regions", regionId, "region.json");

    if (!fs.existsSync(zipPath)) {
      throw new Error(`Missing ZIP: ${zipPath}`);
    }

    const region = readJson(regionJsonPath);
    const stat = fs.statSync(zipPath);
    const sha256 = sha256File(zipPath);

    manifest.regions[regionId] = {
      version: region.version || RELEASE_VERSION,
      language: region.language,
      name: region.name,
      nativeName: region.nativeName || region.name,
      minAppVersion: region.minAppVersion || manifest.minAppVersion,
      publishedAt: region.publishedAt || manifest.publishedAt,
      builtin: Boolean(region.builtin),
      defaultRegion: Boolean(region.defaultRegion),
      size: stat.size,
      sha256,
      mirrors: {
        github: buildMirrorUrl("github", regionId),
        codeberg: buildMirrorUrl("codeberg", regionId),
        gitee: buildMirrorUrl("gitee", regionId)
      }
    };

    console.log(
      `Updated ${regionId}: ${stat.size} bytes, sha256=${sha256.slice(0, 12)}...`
    );
  }

  writeJson(MANIFEST_PATH, manifest);
  console.log(`Manifest updated: ${MANIFEST_PATH}`);
}

main();
