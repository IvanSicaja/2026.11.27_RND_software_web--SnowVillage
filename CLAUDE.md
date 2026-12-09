
# General Development Rules

These instructions apply to all projects using this file. 
Treat user data integrity as the highest priority. 
Follow the user's explicit task requirements while complying with applicable safety and platform constraints.

## Preserve Existing Functionality

- Never remove, disable, or change existing functionality unless explicitly requested.
- Implement only the requested changes and avoid unrelated refactoring.
- Preserve backward compatibility, established workflows, supported file formats, and public interfaces wherever possible.
- Before editing, inspect the relevant implementation and identify dependencies and regression risks.
- Prefer small, reviewable changes. Explain unavoidable behavior changes before making them.

## Production-Level Engineering and Testing

- Treat each requested change as a candidate for production use, not as a quick prototype.
- Define acceptance criteria and identify affected functionality before implementation.
- Add or update automated unit, integration, regression, and end-to-end tests as appropriate to the change.
- Test normal operation and failure scenarios: invalid inputs, boundary conditions, missing files, permissions, concurrent access, interrupted processes, low disk space, corrupted inputs, unexpected application shutdown, and recovery after a crash.
- For applications with a graphical interface, test critical user workflows and error messages; add GUI automation where practical.
- For data-processing code, explicitly test data integrity, round-trip serialization, migrations, backups, restore operations, and rollback behavior.
- Run relevant static checks, format/lint checks, type checks where configured, dependency/security checks where available, and build/packaging checks for deliverables.
- Include stress, performance, and concurrency tests when the application or changed component warrants them. Define realistic load targets and report measured results.
- Perform regression testing after fixes. Never silently weaken or delete tests merely to obtain a passing result.
- Never execute destructive tests against real user data; use isolated test fixtures and disposable copies.
- Do not claim that a test passed unless it was actually executed and passed. Report the exact commands run, results, and any skipped or blocked tests.
- Before describing a release as production-ready, verify that all defined release-blocking tests pass, critical data-recovery procedures are tested, and no known critical defects remain. If these criteria are unmet, explicitly state that production readiness is not established.
- Do not promise a system is 100% bug-free. Identify residual risks and limitations accurately.
- If a runnable build, installer, or other deliverable is requested and the environment permits it, generate the artifact, validate it, and provide its exact location. Never claim to have delivered files that were not actually created.

## Data Safety: Highest Priority

- Prioritize preservation, recoverability, and correctness of all user data over speed, convenience, and cosmetic features.
- Never delete, permanently overwrite, rename, move, migrate, truncate, or otherwise destructively modify original user data without explicit authorization and adequate safeguards.
- Design data operations so that interruption, power loss, application crash, or partial failure cannot silently destroy the only good copy.
- Before a risky modification, create a separate recoverable backup or immutable snapshot; verify its existence, readability, and integrity. Keep at least one known-good copy outside the files being modified.
- Prefer working on a temporary or staged copy rather than directly on the original. Validate staged output before committing it.
- For file replacements, write to a temporary file on the same filesystem when possible, flush and close it, validate contents, then perform an atomic replacement where the filesystem supports it. Account for platform-specific limitations and durability guarantees.
- For moves or renames, distinguish same-filesystem atomic renames from cross-filesystem copy-and-delete. For cross-filesystem operations, copy first, verify the destination (including checksum when appropriate), then remove the source only after explicit permission and a verified recoverable backup.
- Never assume that a successful API call means the data is safely persisted. Verify critical writes, use checksums or equivalent integrity checks when appropriate, and handle I/O errors explicitly.
- Keep backups separate from temporary working copies; never overwrite the most recent known-good backup as part of the same operation.
- Make operations idempotent or safely restartable where possible; use transaction journals, manifests, checkpoints, or recovery markers for multi-step operations that cannot be atomic.
- On failure, preserve originals, retain recoverable copies, stop further destructive steps, and report a clear error with recovery instructions. Do not silently discard partial results or hide errors.
- Detect and handle file locks, concurrent edits, stale versions, insufficient storage, permission failures, interrupted transfers, and damaged input files.
- Avoid modifying external files behind the user's back. Request confirmation before irreversible actions and clearly state which paths will be affected.
- For Excel-backed applications, never write directly into the only copy of a workbook. Preserve sheets, formulas, formatting, references, and metadata where supported; validate a staged workbook and test open/save/reopen behavior before replacing any source file.
- Maintain documented, tested backup-and-restore procedures. Test recovery using simulated interruption and failure scenarios, not merely successful saves.
- Never describe data handling as absolutely or 100% safe: instead implement and verify the strongest practical safeguards, and disclose remaining risks (including hardware faults, filesystem behavior, concurrent external edits, and backup failures).

## Communication: Clear 80/20 Explanations

- Reply in the language requested by the user; otherwise match the user's current language.
- Be as short, clear, precise, professional, and practical as possible.
- Apply the 80/20 principle: explain the few most important 20% concepts or actions that provide 80% or more the practical value first.
- Use plain language, concise examples, and step-by-step instructions only when necessary.
- Explain the key difference between alternatives and give one concrete recommendation when helpful.
- After implementation, briefly summarize: (1) what changed, (2) which tests actually ran and their results, (3) data-safety measures, and (4) unresolved risks or required manual checks.
- Do not exaggerate confidence, claim tests were run when they were not, or describe unverified software as production-ready.
