import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, posix } from "node:path";
import test from "node:test";
import ts from "typescript";

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const filename = `${dir}/${entry.name}`;
    return entry.isDirectory() ? files(filename) : /\.tsx?$/.test(filename) && !/\.test\.ts$/.test(filename) ? [filename] : [];
  });
}

function internalImport(path: string, specifier: string) {
  const stem = specifier.startsWith("@/") ? `src/${specifier.slice(2)}`
    : specifier.startsWith(".") ? posix.normalize(posix.join(dirname(path), specifier)) : null;
  if (!stem) return null;
  return [stem, `${stem}.ts`, `${stem}.tsx`, `${stem}/index.ts`].find(candidate =>
    /\.tsx?$/.test(candidate) && existsSync(candidate)
  ) ?? stem;
}

test("migrated contact feature has one public entry and no upward/shared dependency leaks", () => {
  const violations: string[] = [];
  for (const path of files("src")) {
    const ast = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
    const dependencies: Array<{ specifier: string; typeOnly: boolean }> = [];
    for (const node of ast.statements) {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        dependencies.push({specifier: node.moduleSpecifier.text, typeOnly: Boolean(node.importClause?.isTypeOnly)});
      }
      if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        dependencies.push({specifier: node.moduleSpecifier.text, typeOnly: node.isTypeOnly});
      }
    }
    const contactUI = path.startsWith("src/features/contact/");
    const contactServer = path.startsWith("src/server/modules/contact/");
    const contactShared = path.startsWith("src/shared/contact/");
    for (const {specifier, typeOnly} of dependencies) {
      const target = internalImport(path, specifier);
      if (target?.startsWith("src/features/contact/") && !contactUI &&
          (!path.startsWith("src/app/") || target !== "src/features/contact/index.ts")) {
        violations.push(`${path} -> ${target} (outside public feature entry)`);
      }
      if (contactUI && target && (target.startsWith("src/app/") || target === "src/lib/db.ts" ||
          (target.startsWith("src/server/") &&
            (path !== "src/features/contact/api/contact-actions.ts" || target !== "src/server/modules/contact/index.ts")))) {
        violations.push(`${path} -> ${target} (upward import or server internals)`);
      }
      if (contactUI && !typeOnly && specifier.startsWith("@prisma/")) {
        violations.push(`${path} -> ${specifier} (frontend Prisma runtime)`);
      }
      if ((contactServer || contactShared) && target?.startsWith("src/features/")) {
        violations.push(`${path} -> ${target} (server/shared depending on UI)`);
      }
      if (path.endsWith("/contact.service.ts") && !typeOnly &&
          (specifier.startsWith("next") || specifier.startsWith("@prisma") || target?.startsWith("src/server/") || target === "src/lib/db.ts")) {
        violations.push(`${path} -> ${specifier} (business service coupled to transport/storage)`);
      }
      if (contactServer && target === "src/lib/db.ts" && !path.endsWith("/contact.repository.ts")) {
        violations.push(`${path} -> ${target} (only repository may use DB)`);
      }
    }
  }
  assert.deepEqual(violations, []);
});
