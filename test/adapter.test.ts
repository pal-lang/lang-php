import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { leftToDefault } from "@pal-lang/sdk/lang";
import { adapterFromSpec, conformance, host } from "@pal-lang/sdk/testing";
import php from "../src/index.js";

const adapter = await adapterFromSpec(php, host);
const scan = (text: string, isTest = false) => adapter.scan("example.php", Buffer.from(text), isTest);

conformance(adapter, { sources: new URL("../../conformance/", import.meta.url), extension: ".php" });

test("PHP adapters use optional language discovery and PHP module paths", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
  assert.deepEqual(manifest.pal.languages, [adapter.languageId]);
  assert.deepEqual(adapter.features, ["visibility", "branches", "texts", "conditions", "writes"]);
  assert.deepEqual(adapter.moduleCandidates("orders/Cart"), ["orders/Cart.php"]);
  assert.deepEqual(adapter.moduleCandidates("orders/Cart.php"), ["orders/Cart.php"]);
  assert.match(adapter.languageTopic(), /^# lang\/php: /);
  assert.ok(adapter.languageTopic().trimEnd().split("\n").length < 63);
});

test("PHP call sites preserve source position and evaluation order", () => {
  const refs = scan(`<?php
class Cart {
  function pay($order) {
    $this->billing?->save($order, quote($order));
    self::audit($order);
    $this->$dynamic();
  }
}
`).referenceSites;
  assert.deepEqual(refs.map(({ text, args }) => [text, args]), [
    ["this.billing.save", ["$order", "quote($order)"]], ["quote", ["$order"]], ["self.audit", ["$order"]],
  ]);
  assert.deepEqual(refs[0]?.position, { line: 4, col: 5 });
  assert.ok(refs[0]!.end.col > refs[1]!.end.col);
});

test("PHPUnit-style test attributes and proof tags are discovered only in test files", () => {
  const code = `<?php
class CartTest extends TestCase {
  // pal-proof: money/once
  #[\\PHPUnit\\Framework\\Attributes\\Test]
  public function chargesOnce(): void {}
}
`;
  assert.deepEqual(scan(code).testUnits, []);
  const found = scan(code, true);
  assert.deepEqual(found.testUnits.map(({ id }) => id), ["CartTest::chargesOnce"]);
  assert.equal(found.markers[0]?.test, "CartTest::chargesOnce");
});

test("environmentReads: the names an environment read uses, by a literal", () => {
  const grammar = adapter.grammarFor!("example.php")!;
  const tree = grammar.parse("<?php\nfunction db() {\n  return getenv('DB_HOST') . $_ENV['DB_NAME'] . getenv(\"DB_USER\");\n}\n");
  const names = grammar.query(adapter.environmentReads!).matches(tree.rootNode).flatMap((match) => match.captures.filter((capture) => capture.name === "env.name").map((capture) => capture.node.text));
  assert.deepEqual([...new Set(names)].sort(), ["DB_HOST", "DB_NAME", "DB_USER"]);
});

test("A relative path from a test file outside the source still reaches the source's files", async () => {
  const { importCandidates } = await import("../src/modules.js");
  // core rewrites `App\Models\User` (composer "App\\": "app/") for tests/Feature/UserTest.php, a file outside app/.
  assert.deepEqual(importCandidates("../../app/Models/User", "../tests/Feature/UserTest.php", "app"), ["Models/User"]);
  assert.deepEqual(importCandidates("../Models/User", "Http/UserController.php", "app"), ["Models/User"]);
  assert.deepEqual(importCandidates("../../vendor/x", "Http/UserController.php", "app"), []);
});

test("Typed and constructor-promoted properties are typed fields of their class", () => {
  const symbols = scan(`<?php
class PageController {
  protected ?BookRepo $books;
  public function __construct(protected PageRepo $pageRepo, private $plain) {}
  public function move() { $this->pageRepo->move(); }
}
`).symbols;
  const field = (id: string) => symbols.find((one) => one.id === id);
  assert.equal(field("PageController.pageRepo")?.kind, "field");
  assert.equal(field("PageController.pageRepo")?.returnType, "PageRepo");
  assert.equal(field("PageController.pageRepo")?.public, false);
  assert.equal(field("PageController.books")?.returnType, "BookRepo");
  assert.equal(field("PageController.plain")?.returnType, null);
  assert.equal(symbols.some((one) => one.id.startsWith("PageController.__construct.")), false);
});

test("typeNames reads a declared type the way PHP writes it; PHP writes no type on a local (references/annotations is skipped)", () => {
  const read = (written: string) => adapter.typeNames!(written);
  assert.deepEqual(read("?User"), ["User"]);
  assert.deepEqual(read("User|null"), ["User"]);
  assert.deepEqual(read("\\App\\Models\\User"), ["User"]);
  assert.deepEqual(read("User|Admin"), ["User", "Admin"]);
  assert.deepEqual(read("array"), ["array"]);
  for (const anything of ["mixed", "?object", "callable", "self", "User|mixed", ""]) assert.equal(read(anything), null, anything);
  assert.ok(!adapter.features.includes("annotations"));
});

test("states every optional fact of the lang contract itself: none is left to the contract's defaults", () => {
  for (const spec of [php]) assert.deepEqual(leftToDefault(spec), [], spec.languageId);
});
