#!/usr/bin/env node
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const usage = `Usage: screenshot.mjs <url> <out.png> [options]

  --size WxH          viewport, default 430x932
  --scale N           device scale factor, default 2
  --cookie-jar FILE   Netscape cookie jar (curl -c) to send with the request
  --wait-for CSS      wait until this selector exists before capturing
  --eval JS           run in the page before capturing (repeatable, awaited)
  --full-page         capture the whole page, not only the viewport
  --idle MS           wait until the network is quiet this long, default 500, 0 to skip
  --settle MS         pause before capturing, default 300
  --timeout SEC       hard limit for the whole run, default 30
  --browser PATH      browser binary, default $CHROME or the first chromium/chrome on PATH`

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    size: { type: 'string', default: '430x932' },
    scale: { type: 'string', default: '2' },
    'cookie-jar': { type: 'string' },
    'wait-for': { type: 'string' },
    eval: { type: 'string', multiple: true, default: [] },
    'full-page': { type: 'boolean', default: false },
    idle: { type: 'string', default: '500' },
    settle: { type: 'string', default: '300' },
    timeout: { type: 'string', default: '30' },
    browser: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
})

if (opts.help || positionals.length !== 2) {
  console.error(usage)
  process.exit(opts.help ? 0 : 64)
}

const [url, outArg] = positionals
const out = resolve(outArg)
const [width, height] = opts.size.split('x').map(Number)
if (!width || !height) {
  console.error(`screenshot: bad --size ${opts.size}, expected WxH`)
  process.exit(64)
}
if (process.env.CURSOR_SANDBOX) {
  console.error(
    'screenshot: inside the Cursor sandbox Chromium aborts and localhost is unreachable; ' +
      'rerun this command outside the sandbox (required_permissions: ["all"])',
  )
  process.exit(77)
}

let step = 'starting the browser'
let browser
const profile = mkdtempSync(join(tmpdir(), 'screenshot-'))

const deadline = setTimeout(
  () => fail(`timed out after ${opts.timeout}s while ${step}`, 124),
  Number(opts.timeout) * 1000,
)

function fail(message, code = 1) {
  console.error(`screenshot: ${message}`)
  cleanup()
  process.exit(code)
}

function cleanup() {
  clearTimeout(deadline)
  if (browser?.pid) killGroup(browser.pid)
  rmSync(profile, { recursive: true, force: true })
}

// Chromium's renderer and zygote outlive the main process and recreate the profile, so kill the whole session and wait for it.
function killGroup(pid) {
  const tick = new Int32Array(new SharedArrayBuffer(4))
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      process.kill(-pid, 'SIGKILL')
    } catch {
      return
    }
    if (sessionStates(pid).every((state) => state.startsWith('Z'))) return
    Atomics.wait(tick, 0, 0, 50)
  }
}

function sessionStates(sid) {
  try {
    return execFileSync('ps', ['-o', 'stat=', '-s', String(sid)], { encoding: 'utf8' }).match(/\S+/g) ?? []
  } catch {
    return []
  }
}

function findBrowser() {
  if (opts.browser) return opts.browser
  if (process.env.CHROME) return process.env.CHROME
  for (const name of ['chromium', 'chromium-browser', 'google-chrome-stable', 'google-chrome']) {
    try {
      return execFileSync('which', [name], { encoding: 'utf8' }).trim()
    } catch {}
  }
  fail('no chromium or chrome on PATH; pass --browser or set CHROME')
}

function launch() {
  browser = spawn(
    findBrowser(),
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { detached: true, stdio: ['ignore', 'ignore', 'pipe'] },
  )
  browser.on('exit', (code, signal) => fail(`browser exited early with ${signal ?? `code ${code}`}`))
  return new Promise((done) => {
    let log = ''
    browser.stderr.on('data', (chunk) => {
      log += chunk
      const match = log.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (match) done(new URL(match[1]).port)
    })
  })
}

async function connect(port) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const page = targets.find((target) => target.type === 'page')
  const socket = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((done, error) => {
    socket.onopen = done
    socket.onerror = () => error(new Error('could not open the DevTools socket'))
  })
  let nextId = 0
  const pending = new Map()
  const listeners = new Map()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id !== undefined) {
      const { done, error } = pending.get(message.id)
      pending.delete(message.id)
      message.error ? error(new Error(message.error.message)) : done(message.result)
    } else {
      listeners.get(message.method)?.(message.params)
    }
  }
  const send = (method, params = {}) =>
    new Promise((done, error) => {
      const id = nextId++
      pending.set(id, { done, error })
      socket.send(JSON.stringify({ id, method, params }))
    })
  const once = (method) => new Promise((done) => listeners.set(method, done))
  const on = (method, handler) => listeners.set(method, handler)
  return { send, once, on }
}

function trackRequests(on) {
  const inflight = new Set()
  let lastChange = Date.now()
  const change = (update) => (params) => {
    update(params.requestId)
    lastChange = Date.now()
  }
  on('Network.requestWillBeSent', change((id) => inflight.add(id)))
  on('Network.loadingFinished', change((id) => inflight.delete(id)))
  on('Network.loadingFailed', change((id) => inflight.delete(id)))
  return async (quietMs) => {
    if (quietMs === 0) return
    while (inflight.size > 0 || Date.now() - lastChange < quietMs) {
      await new Promise((done) => setTimeout(done, 50))
    }
  }
}

function readJar(file, host) {
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.replace(/^#HttpOnly_/, ''))
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split('\t'))
    .filter((fields) => fields.length >= 7 && fields[0].replace(/^\./, '') === host)
    .map(([, , path, secure, , name, value]) => ({ name, value, path, secure: secure === 'TRUE' }))
}

async function evaluate(send, expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (exceptionDetails) {
    throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
  }
  return result.value
}

try {
  const port = await launch()
  step = 'connecting to the browser'
  const { send, once, on } = await connect(port)
  const networkIdle = trackRequests(on)
  await send('Network.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: Number(opts.scale),
    mobile: width < 768,
  })

  if (opts['cookie-jar']) {
    const target = new URL(url)
    const cookies = readJar(opts['cookie-jar'], target.hostname)
    if (cookies.length === 0) fail(`no cookies for ${target.hostname} in ${opts['cookie-jar']}`)
    await send('Network.setCookies', {
      cookies: cookies.map((cookie) => ({ ...cookie, url: `${target.origin}${cookie.path}` })),
    })
  }

  step = `loading ${url}`
  const loaded = once('Page.loadEventFired')
  const { errorText } = await send('Page.navigate', { url })
  if (errorText) fail(`could not load ${url}: ${errorText}`)
  await loaded
  step = 'waiting for network requests to finish'
  await networkIdle(Number(opts.idle))

  if (opts['wait-for']) {
    step = `waiting for ${opts['wait-for']}`
    const selector = JSON.stringify(opts['wait-for'])
    while (!(await evaluate(send, `!!document.querySelector(${selector})`))) {
      await new Promise((done) => setTimeout(done, 100))
    }
  }

  for (const expression of opts.eval) {
    step = `running --eval ${expression.slice(0, 60)}`
    await evaluate(send, expression)
    await networkIdle(Math.min(Number(opts.idle), 300))
  }

  step = 'letting the page settle'
  await evaluate(
    send,
    `new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, ${Number(opts.settle)}))))`,
  )

  step = 'capturing'
  const capture = { format: 'png' }
  if (opts['full-page']) {
    const { cssContentSize } = await send('Page.getLayoutMetrics')
    capture.captureBeyondViewport = true
    capture.clip = { x: 0, y: 0, width, height: Math.ceil(cssContentSize.height), scale: 1 }
  }
  const { data } = await send('Page.captureScreenshot', capture)

  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, Buffer.from(data, 'base64'))

  const finalUrl = await evaluate(send, 'location.href')
  if (finalUrl !== new URL(url).href) console.error(`screenshot: landed on ${finalUrl}`)
  console.log(out)
  cleanup()
  process.exit(0)
} catch (error) {
  fail(`${error.message} while ${step}`)
}
