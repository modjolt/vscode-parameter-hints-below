# VS Code, with parameter hints below the cursor

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by Microsoft or the VS Code project.

![VS Code with the parameter hints below mod: the cursor is inside a sendEmail call on line 19, the parameter hints for sendEmail show below that line, and the lines above it, with the variables the call uses, stay in view](images/parameter-hints-below.png)

In [VS Code](https://github.com/microsoft/vscode) **1.151.0**, the parameter hints that pop up while you type a call cover the lines above it, often the very variables you are about to pass. With one setting they show below the line instead:

```json
"editor.parameterHints.position": "below"
```

[267 people asked for this](https://github.com/microsoft/vscode/issues/33752), in a request open since September 2017 with 197 comments (counted on 2026-12-19).

**Get it.** Code - OSS 1.151.0 with this mod, next to your VS Code (your settings and extensions are not touched). On Linux x64:

```bash
curl -fsSL https://github.com/modjolt/vscode-parameter-hints-below/releases/download/v1/code-oss-parameter-hints-below-linux-x64.tar.gz | tar xz && ./VSCode-linux-x64/code-oss
```

[All downloads](https://github.com/modjolt/vscode-parameter-hints-below/releases/latest): Linux x64, macOS (Intel; on Apple silicon it runs through Rosetta 2) and Windows x64. It is Code - OSS, not Microsoft's build: no Microsoft branding, telemetry or extension marketplace.

**Asked for in** [vscode #33752](https://github.com/microsoft/vscode/issues/33752).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me microsoft/vscode with this exact mod: https://github.com/modjolt/vscode-parameter-hints-below/tree/ded34f7385461bbf723111f93ebcba8159ff5001/parameter-hints-below and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the VS Code version the mod names. VS Code needs Node.js 24.22.3 and pnpm (corepack enable) on PATH before the install. After the install and before the import, run pnpm run build-fast once in that copy: it builds plain VS Code with VS Code's own command, outside ModJolt's isolation, and without it the import fails, because a first build writes files the isolation refuses. Then set the build command with modjolt config build 'mkdir -p .build/bin && corepack enable --install-directory .build/bin pnpm && PATH="$PWD/.build/bin:$PATH" node build/next/build-fast.ts'. Ask me to approve in a terminal where node -v prints v24.22.3. If the approval says the build folder could not be brought up to date, run pnpm run build-fast once more, with that Node.js, before the import. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `ded34f7385461bbf723111f93ebcba8159ff5001`.

## What it does and does not do

**The setting.** `editor.parameterHints.position` is `above` (as before, the default) or `below`. It applies at once.

**With `below`.** The hints show right under the line you type on, so the lines above it stay in view. Two exceptions put them above, as before: when there is no room below (at the bottom of the editor), and while the suggestions list is open, since it shows below the line too. When the list closes, the hints move back below.

**Limits.** The hints still cover a few lines below the cursor. It is a change to the source, so it works in a VS Code you build yourself (Code - OSS), not in the one downloaded from Microsoft. Code - OSS does not come set up for Microsoft's extension marketplace.

**Without ModJolt.** It is an ordinary patch. With Node.js 24.22.3 and pnpm:

```bash
git clone --depth 1 -b 1.151.0 https://github.com/microsoft/vscode.git vscode-parameter-hints-below-app
cd vscode-parameter-hints-below-app
curl -fsSL https://raw.githubusercontent.com/modjolt/vscode-parameter-hints-below/main/parameter-hints-below/patch.diff | git apply
pnpm install --frozen-lockfile
pnpm run build-fast
./scripts/code.sh
```

**Until now** the choices were pressing Escape each time, or turning parameter hints off.

**Tests.** The checks start VS Code's own server, open a TypeScript file in Chrome, go to a line in the middle and type a call with real keys, then wait for VS Code's own TypeScript support to show the hints and read where they are against the cursor's line. With `below`, the hints start under the line and none of the four lines above it is covered. With suggestions opened by Ctrl+Space, the hints move above the line, and after Escape they go back below. A guard checks that without the setting they show above, as before. VS Code's type check and its linter (oxlint) pass, and the nine other VS Code mods' checks still pass with this one.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-19, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-19. Code: VS Code 1.151.0, mod tree `ded34f7385461bbf723111f93ebcba8159ff5001`. Evidence: `parameter-hints-below/images/parameter-hints-below.png` in that tree. Checks: `below`, `suggest` and `above-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 24. Node.js 24.22.3 and pnpm. VS Code is large: about 5 GB on disk, and about 5 minutes to install and build on the Mac it was tested on. The download at the top needs neither Node.js nor ModJolt.

## Licence

Independent mod, not endorsed by Microsoft or the VS Code project; the code change follows VS Code's MIT licence ([UPSTREAM-LICENSE](parameter-hints-below/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
