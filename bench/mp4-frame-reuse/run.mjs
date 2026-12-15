import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { arch, cpus, platform, release } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [baseArg, candidateArg, outArg, option = ''] = process.argv.slice(2);
const [base, candidate, out] = [baseArg, candidateArg, outArg].map(v => resolve(v || '.'));
const check = (condition, message) => { if (!condition) throw Error(message); };
const run = (exe, args, opts = {}) => {
  const result = spawnSync(exe,args,{encoding:'utf8',maxBuffer:16*1024*1024,windowsHide:true,...opts});
  if (result.error || result.status !== 0) throw Error(`${exe}: ${result.error || result.stderr}`);
  return result.stdout;
};
const hash = data => createHash('sha256').update(data).digest('hex');
const med = values => [...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const synthetic = `---
title: Stream decisions under load
---
> Trace events.

## Pipeline
\`\`\`flow LR
Ingress -> Validate: message
Validate -> Process: authorized
Process -> Store: commit
Store -> Notify: receipt
\`\`\`
> [Ingress] Receive.
> [Validate] Check.
> [Process] Execute.
> [Store] Write.
> [Notify] Emit.
> [Ingress] Queue.
> [Validate] Admit.
> [Process] Compute.
> [Store] Commit.
## Round trip
\`\`\`sequence
Client -> Worker: submit
Worker -> Queue: reserve
Queue -> Worker: grant
Worker -> Client: done
\`\`\`
> [Client] Submit.
> [Worker] Read.
> [Queue] Reserve.
> [Worker] Dispatch.
> [Client] Wait.
> [Queue] Release.
> [Worker] Return.
> [Client] Read.
> [Queue] Drain.
`;
if (baseArg === '--worker') {
  const { repo, html, mp4, vtt, srt, draft, wavPath, disable } = JSON.parse(candidateArg);
  const { exportMp4 } = await import(pathToFileURL(join(repo,'src/video/export.js')).href);
  const { renderVideo } = await import(pathToFileURL(join(repo,'src/video/render.js')).href);
  const { serializeSubtitles } = await import(pathToFileURL(join(repo,'src/video/subtitles.js')).href);
  const startPrepare = performance.now();
  const rendered = await renderVideo(readFileSync(draft,'utf8'), { narrationRate: draft.endsWith('dynamic.md') ? 4 : 1 });
  writeFileSync(html, rendered.html);
  writeFileSync(vtt, serializeSubtitles(rendered.timeline,'vtt'));
  writeFileSync(srt, serializeSubtitles(rendered.timeline,'srt'));
  const prepareMs=performance.now()-startPrepare;
  const env={...process.env};
  if (disable) env.RAA_DISABLE_MP4_FRAME_REUSE='1';
  const start = performance.now();
  const stats = await exportMp4(html, mp4, { rendered, env, subtitles: readFileSync(vtt,'utf8'), ...(wavPath ? {wav:readFileSync(wavPath)} : {}) });
  console.log(JSON.stringify({ elapsedMs:performance.now()-start, prepareMs, ...stats }));
} else {
  check(baseArg && candidateArg && outArg && ['', '--smoke', '--audio-smoke', '--kill-switch', '--dynamic'].includes(option),'Usage: node bench/frame-reuse.mjs BASE_CHECKOUT CANDIDATE_CHECKOUT NEW_OUTPUT_DIR [--smoke|--audio-smoke|--kill-switch|--dynamic]');
  mkdirSync(out); // Never replace prior results.
  const env = {...process.env, RAA_HOME: join(out,'home')};
  delete env.RAA_DISABLE_MP4_FRAME_REUSE;
  mkdirSync(env.RAA_HOME);
  writeFileSync(join(env.RAA_HOME,'config.json'), JSON.stringify({update_check:false,colophon:false}));
  const dense = join(out,'dynamic.md');
  writeFileSync(dense,synthetic);
  const smoke = option === '--smoke' || option === '--audio-smoke';
  const cases = smoke || option==='--dynamic' ? [['dynamic',dense]] : [['tcp',join(base,'examples/video-tcp.en.md')],['dynamic',dense]];
  const repos = {A:option==='--kill-switch' ? candidate : base,B:candidate};
  const ffmpeg = (...args) => run('ffmpeg',['-nostdin','-hide_banner','-v','error',...args]);
  const ffprobe = (...args) => run('ffprobe',['-v','error',...args]);
  const wavPath = option === '--audio-smoke' ? join(out,'deterministic.wav') : undefined;
  if (wavPath) ffmpeg('-f','lavfi','-i','sine=frequency=440:sample_rate=24000:duration=2','-c:a','pcm_s16le',wavPath);
  const signatures = (file) => {
    const streams = JSON.parse(ffprobe('-show_streams','-of','json',file)).streams.map(({codec_name,codec_type,time_base,r_frame_rate,avg_frame_rate,start_pts,duration_ts,nb_frames,width,height,pix_fmt}) => ({codec_name,codec_type,time_base,r_frame_rate,avg_frame_rate,start_pts,duration_ts,nb_frames,width,height,pix_fmt}));
    const pixFmt = streams.find(s => s.codec_type==='video')?.pix_fmt;
    check(pixFmt,`Missing native decoded video pixel format: ${file}`);
    const frames = ffmpeg('-i',file,'-map','0:v:0','-fps_mode','passthrough','-pix_fmt',pixFmt,'-f','framemd5','-');
    const subtitlePackets = JSON.parse(ffprobe('-select_streams','s:0','-show_packets','-show_data_hash','SHA256','-show_entries','packet=pts,dts,duration,data_hash','-of','json',file)).packets ?? [];
    check(streams.some(s => s.codec_type==='subtitle') && subtitlePackets.length>0,`Missing soft subtitles: ${file}`);
    const audio = streams.some(s=>s.codec_type==='audio') ? hash(ffmpeg('-i',file,'-map','0:a:0','-f','framemd5','-')) : null;
    check(!wavPath || audio,`Missing audio: ${file}`);
    return { audio, frames:hash(frames), frameCount:frames.split(/\r?\n/).filter(l=>/^\d+,/.test(l)).length, streams, subtitlePackets };
  };
  const report = { machine:{platform:platform(),release:release(),arch:arch(),cpu:cpus()[0]?.model,logicalCpus:cpus().length,node:process.version,ffmpeg:run('ffmpeg',['-version']).split(/\r?\n/)[0]},
    revisions:Object.fromEntries(Object.entries(repos).map(([arm,repo])=>[arm,run('git',['-C',repo,'rev-parse','HEAD']).trim()])),
    disableOnA:option==='--kill-switch', order:smoke ? ['AB'] : ['AB','BA','AB'], cases:{} };
  for(const [id,draft] of cases){
    const result={ sourceSha256:hash(readFileSync(draft)), runs:[] };
    report.cases[id]=result;
    const persist=()=>writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
    const mp4s=[], sidecars=[];
    for(const [round, order] of report.order.entries()) for(const arm of order) {
      const name=join(out,`${id}-${round+1}-${arm}`);
      const mp4=name+'.mp4', html=name+'.html', vtt=name+'.vtt', srt=name+'.srt';
      const stats=JSON.parse(run(process.execPath,[fileURLToPath(import.meta.url),'--worker',JSON.stringify({
        repo:repos[arm],draft,html,vtt,srt,mp4,wavPath,disable:option==='--kill-switch' && arm==='A',
      })],{env}));
      result.runs.push({round:round+1,arm,bytes:statSync(mp4).size,...stats});
      mp4s.push(mp4);
      sidecars.push({vtt:hash(readFileSync(vtt)),srt:hash(readFileSync(srt))});
      persist();
    }
    for(const pair of sidecars) check(JSON.stringify(pair)===JSON.stringify(sidecars[0]),`${id} subtitle sidecars changed`);
    result.sidecars=sidecars[0];
    // Check every timed run after all timed exports for the fixture, never opportunistically during AB/BA/AB.
    const sigs=mp4s.map(signatures);
    result.signatures=sigs;
    const parityErrors=[];
    for(const [j,sig] of sigs.entries()) {
      check(sig.frameCount===result.runs[j].frames,`${id} decoded frame count differs: ${mp4s[j]}`);
      if (JSON.stringify(sig)!==JSON.stringify(sigs[0])) parityErrors.push(mp4s[j]);
    }
    const medianMs=arm=>med(result.runs.filter(r=>r.arm===arm).map(r=>r.elapsedMs));
    const reuse=result.runs.filter(r=>r.arm==='B').map(r=>r.reused ?? r.reusedFrames);
    result.summary={baseMs:medianMs('A'),candidateMs:medianMs('B'),candidateToBase:medianMs('B')/medianMs('A'),signature:sigs[0],
      reused:reuse.every(Number.isInteger) ? med(reuse) : null, checkedRuns:sigs.length, parityErrors};
    report.cases[id]=result;
    writeFileSync(join(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
  }
  console.log(join(out,'summary.json'));
  if (Object.values(report.cases).some(c=>c.summary.parityErrors.length)) process.exitCode=1;
}
