import fs from "node:fs";
import path from "node:path";
import archiver from "archiver";

const ROOT = path.resolve(process.cwd());
const REGIONS_DIR = path.join(ROOT, "regions");
const DIST_DIR = path.join(ROOT, "dist");

function getRegionDirs() {
  if (!fs.existsSync(REGIONS_DIR)) {
    throw new Error("regions/ directory not found.");
  }

  return fs
    .readdirSync(REGIONS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function buildZip(regionId) {
  return new Promise((resolve, reject) => {
    const sourceDir = path.join(REGIONS_DIR, regionId);
    const outputPath = path.join(DIST_DIR, `${regionId}.zip`);

    const output = fs.createWriteStream(outputPath);
    const archive = archiver("zip", {
      zlib: { level: 9 }
    });

    output.on("close", () => {
      resolve({
        regionId,
        outputPath,
        size: archive.pointer()
      });
    });

    archive.on("error", reject);
    archive.pipe(output);

    // 关键：直接把地区目录内容放入 ZIP 根目录，不套 regionId 文件夹。
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

async function main() {
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const regions = getRegionDirs();
  const results = [];

  for (const regionId of regions) {
    const result = await buildZip(regionId);
    results.push(result);
    console.log(
      `Built ${result.regionId}.zip (${result.size} bytes)`
    );
  }

  console.log(`\nBuilt ${results.length} region ZIP file(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
