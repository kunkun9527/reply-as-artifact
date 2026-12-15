# 主题

[English](themes.md)

每个页面都自带四种主题，每种都有浅色和深色。读者在页面工具栏里切换，草稿不用改。下面是同一页面在每种主题、每种明暗下的样子。

<table>
<tr><th width="16%"></th><th width="42%">浅色</th><th width="42%">深色</th></tr>
<tr>
<td valign="top"><strong>Claude</strong><br><code>claude</code><br>默认外观。</td>
<td valign="top"><a href="images/themes/claude-light-zh.png"><img src="images/themes/claude-light-zh.png" width="400" alt="Claude 主题，浅色"></a></td>
<td valign="top"><a href="images/themes/claude-dark-zh.png"><img src="images/themes/claude-dark-zh.png" width="400" alt="Claude 主题，深色"></a></td>
</tr>
<tr>
<td valign="top"><strong>图纸</strong><br><code>blueprint</code><br>方正线条，像工程图纸。</td>
<td valign="top"><a href="images/themes/blueprint-light-zh.png"><img src="images/themes/blueprint-light-zh.png" width="400" alt="图纸主题，浅色"></a></td>
<td valign="top"><a href="images/themes/blueprint-dark-zh.png"><img src="images/themes/blueprint-dark-zh.png" width="400" alt="图纸主题，深色"></a></td>
</tr>
<tr>
<td valign="top"><strong>卡片</strong><br><code>shadcn</code><br>shadcn/ui 风格的圆角卡片。</td>
<td valign="top"><a href="images/themes/shadcn-light-zh.png"><img src="images/themes/shadcn-light-zh.png" width="400" alt="卡片主题，浅色"></a></td>
<td valign="top"><a href="images/themes/shadcn-dark-zh.png"><img src="images/themes/shadcn-dark-zh.png" width="400" alt="卡片主题，深色"></a></td>
</tr>
<tr>
<td valign="top"><strong>纸张</strong><br><code>paper</code><br>衬线字体，适合长文阅读。</td>
<td valign="top"><a href="images/themes/paper-light-zh.png"><img src="images/themes/paper-light-zh.png" width="400" alt="纸张主题，浅色"></a></td>
<td valign="top"><a href="images/themes/paper-dark-zh.png"><img src="images/themes/paper-dark-zh.png" width="400" alt="纸张主题，深色"></a></td>
</tr>
</table>

## 选择主题和明暗

- **在页面上：** 在工具栏选**主题**和**明暗**。明暗选“跟随系统”时随系统配色切换。
- **只改这一页：** 告诉 Agent，或渲染时加 `--theme paper --mode dark`。
- **以后每一页：** 让 Agent 改默认主题，或运行 `raa config set theme paper`。见[配置](reference.zh-CN.md#配置)。
- **自己的外观：** 写一份[主题文件](reference.zh-CN.md#自定义主题)，或从[主题库](reference.zh-CN.md#主题库)安装。

截图来自 `examples/tcp.md`。`node scripts/readme-media.mjs` 会连同首页其他素材一起重新生成（见[贡献指南](../CONTRIBUTING.md#regenerating-readme-media)）。
