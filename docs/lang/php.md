# lang/php: PAL in PHP

Opt-in PHP adapter for ordinary .php files, including PHP sections in mixed files.
Install it, or a local tarball, with pal-cli plugin add lang php.

Names omit the dollar sign in PAL. A named PHP function maps to a routine.
Classes, interfaces, constants, properties and enum cases use their source names.
Method IDs use Class.method. Direct calls and statically named members are visible.
$this->save() and self::save() use PAL's dotted names when referring to code.
Use // pal-intent:, // pal-anchor: and // pal-proof: on their own lines.
Write a file-wide marker after the PHP opening tag and before the first statement.

Tests: standalone test_* functions and test methods in *Test classes. Methods
named test* or marked #[Test] are recognized in test files. Class methods map as
grouped tests named Class::method, which PHPUnit's filter takes: [test_runners.<alias>]
command = ["vendor/bin/phpunit", "--log-junit", "{report}", "--filter", "{test}", "{file}"]
(docs test-runner). Put a proof tag above or below a method's #[...] attributes.
No marker goes above `} catch` or `} else`: mark the first statement inside that
branch, or the whole try or if above it.

The map uses source spelling and visible calls. `use` imports resolve through
composer.json's PSR-4 roots (`autoload` and `autoload-dev`). Dynamic dispatch and
template markup are outside the static resolution model: a framework that calls code
by name (Laravel's `$this->authorize('own', $playlist)` reaching `PlaylistPolicy::own`,
routes naming a controller) is not followed. Mark the call site that decides (the
`authorize` line) as well as the policy method, and name refusal helpers such as
`abort`, `abort_if`, `abort_unless`, `throw_if` and `authorize` in `[survey] refusals`.
Not reported: a method called on what a method returns (`$this->client()->post()`), and a
closure a function returns (PHP's closures have no name), so a guard built by a factory is not
linked to what it returns.

RIGHT  routine charge(amount) maps to function charge(int $amount)
WRONG  routine charge($amount) copies a PHP sigil into PAL
