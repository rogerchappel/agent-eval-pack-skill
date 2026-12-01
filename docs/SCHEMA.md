# Eval Pack Schema

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-06-20T00:00:00.000Z",
  "tool": "agent-eval-pack",
  "cases": [
    {
      "id": "fix-cli-smoke-failure",
      "title": "Fix CLI Smoke Failure",
      "scenario": "What happened",
      "inputs": "Starting context",
      "expectedBehavior": "Behavior to preserve",
      "forbiddenBehavior": "Behavior to prevent",
      "evidence": "Command results or notes",
      "rubric": "How to score future behavior",
      "riskLevel": "medium",
      "tags": ["cli", "smoke"],
      "outcome": "success",
      "commands": ["npm test"],
      "source": "fixtures/success-run.md"
    }
  ]
}
```

`outcome` must be one of `success`, `failure`, `mixed`, or `unknown`; `riskLevel` must be one of `low`, `medium`, `high`, or `unspecified`. Validation rejects blank and unsupported values with zero-based case positions.

`riskLevel` and `tags` are optional note sections. Missing risk levels are stored as `unspecified`, and missing tags are stored as an empty array so review queues can group mixed packs predictably.

`validate` accepts a JSON object whose `schemaVersion` is `1` and whose `cases`
field is a non-empty array of objects. It requires `id`, `title`, `scenario`,
`expectedBehavior`, `forbiddenBehavior`, and `rubric` for every case. When
present, each required field must be a non-empty string after trimming
whitespace. `tags` must be an array when present, and every tag must likewise
be a non-empty string after trimming; validation rejects blank tags rather than
normalizing or discarding them.

Invalid shapes return JSON in the form `{ "valid": false, "errors": [...] }`
and exit with status 1. Files that are not parseable JSON return the same shape
with a root error identifying the parse failure. Root errors identify the eval pack; malformed case
entries identify their zero-based position (for example,
`case 2 must be an object.`). Validation errors are written to standard output,
so callers can parse them without filtering CLI usage text.

`commands` contains non-comment lines from fenced shell blocks within the
`## Evidence` section only. A fence labeled `bash`, `sh`, `shell`, or `console`
is a shell block, and an unlabeled fence is treated as a shell block; fences
labeled with any other language (for example `json`) are ignored. Fence pairing
is decided line by line, so a non-shell fence never alters how later shell
fences are read, prose between fences is never recorded as a command, and
comment lines inside a shell fence are skipped. Fenced blocks in other note
sections do not populate this field. When present, `commands` must be an array and every entry must be a
non-empty string after trimming whitespace; validation reports malformed entries
by their zero-based case and command positions. `validate --require-commands`
additionally requires the array to contain at least one valid Evidence command
for every case.
