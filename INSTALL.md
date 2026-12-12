# Install Reply as Artifact

The bundled renderer runs on Node.js 20 or newer. The latest `skills` installer needs Node.js 22.20.0 or newer; the manual route below does not run that installer. Neither installation builds the project. Opening a generated HTML file requires only a browser. Video export from the CLI uses Node.js 22 or newer and Chrome; MP4 also needs FFmpeg.

## Install the skill

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y
```

To install for one agent, pass its name with `-a`. For Claude Code:

```bash
npx -y skills add kunkun9527/reply-as-artifact -g -y -a claude-code
```

Start a new agent session if the skill does not appear. The installed identifier is still `answer-me-with-html`, so existing triggers, settings, and update commands keep their names. To update an existing skill install:

```bash
npx -y skills update answer-me-with-html -y
```

## Install without npx

1. Open the [GitHub repository](https://github.com/kunkun9527/reply-as-artifact) and select **Code → Download ZIP**, or clone it with Git.
2. Copy the entire `skills/answer-me-with-html` folder into your agent's skill directory. For Claude Code, the destination is `~/.claude/skills/answer-me-with-html`. For other hosts, use their skill installation folder. Keep `SKILL.md`, `references/` and `scripts/` together.
3. Restart the agent and [verify the installation](#verify-the-installation). To update manually, replace that folder with a new copy.

For a private repository, you need access to download the ZIP or clone. The ZIP route uses your browser session; a terminal installer needs its own [GitHub authentication](https://github.com/vercel-labs/skills/blob/main/docs/commands.md). A public repository can be downloaded without signing in.

## Verify the installation

Find the installed skill in your agent's skill directory and run its bundled CLI with `--version`. Typical locations are `~/.agents/skills/answer-me-with-html` and, for Claude Code, `~/.claude/skills/answer-me-with-html`. Use the directory your agent reports if it differs.

Then ask your agent: **“Turn my next explanation into a Reply as Artifact page. Keep the Markdown draft in the HTML and give me the page link.”** The test succeeds when the renderer writes a page and the returned link opens it.

## Run the bundled CLI

The skill installer gives your agent a skill folder, not a terminal command. Use Node.js to run the CLI in that folder. For example, if your agent reports a skill directory at `/path/to/answer-me-with-html`:

```bash
node "/path/to/answer-me-with-html/scripts/am.mjs" --version
node "/path/to/answer-me-with-html/scripts/am.mjs" inspect page.html --panel B
```

Replace the example directory with the actual directory for your agent. In the reference, `am` is shorthand for the Node invocation above. It is also the legacy command exposed by a separate installation of the CLI package.

## DeepSeek Harness

Install from the same repository as a plugin, using the profile you run. Put `pnpm` on your `PATH` first.

```bash
dsh plugin --profile <profile> add github:kunkun9527/reply-as-artifact
```

The plugin registers the bundled skill for the next session in that profile. An existing copy in `~/.agents/skills/answer-me-with-html` or `~/.dsh/skills/answer-me-with-html` takes precedence. Keep it unless you intend to switch the profile to the plugin copy.

## If the agent installs it for you

Check the Node.js version and whether the agent already sees the installed skill. Reuse a working install instead of adding a second copy. Ask before installing Node.js or changing global agent instructions. For a new install, use the host name accepted by the installer, verify the version, and report the page link or the exact command that failed. Do not switch the user's global settings as part of setup.
