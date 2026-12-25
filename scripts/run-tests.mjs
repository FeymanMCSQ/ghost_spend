import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, ".tmp-test");
const tscJs = path.join(root, "node_modules", "typescript", "bin", "tsc");

try {
  fs.rmSync(outDir, { recursive: true, force: true });

  execFileSync(
    process.execPath,
    [
      tscJs,
      "--module",
      "commonjs",
      "--target",
      "ES2022",
      "--moduleResolution",
      "node",
      "--esModuleInterop",
      "--strict",
      "--skipLibCheck",
      "--outDir",
      outDir,
      "src/lib/calculations.ts",
      "src/lib/csvAudit.ts",
      "src/lib/dashboardData.ts",
      "tests/calculations.test.ts",
    ],
    { stdio: "inherit" }
  );

  execFileSync(process.execPath, ["--test", path.join(outDir, "tests", "calculations.test.js")], {
    stdio: "inherit",
  });
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
