import { posix } from "node:path";
import type { SourceSetup } from "@pal-lang/sdk/lang";

export const sourceSetup: SourceSetup = {
  projectFiles: ["composer.json"],
  detect(files, project) {
    const source = posix.join(project, "src");
    return files.kind(source) === "dir" ? source : project;
  },
  defaults(files, source, project) {
    const root = project ?? (["src", "app", "lib"].includes(posix.basename(source)) ? posix.dirname(source) : source);
    const bootstrap = ["index.php", "main.php"].map((name) => posix.join(source, name)).find((path) => files.kind(path) === "file");
    const testsDir = posix.join(root, "tests");
    const tests = [posix.join(source, "**/*Test.php")];
    if (files.kind(testsDir) === "dir") tests.push(posix.join(testsDir, "**/*.php"));
    return { ...(bootstrap ? { bootstrap } : {}), tests };
  },
};
