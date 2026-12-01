import fs from "node:fs";
import path from "node:path";
import { dbErrors } from "../src/errors";

const packageRoot = path.resolve(import.meta.dirname, "..");
const srcRoot = path.join(packageRoot, "src");

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

function checkFileImports(
  registryPath: string,
  targetFiles: string[],
  label: string,
  issues: string[],
): void {
  if (targetFiles.length === 0) return;

  const registryContent = fs.existsSync(registryPath)
    ? fs.readFileSync(registryPath, "utf8")
    : "";

  for (const file of targetFiles) {
    const relFromSrc = path
      .relative(srcRoot, file)
      .replaceAll("\\", "/")
      .replace(/\.ts$/, "");
    if (!registryContent.includes(relFromSrc)) {
      issues.push(
        `${label} not composed in ${path.basename(registryPath)}: src/${relFromSrc}.ts`,
      );
    }
  }
}

function main(): void {
  const issues: string[] = [];
  const allFiles = listFilesRecursive(srcRoot);

  const relationFiles = allFiles.filter((f) => f.endsWith(".relation.ts"));
  checkFileImports(
    path.join(srcRoot, "relation.ts"),
    relationFiles,
    "Relation file",
    issues,
  );

  const errorFiles = allFiles.filter((f) => f.endsWith(".errors.ts"));
  checkFileImports(
    path.join(srcRoot, "errors.ts"),
    errorFiles,
    "Error file",
    issues,
  );

  const tableFiles = allFiles.filter(
    (f) => f.endsWith(".table.ts") && !f.includes(`${path.sep}_lib${path.sep}`),
  );
  for (const tableFile of tableFiles) {
    const zodFile = tableFile.replace(/\.table\.ts$/, ".zod.ts");
    if (!fs.existsSync(zodFile)) {
      issues.push(
        `Missing Zod file for ${path.relative(packageRoot, tableFile)} -> expected ${path.relative(packageRoot, zodFile)}`,
      );
    }
  }

  const tsFiles = allFiles.filter((f) => f.endsWith(".ts"));
  for (const tsFile of tsFiles) {
    const content = fs.readFileSync(tsFile, "utf8");
    if (/@repo\/database/.test(content)) {
      issues.push(
        `Forbidden workspace alias @repo/database inside ${path.relative(packageRoot, tsFile)}; use relative paths`,
      );
    }
  }

  const sqlFiles = allFiles.filter((f) => f.endsWith(".sql"));
  const raisePattern = /RAISE\s+EXCEPTION\s+'([a-z0-9_]+)'/gi;
  for (const sqlFile of sqlFiles) {
    const content = fs.readFileSync(sqlFile, "utf8");
    for (const match of content.matchAll(raisePattern)) {
      const raisedCode = match[1];
      if (raisedCode && !Object.hasOwn(dbErrors.raisedCodes, raisedCode)) {
        issues.push(
          `Raised SQL error '${raisedCode}' in ${path.relative(packageRoot, sqlFile)} is missing from src/errors.ts`,
        );
      }
    }
  }

  if (issues.length > 0) {
    console.error("Database check failed:");
    for (const issue of issues) {
      console.error(`- ${issue}`);
    }
    process.exit(1);
  }

  console.log(
    `Database check passed (${tableFiles.length} tables, ${relationFiles.length} relations, ${errorFiles.length} error files, ${sqlFiles.length} SQL files).`,
  );
}

main();
