import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd());
const REGIONS_DIR = path.join(ROOT, "regions");
const errors = [];
const warnings = [];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function exists(filePath) {
  return fs.existsSync(filePath);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateRegion(regionDir) {
  const regionId = path.basename(regionDir);
  const regionJsonPath = path.join(regionDir, "region.json");
  const templatesPath = path.join(regionDir, "templates.json");

  if (!exists(regionJsonPath)) {
    errors.push(`[${regionId}] missing region.json`);
    return;
  }

  if (!exists(templatesPath)) {
    errors.push(`[${regionId}] missing templates.json`);
    return;
  }

  let region;
  let templates;

  try {
    region = readJson(regionJsonPath);
  } catch (error) {
    errors.push(`[${regionId}] region.json is invalid JSON: ${error.message}`);
    return;
  }

  try {
    templates = readJson(templatesPath);
  } catch (error) {
    errors.push(`[${regionId}] templates.json is invalid JSON: ${error.message}`);
    return;
  }

  if (region.id !== regionId) {
    errors.push(
      `[${regionId}] region.id is "${region.id}", expected "${regionId}"`
    );
  }

  const requiredRegionFields = [
    "name",
    "version",
    "language",
    "minAppVersion",
    "publishedAt",
    "timezone",
    "defaultTemplate",
    "metro",
    "i18n"
  ];

  for (const field of requiredRegionFields) {
    if (!region[field]) {
      errors.push(`[${regionId}] missing field: ${field}`);
    }
  }

  if (!isNonEmptyString(region.language)) {
    errors.push(`[${regionId}] language must be a non-empty string`);
  }

  if (!Array.isArray(templates)) {
    errors.push(`[${regionId}] templates.json must be an array`);
  } else if (templates.length === 0) {
    warnings.push(`[${regionId}] templates.json is empty`);
  }

  const i18nFile = region.i18n?.defaultFile;
  if (!i18nFile) {
    errors.push(`[${regionId}] i18n.defaultFile is missing`);
  } else {
    const i18nPath = path.join(regionDir, i18nFile);
    if (!exists(i18nPath)) {
      errors.push(`[${regionId}] missing i18n file: ${i18nFile}`);
    } else {
      try {
        const i18n = readJson(i18nPath);
        if (i18n.meta?.language && i18n.meta.language !== region.language) {
          errors.push(
            `[${regionId}] i18n.meta.language "${i18n.meta.language}" does not match region.language "${region.language}"`
          );
        }
      } catch (error) {
        errors.push(`[${regionId}] invalid i18n JSON: ${error.message}`);
      }
    }
  }

  const metroFile = region.metro?.defaultFile;
  if (!metroFile) {
    errors.push(`[${regionId}] metro.defaultFile is missing`);
  } else {
    const metroPath = path.join(regionDir, metroFile);
    if (!exists(metroPath)) {
      errors.push(`[${regionId}] missing metro file: ${metroFile}`);
    } else {
      try {
        const metro = readJson(metroPath);

        if (metro.region && metro.region !== regionId) {
          errors.push(
            `[${regionId}] metro.region is "${metro.region}", expected "${regionId}"`
          );
        }

        if (!Array.isArray(metro.lines)) {
          errors.push(`[${regionId}] metro.lines must be an array`);
        }

        if (!Array.isArray(metro.templates)) {
          errors.push(`[${regionId}] metro.templates must be an array`);
        }
      } catch (error) {
        errors.push(`[${regionId}] invalid metro JSON: ${error.message}`);
      }
    }
  }

  if (region.defaultTemplate && Array.isArray(templates)) {
    const matched = templates.some((item) => {
      return typeof item === "string" && item === region.defaultTemplate;
    });

    if (!matched) {
      warnings.push(
        `[${regionId}] defaultTemplate "${region.defaultTemplate}" is not present in templates.json`
      );
    }
  }
}

if (!exists(REGIONS_DIR)) {
  console.error("regions/ directory not found.");
  process.exit(1);
}

const entries = fs.readdirSync(REGIONS_DIR, { withFileTypes: true });
const regionDirs = entries
  .filter((entry) => entry.isDirectory())
  .map((entry) => path.join(REGIONS_DIR, entry.name));

if (regionDirs.length === 0) {
  errors.push("No region directories found under regions/.");
}

for (const regionDir of regionDirs) {
  validateRegion(regionDir);
}

for (const warning of warnings) {
  console.warn(`WARNING: ${warning}`);
}

if (errors.length > 0) {
  console.error("\nValidation failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Validation passed: ${regionDirs.length} region pack(s).`);
