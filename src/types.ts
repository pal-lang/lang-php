/**
 * How PHP writes a type, read for `typeNames`: the types a value declared with it may hold. A nullable `?User` and a
 * union with `null` give `User`; a union gives each of its types; a qualified name gives its last segment, as a
 * `use` names it (`\App\Models\User` gives `User`). A type that may hold anything (`mixed`, `object`, `callable`,
 * `iterable`) or the class around it (`self`, `static`, `parent`) gives `null`, as does text it cannot read.
 */
const ANYTHING = new Set(["mixed", "object", "callable", "iterable", "self", "static", "parent", "never"]);
const NONE = new Set(["null", "void", "false"]);

export function typeNames(written: string): readonly string[] | null {
  const text = written.trim().replace(/^\?/, "");
  const out: string[] = [];
  for (const part of text.split(/[|&]/).map((one) => one.trim().replace(/^\(|\)$/g, "").trim())) {
    const name = /^\\?((?:[\p{L}_][\p{L}\p{N}_]*\\)*)([\p{L}_][\p{L}\p{N}_]*)$/u.exec(part)?.[2];
    if (!name) return null;
    const lower = name.toLowerCase();
    if (NONE.has(lower)) continue;
    if (ANYTHING.has(lower)) return null;
    out.push(name);
  }
  return out.length ? [...new Set(out)] : null;
}
