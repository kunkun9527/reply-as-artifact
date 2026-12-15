#!/usr/bin/env bash
# Windows Git Bash; full run uses the foreground SSH session (Session 0).
# No system installs, branch updates or push; results are retained on the lab D: drive.
# The function is parsed before it executes so child commands cannot consume an SSH-stdin script.
set -euo pipefail
main() {
mode="${1:-full}"
case "$mode" in full|diagnose|diagnose-private|ssh-context) ;; *)
  echo "Usage: bash $0 {full|diagnose|diagnose-private} CANDIDATE_HEAD BUNDLE_SHA256, or ssh-context" >&2
  exit 64
;; esac
candidate="${2:-}"
bundle_sha="${3:-}"
if [[ "$mode" != ssh-context ]]; then
  [[ "$candidate" =~ ^[a-f0-9]{40}$ && "$bundle_sha" =~ ^[a-f0-9]{64}$ ]] || {
    echo 'Pass the full candidate HEAD and bundle SHA-256 from the delivery.' >&2; exit 64;
  }
fi
root=/d/lab/runs/raa-mp4-reuse
repo="$root/reply-as-artifact"
bundle="$root/raa-mp4-frame-reuse-lab2.bundle"
base=466be0e9762a51a643bee9153d63ff887e811cf5
prior=d9157621bb02ff033af1b5f916d3d18758c21369
script=bench/mp4-frame-reuse/lab-windows.sh
chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
command -v cygpath >/dev/null
command -v powershell.exe >/dev/null
command -v node >/dev/null
[[ "$(node -p process.platform)" = win32 ]] || { echo 'Use Windows Git Bash, not WSL.' >&2; exit 64; }
out="$(mktemp -d "$root/lab1.XXXXXX")"
win() { cygpath -am "$1"; }
echo "Results: $(win "$out")"
exec > >(tee "$out/full.log") 2>&1
pwsh() { MSYS2_ARG_CONV_EXCL='*' powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$1"; }
read_session() { pwsh '(Get-Process -Id $PID).SessionId' | tr -d '\r'; }
sid="$(read_session)"
{
  printf 'Mode=%s\nWindows SessionId=%s\n' "$mode" "$sid"
  whoami
  hostname
  printf 'cwd=%s\n' "$(win "$(pwd)")"
  printf 'PWD in Node='; node -p 'process.cwd()'
  printf 'TMPDIR via Node='; node -p 'require("node:os").tmpdir()'
  node --version
  git --version
} | tee "$out/environment.txt"

if [[ "$mode" = ssh-context ]]; then
  # Short and read-only apart from its own logs. Does not start a browser.
  exit 0
fi
if [[ "$mode" = full && "$sid" != 0 ]]; then
  echo "Use foreground Windows SSH (observed Session 0) for the full matrix, not pueue. Use diagnose for a short pueue comparison." >&2
  exit 65
fi
for exe in git node npm ffmpeg ffprobe sha256sum; do command -v "$exe" >/dev/null; done
{ npm --version; ffmpeg -version; ffprobe -version; } >>"$out/environment.txt" 2>&1

# Inspect only these browser policies in both views, without logging the configured user data path.
# PowerShell is used for file version metadata, not the GUI executable's --version switch.
RAA_LAB_CHROME="$chrome" RAA_LAB_EDGE="$edge" pwsh '
$ErrorActionPreference = "Stop"
$browsers = [ordered]@{ Chrome = @($env:RAA_LAB_CHROME, "Google\Chrome"); Edge = @($env:RAA_LAB_EDGE, "Microsoft\Edge") }
$results = foreach ($entry in $browsers.GetEnumerator()) {
  $exe = $entry.Value[0]
  $item = Get-Item -LiteralPath $exe -ErrorAction SilentlyContinue
  $policy = foreach ($hive in @("LocalMachine","CurrentUser")) {
    foreach ($view in @("Registry64","Registry32")) {
      $h = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]$hive,[Microsoft.Win32.RegistryView]$view)
      try {
        $key = $h.OpenSubKey("SOFTWARE\Policies\" + $entry.Value[1])
        if ($null -ne $key) {
          try {
            $names = $key.GetValueNames()
            [pscustomobject]@{
              hive=$hive; view=$view; managedUserDataDir=($names -contains "UserDataDir")
              remoteDebuggingAllowed=$key.GetValue("RemoteDebuggingAllowed")
              developerToolsAvailability=$key.GetValue("DeveloperToolsAvailability")
            }
          } finally { $key.Dispose() }
        }
      } finally { $h.Dispose() }
    }
  }
  [pscustomobject]@{ label=$entry.Key; exe=$exe; version=$item.VersionInfo.ProductVersion; policy=@($policy) }
}
ConvertTo-Json -InputObject @($results) -Depth 5
' >"$out/browser-inventory.json"
cat "$out/browser-inventory.json"

verify_expected() {
  [[ -f "$bundle" ]] || { echo "Missing $(win "$bundle"). Copy the delivered binary bundle there first."; return 64; }
  printf '%s  %s\n' "$bundle_sha" "$bundle" | sha256sum -c -
  printf 'Bundle bytes: %s\n' "$(wc -c <"$bundle" | tr -d '[:space:]')"
  git -C "$repo" cat-file -e "$base^{commit}" || git -C "$repo" fetch --no-tags origin "$base"
  git -C "$repo" bundle verify "$bundle"
  [[ "$(git -C "$repo" bundle list-heads "$bundle" refs/heads/perf/mp4-frame-reuse | awk '{print $1}')" = "$candidate" ]]
  git -C "$repo" fetch --no-tags "$bundle" refs/heads/perf/mp4-frame-reuse
  git -C "$repo" cat-file -e "$candidate^{commit}"
  git -C "$repo" merge-base --is-ancestor "$base" "$candidate"
  [[ "$(git -C "$repo" rev-parse "$candidate^")" = "$prior" ]]
  [[ "$(git -C "$repo" diff --name-only "$prior" "$candidate")" = "$script" ]]
  [[ "$(git -C "$repo" diff --summary "$prior" "$candidate")" = " create mode 100644 $script" ]]
  git -C "$repo" worktree add --detach "$out/base" "$base"
  git -C "$repo" worktree add --detach "$out/new" "$candidate"
  git -C "$repo" diff --exit-code "$base" "$candidate" -- src/chrome.js
}
verify_expected

cat >"$out/probe.mjs" <<'NODE'
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
const [checkout, inventory, report] = process.argv.slice(2);
const { openPage } = await import(pathToFileURL(join(checkout,'src/chrome.js')).href);
const specs = JSON.parse((await readFile(inventory,'utf8')).replace(/^\uFEFF/,''));
const redact = s => String(s).replace(/ws:\/\/(?:127\.0\.0\.1|localhost|\[::1\]):\d+\/devtools\/browser\/[\w-]+/gi, '[local DevTools URL]');
async function screenshot(player) {
  const { data } = await player.page('Page.captureScreenshot', { format:'jpeg', quality:92, clip:{x:0,y:0,width:1920,height:1080,scale:1} });
  if (!data || Buffer.from(data,'base64').length < 100) throw Error('Empty screenshot');
  return Buffer.from(data,'base64').length;
}
// Same original launch flags; only this diagnostic uses polling to distinguish a
// missing stderr beacon from a browser which never opened a DevTools endpoint.
async function raw(exe, dir) {
  const profile = join(dir,'raw-profile');
  const p = spawn(exe, ['--headless=new','--remote-debugging-port=0', '--user-data-dir='+profile,
    '--no-first-run','--no-default-browser-check','--hide-scrollbars','--mute-audio',
    '--force-device-scale-factor=1','--window-size=1920,1080','about:blank'],
    {stdio:['ignore','ignore','pipe']});
  const details = {pid:p.pid, directProcessMs:null, directExit:null, error:null, fileSeen:false, listeningSeen:false, browser:null};
  const started = performance.now();
  let stderr = '';
  p.stderr.on('data', bytes => {
    stderr = (stderr+bytes).slice(-16384);
    details.listeningSeen ||= /DevTools listening on ws:\/\//.test(stderr);
  });
  p.once('error', e => { details.error=redact(e.stack); });
  p.once('close', (code, signal) => {
    details.directProcessMs=Math.round(performance.now()-started);
    details.directExit={code,signal};
  });
  let socket;
  try {
    const deadline = Date.now()+20000;
    do {
      const file = join(profile,'DevToolsActivePort');
      if (existsSync(file)) {
        details.fileSeen = true;
        let port, endpoint;
        try { [port,endpoint] = (await readFile(file,'utf8')).trim().split(/\r?\n/); }
        catch (error) { if (error.code!=='ENOENT') throw error; }
        if (/^\d{1,5}$/.test(port ?? '') && +port > 0 && +port <= 65535 &&
            /^\/devtools\/browser\/[a-z0-9-]+$/i.test(endpoint ?? '')) {
          const url = new URL('http://127.0.0.1:'+port+'/json/version');
          try {
            const r = await fetch(url,{signal:AbortSignal.timeout(1500)});
            const v = await r.json();
            if (v.webSocketDebuggerUrl === 'ws://127.0.0.1:'+port+endpoint) {
              details.browser={name:v.Browser,protocol:v['Protocol-Version'],versionHttp:r.status};
              details.childHadExitedAtEndpoint = details.directExit !== null || p.exitCode !== null || p.signalCode !== null;
              // Explicit lifetime here: unlike the production client this one-off
              // clean-up request cannot leave a pending CDP timer behind.
              socket = new WebSocket(v.webSocketDebuggerUrl);
              socket.addEventListener('error',()=>{}, {once:true});
              socket.addEventListener('open',()=>socket.send('{"id":1,"method":"Browser.close"}'), {once:true});
              await Promise.race([new Promise(resolve=>socket.addEventListener('close',resolve,{once:true})),sleep(1500)]);
              break;
            }
          } catch (error) { details.loopbackError=redact(error.message); }
        }
      }
      if (details.error && !p.pid) break;
      await sleep(150);
    } while (Date.now()<deadline);
  } catch(error) { details.probeError=redact(error.stack); }
  finally {
    socket?.close();
    // Never kill an existing Chrome or Edge by executable name.
    if (p.exitCode===null && p.signalCode===null && p.pid) p.kill();
    await sleep(250);
    details.stderr=redact(stderr.trim());
  }
  return details;
}
const rows = [];
for (const spec of specs) {
  const label = spec.label;
  const row = { label, version:spec.version, tmpdir:tmpdir(), ok:false };
  rows.push(row);
  const policy = spec.policy ?? [];
  if (!spec.version || !existsSync(spec.exe)) {
    row.skipped='Executable or PE version not found';
  } else if (policy.some(p=>p && (p.managedUserDataDir || String(p.remoteDebuggingAllowed)==='0' || String(p.developerToolsAvailability)==='2'))) {
    row.skipped='Managed data directory or debugging prohibition; no browser launched';
  } else {
    let dir, player;
    try {
      dir=await mkdtemp(join(tmpdir(),'raa-lab-probe-'));
      await writeFile(join(dir,'smoke.html'),'<meta charset="utf-8"><title>RAA LAB SMOKE</title><h1>RAA LAB SMOKE</h1>',{flag:'wx'});
      try {
        player=await openPage(pathToFileURL(join(dir,'smoke.html')).href,{chromePath:spec.exe,width:1920,height:1080});
        if (await player.evaluate('document.title')!=='RAA LAB SMOKE') throw Error('Unexpected page title');
        row.jpegBytes=await screenshot(player);
        row.ok=true;
      } catch(error) { row.productionError=redact(error.stack); }
      finally { await player?.close(); }
      if (!row.ok) row.raw=await raw(spec.exe,dir);
    } catch(error) { row.probeError=redact(error.stack); }
    finally { if (dir) await rm(dir,{recursive:true,force:true,maxRetries:3,retryDelay:250}).catch(error=>{row.cleanupError=redact(error.message);}); }
  }
  await writeFile(report,JSON.stringify(rows,null,2)+'\n');
  console.log(JSON.stringify(row));
}
// PowerShell inventory lists Google Chrome first; prefer it if both pass.
const chosen=rows.findIndex(row=>row.ok);
if (chosen===-1) process.exitCode=10;
else await writeFile(report+'.browser',specs[chosen].exe+'\n');
NODE
record() {
  local name="$1"
  local -a codes
  shift
  printf '\n[%s] %s\n' "$(date -Iseconds)" "$name"
  printf '%s\n' "$name" >"$out/phase.txt"
  if "$@" </dev/null 2>&1 | tee "$out/$name.log"; then
    codes=("${PIPESTATUS[@]}")
  else
    codes=("${PIPESTATUS[@]}")
  fi
  printf '%s\t%s\n' "$name" "${codes[0]}" | tee -a "$out/status.tsv"
  if (( codes[1] != 0 )); then
    echo "Could not preserve stage output (tee exit ${codes[1]})." >&2
    exit 13
  fi
}
probe() { node "$(win "$out/probe.mjs")" "$(win "$out/base")" "$(win "$out/browser-inventory.json")" "$(win "$out/$1.json")"; }

unset RAA_DISABLE_MP4_FRAME_REUSE
export RAA_NO_UPDATE_CHECK=1
selected="$out/browser-default-temp.json.browser"
if [[ "$mode" != diagnose-private ]]; then
  record browser-default-temp probe browser-default-temp
fi
if [[ ! -s "$selected" ]]; then
  mkdir "$out/browser-temp"
  TEMP="$(win "$out/browser-temp")"
  export TEMP TMP="$TEMP" TMPDIR="$TEMP"
  record browser-private-temp probe browser-private-temp
  selected="$out/browser-private-temp.json.browser"
fi
[[ -s "$selected" ]] || { echo 'No unmodified browser passed the openPage plus screenshot probe. No benchmark started.'; exit 10; }
IFS= read -r RAA_CHROME <"$selected"
export RAA_CHROME
printf 'Browser selected: %s\n' "$RAA_CHROME" | tee -a "$out/environment.txt"
[[ "$mode" = full ]] || exit 0

mkdir "$out/isolated-raa"
export RAA_HOME="$(win "$out/isolated-raa")"
printf '{"update_check":false,"colophon":false}\n' >"$out/isolated-raa/config.json"
for name in npm-base npm-new build-new; do
  case "$name" in
    npm-base) record "$name" npm --prefix "$(win "$out/base")" ci ;;
    npm-new) record "$name" npm --prefix "$(win "$out/new")" ci ;;
    build-new) record "$name" npm --prefix "$(win "$out/new")" run build ;;
  esac
  grep -qx "$name"$'\t0' "$out/status.tsv" || exit 11
done

cd "$out/new"
m=bench/mp4-frame-reuse
printf '## Smoke\n\n> Ready.\n' >"$out/smoke.md"
record smoke-mp4 node skills/reply-as-artifact/scripts/raa.mjs video "$(win "$out/smoke.md")" \
  --voice off --mp4 --srt --vtt --soft-subtitles --no-open -o "$(win "$out/smoke.html")"
grep -qx 'smoke-mp4'$'\t0' "$out/status.tsv" || exit 12
record smoke-ffprobe ffprobe -v error -show_streams -of json "$(win "$out/smoke.mp4")"
grep -qx 'smoke-ffprobe'$'\t0' "$out/status.tsv" || exit 12
node -e '
const {readFileSync}=require("node:fs");
const {streams}=JSON.parse(readFileSync(process.argv[1],"utf8"));
if (!streams.some(s=>s.codec_name==="h264"&&s.width===1920&&s.height===1080&&s.avg_frame_rate==="30/1"&&+s.nb_frames>0)
    || !streams.some(s=>s.codec_name==="mov_text")) throw Error("Unexpected smoke MP4 video or soft subtitles");
for (const path of process.argv.slice(2)) if (readFileSync(path,"utf8").trim().length===0) throw Error("Empty smoke sidecar");
console.log("Packaged CLI smoke: 1920x1080, H.264 30 fps, mov_text, nonempty SRT/VTT");
' "$(win "$out/smoke-ffprobe.log")" "$(win "$out/smoke.srt")" "$(win "$out/smoke.vtt")"
record matrix node "$m/run.mjs" "$(win "$out/base")" "$(win "$out/new")" "$(win "$out/matrix")"
record tcp-oracle node "$m/verify-captures.mjs" examples/video-tcp.en.md "$(win "$out/tcp-oracle.json")"
if [[ -f "$out/matrix/dynamic.md" ]]; then
  record dense-oracle node "$m/verify-captures.mjs" "$(win "$out/matrix/dynamic.md")" "$(win "$out/dense-oracle.json")" 4
else
  printf 'dense-oracle\tNOT_RUN (matrix did not create draft)\n' | tee -a "$out/status.tsv"
fi
record voice node "$m/run.mjs" "$(win "$out/base")" "$(win "$out/new")" "$(win "$out/voice")" --audio-smoke
printf '\nResults retained at %s\n' "$(win "$out")"
cat "$out/status.tsv"
rc=0
for name in matrix tcp-oracle dense-oracle voice; do
  grep -qx "$name"$'\t0' "$out/status.tsv" || rc=1
done
printf 'finished rc=%s\n' "$rc" >"$out/phase.txt"
exit "$rc"
}
main "$@" </dev/null
