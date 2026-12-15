# Themes

[简体中文](themes.zh-CN.md)

Every page ships with four built-in themes, each in light and dark. Readers switch both from the page toolbar; the draft does not change. Below, the same page in every theme and mode.

<table>
<tr><th width="16%"></th><th width="42%">Light</th><th width="42%">Dark</th></tr>
<tr>
<td valign="top"><strong>Claude</strong><br><code>claude</code><br>The default look.</td>
<td valign="top"><a href="images/themes/claude-light.png"><img src="images/themes/claude-light.png" width="400" alt="Claude theme, light"></a></td>
<td valign="top"><a href="images/themes/claude-dark.png"><img src="images/themes/claude-dark.png" width="400" alt="Claude theme, dark"></a></td>
</tr>
<tr>
<td valign="top"><strong>Blueprint</strong><br><code>blueprint</code><br>Square lines, like a technical drawing.</td>
<td valign="top"><a href="images/themes/blueprint-light.png"><img src="images/themes/blueprint-light.png" width="400" alt="Blueprint theme, light"></a></td>
<td valign="top"><a href="images/themes/blueprint-dark.png"><img src="images/themes/blueprint-dark.png" width="400" alt="Blueprint theme, dark"></a></td>
</tr>
<tr>
<td valign="top"><strong>Cards</strong><br><code>shadcn</code><br>Rounded cards in the shadcn/ui style.</td>
<td valign="top"><a href="images/themes/shadcn-light.png"><img src="images/themes/shadcn-light.png" width="400" alt="Cards theme, light"></a></td>
<td valign="top"><a href="images/themes/shadcn-dark.png"><img src="images/themes/shadcn-dark.png" width="400" alt="Cards theme, dark"></a></td>
</tr>
<tr>
<td valign="top"><strong>Paper</strong><br><code>paper</code><br>Serif type for long reading.</td>
<td valign="top"><a href="images/themes/paper-light.png"><img src="images/themes/paper-light.png" width="400" alt="Paper theme, light"></a></td>
<td valign="top"><a href="images/themes/paper-dark.png"><img src="images/themes/paper-dark.png" width="400" alt="Paper theme, dark"></a></td>
</tr>
</table>

## Choose a theme and mode

- **On the page:** pick **Theme** and **Mode** in the toolbar. **Mode** `Auto` follows the system color scheme.
- **For one page:** ask your agent, or render with `--theme paper --mode dark`.
- **For every new page:** ask your agent to change the default, or run `raa config set theme paper`. See [settings](reference.md#settings).
- **Your own look:** write a [theme file](reference.md#your-own-theme), or install one from the [theme catalog](reference.md#theme-catalog).

The screenshots come from `examples/tcp.en.md`. `node scripts/readme-media.mjs` regenerates them with the other README media (see [Contributing](../CONTRIBUTING.md#regenerating-readme-media)).
