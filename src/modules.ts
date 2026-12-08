import { posix } from "node:path";

/**
 * `App\\Models\\User` → `App/Models/User`, from the source's root; a relative path (core's rewrite of an aliased
 * import) is read against the importing file's folder.
 */
export function importCandidates(module: string, importer: string, sourcePath = "."): string[] {
  const path = module.replace(/^\\/, "").replaceAll("\\", "/");
  if (!path.startsWith("./") && !path.startsWith("../")) return [path];
  // Read against the repository, not the source: a test file outside the source (tests/ beside app/) imports into it.
  const file = posix.join(sourcePath, posix.dirname(importer), path);
  const resolved = posix.relative(sourcePath, file) || ".";
  return resolved === ".." || resolved.startsWith("../") ? [] : [resolved];
}

/**
 * `use App\\Models\\User` names the module `App/Models` and the name `User`: the class's own file `App/Models/User.php`
 * (one class a file, PSR-4), when the module defines no such name.
 */
export function importedModule(path: string, name: string): string | null {
  return path === "." ? name : `${path}/${name}`;
}

/**
 * composer.json's PSR-4 roots (`autoload` and `autoload-dev`), from the source's folder up to the repository root:
 * `"App\\": "app/"` makes `App\\Models\\User` the file `app/Models/User.php`. The first directory of each prefix is read.
 */
export function importAliases(read: (path: string) => string | null, sourcePath: string): { prefix: string; target: string }[] {
  for (let dir = sourcePath; ; dir = posix.dirname(dir)) {
    const path = dir === "." ? "composer.json" : `${dir}/composer.json`;
    const text = read(path);
    if (text !== null) {
      let manifest: { autoload?: { "psr-4"?: Record<string, string | string[]> }; "autoload-dev"?: { "psr-4"?: Record<string, string | string[]> } };
      try { manifest = JSON.parse(text); } catch { return []; }
      const roots = { ...manifest.autoload?.["psr-4"], ...manifest["autoload-dev"]?.["psr-4"] };
      return Object.entries(roots).flatMap(([prefix, dirs]) => {
        const first = Array.isArray(dirs) ? dirs[0] : dirs;
        if (typeof first !== "string" || !prefix) return [];
        const target = posix.normalize(posix.join(dir === "." ? "" : dir, first));
        return target.startsWith("..") ? [] : [{ prefix, target: target === "." ? "" : target }];
      });
    }
    if (dir === "." || dir === "" || dir === "/") return [];
  }
}
