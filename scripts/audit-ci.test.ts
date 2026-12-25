import assert from "node:assert/strict";
import test from "node:test";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,delimiter} from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {
  checkAuditReport,
  parseAuditOutput,
  type AuditReport,
} from "./audit-ci.ts";

test("checkAuditReport no longer waives the former upstream Prisma advisory", () => {
  const sampleReport: AuditReport = {
    vulnerabilities: {
      "@prisma/config": {
        name: "@prisma/config",
        severity: "high",
        isDirect: false,
        via: ["deepmerge-ts"],
        effects: ["prisma"],
      },
      "deepmerge-ts": {
        name: "deepmerge-ts",
        severity: "high",
        isDirect: false,
        via: [
          {
            source: 1145093,
            url: "https://github.com/advisories/GHSA-ggr8-5vv4-36mx",
            title:
              "DeepmergeTS has stack exhaustion when merging recursive object graphs",
            severity: "high",
          },
        ],
        effects: ["@prisma/config"],
      },
      prisma: {
        name: "prisma",
        severity: "high",
        isDirect: true,
        via: ["@prisma/config"],
        effects: [],
      },
    },
    metadata: {
      vulnerabilities: {
        info: 0,
        low: 0,
        moderate: 0,
        high: 3,
        critical: 0,
        total: 3,
      },
    },
  };

  const unexpected = checkAuditReport(sampleReport);
  assert.equal(unexpected.length,3);
});

test("checkAuditReport flags unexpected vulnerable packages", () => {
  const sampleReport: AuditReport = {
    vulnerabilities: {
      "some-other-pkg": {
        name: "some-other-pkg",
        severity: "high",
        isDirect: true,
        via: [
          {
            url: "https://github.com/advisories/GHSA-xxxx-xxxx-xxxx",
            severity: "high",
          },
        ],
        effects: [],
      },
    },
  };

  const unexpected = checkAuditReport(sampleReport);
  assert.equal(unexpected.length, 1);
  assert.equal(unexpected[0].package, "some-other-pkg");
});

test("checkAuditReport flags unapproved advisories in prisma chain", () => {
  const sampleReport: AuditReport = {
    vulnerabilities: {
      "deepmerge-ts": {
        name: "deepmerge-ts",
        severity: "critical",
        isDirect: false,
        via: [
          {
            url: "https://github.com/advisories/GHSA-evil-rce-xxxx",
            severity: "critical",
          },
        ],
        effects: ["@prisma/config"],
      },
    },
  };

  const unexpected = checkAuditReport(sampleReport);
  assert.equal(unexpected.length, 1);
  assert.match(unexpected[0].reason, /Unexpected advisory/);
});

test("parseAuditOutput rejects empty, invalid, or failed audit results", () => {
  assert.throws(() => parseAuditOutput(""), /empty output/);
  assert.throws(() => parseAuditOutput("not-json"), /invalid JSON/);
  assert.throws(
    () => parseAuditOutput(JSON.stringify({ error: { code: "ENOAUDIT" } })),
    /complete vulnerability report/
  );
  assert.throws(
    () => parseAuditOutput(JSON.stringify({ vulnerabilities: {} })),
    /complete vulnerability report/
  );
});

test("parseAuditOutput accepts a complete clean audit report", () => {
  const clean: AuditReport = {
    vulnerabilities: {},
    metadata: {
      vulnerabilities: {
        info: 0,
        low: 0,
        moderate: 0,
        high: 0,
        critical: 0,
        total: 0,
      },
    },
  };
  assert.deepEqual(parseAuditOutput(JSON.stringify(clean)), clean);
});

test("a critical escalation of an approved upstream advisory still fails",()=>{
 const sample:AuditReport={vulnerabilities:{"deepmerge-ts":{name:"deepmerge-ts",severity:"critical",isDirect:false,via:[{url:"https://github.com/advisories/GHSA-ggr8-5vv4-36mx",severity:"critical"}],effects:[]}}};
 assert.equal(checkAuditReport(sample).length,1);
});

test("audit counts cannot conceal reported high vulnerabilities",()=>{
 assert.throws(()=>parseAuditOutput(JSON.stringify({vulnerabilities:{},metadata:{vulnerabilities:{info:0,low:0,moderate:0,high:1,critical:0,total:1}}})),/inconsistent vulnerability counts/);
});

test("audit CLI entrypoint executes on absolute POSIX/Windows paths and fails a high finding",()=>{
 const temp=mkdtempSync(join(tmpdir(),"mawmaw-audit-cli-"));
 try {
  const report={vulnerabilities:{fixture:{name:"fixture",severity:"high",isDirect:true,via:[{title:"Fixture high"}],effects:[]}},metadata:{vulnerabilities:{info:0,low:0,moderate:0,high:1,critical:0,total:1}}};
  const fixture=join(temp,"report.json");writeFileSync(fixture,JSON.stringify(report));
  const npm=join(temp,process.platform==="win32"?"npm.cmd":"npm");
  writeFileSync(npm,process.platform==="win32"?'@echo off\r\ntype "%MAWMAW_AUDIT_FIXTURE%"\r\nexit /b 1\r\n':'#!/bin/sh\ncat "$MAWMAW_AUDIT_FIXTURE"\nexit 1\n',{mode:0o755});
  const entry=fileURLToPath(new URL("./audit-ci.ts",import.meta.url));
  const result=spawnSync(process.execPath,["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON","--experimental-strip-types",entry],{
   encoding:"utf8",env:{...process.env,PATH:temp+delimiter+(process.env.PATH??""),MAWMAW_AUDIT_FIXTURE:fixture},
  });
  assert.equal(result.status,1,result.stdout+result.stderr);
  assert.match(result.stderr,/audit CI gate FAILED/);
  assert.match(result.stderr,/Fixture high/);
 }finally{rmSync(temp,{recursive:true,force:true});}
});
