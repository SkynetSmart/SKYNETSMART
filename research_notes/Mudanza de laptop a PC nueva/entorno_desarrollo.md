# Moving a Windows 11 developer environment (VS Code, git repos, Claude Code, dev tools) to a new PC

Context checked on the user's current laptop (2026-12-21, read-only check, no secrets opened):
- Present: `C:\Users\Dell\.claude\` (contains `settings.json`, `CLAUDE.md`, `.credentials.json`, `skills\`, `plugins\`, `projects\`, `file-history\`, `plans\`, `backups\`, etc.), `C:\Users\Dell\.claude.json`, `C:\Users\Dell\.gitconfig`, `C:\Users\Dell\.vscode\extensions\`, `C:\Users\Dell\AppData\Roaming\Code\User\`, `C:\Users\Dell\AppData\Roaming\GitHub CLI\`, `C:\Users\Dell\AppData\Roaming\npm\` (global npm; `firebase` is installed there), `C:\Users\Dell\.config\configstore\firebase-tools.json`.
- Not present: `C:\Users\Dell\.ssh\` (no SSH keys to move), `C:\Users\Dell\.npmrc`, `C:\Users\Dell\.gcm\`.
- On PATH: git (`C:\Program Files\Git`), node/npm (`C:\Program Files\nodejs`), Python 3.12 (`%LOCALAPPDATA%\Programs\Python\Python312`), winget, VS Code (`code`). `gh` and the standalone `claude` CLI are NOT on PATH (Claude Code appears to be used through the VS Code extension; the GitHub CLI config folder exists but the executable was not found).
- Claude Code project folders under `~/.claude/projects/`: `C--Users-Dell-Desktop-Editor-de-video`, `c--Users-Dell-Desktop-informes-v8`, `c--Users-Dell-Documents-GitHub-SKYNETSMART1`, `c--Users-Dell-Documents-tecnomega-crawler`. `cleanupPeriodDays` is not set in `~/.claude/settings.json`, so the 30-day default applies.
- `git config --global` has no `core.autocrlf` or `credential.helper` set (they are likely set at the system level by Git for Windows; not verified).

## VS Code: what Settings Sync / Profiles move, and where VS Code data lives

### Takeaway
Turn on Settings Sync (sign in with GitHub or Microsoft) on the laptop, then sign in with the same account on the new PC: it restores settings, keybindings, snippets, user tasks, user MCP servers, UI state, extensions and up to 20 profiles. It does not move machine-scoped settings, workspace data, or anything inside project folders; as a belt-and-braces backup also export each profile to a `.code-profile` file and/or copy `%APPDATA%\Code\User` and save `code --list-extensions`.

### Cited Findings
- Settings Sync syncs: user Settings (excluding machine-scoped/ignored), Keyboard shortcuts (per OS by default), user Snippets, user-level Tasks, user-profile MCP servers, UI state (display language, panel/view layout, recently used commands, dismissed notifications), Extensions (with global enabled/disabled state), Profiles (up to 20), and Prompts and instructions stored in the user profile — [VS Code: Settings Sync](https://code.visualstudio.com/docs/configure/settings-sync)
- Not synced: settings with `machine` or `machine-overridable` scope; items in ignore lists; **workspace tasks** ("stay local to each project"); extensions in remote windows (SSH, dev containers, WSL); Stable and Insiders use separate sync services by default — [VS Code: Settings Sync](https://code.visualstudio.com/docs/configure/settings-sync)
- Sign-in: Microsoft or GitHub account; GitHub Enterprise Server and Microsoft Sovereign Cloud accounts not supported; custom backends not supported — [VS Code: Settings Sync](https://code.visualstudio.com/docs/configure/settings-sync)
- Backups: the service keeps "the latest 20 versions of each data category" (view with **Settings Sync: Show Synced Data**); local backups via **Settings Sync: Open Local Backups Folder**, removed after 30 days. Synced machines appear under **Synced Machines** — [VS Code: Settings Sync](https://code.visualstudio.com/docs/configure/settings-sync)
- Profiles: export from the Profiles editor (**Export...**) to a local `.code-profile` file or a secret GitHub gist; import via **New Profile ▸ Import Profile...** (gist URL or file). A profile can include settings, keyboard shortcuts, MCP servers, snippets, tasks and extensions; "Machine-specific settings, such as those that point to local paths, are not exported." Profiles stored at `%APPDATA%\Code\User\profiles` — [VS Code: Profiles](https://code.visualstudio.com/docs/configure/profiles)
- Extensions are installed per user at `%USERPROFILE%\.vscode\extensions` (overridable with `--extensions-dir` or `VSCODE_EXTENSIONS`). CLI: `code --list-extensions [--show-versions]`, `code --install-extension publisher.extension` (or a `.vsix`), flag can repeat — [VS Code: Extension Marketplace](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace)

### Inferences
- Practical sequence: (1) on the laptop, Accounts ▸ Backup and Sync Settings, choose all categories; (2) export each profile to a `.code-profile` file as an offline backup; (3) `code --list-extensions > vscode-extensions.txt`; (4) on the new PC install VS Code, sign in with the same account, choose "Merge" or "Replace Local". Re-install from the list with a loop if sync fails.
- Copying `%APPDATA%\Code\User` (settings.json, keybindings.json, snippets\, profiles\) is a valid manual fallback; copying `%USERPROFILE%\.vscode\extensions` usually works too but reinstalling via sync/CLI is cleaner because some extensions download platform-specific binaries.
- Workspace-specific settings live in each project's `.vscode\` folder, so they move with the project folder (see git section), not with Sync.
- Extensions that keep their own login (GitHub Copilot, Claude Code extension, Firebase/Google extensions) will need re-sign-in; secrets VS Code stores via its SecretStorage are not part of Settings Sync (not explicitly documented on the fetched page — see Gaps).

### Gaps
- The fetched Settings Sync page does not explicitly list `workspaceStorage`/`globalStorage` (per-extension state, local chat history of extensions) as unsynced; they live under `%APPDATA%\Code\User\workspaceStorage` and `globalStorage` (folder names from local observation/common knowledge, not verified in an official doc). Treat extension-internal data as not synced.
- Did not find an official statement on whether VS Code's SecretStorage (extension auth tokens) is portable; assume re-login is required.

## Git repositories: moving repos with uncommitted, untracked and gitignored files

### Takeaway
Re-cloning only brings what was committed and pushed; anything uncommitted, untracked or gitignored (`.env`, local docs, `reports/`, `research_notes/`, data files) would be lost. The safest "lose nothing" method is to copy the entire project folder (including the hidden `.git` folder) to the same path on the new PC (e.g. `C:\Users\Dell\Documents\GitHub\SKYNETSMART1`), copy `~/.gitconfig`, then run `git status` to confirm nothing changed; additionally push all branches to GitHub first as an independent backup.

### Cited Findings
- Global git config files: `~/.gitconfig` and `$XDG_CONFIG_HOME/git/config` (`~/.config/git/config` when XDG_CONFIG_HOME unset); system config `$(prefix)/etc/gitconfig`; "If both files exist, both files are read" — [git-config docs](https://git-scm.com/docs/git-config)
- Claude Code writes `**/.claude/settings.local.json` into the global git excludes file (`core.excludesFile`, or `~/.config/git/ignore`) — so that file should be copied too if present — [Claude Code: Settings](https://code.claude.com/docs/en/settings)
- "Dubious ownership": when a repo's owner differs from the current user, Git refuses to operate; on Windows the error shows SIDs. Fix with `git config --global --add safe.directory <path>` (or `*` on Git ≥2.36, only appropriate on single-user machines). `safe.directory` is ignored if put in the repo's own config — must be in global/user config — [Atlassian KB](https://support.atlassian.com/bitbucket-cloud/kb/git-command-returns-fatal-error-detected-dubious-ownership/); [Git for Windows mailing list](https://groups.google.com/g/git-for-windows/c/HYvKRJ9VFqU); [wiert.me on SID mismatch](https://wiert.me/2025/03/31/git-on-windows-figuring-out-sid-mismatch/)
- `core.autocrlf` (line-ending conversion) and `core.fileMode` (executable bit; typically `false` on Windows): the fetch of git-config was truncated before these entries, so descriptions here are from general knowledge, not quoted — [git-config docs](https://git-scm.com/docs/git-config) (unverified section)

### Inferences
- Why copy the folder rather than re-clone: a byte-for-byte copy keeps the working tree, index, stashes, local branches, untracked and ignored files. In this repo the git snapshot already shows untracked `reports/` and `research_notes/`.
- Copy method on Windows: an external drive / network share with `robocopy "C:\Users\Dell\Documents\GitHub" "E:\backup\GitHub" /E /COPY:DAT /R:1 /W:1` (copies hidden `.git`, timestamps); then the reverse on the new PC. Zipping also works. Avoid copying through OneDrive/Google Drive sync for live repos (sync clients can skip or conflict on `.git` files) — general practice, no single authoritative source found.
- Line endings: a straight file copy does not alter bytes, so `git status` should be clean as long as the new PC's Git for Windows uses the same `core.autocrlf` (default installer choice "Checkout Windows-style, commit Unix-style" = `true`). If `git status` suddenly shows every file modified, compare `git config --show-origin core.autocrlf` on both machines. Check `core.fileMode` too if the folder ever passed through a non-NTFS drive (exFAT/FAT32 USB sticks don't keep NTFS ACLs; fine for content).
- Because the new PC will have a new Windows user SID (even if the username is again "Dell"), copied folders may trigger "dubious ownership". Fix: take ownership (copying as the new user normally makes the new user the owner) or add `safe.directory`.
- Verification checklist per repo: `git status`, `git stash list`, `git branch -vv`, `git log -1`, `git remote -v`, then `git fetch`.
- Before moving: `git push --all` and `git push --tags` (and optionally commit/stash WIP) so GitHub is a second copy; but do not rely on it for ignored files like `.env`.
- Same path matters for Claude Code (memory folder keyed by path, see next section) and for any absolute paths in scripts, `.vscode` launch configs or Firebase configs.

### Gaps
- Could not retrieve the official git-config text for `safe.directory`, `core.autocrlf`, `core.fileMode` (page truncated at 100k of 450k chars); the descriptions above come from secondary sources and general knowledge.
- No authoritative source found on cloud-sync folders corrupting `.git`; flagged as best practice only.

## Claude Code: what lives in %USERPROFILE%\.claude and %USERPROFILE%\.claude.json, and does copying work

### Takeaway
Everything personal to Claude Code is in two places: the folder `%USERPROFILE%\.claude\` (settings, global CLAUDE.md, skills, plugins, agents, keybindings, per-project transcripts and auto-memory, login file) and the file `%USERPROFILE%\.claude.json` (account details, personal MCP servers, per-project trust state). Copying both to the same location on the new PC restores them; auto-memory and transcripts are keyed by the project's absolute path, so projects should be placed at the identical path (e.g. `C:\Users\Dell\Documents\GitHub\SKYNETSMART1`) or the `projects\<name>` folder renamed to match. Plan to log in again (`/login`) rather than relying on the copied credentials file.

### Cited Findings
- On Windows `~/.claude` means `%USERPROFILE%\.claude`; `CLAUDE_CONFIG_DIR` can relocate settings, session history and plugins — [Claude Code: Settings](https://code.claude.com/docs/en/settings)
- Settings scopes: user `~/.claude/settings.json`; shared project `.claude/settings.json`; project local `.claude/settings.local.json` (kept out of git); managed `managed-settings.json` — [Claude Code: Settings](https://code.claude.com/docs/en/settings)
- `~/.claude.json` "holds your account details, MCP server configurations, per-project state such as trust decisions, and the global config keys that `/config` writes" — [Claude Code: Settings](https://code.claude.com/docs/en/settings); also "App state, account details, UI toggles, personal MCP servers" — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- Global files in `~/.claude/`: `CLAUDE.md` (global instructions), `settings.json`, `keybindings.json`, `themes/`, `rules/`, `skills/`, `commands/`, `output-styles/`, `agents/`, `workflows/`, `agent-memory/`, `projects/<project>/memory/` (auto memory); installed plugins in `~/.claude/plugins` (marketplaces, `installed_plugins.json`, per-plugin data; plugins synced from claude.ai in `~/.claude/plugins/synced/`) — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- Project-level files (`CLAUDE.md`, `.mcp.json`, `.claude/settings.json`, `.claude/settings.local.json`, `.claude/skills`, `CLAUDE.local.md`) live inside the project folder and move with it — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- Auto memory: "Each project gets its own memory directory at `~/.claude/projects/<project>/memory/`. The `<project>` path is derived from the git repository, so all worktrees and subdirectories within the same repo share one auto memory directory. Outside a git repo, the project root is used instead." `autoMemoryDirectory` setting can relocate it — [Claude Code: Memory](https://code.claude.com/docs/en/memory)
- Example of path-keyed folder naming from the official purge example: project `/home/user/work/my-repo` → `~/.claude/projects/-home-user-work-my-repo` — [Claude directory reference](https://code.claude.com/docs/en/claude-directory). Local observation: `C:\Users\Dell\Documents\GitHub\SKYNETSMART1` → `c--Users-Dell-Documents-GitHub-SKYNETSMART1`.
- Transcripts `projects/<project>/<session>.jsonl` (used for resume/continue/rewind), subagent transcripts, tool-results, `file-history/`, `plans/` etc. are deleted automatically once older than `cleanupPeriodDays` (default 30 days). Auto memory files are not deleted by the sweep (since v2.1.228). `history.jsonl` (prompt history) and `stats-cache.json` are kept until deleted — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- "Don't delete `~/.claude.json`, `~/.claude/settings.json`, or `~/.claude/plugins/`: those hold your account details, preferences, and installed plugins." State files to keep include `.credentials.json`, `agent-memory/`, `jobs/`, `daemon/` — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- `~/.claude/backups/` holds the five newest copies of `~/.claude.json` — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- Credentials on Windows: stored in `%USERPROFILE%\.claude\.credentials.json`, protected only by the user-profile ACL; managed through `/login` and `/logout`; `claude auth status --text` shows when a sign-in ends — [Claude Code: Authentication](https://code.claude.com/docs/en/authentication)
- Anthropic profiles (`ant auth login`) live in `%APPDATA%\Anthropic` on Windows — [Claude Code: Authentication](https://code.claude.com/docs/en/authentication)
- Transcripts and history are plaintext and can contain anything a tool read (e.g. `.env` contents) — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)
- Claude Code's scratchpad lives in `%TEMP%\claude\` and is temporary — [Claude directory reference](https://code.claude.com/docs/en/claude-directory)

### Inferences
- Recommended move: close VS Code/Claude Code on the laptop; copy the whole `C:\Users\Dell\.claude\` folder and `C:\Users\Dell\.claude.json` to `C:\Users\<user>\` on the new PC; install VS Code + the Claude Code extension; open the project from the same path; run `/status` and `/login` if prompted. If the new Windows username differs from `Dell`, the paths change (`C:\Users\NewName\...`), so the `projects\c--Users-Dell-...` folders must be renamed to the new path-derived names (or simply copy each `memory\` folder into the newly created project folder after the first session there). `~/.claude.json` also contains per-project entries keyed by absolute path (trust decisions, project MCP state) — these would need re-trusting under a new path.
- Copying `.credentials.json` may work but is not documented as a supported migration; treat the login as something to redo (`/login`). Excluding it from the copy is the cleaner choice security-wise.
- Skills marked "synced" (e.g. `~/.claude/skills/synced/...`) and plugins in `~/.claude/plugins/synced/` come from the claude.ai account and should re-download after login; locally created skills in `~/.claude/skills/` must be copied.
- Because transcripts older than 30 days are already auto-deleted, conversation history for older sessions cannot be recovered regardless of migration; auto-memory (MEMORY.md + topic files) is the durable part.
- MCP servers configured as user scope in `~/.claude.json` that use local executables (node/python paths) will only work once those runtimes are installed on the new PC; MCP servers needing OAuth will need re-authorization.

### Gaps
- No official Anthropic doc found describing a supported "move to a new machine" procedure or confirming that a copied `.credentials.json` keeps working on another PC.
- The exact Windows path-to-folder-name rule (e.g. drive letter lowercase `c--` vs `C--`) is not documented; local observation shows both `C--Users-Dell-Desktop-Editor-de-video` and `c--Users-Dell-...` exist, suggesting the casing depends on how the path was opened. Renaming should mirror the folder Claude Code creates on the new PC.

## Credentials that must be re-done rather than copied

### Takeaway
Tokens stored in the Windows Credential Manager (Git Credential Manager for GitHub HTTPS, GitHub CLI by default) are tied to the machine/user and should simply be re-created by signing in again on the new PC. File-based secrets (SSH keys, `.env` files, Firebase `configstore`, `.npmrc` tokens) can be copied but it is usually simpler and safer to log in again; `.env`/API key files inside projects must be copied because they cannot be regenerated from git.

### Cited Findings
- Git Credential Manager: Windows Credential Manager ("wincredman") "is the default store on Windows", using `wincred.h` APIs; viewable in Control Panel or with `cmdkey`. Alternative DPAPI store writes encrypted files to `%USERPROFILE%\.gcm\dpapi_store` — [GCM credential stores](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/credstores.md)
- GCM docs do not state that credentials roam between machines — [GCM credential stores](https://github.com/git-ecosystem/git-credential-manager/blob/main/docs/credstores.md)
- GitHub CLI: `gh auth login` stores the token "securely in the system credential store"; falls back to a plain-text file if unavailable; `--insecure-storage` forces plain text; `gh auth status` shows where — [gh auth login manual](https://cli.github.com/manual/gh_auth_login)
- Windows Credential Manager has a "Back up Credentials" (.crd, password-protected, restore on same or another PC) for the **Windows Credentials** tab only; **Web Credentials cannot be exported** — [TweakTown guide](https://www.tweaktown.com/guides/11601/i-audited-every-credential-windows-had-stored-for-me-and-deleted-three-quarters-of-them/index.html); general backup/restore steps in [Malwarebytes: The Windows vaults](https://www.malwarebytes.com/blog/news/2016/01/the-windows-vaults). No official Microsoft Learn page found confirming the web-credential limitation (flag as secondary-source).
- SSH keys on Windows live in `C:\Users\<user>\.ssh\` (e.g. `id_ecdsa`, `id_ecdsa.pub`); a private key "is the equivalent of a password"; can be loaded into the `ssh-agent` service (disabled by default; `Set-Service -StartupType Automatic`, `ssh-add`) — [Microsoft Learn: OpenSSH key management](https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_keymanagement)
- Firebase CLI: `firebase login` caches an authorized user credential on the machine; `login:ci`/`FIREBASE_TOKEN` is legacy/deprecated; Application Default Credentials recommended for CI — [Firebase CLI reference](https://firebase.google.com/docs/cli); [firebase-tools on npm](https://npmjs.com/firebase-tools)
- Claude Code: credentials in `%USERPROFILE%\.claude\.credentials.json`; re-login with `/login` or `claude auth login` — [Claude Code: Authentication](https://code.claude.com/docs/en/authentication)

### Inferences
- On this laptop there is no `~/.ssh` folder, so GitHub access is via HTTPS + Git Credential Manager: on the new PC just install Git for Windows and do one `git fetch`/`git push`; the browser sign-in will re-create the credential.
- Firebase: the cached login is in `C:\Users\Dell\.config\configstore\firebase-tools.json` (observed locally; path not confirmed in official docs). Re-run `npm i -g firebase-tools` and `firebase login` on the new PC rather than copying.
- GitHub CLI config folder exists at `%APPDATA%\GitHub CLI` but `gh` is not on PATH; if needed, `winget install GitHub.cli` then `gh auth login` (and `gh auth setup-git` if wanted).
- Secrets in project `.env` files and any API keys in user environment variables (see last section) must be copied deliberately — they are not in GitHub and not in any sync service.
- If SSH keys are ever added: copying `.ssh` works, but the new owner/ACL must be only the user (OpenSSH rejects private keys readable by others); fix with `icacls` if needed.

### Gaps
- Official Microsoft doc on Credential Manager backup/restore scope not retrieved.
- Firebase-tools' exact Windows credential path is not in the official docs (only local observation).

## Node.js, Python, global npm/pip packages, and installed programs (winget)

### Takeaway
Take inventories on the laptop (`winget export`, `npm ls -g --depth=0`, `pip freeze`/`pip list`, `code --list-extensions`), copy the text/JSON files, install fresh on the new PC with `winget import` and reinstall globals from the lists. Do not copy `Program Files` folders.

### Cited Findings
- `winget export -o <file.json> [--include-versions] [-s <source>] [--accept-source-agreements]`; it "attempts to export all the applications installed on the PC"; apps it can't match to a source produce a warning (not exported); JSON can be edited to remove apps — [Microsoft Learn: winget export](https://learn.microsoft.com/en-us/windows/package-manager/winget/export)
- `winget import -i <file.json> [--ignore-unavailable] [--ignore-versions] [--no-upgrade] [--accept-package-agreements] [--accept-source-agreements]`; installs serially; notifies when an app is unavailable or already installed — [Microsoft Learn: winget import](https://learn.microsoft.com/en-us/windows/package-manager/winget/import)
- npm global prefix on Windows is `%AppData%\npm`; global packages in `{prefix}\node_modules` (no `lib`), executables directly in `{prefix}` (which must be on PATH) — [npm docs: folders](https://docs.npmjs.com/cli/v11/configuring-npm/folders)
- `npm ls` default depth is `0` unless `--all` is set, so `npm ls -g` lists top-level global packages — [npm docs: npm ls](https://docs.npmjs.com/cli/v11/commands/npm-ls)

### Inferences
- Commands on the laptop (PowerShell):
  - `winget export -o "$HOME\Desktop\mudanza\apps.json" --accept-source-agreements` (review warnings: apps not in winget/msstore must be installed manually, e.g. drivers, licensed software).
  - `npm ls -g --depth=0 > "$HOME\Desktop\mudanza\npm-global.txt"` (currently includes at least `firebase-tools`).
  - `python -m pip freeze > "$HOME\Desktop\mudanza\pip-requirements.txt"` (and per-project `requirements.txt`/venvs; virtualenvs should be recreated, not copied, because they embed absolute paths to the interpreter).
  - `code --list-extensions > "$HOME\Desktop\mudanza\vscode-extensions.txt"`.
- On the new PC: `winget import -i apps.json --accept-package-agreements --accept-source-agreements --ignore-unavailable`; then `npm i -g <each package>`; `python -m pip install -r pip-requirements.txt`; inside each Node project run `npm install` (or `npm ci`) rather than copying `node_modules` (copying is allowed but large/slow; it does preserve everything if internet is an issue).
- Install the same major versions of Node and Python as on the laptop to avoid lockfile/build surprises (`node -v`, `python --version`).

### Gaps
- `pip freeze` official doc was not fetched (standard pip command, low risk).
- winget's handling of the Microsoft Store source (`msstore`) and apps installed outside winget not detailed beyond the warning behavior.

## Environment variables (user PATH, API keys)

### Takeaway
User environment variables are stored in the registry key `HKCU\Environment`; export it with `reg export HKCU\Environment user-env.reg` on the laptop, then review (fix any paths that reference the old username) and import it on the new PC — or re-create only the needed ones manually.

### Cited Findings
- `reg export <keyname> <filename> [/y]` copies the subkeys, entries and values to a `.reg` file "for transfer to other servers"; valid roots include HKCU, HKLM — [Microsoft Learn: reg export](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/reg-export)
- Claude Code itself reads env vars such as `CLAUDE_CONFIG_DIR`, `ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN` — if any were set on the laptop they must be re-created — [Claude Code: Authentication](https://code.claude.com/docs/en/authentication)

### Inferences
- `HKCU\Environment` as the storage location for per-user variables is standard Windows behavior but was not quoted from an official page in this research.
- Safer than blind import: `Get-ChildItem Env:` / `[Environment]::GetEnvironmentVariables('User')` to review, then set the needed ones on the new PC with `[Environment]::SetEnvironmentVariable('NAME','value','User')`. Importing a user PATH blindly can overwrite the new machine's PATH entries added by fresh installers (e.g. `%AppData%\npm`, Python).
- The `.reg` export may contain API keys in plain text; store it on the transfer drive only temporarily.

### Gaps
- No official Microsoft Learn page retrieved that explicitly documents `HKCU\Environment` as the user-variable store or the `reg import` command (only `reg export` was fetched).
- Did not research Windows' own migration options (Windows Backup app / "Restore from backup" in Windows 11 OOBE, PCmover) — out of scope for this researcher; another researcher may cover file/profile transfer tools.
