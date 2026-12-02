import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {access, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const directory = dirname(fileURLToPath(import.meta.url));
const usage = `node render.mjs [настройки.json] [выход.mp4]
node render.mjs [настройки.json] выход.png --frame 50
Вместо файла настроек можно передать '-'. Существующие файлы сохраняются.`;
const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log(usage);
  process.exit(0);
}
const frameOption = args.indexOf('--frame');
let singleFrame = null;
if (frameOption >= 0) {
  const raw = args[frameOption + 1];
  if (!/^\d+$/.test(raw ?? '') || Number(raw) > 124) throw new Error('Номер кадра должен быть от 0 до 124.');
  singleFrame = Number(raw);
  args.splice(frameOption, 2);
}
if (args.length > 2) throw new Error(usage);

const [settingsFile, outputFile] = args;
const output = resolve(outputFile ?? (singleFrame === null ? 'Рендер — РТР.mp4' : `Кадр ${singleFrame}.png`));
const expectedExtension = singleFrame === null ? '.mp4' : '.png';
if (!output.toLowerCase().endsWith(expectedExtension)) throw new Error(`Укажите выходной файл ${expectedExtension}.`);
const input = settingsFile && settingsFile !== '-' ? JSON.parse(await readFile(settingsFile, 'utf8')) : {};
const chromeCandidates = process.env.CHROME_BIN ? [process.env.CHROME_BIN] : [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
let chromeBinary;
for (const candidate of chromeCandidates) {
  try { await access(candidate); chromeBinary = candidate; break; }
  catch {}
}
if (!chromeBinary) throw new Error('Установите Chrome или укажите путь к Chromium через CHROME_BIN.');

function connect(child) {
  const requests = new Map();
  let id = 0;
  let buffer = '';
  let closed;
  const terminate = (error) => {
    if (closed) return;
    closed = error;
    for (const request of requests.values()) request.reject(error);
    requests.clear();
  };
  child.stdio[4].setEncoding('utf8');
  child.stdio[4].on('data', (chunk) => {
    buffer += chunk;
    let boundary = buffer.indexOf('\0');
    while (boundary >= 0) {
      const message = JSON.parse(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 1);
      const pending = requests.get(message.id);
      if (pending) {
        requests.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
      }
      boundary = buffer.indexOf('\0');
    }
  });
  child.stdio[3].on('error', terminate);
  child.on('error', terminate);
  child.on('exit', (code, signal) => terminate(new Error(`Chrome завершился (${code ?? signal}).`)));
  return (method, params = {}, sessionId) => {
    if (closed) return Promise.reject(closed);
    return new Promise((resolveRequest, reject) => {
      const requestId = ++id;
      requests.set(requestId, {resolve:resolveRequest, reject});
      child.stdio[3].write(JSON.stringify({id:requestId, method, params, sessionId}) + '\0');
    });
  };
}

const temp = await mkdtemp(join(tmpdir(), 'rtr-render-'));
let chrome;
try {
  chrome = spawn(chromeBinary, [
    '--headless', '--remote-debugging-pipe', '--no-first-run',
    '--no-default-browser-check', '--disable-background-networking', '--disable-extensions',
    '--allow-file-access-from-files', `--user-data-dir=${join(temp, 'chrome')}`,
  ], {stdio:['ignore','ignore','ignore','pipe','pipe']});
  const send = connect(chrome);
  const {targetId} = await send('Target.createTarget', {url:'about:blank'});
  const {sessionId} = await send('Target.attachToTarget', {targetId, flatten:true});
  const page = (method, params) => send(method, params, sessionId);
  await page('Emulation.setDeviceMetricsOverride', {width:1920, height:1080, deviceScaleFactor:1, mobile:false});
  await page('Page.enable', {});
  await page('Page.navigate', {url:`${pathToFileURL(join(directory,'index.html')).href}?export`});

  async function evaluate(expression) {
    const {result, exceptionDetails} = await page('Runtime.evaluate', {expression, awaitPromise:true, returnByValue:true});
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  const deadline = Date.now() + 15000;
  while (!(await evaluate('Boolean(window.rtrTemplate)'))) {
    if (Date.now() > deadline) throw new Error('Не удалось загрузить редактор.');
    await new Promise((done) => setTimeout(done, 100));
  }
  await evaluate(`(async () => {
    await rtrTemplate.ready;
    await rtrTemplate.setSettings(${JSON.stringify(input)});
    await new Promise(requestAnimationFrame);
  })()`);
  async function capture(frame) {
    await evaluate(`(async () => { rtrTemplate.renderFrame(${frame}); await new Promise(requestAnimationFrame); })()`);
    const {data} = await page('Page.captureScreenshot', {
      format:'png', captureBeyondViewport:false, clip:{x:0,y:0,width:1920,height:1080,scale:1},
    });
    return Buffer.from(data, 'base64');
  }
  if (singleFrame !== null) {
    await writeFile(output, await capture(singleFrame), {flag:'wx'});
  } else {
    for (let i = 0; i < 125; i++) {
      await writeFile(join(temp, `frame-${String(i).padStart(3,'0')}.png`), await capture(i));
      if ((i + 1) % 25 === 0) console.log(`${i+1}/125 кадров`);
    }
    const hasSound = input.sound !== false;
    // The render is clocked by the PNG sequence, so it always contains 125 frames.
    const encode = spawn(process.env.FFMPEG_BIN ?? 'ffmpeg', [
      '-hide_banner','-loglevel','error','-nostdin','-n','-framerate','25','-i',join(temp,'frame-%03d.png'),
      ...(hasSound ? ['-i',join(directory,'assets','sound-dual-mono.wav'),'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k'] : ['-map','0:v:0']),
      '-t','5','-frames:v','125','-vf','scale=out_color_matrix=bt709,format=yuv420p',
      '-c:v','libx264','-crf','13','-preset','medium','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
      '-movflags','+faststart', output,
    ], {stdio:'inherit'});
    const [code] = await once(encode, 'exit');
    if (code !== 0) throw new Error('FFmpeg не смог сохранить MP4.');
  }
  console.log(output);
} finally {
  if (chrome && chrome.exitCode === null && chrome.signalCode === null) {
    chrome.kill();
    await once(chrome, 'exit').catch(() => {});
  }
  await rm(temp, {recursive:true, force:true, maxRetries:3, retryDelay:50});
}
