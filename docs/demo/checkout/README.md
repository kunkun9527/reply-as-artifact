# Checkout v2: spec page and release review

Download the standalone report in [English](checkout.en.html) or [简体中文](checkout.zh-CN.html): open the file on GitHub, click **Download raw file**, and open it in your browser. It works offline. Check the release gates, compare the options, and use Reply to collect your notes. The pilot data is fictional.

下载[中文版](checkout.zh-CN.html)或[英文版](checkout.en.html)：在 GitHub 打开文件，点 **Download raw file**，再用浏览器打开。无需联网即可查看发布门槛、比较方案，或用 Reply 收集批注。试点数字均为演示数据。

**Spec page / 需求页:** download [spec.en.html](spec.en.html) or [spec.zh-CN.html](spec.zh-CN.html) the same way. Answer the interview, click through both prototypes and drag the sliders, then use Reply to collect your answers. / 同样下载后打开：回答采访、点一遍两个原型、拖动试算滑块，再用 Reply 收集答案。

Spec Markdown: [English](../../../examples/workflows/spec-checkout.en.md) · [简体中文](../../../examples/workflows/spec-checkout.md).

Review Markdown: [English](../../../examples/workflows/checkout-launch.en.md) · [简体中文](../../../examples/workflows/checkout-launch.md).

From the repository root, regenerate all four HTML files and their screenshots with Node.js 22+ and Chrome:

```sh
node scripts/readme-checkout-demo.mjs
```
