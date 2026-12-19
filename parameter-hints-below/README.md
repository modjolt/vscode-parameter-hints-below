<!-- modjolt:generated start -->

# microsoft/vscode: Show parameter hints below the cursor, set in editor.parameterHints.position…

**Author not named**

A community mod. Not reviewed by ModJolt. Not endorsed by vscode.

Show parameter hints below the cursor, set in editor.parameterHints.position (vscode#33752)

![VS Code with the parameter hints below mod: the cursor is inside a sendEmail call on line 19, the parameter hints for sendEmail show below that line, and the lines above it, with the variables the cal](evidence/parameter-hints-below.png)

_VS Code with the parameter hints below mod: the cursor is inside a sendEmail call on line 19, the parameter hints for sendEmail show below that line, and the lines above it, with the variables the cal (mod content `94fe10312998`, 2026-12-19)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `b0a88f1ae0e7` (from tag `1.151.0`), mod content `94fe10312998`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: below passed, suggest passed, above-unchanged passed. Date: 2026-12-19. ModJolt 0.4.0-rc.6. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of microsoft/vscode at commit `b0a88f1ae0e7` (from tag `1.151.0`):

- `src/vs/editor/common/config/editorOptions.ts`
- `src/vs/editor/contrib/parameterHints/browser/parameterHintsWidget.ts`
- `src/vs/monaco.d.ts`

| Check | What it shows | Command |
|---|---|---|
| `below` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/parameter-hints.mjs" below` |
| `suggest` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/parameter-hints.mjs" suggest` |
| `above-unchanged` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/parameter-hints.mjs" above` |

It does not touch your existing copies of vscode or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [microsoft/vscode](https://github.com/microsoft/vscode), MIT; its licence file: [UPSTREAM-LICENSE.txt](UPSTREAM-LICENSE.txt) (`LICENSE.txt`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- Independent of the microsoft/vscode project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
