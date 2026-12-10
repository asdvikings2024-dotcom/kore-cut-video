// Valida il muxer MP4 con ffmpeg/ffprobe (se disponibili): H.264 + AAC reali -> MP4 decodificabile.
import {execFileSync,spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Mp4Muxer,aacConfig} from '../studio/mp4-mux.js';
const has=c=>spawnSync(c,['-version']).status===0;
if(!has('ffmpeg')||!has('ffprobe')){console.log('- ffmpeg non disponibile: test muxer saltato');process.exit(0)}
let fails=0;const ok=(n,c)=>{console.log((c?'✓ ':'✗ ')+n);if(!c)fails++};
const d=mkdtempSync(join(tmpdir(),'mux-')),W=320,H=568;
execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','testsrc2=size='+W+'x'+H+':rate=30','-t','4','-c:v','libx264','-bf','0','-g','30','-pix_fmt','yuv420p','-x264-params','aud=1','-f','h264',join(d,'v.h264')]);
execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','4','-ac','2','-c:a','aac','-b:a','128k','-f','adts',join(d,'a.aac')]);
// Annex B -> campioni AVCC
const raw=readFileSync(join(d,'v.h264'));const nals=[];
for(let i=0;i<raw.length-3;){if(raw[i]===0&&raw[i+1]===0&&(raw[i+2]===1||(raw[i+2]===0&&raw[i+3]===1))){const sc=raw[i+2]===1?3:4;nals.push(i+sc);i+=sc}else i++}
const units=nals.map((s,k)=>{let e=k+1<nals.length?nals[k+1]:raw.length;let end=e;while(end>s&&raw[end-1]===0&&k+1<nals.length)end--;return raw.subarray(s,end)});
let sps,pps;const frames=[];let cur=null;
for(const u of units){const t=u[0]&31;if(t===9){cur={nals:[],key:false};frames.push(cur)}else if(t===7)sps=u;else if(t===8)pps=u;else if(cur){cur.nals.push(u);if(t===5)cur.key=true}}
const avcC=Uint8Array.from([1,sps[1],sps[2],sps[3],0xFF,0xE1,sps.length>>8,sps.length&255,...sps,1,pps.length>>8,pps.length&255,...pps]);
const m=new Mp4Muxer({width:W,height:H,avcC,audio:{sampleRate:48000,channels:2,asc:aacConfig(48000,2),bitrate:128000}});
frames.forEach((f,i)=>{const parts=f.nals.map(n=>{const l=n.length;return Uint8Array.from([l>>>24&255,l>>>16&255,l>>>8&255,l&255,...n])});const len=parts.reduce((a,p)=>a+p.length,0),buf=new Uint8Array(len);let o=0;for(const p of parts){buf.set(p,o);o+=p.length}m.addVideo(buf,Math.round(i*1e6/30),f.key)});
const adts=readFileSync(join(d,'a.aac'));let n=0;for(let i=0;i+7<adts.length;){const fl=((adts[i+3]&3)<<11)|(adts[i+4]<<3)|(adts[i+5]>>5);m.addAudio(adts.subarray(i+7,i+fl));i+=fl;n++}
const blob=m.finish(4e6);writeFileSync(join(d,'out.mp4'),Buffer.from(await blob.arrayBuffer()));
ok('frame video letti: '+frames.length,frames.length===120);ok('frame audio letti: '+n,n>150);
const pr=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',join(d,'out.mp4')]).toString());
const v=pr.streams.find(s=>s.codec_type==='video'),a=pr.streams.find(s=>s.codec_type==='audio');
ok('ffprobe: video h264 '+W+'x'+H,v?.codec_name==='h264'&&v.width===W&&v.height===H);
ok('ffprobe: 120 frame video',Number(v?.nb_frames)===120);
ok('ffprobe: audio aac 48000 stereo',a?.codec_name==='aac'&&a.sample_rate==='48000'&&a.channels===2);
ok('ffprobe: durata ~4 s ('+pr.format.duration+')',Math.abs(Number(pr.format.duration)-4)<.15);
const dec=spawnSync('ffmpeg',['-v','error','-i',join(d,'out.mp4'),'-f','null','-']);
ok('ffmpeg decodifica senza errori',dec.status===0&&dec.stderr.length===0);
ok('moov prima di mdat (avvio rapido)',(()=>{const b=readFileSync(join(d,'out.mp4'));return b.indexOf('moov')<b.indexOf('mdat')})());
process.exit(fails?1:0);
