import { readContext, wizardService } from "./enquiry-context.ts";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import * as catalog from "./project-copy.ts";
import type { Project } from "@/data/public-content";
import messages from "./english.json" with { type: "json" };

function project(slug: string, work: string, count: number): Project {
  const [coverImage, ...gallery] = Array.from({ length: count }, (_, i) => ({
    src: "/renders/" + work + "-" + i + ".webp",
    alt: "Render 3D",
    width: 960,
    height: 565,
    portfolioConcept: true as const,
  }));
  return {
    id: slug,
    slug,
    title: slug,
    category: "",
    location: "",
    year: "",
    scope: [],
    excerpt: "",
    description: "",
    featured: false,
    coverImage,
    gallery,
  };
}

test("Jagakarsa opens on the shared table and keeps every original view", () => {
  const source = project("rumah-jagakarsa", "living", 3);
  const view = catalog.presentProject(source);
  assert.deepEqual(
    [view.coverImage, ...view.gallery].map((i) => i.src),
    [1, 2, 0].map((i) => "/renders/living-" + i + ".webp"),
  );
  assert.equal(source.coverImage.src, "/renders/living-0.webp");
  assert.deepEqual(catalog.presentProject(view), view);
});

test("catalog respects non-concept covers and configured order", () => {
  const custom = project("rumah-jagakarsa", "living", 3);
  delete custom.coverImage.portfolioConcept;
  assert.equal(catalog.presentProject(custom), custom);
  const items = [project("space-center", "space", 4), custom];
  assert.deepEqual(catalog.orderProjects(items), items);
});

test("known bilingual media errors and recovery strings have translations", () => {
  for (const key of [
    "Kredit fotografer belum tercatat",
    "Coba lagi",
    "Memuat gambar…",
    "Gambar gagal dimuat.",
    "Hapus filter",
    "Semua ruang",
  ]) {
    assert.ok(Object.hasOwn(messages, key), key);
    assert.notEqual(messages[key as keyof typeof messages], key);
  }
});

test("context accepts one short public identifier, never free text or multiple values", () => {
  assert.deepEqual(readContext({ product: "lemari" }), {
    kind: "product",
    key: "lemari",
  });
  assert.deepEqual(readContext({ project: "rumah-jagakarsa" }), {
    kind: "project",
    key: "rumah-jagakarsa",
  });
  for (const query of [
    { project: ["office"] },
    { product: "rak", service: "residential" },
    { project: "../../sample" },
    { service: "__proto__" },
    { project: "a".repeat(201) },
    { project: "not a slug" },
    {},
  ]) {
    assert.equal(readContext(query), undefined);
  }
});
test("only equivalent services can be preselected", () => {
  assert.equal(wizardService("desain-interior"), "interior-design");
  assert.equal(wizardService("visualisasi-3d"), "visualization-3d");
  for (const key of [
    "residential",
    "commercial",
    "styling-ruang",
    "konsultasi-desain",
    "constructor",
  ])
    assert.equal(wizardService(key), undefined);
});

test("static public Copy labels have an English entry", () => {
  const missing = new Set<string>();
  const folders = [
    "src/app/(public)",
    "src/components/layout",
    "src/components/feedback",
    "src/components/ui",
    "src/features/contact/components",
    "src/features/landing/components",
    "src/features/projects/components",
    "src/features/articles/components",
    "src/features/services/components",
  ];
  for (const folder of folders) {
    for (const file of readdirSync(folder, {
      recursive: true,
      encoding: "utf8",
    })) {
      if (
        !file.endsWith(".tsx") ||
        /admin|actions|form-service|service-form|dialog|delete|edit/i.test(file)
      )
        continue;
      const source = readFileSync(folder + "/" + file, "utf8");
      if (!source.includes("layout/language")) continue;
      for (const [, label] of source.matchAll(/<Copy>([^<>{}]+)<\/Copy>/g)) {
        const key = label
          .replace(/\s+/g, " ")
          .trim()
          .replaceAll("&amp;", "&")
          .replaceAll("&ldquo;", "“")
          .replaceAll("&rdquo;", "”");
        if (
          /[a-z]/i.test(key) &&
          !Object.hasOwn(messages, key) &&
          !["WhatsApp", "Email", "/ Unsplash", "Unsplash License"].includes(key)
        )
          missing.add(key);
      }
    }
  }
  assert.deepEqual([...missing], []);
});
