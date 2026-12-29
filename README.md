# agent-eval-pack-skill

Package local agent run notes into reusable regression eval fixtures.

## Runtime support

Node.js 20 is the minimum supported runtime (`engines.node` is `>=20`). CI
checks the complete release verification suite on Node.js 20, 22, and 24; these
are the supported LTS/current validation targets and are updated deliberately
when the project changes its runtime support policy.

The CLI extracts scenario, inputs, expected behavior, forbidden behavior, evidence, command lines, rubric, and outcome from structured Markdown. It writes a JSON eval pack and a Markdown review brief.

## Quickstart

```bash
npm install
npm run release:check
npm run smoke
npm exec -- agent-eval-pack validate dist/smoke/evals.json
```

## CLI

From a repository checkout, use `npm exec -- agent-eval-pack` so npm resolves
the checkout's package binary without requiring a global installation:

```bash
npm exec -- agent-eval-pack init --out eval-pack
npm exec -- agent-eval-pack build fixtures/success-run.md --out dist/success
npm exec -- agent-eval-pack build fixtures/success-run.md fixtures/mixed-run.md --out dist/nightly --id-prefix nightly
npm exec -- agent-eval-pack build fixtures/success-run.md --stdout
npm exec -- agent-eval-pack build fixtures/success-run.md fixtures/mixed-run.md --summary
npm exec -- agent-eval-pack validate dist/success/evals.json
npm exec -- agent-eval-pack validate dist/success/evals.json --require-commands
```

Consumers that install the package in their own project can use the same
`npm exec -- agent-eval-pack ...` form. A bare `agent-eval-pack ...` command is
only available when the project's package binaries are already on `PATH`, such
as inside an npm script.

`--out` and `--id-prefix` require a value. If either value is omitted, the CLI
prints a concise error and the usage guide without a stack trace.
Unknown options and stray command arguments are rejected with a nonzero exit.
Each option may appear only once per command; duplicate value or boolean options
are rejected before the CLI prints or writes any output.
Build output modes are mutually exclusive: use `--out` to write a directory,
`--stdout` to print the full pack, or `--summary` to print its summary.
Combining any of them is an error, so a requested destination is never ignored.
Every build validates the complete in-memory pack before printing or writing.
If any input omits required Scenario, Expected Behavior, or Forbidden Behavior
content, the command identifies the case and field, exits nonzero, and creates no
partial output.

## Run Note Format

Use Markdown headings:

- `## Scenario`
- `## Inputs`
- `## Expected Behavior`
- `## Forbidden Behavior`
- `## Evidence`
- `## Rubric`
- `## Outcome`

Scenario, Expected Behavior, and Forbidden Behavior must each contain text.
Inputs, Evidence, Rubric, and Outcome remain optional; the builder supplies the
documented defaults where applicable.

Fenced shell blocks inside `## Evidence` become command evidence. A fence
labeled `bash`, `sh`, `shell`, or `console` is a shell block, and an unlabeled
fence is treated as a shell block; other language labels (such as `json`) are
kept as note content and never affect later shell fences. Prose between fences
is never recorded as a command. Fenced blocks in Inputs, Expected Behavior,
Forbidden Behavior, Rubric, or any other section are kept as note content but do
not populate `commands`.

See `docs/SCHEMA.md` for the generated JSON shape.

Multiple input notes are packed into one `evals.json`. Duplicate titles receive stable numeric suffixes so review queues can keep one pack per run batch.

Use `--require-commands` when a regression case must include at least one command
fenced inside `## Evidence`.

## Safety Notes

The tool is local-first and performs no network calls. It redacts common token
shapes and home paths, including a configured `HOME` path. If `HOME` is unset or
empty, ordinary text is left unchanged. Users must still review output before
sharing.

Each generated case's `source` is a portable identifier, never an absolute
checkout, home, or temporary path. Inputs inside the caller's working directory
use a normalized caller-relative path; inputs outside it and Windows absolute
paths use the filename.

## Release Checks

Run the full local gate before opening a release PR:

```bash
npm run release:check
```

The gate runs syntax checks, tests, the build step, the fixture-backed smoke
command, and `npm pack --dry-run`.


## Verification

Run the local quality gates before opening a pull request:

```sh
npm run lint
npm test
npm run smoke
```

`npm run lint` is an alias for the repository static check so contributors can use the common npm workflow without guessing the project-specific command.

## Limitations

This package prepares eval fixtures. It does not run model evals, grade agents, read live chat systems, or upload artifacts.

## Local Verification

Run the committed test suite before publishing changes:

```sh
npm test
```
