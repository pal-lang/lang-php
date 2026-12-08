# PAL adapter for PHP

Optional adapter for PHP source, named declarations, statically visible calls, PAL markers and proof tags. It uses the official Tree-sitter PHP grammar with the shared PAL adapter contract.

To use it in a project: run `pal-cli init` once (it writes `pal.toml`, and names the PHP code no installed plugin reads), then `pal-cli plugin add lang <this folder or its tarball>`. It is copied into `.pal/plugins/lang/php/`, to commit with the project; relative paths resolve from where you run the command. Review it, run `pal-cli plugin trust lang php`, then run `pal-cli init` again: it proposes the PHP sources it finds, or give one with `pal-cli init --source app=app:php`. A tarball is built from PAL's own source with `npm pack -w @pal-lang/lang-php`.

A clone gets the committed folder with the project; review it and run `pal-cli plugin trust lang php` there. For a registry pin, `pal-cli plugin trust lang php` first installs the package for review, then trusts it when run again.

Use `pal-cli docs lang/php` for syntax and test-unit coverage. The adapter recognizes standalone `test_*` functions and PHPUnit-style test methods in `*Test` classes. Run grouped PHPUnit tests using the project's runner. Standalone proof tests can use the CLI's targeted verification when the project exposes an exact selector and matching JUnit report.
