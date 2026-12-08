import { sourceSetup } from "./setup.js";
import type { AdapterSpec } from "@pal-lang/sdk/lang";
import { TOPIC } from "./topic.js";
import { importAliases, importCandidates, importedModule } from "./modules.js";
import { typeNames } from "./types.js";

const php: AdapterSpec = {
  languageId: "php",
  sourceSetup,
  fileExtensions: [".php"],
  lineComment: "//",
  grammar: new URL("../../grammar/php.wasm", import.meta.url),
  queries: new URL("../../queries/pal.scm", import.meta.url),
  environmentReads: new URL("../../queries/environment.scm", import.meta.url),
  // $this->expectException(InvalidArgumentException::class).
  raisesAssertion: String.raw`expectException\(\s*\\?(?:[\w\\]+\\)?{class}::class`,
  // composer.json declares the package: its name, programs and requirements.
  // Its requirements are a table, named by their keys; a list of constraints (`"vendor/package:^1.2"`) names the package first.
  manifests: [{ file: "composer.json", format: "json", name: "name", entries: [{ kind: "command", path: "bin", value: "file" }], dependencies: ["require"],
    requirementName: String.raw`^\s*([A-Za-z0-9][A-Za-z0-9._-]*(?:\/[A-Za-z0-9][A-Za-z0-9._-]*)?)` }],
  layout: {
    // The grammar's comment node (`//`, `#` and `/* */` alike).
    comments: ["comment"],
    blocks: ["program", "compound_statement", "declaration_list", "enum_declaration_list", "colon_block", "switch_block"],
    clauses: ["else_if_clause", "else_clause", "catch_clause", "finally_clause", "case_statement", "default_statement"],
    // `#[Test]` and `#[Group('slow')]` sit inside the declaration they belong to: a marker under them is the declaration's.
    prefixes: ["attribute_list"],
    functions: ["function_definition", "method_declaration", "anonymous_function", "arrow_function"],
    isPreamble: (node) => node.type === "php_tag" || node.type === "declare_statement" ||
      (node.type === "namespace_definition" && node.childForFieldName("body") === null),
  },
  moduleFiles: ["{path}.php"],
  exactModuleExtensions: [".php"],
  importCandidates,
  importAliases,
  // Who owns what and where a name is seen: a module is its file; a name `use` takes from a namespace may be its class's
  // own file; a module used whole is reached by its written name; `use json;` binds `json`; classes, interfaces and
  // enums own members.
  moduleScope: "file",
  importedModule,
  modulesByPath: true,
  importLocal: (module) => module,
  memberKinds: ["class", "interface", "enum"],
  builtins: ["array", "bool", "callable", "float", "int", "iterable", "mixed", "never", "null", "object", "string", "void", "true", "false"],
  // A string; a value inside a double-quoted one is `$name`, `{$name}` or `$name->field`.
  stringLiteral: { pattern: String.raw`^(?<q>["'])(?<text>.*)\k<q>$`, interpolation: String.raw`\{?\$[\p{L}_][\p{L}\p{N}_]*(?:->[\p{L}_][\p{L}\p{N}_]*|\[[^\]]*\])*\}?`,
    // Only a double-quoted literal that names a variable (`"Hi $name"`, `"{$user->name}"`) puts a value inside it; a
    // single-quoted one, or a double-quoted one without `$` or with it escaped (`"\$5"`), holds its text as written.
    interpolated: String.raw`^"(?:[^"\\]|\\.)*?\{?\$[\p{L}_]`,
    // Each literal on a line, a character after `\` kept in it.
    inline: String.raw`(?<q>["'])(?<text>(?:\\.|(?!\k<q>).)*)\k<q>` },
  // How a condition's logic is written: the grammar's operator tokens (`and` stands for `AND` too); `<>` is `!=`.
  operators: { "&&": "and", "||": "or", "!": "not", and: "and", or: "or", "<": "lt", "<=": "le", ">": "gt", ">=": "ge", "==": "eq", "!=": "ne", "<>": "ne", "===": "eq", "!==": "ne" },
  // A number as review reads it beside an intent's words: a plain decimal (`200`, `1.5`), its value read without `_`;
  // a status in a constant's name (`HTTP_401_UNAUTHORIZED` states 401).
  numberLiteral: {
    pattern: String.raw`(?<![\w.])\d+(?:\.\d+)?(?![\w.])`,
    value: (text) => Number(text.replaceAll("_", "")),
    named: String.raw`\b[A-Z][A-Z0-9]*_(\d{2,})(?:_[A-Z0-9]+)*\b`,
  },
  // A named argument's name (`key: value`) and a spread (`...$items`).
  argumentPrefix: String.raw`^(?:[\p{L}_][\p{L}\p{N}_]*\s*:(?!:)\s*|\.\.\.)`,
  // PHPUnit names each data provider case `testTotal with data set #0` (or `"name"`).
  parameterizedCase: String.raw`^ with data set .+$`,
  receivers: ["this", "self"],
  // `: self` names the method's own class (and `this`, as `receivers` reads it).
  selfTypes: ["this", "self"],
  // The types PHP writes, read for what a value may hold: `?User` holds a User.
  typeNames,
  // The language's own types: PHP's arrays and scalars have no methods, so no member call is ever theirs.
  builtinTypes: ["array", "string", "int", "float", "bool"],
  // The literals that build them (`$cache = []`).
  literalTypes: { array_creation_expression: "array", string: "string", encapsed_string: "string", integer: "int", float: "float", boolean: "bool" },
  // A routine's signature: its parameters and their defaults.
  signatures: ["formal_parameters"],
  // A call of a class runs its constructor: `__construct`.
  constructors: ["__construct"],
  // `$this->user` is the property even where a `user()` method exists.
  uncalledMembersAreData: true,
  testNesting: "groups",
  // Nodes of this grammar whose body runs on some paths only: a stage there is drafted as `...`.
  branches: { someNodes: ["else_clause", "else_if_clause", "catch_clause", "case_statement", "default_statement", "match_expression", "for_statement", "foreach_statement", "while_statement", "do_statement", "conditional_expression"], guardedNodes: ["if_statement"], conditionField: "condition" },
  // How PHP is written: a name, a variable's with its `$`; no other spelling of member access in a site's text (`->` and
  // `?->` are read by refine.receiver); `&$ref`, `...$rest` and `$name` parameters; `f(x)`; no type arguments; `{` or
  // the alternative syntax's `:` before a block; namespaces by `\`.
  identifier: String.raw`\$?[\p{L}_][\p{L}\p{N}_]*`,
  memberAccess: [],
  parameterMarks: String.raw`^[&.$]+`,
  call: { open: "(", close: ")" },
  typeArguments: [],
  blockOpeners: ["{", ":"],
  moduleSeparators: ["\\"],
  // A namespace's vendor: `Acme` for `Acme\Mail\Client`.
  packageOf: (module) => module.replace(/^\\/, "").split("\\")[0]!,
  testSeparator: "::",
  // A test file's symbol in PAL's runner form: `tests/CartTest.php::CartTest::testTotal`.
  // PHPUnit names a test by its method, as written: no rewrite of the title in the id.
  testId: { separator: "::", rewrite: [] },
  // How PHPUnit's `--filter` and a JUnit report name a test.
  runnerName: [" ", " > "],
  // PHP has every form the conformance kit asks for; its ecosystem has no format of its own that holds no code beyond
  // those no language owns (composer.json and composer.lock are JSON and a lock).
  lacks: [],
  nonCodeExtensions: [],
  // PHPUnit support beside the tests: fixtures and helpers, not product code.
  testSupport: ["**/tests/**", "**/Tests/**"],
  // An HTTP status in a test (`assertStatus(200)`) is not a rule's number.
  // A line that asserts in this language's tests: a tagged test that loses them all is named in review.
  assertions: "\\$this->(assert|expect)[A-Z]|\\bassert[A-Z(]",
  incidentalNumbers: ["assert(?:Response)?Status\\(\\s*\\d", "->status\\(\\s*\\d", "getStatusCode\\(\\)\\s*\\)?\\s*(?:==|,)"],
  refine: {
    receiver: (text) => {
      const name = text.replace(/^\$/, "");
      return name.includes("$") ? "" : name.replaceAll(/\?->|->/g, ".");
    },
  },
  topic: TOPIC,
};

export default php;
