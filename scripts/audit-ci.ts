import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {resolve} from "node:path";

export type AuditVulnerability = {
  name: string;
  severity: string;
  isDirect: boolean;
  via: Array<string | { url?: string; source?: number | string; title?: string; severity?: string }>;
  effects: string[];
};

export type AuditReport = {
  vulnerabilities?: Record<string, AuditVulnerability>;
  metadata?: {
    vulnerabilities?: {
      info: number;
      low: number;
      moderate: number;
      high: number;
      critical: number;
      total: number;
    };
  };
};

export type UnexpectedFinding = {
  package: string;
  severity: string;
  reason: string;
};

export function parseAuditOutput(stdout: string): AuditReport {
  if (!stdout.trim()) {
    throw new Error("npm audit returned empty output; security status is unknown");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new Error("npm audit returned invalid JSON; security status is unknown");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("npm audit returned an unexpected response");
  }

  const report = parsed as AuditReport & { error?: unknown };
  const counts = report.metadata?.vulnerabilities;
  if (
    report.error ||
    !report.vulnerabilities ||
    typeof report.vulnerabilities !== "object" ||
    Array.isArray(report.vulnerabilities) ||
    !counts ||
    !Number.isFinite(counts.high) ||
    !Number.isFinite(counts.critical)
  ) {
    throw new Error("npm audit did not return a complete vulnerability report");
  }

  const known=["info","low","moderate","high","critical"] as const;
  const severities=Object.values(report.vulnerabilities).map(value=>value?.severity);
  if(known.some(severity=>!Number.isSafeInteger(counts[severity])||counts[severity]<0||counts[severity]!==severities.filter(value=>value===severity).length)||
    !Number.isSafeInteger(counts.total)||counts.total!==severities.length||severities.some(value=>!known.includes(value as typeof known[number]))){
    throw new Error("npm audit returned inconsistent vulnerability counts; security status is unknown");
  }
  return report;
}

export function checkAuditReport(report: AuditReport): UnexpectedFinding[] {
  const vulnerabilities=report.vulnerabilities??{};
  const unexpected:UnexpectedFinding[]=[];
  for(const [pkg,vuln] of Object.entries(vulnerabilities)){
    if(vuln.severity!=="high"&&vuln.severity!=="critical")continue;
    const details=vuln.via.map(via=>typeof via==="string"?via:via.url??via.title??String(via.source??"unknown")).join(", ");
    unexpected.push({package:pkg,severity:vuln.severity,reason:`Unexpected advisory: ${details||"unidentified advisory"}`});
  }
  return unexpected;
}

export function runAuditCi(): void {
  let stdout = "";
  try {
    stdout = execSync("npm audit --json", {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err: unknown) {
    const execErr = err as { stdout?: string | Buffer };
    stdout = execErr.stdout ? execErr.stdout.toString() : "";
  }

  let report: AuditReport;
  try {
    report = parseAuditOutput(stdout);
  } catch (error) {
    console.error("npm audit CI gate FAILED:", error);
    process.exit(1);
  }

  const unexpected = checkAuditReport(report);

  if (unexpected.length > 0) {
    console.error(
      "❌ npm audit CI gate FAILED: Found high/critical vulnerabilities:"
    );
    console.error(JSON.stringify(unexpected, null, 2));
    process.exit(1);
  }

  const totalHigh = report.metadata?.vulnerabilities?.high ?? 0;
  const totalCrit = report.metadata?.vulnerabilities?.critical ?? 0;
  console.log(
    `✅ npm audit CI gate PASSED: ${totalHigh} high, ${totalCrit} critical. No high or critical vulnerabilities.`
  );
}

const currentFile = resolve(fileURLToPath(import.meta.url));
const executedFile = process.argv[1] ? resolve(process.argv[1]) : "";
const sameFile=process.platform==="win32"?currentFile.toLowerCase()===executedFile.toLowerCase():currentFile===executedFile;
if (executedFile && sameFile) runAuditCi();
