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
function feature(path: string) { return path.match(/^src\/features\/([^/]+)\//)?.[1]; }
function deps(ast: ts.SourceFile) {
  const all: Array<{specifier:string;typeOnly:boolean}> = [];
  function visit(node:ts.Node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      const bindings = clause?.namedBindings;
      const namedTypes = Boolean(clause && !clause.name && bindings && ts.isNamedImports(bindings) && bindings.elements.every(e => e.isTypeOnly));
      all.push({specifier:node.moduleSpecifier.text,typeOnly:Boolean(clause?.isTypeOnly || namedTypes)});
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      all.push({specifier:node.moduleSpecifier.text,typeOnly:node.isTypeOnly});
    }
    if (ts.isCallExpression(node) && (node.expression.kind===ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text==="require")) && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      all.push({specifier:node.arguments[0].text,typeOnly:false});
    }
    ts.forEachChild(node,visit);
  }
  visit(ast);
  return all;
}

test("feature public APIs, server layers and environment parsing stay within owned boundaries", () => {
  const violations: string[] = [];
  for (const path of files("src")) {
    const code = readFileSync(path,"utf8");
    const ast = ts.createSourceFile(path,code,ts.ScriptTarget.Latest,true);
    const owner=feature(path);
    const server=path.startsWith("src/server/");
    const shared=path.startsWith("src/shared/");
    const repo=path.endsWith(".repository.ts");
    for (const {specifier,typeOnly} of deps(ast)) {
      const target=internalImport(path,specifier);
      const targetFeature=target ? feature(target) : undefined;
      if (targetFeature && owner!==targetFeature &&
          ((!owner && !path.startsWith("src/app/")) || target!==`src/features/${targetFeature}/index.ts`)) {
        violations.push(`${path} -> ${target} (cross-feature/public boundary)`);
      }
      if (owner && target?.startsWith("src/app/")) violations.push(`${path} -> ${target} (feature imports app)`);
      if (owner && target?.startsWith("src/server/") &&
          (!path.startsWith(`src/features/${owner}/api/`) || !/^src\/server\/modules\/[^/]+\/index\.ts$/.test(target))) {
        violations.push(`${path} -> ${target} (feature server internals)`);
      }
      if ((owner || path.startsWith("src/components/")) && !typeOnly && specifier.startsWith("@prisma/")) {
        violations.push(`${path} -> ${specifier} (frontend Prisma runtime)`);
      }
      if ((server || shared) && targetFeature) violations.push(`${path} -> ${target} (server/shared depends on UI)`);
      if (shared && target?.startsWith("src/server/")) violations.push(`${path} -> ${target} (shared depends on server)`);
      if (target==="src/server/db/index.ts" && !repo) violations.push(`${path} -> ${target} (only repository may access DB)`);
      if (path.endsWith(".controller.ts") && target?.endsWith(".repository.ts")) violations.push(`${path} -> ${target} (controller skips service)`);
      if (path.endsWith(".service.ts") && !typeOnly &&
          (specifier.startsWith("next/") || specifier.startsWith("@prisma/") || target?.endsWith(".controller.ts"))) {
        violations.push(`${path} -> ${specifier} (service transport/storage coupling)`);
      }
      if (repo && target?.endsWith(".service.ts")) violations.push(`${path} -> ${target} (repository depends on service)`);
    }
    if (!path.startsWith("src/config/") && /process\.env\b/.test(code)) violations.push(`${path} (raw environment read)`);
  }
  assert.deepEqual(violations,[]);
});

test("protected admin pages are request-rendered even with no owner configured during build", () => {
  const path = "src/app/admin/(protected)/layout.tsx";
  const ast = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const exportedVariables = ast.statements.filter(ts.isVariableStatement)
    .filter(statement => statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword))
    .flatMap(statement => [...statement.declarationList.declarations]);
  const mode = exportedVariables.find(declaration => ts.isIdentifier(declaration.name) && declaration.name.text === "dynamic")?.initializer;
  assert.ok(mode && ts.isStringLiteral(mode), "private admin layout must declare its render mode");
  assert.equal(mode.text, "force-dynamic");
});
