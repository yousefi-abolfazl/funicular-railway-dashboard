'use strict';
/**
 * Real-Browser Headless Chromium End-to-End Verification Suite (Zero External Dependencies)
 * Connects directly to local Chrome/Edge via Chrome DevTools Protocol (CDP) using
 * Node's built-in fetch + WebSocket. Verifies real Blink DOM, real <select>,
 * HTML5 constraint validation, real FileReader JSON Load, XSS defense, Auto-Optimize T0,
 * Open Loop + Ice + Snow + EN_GB, Simulator Reverse/Scrubber SVG motion, and @media print.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

const REPO_ROOT = path.resolve(__dirname, '..');
const DELIV_HTML = path.join(REPO_ROOT, 'deliverables', 'Funicular_Engineering_Dashboard.html');
const ROOT_INDEX = path.join(REPO_ROOT, 'index.html');
const DASHBOARD_HTML = fs.existsSync(DELIV_HTML) ? DELIV_HTML : ROOT_INDEX;

function findBrowserExe() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No local Chrome/Edge browser executable found for real-browser E2E tests');
}

async function waitForDevToolsPort(userDataDir, proc, timeoutMs = 15000) {
  const portFile = path.join(userDataDir, 'DevToolsActivePort');
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (proc.exitCode !== null) {
      throw new Error(`Browser exited early with code ${proc.exitCode}`);
    }
    if (fs.existsSync(portFile)) {
      const lines = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
      const port = Number(lines[0]);
      if (Number.isFinite(port) && port > 0) return port;
    }
    await new Promise(r => setTimeout(r, 80));
  }
  throw new Error('Timed out waiting for Chrome DevToolsActivePort');
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      const txt = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS exception';
      throw new Error(`Browser eval exception: ${txt}`);
    }
    return res.result ? res.result.value : undefined;
  }
  close() {
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
    }
  }
}

async function run() {
  const exe = findBrowserExe();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'funicular-cdp-'));
  const proc = spawn(exe, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore' });

  let cdp = null;
  let passed = 0;
  const step = async (name, fn) => {
    await fn();
    passed++;
    console.log(`[PASS-BROWSER] ${name}`);
  };

  try {
    const port = await waitForDevToolsPort(userDataDir, proc);
    let pageTarget = null;
    for (let i = 0; i < 40; i++) {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      pageTarget = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) break;
      await new Promise(r => setTimeout(r, 80));
    }
    assert(pageTarget, 'No CDP page target found');

    cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
    });

    const targetUrl = pathToFileURL(DASHBOARD_HTML).href + '?pause=1';
    await cdp.send('Page.navigate', { url: targetUrl });
    for (let i = 0; i < 60; i++) {
      const ready = await cdp.eval(`document.readyState === 'complete' && Boolean(document.getElementById('overallStatusCode'))`);
      if (ready) break;
      await new Promise(r => setTimeout(r, 100));
    }

    // 1. Initial load & zero runtime exceptions in real Chromium (urban12 honestly reports FAIL [10 / 12] due to CHK-02 D_ret/d=66.7 < 80 & unsheltered CHK-12 S_ot,oos=0.82 < 1.40)
    await step('1. Real Chromium load: default urban12 FAIL [10 / 12] (CHK-02 & unsheltered CHK-12), zero console/runtime exceptions', async () => {
      const st = await cdp.eval(`({
        overall: document.getElementById('overallStatusCode').textContent,
        navCnt: document.getElementById('navComplianceCount').textContent,
        kpiPower: document.getElementById('kpiPower').textContent,
        kpiGR: document.getElementById('kpiGR').textContent,
        kpiTensionSub: document.getElementById('kpiTensionSub').textContent,
        dir: document.documentElement.dir,
        lang: document.documentElement.lang
      })`);
      assert.strictEqual(st.overall, 'FAIL [10 / 12]', `Unexpected overall: ${st.overall}`);
      assert.strictEqual(st.navCnt, '10/12');
      assert(st.kpiPower.includes('22.0 kW') && st.kpiPower.includes('IEC 22 kW'), st.kpiPower);
      assert(st.kpiGR.includes('38.75'));
      assert(st.kpiTensionSub.includes('≥ 4.20'), st.kpiTensionSub);
      assert.strictEqual(st.lang, 'en');
      assert.strictEqual(st.dir, 'ltr');
    });

    // 2. Real browser <select> invalid assignment behavior & HTML5 native constraint validation
    await step('2. Real Blink <select> invalid value becomes "" -> blocked cleanly (no Infinity/NaN) + HTML5 checkValidity()', async () => {
      const res = await cdp.eval(`(() => {
        const sel = document.getElementById('inNmotor');
        sel.value = '1500'; // real Blink sets value to '' when option does not exist!
        const realSelectVal = sel.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        const invalidAfterBadSel = document.body.classList.contains('has-invalid-inputs');
        const grAfterBadSel = document.getElementById('kpiGR').textContent;
        const errAfterBadSel = document.getElementById('inputErrorMsg').textContent;

        // Recover via reset button
        document.getElementById('btnErrReset').click();
        const recoveredOverall = document.getElementById('overallStatusCode').textContent;

        // Test HTML5 native input validation on out-of-range speed (v = 999)
        const vEl = document.getElementById('inV');
        vEl.value = '999';
        const nativeValidV = vEl.checkValidity();
        vEl.dispatchEvent(new Event('input', { bubbles: true }));
        const blockedV = document.body.classList.contains('has-invalid-inputs');
        const powerBlocked = document.getElementById('kpiPower').textContent;
        document.getElementById('btnResetPreset').click();

        // Test Custom pax > cap in real browser
        const modeEl = document.getElementById('inLoadMode');
        modeEl.value = 'custom';
        modeEl.dispatchEvent(new Event('change', { bubbles: true }));
        const pUp = document.getElementById('inPaxUp');
        pUp.value = '15';
        const nativeValidPax = pUp.checkValidity();
        pUp.dispatchEvent(new Event('input', { bubbles: true }));
        const blockedPax = document.body.classList.contains('has-invalid-inputs') && pUp.classList.contains('input-invalid');
        document.getElementById('btnResetPreset').click();

        return { realSelectVal, invalidAfterBadSel, grAfterBadSel, errAfterBadSel, recoveredOverall, nativeValidV, blockedV, powerBlocked, nativeValidPax, blockedPax };
      })()`);
      assert.strictEqual(res.realSelectVal, '', 'Real Chromium <select> must clear value to "" on invalid option');
      assert.strictEqual(res.invalidAfterBadSel, true, 'Invalid <select> must trigger invalid-input guard');
      assert.strictEqual(res.grAfterBadSel, '—', 'Must not display Infinity/0 GR');
      assert(res.errAfterBadSel.includes('Motor Speed') || res.errAfterBadSel.includes('Nmotor'), res.errAfterBadSel);
      assert.strictEqual(res.recoveredOverall, 'FAIL [10 / 12]');
      assert.strictEqual(res.nativeValidV, false, 'HTML5 checkValidity() must reject v=999');
      assert.strictEqual(res.blockedV, true);
      assert.strictEqual(res.powerBlocked, '—');
      assert.strictEqual(res.nativeValidPax, false, 'HTML5 checkValidity() must reject paxUp=15 > max=12');
      assert.strictEqual(res.blockedPax, true);
    });

    // 3. Real browser Auto-Optimize T0 end-to-end via DOM inputs & button clicks (feasible, Ice ON, infeasible)
    await step('3. Real browser Auto-Optimize T0 via user inputs & #btnAutoT0 clicks (feasible, Ice ON, infeasible)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        // A) Low T0 causing slack -> click #btnSlackAutoT0 -> finds feasible T0 & clears slack
        document.getElementById('btnResetPreset').click();
        setVal('inT0', 0);
        const slackShown = document.getElementById('slackAlertBanner').classList.contains('visible');
        document.getElementById('btnAutoT0').click();
        const optUrbanT0 = Number(document.getElementById('inT0').value);
        const urbanFb = document.getElementById('autoT0Feedback').textContent;
        const urbanOverall = document.getElementById('overallStatusCode').textContent;

        // B) Ice ON + EN_GB -> click #btnAutoT0
        document.getElementById('btnResetPreset').click();
        setVal('stdModeSelect', 'EN_GB', 'change');
        const iceCb = document.getElementById('inIceEnabled');
        iceCb.checked = true;
        iceCb.dispatchEvent(new Event('change', { bubbles: true }));
        setVal('inT0', 5);
        document.getElementById('btnAutoT0').click();
        const optIceT0 = Number(document.getElementById('inT0').value);
        const iceFb = document.getElementById('autoT0Feedback').textContent;

        // C) Infeasible setup (mu=0.05, wrap=180, mbl=200, T0=45) -> preserves T0=45 & clear error
        setVal('inMu', 0.05);
        setVal('inWrap', 180, 'change');
        setVal('inMBL', 200);
        setVal('inT0', 45);
        document.getElementById('btnAutoT0').click();
        const keptT0 = document.getElementById('inT0').value;
        const failFb = document.getElementById('autoT0Feedback').textContent;

        // Reset clean
        iceCb.checked = false;
        iceCb.dispatchEvent(new Event('change', { bubbles: true }));
        setVal('stdModeSelect', 'EN', 'change');
        document.getElementById('btnResetPreset').click();

        return { slackShown, optUrbanT0, urbanFb, urbanOverall, optIceT0, iceFb, keptT0, failFb };
      })()`);
      assert.strictEqual(res.optUrbanT0, 9, `Expected urban12 EN optimal T0=9, got ${res.optUrbanT0}`);
      assert(res.urbanFb.includes('T₀ = 9 kN'), res.urbanFb);
      assert.strictEqual(res.urbanOverall, 'FAIL [10 / 12]');
      assert.strictEqual(res.optIceT0, 18, `Expected urban12 EN_GB Ice ON optimal T0=18 (car-end GB §4.2.4 1.50 m/s²), got ${res.optIceT0}`);
      assert(res.iceFb.includes('T₀ = 18 kN'), res.iceFb);
      assert.strictEqual(res.keptT0, '45', 'Infeasible click must preserve T0=45');
      assert(res.failFb.includes('No feasible T₀ found in 5–300 kN'), res.failFb);
    });

    // 4. Real browser Open Loop + Ice + Roof Snow + EN_GB combined scenario
    await step('4. Real browser Open Loop + Ice + Roof Snow + EN_GB combined scenario (DOM/SVG/Dossier)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'change') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();
        setVal('stdModeSelect', 'EN_GB', 'change');
        setVal('inRopeLoop', 'open', 'change');
        const iceCb = document.getElementById('inIceEnabled');
        iceCb.checked = true; iceCb.dispatchEvent(new Event('change', { bubbles: true }));
        const snowCb = document.getElementById('inSnowEnabled');
        snowCb.checked = true; snowCb.dispatchEvent(new Event('change', { bubbles: true }));

        const out = {
          overall: document.getElementById('overallStatusCode').textContent,
          csTotal: document.getElementById('csTotalVal').textContent,
          inT0Disabled: document.getElementById('inT0').disabled,
          inDretDisabled: document.getElementById('inDret').disabled,
          btnAutoT0Disabled: document.getElementById('btnAutoT0').disabled,
          topRetDisplay: getComputedStyle(document.getElementById('topReturnAssembly')).display,
          sideRetDisplay: getComputedStyle(document.getElementById('sideRetSheave')).display,
          envComboVisible: !document.getElementById('envComboStatus').classList.contains('hidden'),
          qEffVisible: !document.getElementById('hintRopeQEff').classList.contains('hidden'),
          dossierEnvText: document.getElementById('dossierEnvNotesBody').textContent,
          validationText: document.getElementById('validationTableBody').textContent,
          calcSheetText: document.getElementById('calcSheetBody').textContent,
          hasNaN: /\\bNaN\\b|\\bInfinity\\b|\\bundefined\\b/.test(
            document.getElementById('validationTableBody').textContent +
            document.getElementById('calcSheetBody').textContent +
            document.getElementById('tab3ScenarioBody').textContent
          )
        };

        // Restore defaults
        iceCb.checked = false; iceCb.dispatchEvent(new Event('change', { bubbles: true }));
        snowCb.checked = false; snowCb.dispatchEvent(new Event('change', { bubbles: true }));
        setVal('inRopeLoop', 'closed', 'change');
        setVal('stdModeSelect', 'EN', 'change');
        document.getElementById('btnResetPreset').click();
        return out;
      })()`);
      assert.strictEqual(res.csTotal, '11', 'Open Loop (unsheltered) must have 11 active checks');
      assert(res.overall.includes('/ 11]'), res.overall);
      assert.strictEqual(res.inT0Disabled, true);
      assert.strictEqual(res.inDretDisabled, true);
      assert.strictEqual(res.btnAutoT0Disabled, true);
      assert.strictEqual(res.topRetDisplay, 'none', 'Lower return assembly hidden in Open Loop');
      assert.strictEqual(res.sideRetDisplay, 'none', 'Side return sheave hidden in Open Loop');
      assert.strictEqual(res.envComboVisible, true, 'Dual ice/wind combo box visible');
      assert.strictEqual(res.qEffVisible, true, 'q_eff hint visible');
      assert(res.dossierEnvText.includes('Rope Ice Active') && res.dossierEnvText.includes('Carriage Roof Snow Active'), res.dossierEnvText);
      assert(res.validationText.includes('N/A'), 'CHK-02 N/A shown in Tab 04');
      assert(res.calcSheetText.includes('N/A (Open Loop)') && res.calcSheetText.includes('qeff'), res.calcSheetText);
      assert.strictEqual(res.hasNaN, false, 'Zero NaN/Infinity/undefined in Open Loop + Ice + Snow + EN_GB');
    });

    // 5. Real browser FileReader JSON upload (valid round-trip, invalid <select> atomic rejection, XSS zero-execution)
    await step('5. Real browser JSON FileReader upload (valid, invalid <select> atomic reject & XSS zero-execution)', async () => {
      const res = await cdp.eval(`(async () => {
        const uploadJson = async (obj) => {
          const dt = new DataTransfer();
          dt.items.add(new File([JSON.stringify(obj)], 'test.json', { type: 'application/json' }));
          const inp = document.getElementById('jsonFileInput');
          inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          await new Promise(r => setTimeout(r, 120));
        };

        // Valid JSON upload (custom L=600, H=150, v=5)
        const validPayload = {
          preset: 'custom', ropeCore: 'FC', ropeCatalog: '24', customPaxUp: 8, customPaxDown: 4,
          inputs: {
            stdMode: 'EN', L: 600, H: 150, cap: 12, emptyMass: 2800, v: 5, paxMass: 75,
            loadMode: 'asym', paxUp: 12, paxDown: 0, customPaxUp: 8, customPaxDown: 4,
            ropeCore: 'FC', d: 24, mbl: 384, q: 2.07, ropeLoop: 'closed', Dbull: 2000, Dret: 1600,
            T0: 30, wrap: 180, mu: 0.22, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
            aStart: 0.25, abServ: 0.50, abEmerg: 1.00, wheelType: 'steel', fr: 0.01, froller: 0.025, sheaveBearing: 'roller',
            windArea: 10, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60, stationWindShelter: 'unsheltered',
            iceEnabled: false, snowEnabled: false, roofArea: 10, Jrot: 850
          }
        };
        await uploadJson(validPayload);
        const afterValid = {
          L: document.getElementById('inL').value,
          H: document.getElementById('inH').value,
          v: document.getElementById('inV').value,
          customHead: document.getElementById('tab3ScenarioHead').textContent,
          notice: document.getElementById('globalNoticeMsg').textContent
        };

        // Invalid JSON with Nmotor=1500 & L=999 -> MUST be rejected atomically (L stays 600!)
        const badSelect = JSON.parse(JSON.stringify(validPayload));
        badSelect.inputs.Nmotor = 1500;
        badSelect.inputs.L = 999;
        await uploadJson(badSelect);
        const afterBadSelect = {
          L: document.getElementById('inL').value,
          Nmotor: document.getElementById('inNmotor').value,
          notice: document.getElementById('globalNoticeMsg').textContent
        };

        // Malicious XSS JSON payload -> rejected & zero <img> injected or executed
        window.__xssTriggered = false;
        const xssJson = JSON.parse(JSON.stringify(validPayload));
        xssJson.customPaxUp = '<img src=x onerror="window.__xssTriggered=true">';
        xssJson.inputs.customPaxUp = xssJson.customPaxUp;
        await uploadJson(xssJson);
        const afterXss = {
          xssTriggered: window.__xssTriggered,
          imgCount: document.querySelectorAll('img').length,
          L: document.getElementById('inL').value
        };

        document.getElementById('presetSelect').value = 'urban12';
        document.getElementById('presetSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
        return { afterValid, afterBadSelect, afterXss };
      })()`);
      assert.strictEqual(res.afterValid.L, '600');
      assert.strictEqual(res.afterValid.H, '150');
      assert.strictEqual(res.afterValid.v, '5');
      assert(res.afterValid.customHead.includes('Custom (8/4)'), res.afterValid.customHead);
      assert.strictEqual(res.afterBadSelect.L, '600', 'Atomic JSON reject must preserve L=600');
      assert.strictEqual(res.afterBadSelect.Nmotor, '1480', 'Atomic JSON reject must preserve Nmotor=1480');
      assert(res.afterBadSelect.notice.includes('Nmotor') || res.afterBadSelect.notice.includes('Motor Speed'), res.afterBadSelect.notice);
      assert.strictEqual(res.afterXss.xssTriggered, false, 'XSS must NEVER execute');
      assert.strictEqual(res.afterXss.imgCount, 0, 'Zero <img> tags created');
      assert.strictEqual(res.afterXss.L, '600');
    });

    // 6. Real browser Simulator Reverse, simScrubber SVG motion & inAlpha -> inH sync
    await step('6. Real browser Simulator #btnReverse, #simScrubber SVG motion & inAlpha -> inH sync', async () => {
      const res = await cdp.eval(`(() => {
        // Test inAlpha -> inH sync
        document.getElementById('btnResetPreset').click();
        const alphaEl = document.getElementById('inAlpha');
        alphaEl.value = '30.00';
        alphaEl.dispatchEvent(new Event('input', { bubbles: true }));
        const syncedH = Number(document.getElementById('inH').value);
        document.getElementById('btnResetPreset').click();

        // Switch to Tab 05
        document.querySelector('[data-tab="tab-5"]').click();
        const scrub = document.getElementById('simScrubber');
        scrub.value = '250';
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        const pos250 = document.getElementById('simHudPos').textContent;
        const p250Fwd = document.getElementById('simHudP').textContent;
        const car1At250 = document.getElementById('topCar1').getAttribute('transform');

        // Scrub into Abt loop (500 = 50%)
        scrub.value = '500';
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        const pos500 = document.getElementById('simHudPos').textContent;
        const p500Fwd = document.getElementById('simHudP').textContent;
        const car1At500 = document.getElementById('topCar1').getAttribute('transform');

        // Click Reverse -> power MUST become negative & zone REGEN
        scrub.value = '250';
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('btnReverse').click();
        const p250Rev = document.getElementById('simHudP').textContent;
        const zoneRev = document.getElementById('simHudZone').textContent;

        // Flip back to forward
        document.getElementById('btnReverse').click();
        document.querySelector('[data-tab="tab-1"]').click();
        return { syncedH, pos250, p250Fwd, car1At250, pos500, p500Fwd, car1At500, p250Rev, zoneRev };
      })()`);
      assert(Math.abs(res.syncedH - 225) < 0.5, `inAlpha=30 deg on L=450 must sync H≈225 m, got ${res.syncedH}`);
      assert(res.pos250.includes('25.0%'), res.pos250);
      assert(res.pos500.includes('50.0%'), res.pos500);
      assert.notStrictEqual(res.car1At250, res.car1At500, 'SVG #topCar1 transform must visibly move with #simScrubber');
      const pFwdNum = parseFloat(res.p250Fwd.replace(/[^0-9.-]/g, ''));
      const pRevNum = parseFloat(res.p250Rev.replace(/[^0-9.-]/g, ''));
      assert(pFwdNum > 10, `Forward power must be positive, got ${res.p250Fwd}`);
      assert(pRevNum < -2, `Reverse heavy-down power must be negative, got ${res.p250Rev}`);
      assert(res.zoneRev.includes('REGEN'), `Reverse zone must show REGEN, got ${res.zoneRev}`);
    });

    // 7. Real browser Print path (#btnPrint from Tab 01 in Dark Theme + real @media print layout verification)
    await step('7. Real browser Print & @media print dossier layout (independent of active tab & dark theme)', async () => {
      const printRes = await cdp.eval(`(() => {
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-1"]').click();
        document.documentElement.setAttribute('data-theme', 'dark');

        let printCalls = 0;
        let themeDuringPrint = null;
        let dossierRowsDuringPrint = 0;
        let alertMsg = null;
        const origPrint = window.print;
        const origAlert = window.alert;
        window.print = () => {
          printCalls++;
          themeDuringPrint = document.documentElement.getAttribute('data-theme');
          dossierRowsDuringPrint = document.querySelectorAll('#calcSheetBody tr').length;
        };
        window.alert = msg => { alertMsg = msg; };

        document.getElementById('btnPrint').click();
        const themeAfterPrint = document.documentElement.getAttribute('data-theme');

        // Now make inputs invalid -> #btnPrint MUST NOT call window.print() OR window.alert(), must show in-app #globalNoticeMsg
        document.getElementById('inV').value = '999';
        document.getElementById('inV').dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('btnPrint').click();
        const printCallsAfterInvalid = printCalls;
        const noticeVisibleAfterInvalid = document.getElementById('globalNoticeBanner').classList.contains('visible');
        const noticeMsgAfterInvalid = document.getElementById('globalNoticeMsg').textContent;

        // Restore
        window.print = origPrint;
        window.alert = origAlert;
        document.documentElement.setAttribute('data-theme', 'light');
        document.getElementById('btnResetPreset').click();

        return { printCalls, themeDuringPrint, dossierRowsDuringPrint, themeAfterPrint, printCallsAfterInvalid, alertMsg, noticeVisibleAfterInvalid, noticeMsgAfterInvalid };
      })()`);
      assert.strictEqual(printRes.printCalls, 1, 'Valid #btnPrint must call window.print() once');
      assert.strictEqual(printRes.themeDuringPrint, 'light', 'Print must temporarily switch Dark Theme to Light');
      assert.strictEqual(printRes.themeAfterPrint, 'dark', 'Theme must restore to Dark after print');
      assert(printRes.dossierRowsDuringPrint >= 9, `Dossier calculation sheet must be populated during print even from Tab 01, got ${printRes.dossierRowsDuringPrint} rows`);
      assert.strictEqual(printRes.printCallsAfterInvalid, 1, 'Invalid inputs must block window.print()');
      assert.strictEqual(printRes.alertMsg, null, 'Invalid print attempt must NOT trigger blocking window.alert()');
      assert.strictEqual(printRes.noticeVisibleAfterInvalid, true, 'Invalid print attempt must display in-app global notice banner');
      assert(printRes.noticeMsgAfterInvalid && printRes.noticeMsgAfterInvalid.length > 10, 'Invalid print notice message must be populated');

      // Now test real Chromium @media print CSS layout while Tab 01 is active AND even if user is in Dark Theme (Ctrl+P)!
      await cdp.eval(`document.querySelector('[data-tab="tab-1"]').click(); document.documentElement.setAttribute('data-theme', 'dark');`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const mediaPrint = await cdp.eval(`(() => {
        const g = id => {
          const el = document.getElementById(id);
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return { display: cs.display, height: Math.round(r.height), textLen: (el.textContent || '').trim().length };
        };
        return {
          tab1: g('tab-1'),
          tab2: g('tab-2'),
          tab3: g('tab-3'),
          tab4: g('tab-4'),
          tab5: g('tab-5'),
          tab6: g('tab-6'),
          printHeader: getComputedStyle(document.querySelector('.print-dossier-header')).display,
          navBar: getComputedStyle(document.querySelector('.tab-bar')).display,
          svgBgInDarkCtrlP: getComputedStyle(document.querySelector('#topSvg rect')).fill,
          calcRows: document.querySelectorAll('#calcSheetBody tr').length,
          scenRows: document.querySelectorAll('#dossierScenarioBody tr').length,
          envItems: document.querySelectorAll('#dossierEnvNotesBody .dossier-env-item').length
        };
      })()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`document.documentElement.setAttribute('data-theme', 'light');`);

      assert.strictEqual(mediaPrint.printHeader, 'flex', 'Print dossier header must be visible in @media print');
      assert.strictEqual(mediaPrint.navBar, 'none', 'Tab navigation bar must be hidden in @media print');
      assert.strictEqual(mediaPrint.tab1.display, 'none', 'Tab 01 input form must be hidden in @media print');
      assert.strictEqual(mediaPrint.tab6.display, 'block', 'Tab 06 calculation dossier must be visible in @media print even from Tab 01');
      assert(mediaPrint.tab6.height > 400, `Tab 06 rendered print height must be > 400px, got ${mediaPrint.tab6.height}`);
      assert.strictEqual(mediaPrint.tab2.display, 'block');
      assert.strictEqual(mediaPrint.tab3.display, 'block');
      assert.strictEqual(mediaPrint.tab4.display, 'block');
      assert.strictEqual(mediaPrint.tab5.display, 'block');
      assert(mediaPrint.calcRows >= 9 && mediaPrint.scenRows >= 7 && mediaPrint.envItems >= 3, JSON.stringify(mediaPrint));
      // Real bug check: Ctrl+P from Dark Theme must NEVER print dark SVG canvas (#161c24 / rgb(22, 28, 36))!
      assert.strictEqual(mediaPrint.svgBgInDarkCtrlP, 'rgb(255, 255, 255)',
        `Ctrl+P in Dark Theme printed dark SVG background (${mediaPrint.svgBgInDarkCtrlP}) instead of crisp white rgb(255, 255, 255)`);
    });

    // 8. Real browser bidirectional normal Euler & service-braking Tmax verification (BS EN 12930 §8.1(a) / §7.2.2(b))
    await step('8. Real browser bidirectional service-braking & reverse-start Euler/Tmax catches slip (no false 11/11 PASS)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val) => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event('input', { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();
        setVal('inMu', '0.20');
        setVal('inT0', '12');
        setVal('inAbEmerg', '1.8');
        setVal('inAbServ', '1.8');
        const out = {
          overall: document.getElementById('overallStatusCode').textContent,
          kpiTension: document.getElementById('kpiTension').textContent,
          t2Rows: document.querySelectorAll('#tensionMatrixBody tr').length,
          t2Html: document.getElementById('tensionMatrixBody').textContent,
          t4Html: document.getElementById('validationTableBody').textContent,
          t6Html: document.getElementById('dossierChecksBody').textContent
        };
        document.getElementById('btnResetPreset').click();
        return out;
      })()`);
      assert(res.overall.startsWith('FAIL'), `Expected FAIL for abServ=1.8, mu=0.20, T0=12, got ${res.overall}`);
      assert(res.kpiTension.includes('31.8 kN'), `Expected true Tmax 31.8 kN (not 28.2 kN), got ${res.kpiTension}`);
      assert(res.t2Rows >= 8, `Expected >= 8 Table 2-1 regime rows, got ${res.t2Rows}`);
      assert(res.t2Html.includes('Critical Service Brake') && res.t2Html.includes('Reverse Start'), res.t2Html);
      assert(res.t4Html.includes('0.228') && res.t4Html.includes('FAIL'), res.t4Html);
      assert(res.t6Html.includes('0.228') && res.t6Html.includes('Reverse Service Brake'), res.t6Html);
    });

    // 9. F-02 Real browser bidirectional drive power & motor selection (Custom 0/12 mirrors 12/0 -> IEC 22 kW)
    await step('9. F-02: Real browser Custom 0/12 selects IEC 22 kW (mirrors 12/0 across KPI, Tab 03, Tab 04, Tab 06 & SVG)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();
        setVal('inLoadMode', 'custom', 'change');
        setVal('inPaxUp', '0');
        setVal('inPaxDown', '12');
        const out = {
          kpiPower: document.getElementById('kpiPower').textContent,
          kpiGearSub: document.getElementById('kpiGearSub').textContent,
          driveSpec: document.getElementById('driveSpecBody').textContent,
          calcSheet: document.getElementById('calcSheetBody').textContent,
          chkTable: document.getElementById('validationTableBody').textContent,
          svgMotorKw: document.getElementById('svgMotorKw').textContent
        };
        document.getElementById('btnResetPreset').click();
        return out;
      })()`);
      assert(res.kpiPower.includes('22.0 kW') && res.kpiPower.includes('IEC 22 kW'), `Expected 22.0 kW -> IEC 22 kW, got: ${res.kpiPower}`);
      assert(res.kpiGearSub.includes('142 N·m'), `Expected 142 N·m, got: ${res.kpiGearSub}`);
      assert(res.driveSpec.includes('21.97 kW') && res.driveSpec.includes('IEC 22 kW'), res.driveSpec);
      assert(res.calcSheet.includes('21.97 kW') && res.calcSheet.includes('IEC 22 kW'), res.calcSheet);
      assert(res.chkTable.includes('IEC 22 kW'), res.chkTable);
      assert.strictEqual(res.svgMotorKw, '22 kW');
    });

    // 10. F-05 Real browser Open-Loop full constant-speed interval (mountain12 Open Loop 12/0 & 0/12 -> 102.9 kW / IEC 110 kW)
    await step('10. F-05: Real browser mountain12 Open Loop (12/0 & reverse 0/12) selects IEC 110 kW (102.9 kW at x=dAcc/L-dAcc)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        setVal('presetSelect', 'mountain12', 'change');
        setVal('inRopeLoop', 'open', 'change');
        const fwd = {
          kpiPower: document.getElementById('kpiPower').textContent,
          kpiGearSub: document.getElementById('kpiGearSub').textContent,
          driveSpec: document.getElementById('driveSpecBody').textContent,
          calcSheet: document.getElementById('calcSheetBody').textContent,
          svgMotorKw: document.getElementById('svgMotorKw').textContent
        };
        setVal('inLoadMode', 'custom', 'change');
        setVal('inPaxUp', '0');
        setVal('inPaxDown', '12');
        const rev = {
          kpiPower: document.getElementById('kpiPower').textContent,
          kpiGearSub: document.getElementById('kpiGearSub').textContent,
          svgMotorKw: document.getElementById('svgMotorKw').textContent
        };
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        return { fwd, rev };
      })()`);
      assert(res.fwd.kpiPower.includes('102.9 kW') && res.fwd.kpiPower.includes('IEC 110 kW'), `Expected 102.9 kW -> IEC 110 kW, got: ${res.fwd.kpiPower}`);
      assert(res.fwd.kpiGearSub.includes('664 N·m'), `Expected 664 N·m, got: ${res.fwd.kpiGearSub}`);
      assert(res.fwd.driveSpec.includes('102.90 kW') && res.fwd.driveSpec.includes('IEC 110 kW'), res.fwd.driveSpec);
      assert(res.fwd.calcSheet.includes('102.90 kW') && res.fwd.calcSheet.includes('IEC 110 kW'), res.fwd.calcSheet);
      assert.strictEqual(res.fwd.svgMotorKw, '110 kW');
      assert(res.rev.kpiPower.includes('102.9 kW') && res.rev.kpiPower.includes('IEC 110 kW'), `Reverse Open Loop expected 102.9 kW -> IEC 110 kW, got: ${res.rev.kpiPower}`);
      assert(res.rev.kpiGearSub.includes('664 N·m'), res.rev.kpiGearSub);
      assert.strictEqual(res.rev.svgMotorKw, '110 kW');
    });

    // 11. F-04 Real browser Design Envelope overall verdict (sym & Custom cannot mask asym/n-n FAIL across top bar, Tab 02/04, Tab 06 & @media print)
    await step('11. F-04: Real browser Design Envelope verdict resists sym & Custom masking across Datum Strip, Tab 04, Tab 06 & @media print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        // A) Repro 2: CHK-04 fails in n/0 (0.104 > 0.094) while active Symmetric (12/12) passes (Dret=2000 & sheltered isolate CHK-04)
        document.getElementById('btnResetPreset').click();
        setVal('inL', '600');
        setVal('inH', '180');
        setVal('inDret', '2000');
        setVal('inStationWindShelter', 'sheltered', 'change');
        setVal('inT0', '16');
        setVal('inMu', '0.14');
        setVal('inWrap', '180', 'change');
        setVal('inAbServ', '0.90');
        setVal('inAbEmerg', '0.90');
        setVal('inLoadMode', 'sym', 'change');
        const symState = {
          overall: document.getElementById('overallStatusCode').textContent,
          overallFailClass: document.getElementById('overallStatusBtn').classList.contains('fail'),
          navCnt: document.getElementById('navComplianceCount').textContent,
          csPass: document.getElementById('csPassVal').textContent,
          csFail: document.getElementById('csFailVal').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          tab2: document.getElementById('tab2ChecksBody').textContent,
          dossierChecks: document.getElementById('dossierChecksBody').textContent,
          dossierRef: document.getElementById('dossierComplianceRef').textContent,
          printMetaStd: document.getElementById('printMetaStd').textContent,
          scenBody: document.getElementById('tab3ScenarioBody').textContent
        };

        // B) Custom (6/6) passes individually, but MUST NOT change overall FAIL [10 / 11]
        setVal('inLoadMode', 'custom', 'change');
        setVal('inPaxUp', '6');
        setVal('inPaxDown', '6');
        const custState = {
          overall: document.getElementById('overallStatusCode').textContent,
          navCnt: document.getElementById('navComplianceCount').textContent,
          kpiPower: document.getElementById('kpiPower').textContent,
          scenHead: document.getElementById('tab3ScenarioHead').textContent,
          scenBody: document.getElementById('tab3ScenarioBody').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          dossierChecks: document.getElementById('dossierChecksBody').textContent
        };

        return { symState, custState };
      })()`);

      // Also verify @media print still displays FAIL [10 / 11] in Datum Strip, Print Header & Tab 04
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF04 = await cdp.eval(`({
        overall: document.getElementById('overallStatusCode').textContent,
        printMetaStd: document.getElementById('printMetaStd').textContent,
        tab4Display: getComputedStyle(document.getElementById('tab-4')).display,
        tab4Text: document.getElementById('validationTableBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`document.getElementById('btnResetPreset').click();`);

      assert.strictEqual(res.symState.overall, 'FAIL [10 / 11]', `sym must NOT mask n/0 CHK-04 FAIL: got ${res.symState.overall}`);
      assert.strictEqual(res.symState.overallFailClass, true);
      assert.strictEqual(res.symState.navCnt, '10/11');
      assert.strictEqual(res.symState.csPass, '10');
      assert.strictEqual(res.symState.csFail, '1');
      assert(res.symState.tab4.includes('0.103') && res.symState.tab4.includes('FAIL') && res.symState.tab4.includes('n/0'), res.symState.tab4);
      assert(res.symState.tab2.includes('0.103') && res.symState.tab2.includes('FAIL'), res.symState.tab2);
      assert(res.symState.dossierChecks.includes('0.103') && res.symState.dossierChecks.includes('FAIL'), res.symState.dossierChecks);
      assert(res.symState.dossierRef.includes('10 / 11'), res.symState.dossierRef);
      assert(res.symState.printMetaStd.includes('FAIL [10 / 11]'), res.symState.printMetaStd);
      assert(res.symState.scenBody.includes('FAIL [10 / 11]'), res.symState.scenBody);

      assert.strictEqual(res.custState.overall, 'FAIL [10 / 11]', `Custom 6/6 must NOT mask FAIL: got ${res.custState.overall}`);
      assert.strictEqual(res.custState.navCnt, '10/11');
      assert(res.custState.scenHead.includes('Custom (6/6)'), res.custState.scenHead);
      assert(res.custState.scenBody.includes('11 / 11') && res.custState.scenBody.includes('FAIL [10 / 11]'), res.custState.scenBody);
      assert(res.custState.tab4.includes('0.103') && res.custState.tab4.includes('FAIL'), res.custState.tab4);
      assert(res.custState.dossierChecks.includes('0.103') && res.custState.dossierChecks.includes('FAIL'), res.custState.dossierChecks);

      assert.strictEqual(printF04.overall, 'FAIL [10 / 11]');
      assert(printF04.printMetaStd.includes('FAIL [10 / 11]'), printF04.printMetaStd);
      assert.strictEqual(printF04.tab4Display, 'block');
      assert(printF04.tab4Text.includes('0.103') && printF04.tab4Text.includes('FAIL'), printF04.tab4Text);
    });

    // 12. F-01 & F-06 Real browser verification: D_bull/d >= 80 and D_ret/d >= 80 in EN & EN_GB, Open Loop N/A, inline alerts, Tab 02/04/06 & @media print
    await step('12. F-01 & F-06: Real browser D_bull/d & D_ret/d >= 80 (EN & EN_GB), Open Loop N/A (10 checks), inline alerts & @media print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();
        setVal('stdModeSelect', 'EN', 'change');

        // Default urban12 (Dbull=2000/24=83.3 PASS, Dret=1600/24=66.7 FAIL)
        const urbanEn = {
          overall: document.getElementById('overallStatusCode').textContent,
          overallFail: document.getElementById('overallStatusBtn').classList.contains('fail'),
          navCnt: document.getElementById('navComplianceCount').textContent,
          inDretFail: document.getElementById('inDret').classList.contains('std-fail'),
          inDretWarn: document.getElementById('inDret').classList.contains('std-warn'),
          inDretMsg: document.getElementById('stdMsg_inDret') ? document.getElementById('stdMsg_inDret').textContent : '',
          tab2: document.getElementById('tab2ChecksBody').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          tab6: document.getElementById('dossierChecksBody').textContent,
          printMeta: document.getElementById('printMetaStd').textContent
        };

        // Raise Dret to exact 80.0 (1920/24) + sheltered -> PASS [11 / 11]; drop Dbull to 1919 (79.96) -> FAIL [10 / 11]
        setVal('inStationWindShelter', 'sheltered', 'change');
        setVal('inDret', '1920');
        const atLimitBoth = {
          overall: document.getElementById('overallStatusCode').textContent,
          inDretMsg: document.getElementById('stdMsg_inDret') ? document.getElementById('stdMsg_inDret').textContent : ''
        };
        setVal('inDbull', '1919');
        const bullBelowEn = {
          overall: document.getElementById('overallStatusCode').textContent,
          inDbullFail: document.getElementById('inDbull').classList.contains('std-fail'),
          inDbullWarn: document.getElementById('inDbull').classList.contains('std-warn'),
          inDbullMsg: document.getElementById('stdMsg_inDbull') ? document.getElementById('stdMsg_inDbull').textContent : '',
          tab4: document.getElementById('validationTableBody').textContent
        };

        // boundary preset (Dbull=1612/26=62.0, Dret=1400/26=53.8) in EN -> BOTH FAIL, no WARN on sheaves
        setVal('presetSelect', 'boundary', 'change');
        const boundaryEn = {
          overall: document.getElementById('overallStatusCode').textContent,
          csPass: document.getElementById('csPassVal').textContent,
          csWarn: document.getElementById('csWarnVal').textContent,
          csFail: document.getElementById('csFailVal').textContent,
          inDbullFail: document.getElementById('inDbull').classList.contains('std-fail'),
          inDretFail: document.getElementById('inDret').classList.contains('std-fail'),
          tab4: document.getElementById('validationTableBody').textContent
        };

        // Open Loop on urban12: CHK-02 becomes N/A, active count drops to 10, inDret alert clears
        setVal('presetSelect', 'urban12', 'change');
        setVal('inRopeLoop', 'open', 'change');
        const openLoop = {
          overall: document.getElementById('overallStatusCode').textContent,
          csTotal: document.getElementById('csTotalVal').textContent,
          inDretFail: document.getElementById('inDret').classList.contains('std-fail'),
          inDretMsg: document.getElementById('stdMsg_inDret') ? document.getElementById('stdMsg_inDret').textContent : '',
          tab4: document.getElementById('validationTableBody').textContent
        };

        // Restore default urban12 (closed, EN) for @media print check
        setVal('inRopeLoop', 'closed', 'change');
        document.getElementById('btnResetPreset').click();
        return { urbanEn, atLimitBoth, bullBelowEn, boundaryEn, openLoop };
      })()`);

      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF01 = await cdp.eval(`({
        overall: document.getElementById('overallStatusCode').textContent,
        printMetaStd: document.getElementById('printMetaStd').textContent,
        tab4Text: document.getElementById('validationTableBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });

      assert.strictEqual(res.urbanEn.overall, 'FAIL [10 / 12]', `urban12 EN must FAIL [10 / 12], got: ${res.urbanEn.overall}`);
      assert.strictEqual(res.urbanEn.overallFail, true);
      assert.strictEqual(res.urbanEn.navCnt, '10/12');
      assert.strictEqual(res.urbanEn.inDretFail, true);
      assert.strictEqual(res.urbanEn.inDretWarn, false);
      assert(res.urbanEn.inDretMsg.includes('≥ 80.0 (EN & GB)') && res.urbanEn.inDretMsg.includes('4.2.5.1'), res.urbanEn.inDretMsg);
      assert(res.urbanEn.tab2.includes('≥ 80.0 (EN & GB)') && res.urbanEn.tab2.includes('FAIL'), res.urbanEn.tab2);
      assert(res.urbanEn.tab4.includes('≥ 80.0') && !res.urbanEn.tab4.includes('(EN & GB)') && res.urbanEn.tab4.includes('FAIL'), res.urbanEn.tab4);
      assert(res.urbanEn.tab6.includes('FAIL'), res.urbanEn.tab6);
      assert(res.urbanEn.printMeta.includes('FAIL [10 / 12]'), res.urbanEn.printMeta);

      assert.strictEqual(res.atLimitBoth.overall, 'PASS [11 / 11]', `Dret=1920 (sheltered) must PASS [11 / 11], got: ${res.atLimitBoth.overall}`);
      assert.strictEqual(res.atLimitBoth.inDretMsg, '');

      assert.strictEqual(res.bullBelowEn.overall, 'FAIL [10 / 11]', `Dbull=1919 (sheltered) must FAIL [10 / 11], got: ${res.bullBelowEn.overall}`);
      assert.strictEqual(res.bullBelowEn.inDbullFail, true);
      assert.strictEqual(res.bullBelowEn.inDbullWarn, false);
      assert(res.bullBelowEn.inDbullMsg.includes('≥ 80.0 (EN & GB)') && !res.bullBelowEn.inDbullMsg.includes('60.0'), res.bullBelowEn.inDbullMsg);

      assert.strictEqual(res.boundaryEn.overall, 'FAIL [8 / 12]', `boundary EN must FAIL [8 / 12], got: ${res.boundaryEn.overall}`);
      assert.strictEqual(res.boundaryEn.csPass, '8');
      assert.strictEqual(res.boundaryEn.csWarn, '1');
      assert.strictEqual(res.boundaryEn.csFail, '3');
      assert.strictEqual(res.boundaryEn.inDbullFail, true);
      assert.strictEqual(res.boundaryEn.inDretFail, true);

      assert.strictEqual(res.openLoop.csTotal, '11');
      assert(res.openLoop.overall.includes('/ 11]'), res.openLoop.overall);
      assert.strictEqual(res.openLoop.inDretFail, false);
      assert.strictEqual(res.openLoop.inDretMsg, '');
      assert(res.openLoop.tab4.includes('N/A'), res.openLoop.tab4);

      assert.strictEqual(printF01.overall, 'FAIL [10 / 12]');
      assert(printF01.printMetaStd.includes('FAIL [10 / 12]'), printF01.printMetaStd);
      assert(printF01.tab4Text.includes('≥ 80.0') && !printF01.tab4Text.includes('(EN & GB)') && printF01.tab4Text.includes('FAIL'), printF01.tab4Text);
    });

    // 13. F-03 Real browser verification: Car-end CHK-06, GB §4.2.4 (1.50 m/s²), EN formulation & sensitivity, FA RTL & @media print
    await step('13. F-03: Real browser car-end CHK-06 (Ex1 EN FAIL, GB §4.2.4 1.50 m/s² FAIL, EN sensitivity, FA RTL & @media print)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };

        // A) Audit Ex1 (EN): bullwheel Tmin=5.5 kN, car-end TminCar=2.5 kN < 5.0 kN -> CHK-06 FAIL
        setVal('presetSelect', 'mountain12', 'change');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inL', '900');
        setVal('inH', '200');
        setVal('inRopeD', '32');
        setVal('inMBL', '682');
        setVal('inRopeQ', '3.69');
        setVal('inDbull', '2600');
        setVal('inDret', '2600');
        setVal('inEmptyMass', '3200');
        setVal('inT0', '0');
        setVal('inAbEmerg', '1.50');
        setVal('inWrap', '360', 'change');
        setVal('inMu', '0.30');
        const ex1 = {
          overall: document.getElementById('overallStatusCode').textContent,
          tab2: document.getElementById('tab2ChecksBody').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          tab6: document.getElementById('dossierChecksBody').textContent,
          calcSheet: document.getElementById('calcSheetBody').textContent
        };

        // B) GB §4.2.4 (1.50 m/s²) check when abEmerg=0.80 on mountain12 T0=12 EN_GB -> FAIL
        setVal('presetSelect', 'mountain12', 'change');
        setVal('stdModeSelect', 'EN_GB', 'change');
        setVal('inDret', '2400');
        setVal('inT0', '12');
        setVal('inAbEmerg', '0.80');
        const gb15 = {
          overall: document.getElementById('overallStatusCode').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          tab6: document.getElementById('dossierChecksBody').textContent
        };

        // C) Long steep EN line (L=2000, H=800, q=4.00, T0=5) in EN & FA -> project design formulation (15.7 kN) & alt sensitivity (6.3 kN)
        setVal('presetSelect', 'mountain12', 'change');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inL', '2000');
        setVal('inH', '800');
        setVal('inRopeQ', '4.00');
        setVal('inT0', '5');
        setVal('inDret', '2400');
        const longEn = {
          tab4: document.getElementById('validationTableBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();
        const longFa = {
          dir: document.documentElement.getAttribute('dir'),
          tab4: document.getElementById('validationTableBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();

        return { ex1, gb15, longEn, longFa };
      })()`);

      // Verify @media print displays car-end CHK-06 & Section 4 project design decision disclosure
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF03 = await cdp.eval(`({
        tab4: document.getElementById('validationTableBody').textContent,
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`
        document.getElementById('presetSelect').value = 'urban12';
        document.getElementById('presetSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
      `);

      assert(res.ex1.overall.startsWith('FAIL'), `Ex1 EN must FAIL, got: ${res.ex1.overall}`);
      assert(res.ex1.tab2.includes('2.5 kN') && res.ex1.tab2.includes('FAIL'), res.ex1.tab2);
      assert(res.ex1.tab4.includes('2.5 kN') && res.ex1.tab4.includes('FAIL'), res.ex1.tab4);
      assert(res.ex1.tab6.includes('2.5 kN') && res.ex1.tab6.includes('Car 2') && res.ex1.tab6.includes('FAIL'), res.ex1.tab6);
      assert(res.ex1.calcSheet.includes('2.48 kN'), res.ex1.calcSheet);

      assert(res.gb15.overall.startsWith('FAIL'), `GB §4.2.4 case must FAIL, got: ${res.gb15.overall}`);
      assert(res.gb15.tab4.includes('20.1 kN') && res.gb15.tab4.includes('4.2.4') && res.gb15.tab4.includes('FAIL'), res.gb15.tab4);
      assert(res.gb15.tab6.includes('20.1 kN') && res.gb15.tab6.includes('GB §4.2.4') && res.gb15.tab6.includes('1.50 m/s²'), res.gb15.tab6);

      assert(res.longEn.tab4.includes('14.7 kN') && res.longEn.tab4.includes('15.7 kN'), res.longEn.tab4);
      assert(res.longEn.dosEnv.includes('Project Design Decision') && res.longEn.dosEnv.includes('6.3 kN'), res.longEn.dosEnv);

      assert.strictEqual(res.longFa.dir, 'rtl');
      assert(res.longFa.tab4.includes('14.7 kN') && res.longFa.tab4.includes('15.7 kN'), res.longFa.tab4);
      assert(res.longFa.dosEnv.includes('تصمیم طراحی پروژه') && res.longFa.dosEnv.includes('6.3 kN'), res.longFa.dosEnv);

      assert(printF03.tab4.includes('14.7 kN') && printF03.tab4.includes('15.7 kN'), printF03.tab4);
      assert(printF03.dosEnv.includes('Project Design Decision') && printF03.dosEnv.includes('6.3 kN'), printF03.dosEnv);
    });

    // 14. F-08: Real browser spliced-rope static ceiling FAIL (closed loop), Open Loop exclusion, multi-groove scope & GB §3.6.3 1.2x start inertia
    await step('14. F-08: Real browser spliced S_t,stat <= 20 FAIL, Open Loop PASS, multi-groove scope & GB §3.6.3 1.2x start inertia (EN/FA/@media print)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };

        // A) Closed loop: short10 with d=28, Dbull=Dret=2400, T0=15, abEmerg=1.80 -> S_t,dyn=18.93 <= 20, S_t,stat=23.83 > 20 -> FAIL [10 / 11]
        setVal('presetSelect', 'short10', 'change');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inRopeD', '28');
        setVal('inDbull', '2400');
        setVal('inDret', '2400');
        setVal('inT0', '15');
        setVal('inAbEmerg', '1.80');
        const spliceEn = {
          overall: document.getElementById('overallStatusCode').textContent,
          kpiSub: document.getElementById('kpiTensionSub').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          tab6: document.getElementById('dossierChecksBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        // Switch to FA RTL on the same case
        document.getElementById('btnLang').click();
        const spliceFa = {
          dir: document.documentElement.getAttribute('dir'),
          overall: document.getElementById('overallStatusCode').textContent,
          kpiSub: document.getElementById('kpiTensionSub').textContent,
          tab4: document.getElementById('validationTableBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();

        // B) Open Loop: urban12 open -> S_t=23.74 > 20 must PASS CHK-03 (no 20.0 ceiling)
        setVal('presetSelect', 'urban12', 'change');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inRopeLoop', 'open', 'change');
        const chk03OpenRow = Array.from(document.querySelectorAll('#validationTableBody tr')).find(tr => tr.textContent.includes('CHK-03'));
        const openChk03Text = chk03OpenRow ? chk03OpenRow.textContent : '';

        // C) GB §3.6.3 1.2x starting inertia in EN_GB (borderline Euler: EN PASS -> EN_GB FAIL)
        setVal('presetSelect', 'urban12', 'change');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inT0', '15');
        setVal('inMu', '0.14');
        setVal('inWrap', '180', 'change');
        setVal('inAstart', '0.45');
        setVal('inAbServ', '0.50');
        setVal('inAbEmerg', '0.65');
        setVal('inFr', '0.015');
        setVal('inDret', '2000');
        const chk04EnRow = Array.from(document.querySelectorAll('#validationTableBody tr')).find(tr => tr.textContent.includes('CHK-04'));
        const euEnText = chk04EnRow ? chk04EnRow.textContent : '';

        setVal('stdModeSelect', 'EN_GB', 'change');
        const chk04GbRow = Array.from(document.querySelectorAll('#validationTableBody tr')).find(tr => tr.textContent.includes('CHK-04'));
        const euGbText = chk04GbRow ? chk04GbRow.textContent : '';
        const t2MatrixGb = document.getElementById('tensionMatrixBody').textContent;
        const dosEnvGb = document.getElementById('dossierEnvNotesBody').textContent;

        return { spliceEn, spliceFa, openChk03Text, euEnText, euGbText, t2MatrixGb, dosEnvGb };
      })()`);

      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF08 = await cdp.eval(`({
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent,
        dosChecks: document.getElementById('dossierChecksBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('presetSelect').value = 'urban12';
        document.getElementById('presetSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
      `);

      assert.strictEqual(res.spliceEn.overall, 'FAIL [9 / 12]', res.spliceEn.overall);
      assert(res.spliceEn.kpiSub.includes('23.47') && res.spliceEn.kpiSub.includes('20.0'), res.spliceEn.kpiSub);
      assert(res.spliceEn.tab4.includes('23.47') && res.spliceEn.tab4.includes('FAIL') && res.spliceEn.tab4.includes('spliced static ceiling'), res.spliceEn.tab4);
      assert(res.spliceEn.tab6.includes('23.47') && res.spliceEn.tab6.includes('7.5.2(h)'), res.spliceEn.tab6);
      assert(res.spliceEn.dosEnv.includes('7.5.2(h)') && res.spliceEn.dosEnv.includes('5.7.2') && res.spliceEn.dosEnv.toLowerCase().includes('wrap angle'), res.spliceEn.dosEnv);

      assert.strictEqual(res.spliceFa.dir, 'rtl');
      assert.strictEqual(res.spliceFa.overall, 'FAIL [9 / 12]');
      assert(res.spliceFa.kpiSub.includes('23.47') && res.spliceFa.tab4.includes('23.47'), res.spliceFa.kpiSub);
      assert(res.spliceFa.dosEnv.includes('چندشیاره') && res.spliceFa.dosEnv.includes('زاویه پیچش'), res.spliceFa.dosEnv);

      assert(res.openChk03Text.includes('PASS') && !res.openChk03Text.includes('≤ 20.0 (stat'), res.openChk03Text);
      assert(res.euEnText.includes('PASS') && res.euEnText.includes('0.093'), res.euEnText);
      assert(res.euGbText.includes('FAIL') && res.euGbText.includes('0.102') && res.euGbText.includes('3.6.3'), res.euGbText);
      assert(res.t2MatrixGb.includes('1.2× GB §3.6.3') && res.t2MatrixGb.includes('+0.54'), res.t2MatrixGb);
      assert(res.dosEnvGb.includes('GB 19402 §3.6.3') && res.dosEnvGb.includes('1.2×'), res.dosEnvGb);
      assert(printF08.dosEnv.includes('GB 19402 §3.6.3') && printF08.dosEnv.includes('7.5.2(h)'), printF08.dosEnv);
      assert(printF08.dosChecks.includes('FAIL') && printF08.dosChecks.includes('3.6.3'), printF08.dosChecks);
    });

    // 15. F-11 + F-10 real-browser E2E: GB §3.1.5 a_start <= 0.50 FAIL, GB §5.5.3 attribution, Model Limitation >100% WARN (never FAIL), real EN/GB slope & drive requirements, FA RTL & Print
    await step('15. F-11 + F-10: GB §3.1.5 a_start <= 0.50 FAIL, GB §5.5.3 attribution, Model Limitation >100% WARN (never FAIL), real slope/drive requirements, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, v, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(v);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        const getChkRow = id => {
          const tr = Array.from(document.querySelectorAll('#validationTableBody tr')).find(r => r.textContent.includes(id));
          if (!tr) return { text: '', status: '' };
          const cells = tr.querySelectorAll('td');
          return { text: tr.textContent, status: cells.length ? cells[cells.length - 1].textContent.trim() : '' };
        };

        // A) F-11: EN_GB a_start=0.50 PASS vs 0.51 FAIL (GB 19402 §3.1.5); EN a_start=0.90 PASS & GB §5.5.3 attribution
        setVal('presetSelect', 'urban12', 'change');
        setVal('stdModeSelect', 'EN_GB', 'change');
        setVal('inDbull', '2000');
        setVal('inDret', '2000');
        setVal('inAstart', '0.50');
        const gbA50 = {
          chk08: getChkRow('CHK-08'),
          overall: document.getElementById('overallStatusCode').textContent,
          inAstartFail: document.getElementById('inAstart').classList.contains('std-fail')
        };
        setVal('inAstart', '0.51');
        const gbA51 = {
          chk08: getChkRow('CHK-08'),
          overall: document.getElementById('overallStatusCode').textContent,
          inAstartFail: document.getElementById('inAstart').classList.contains('std-fail'),
          inAstartMsg: (document.getElementById('stdMsg_inAstart') || {}).textContent || ''
        };
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inAstart', '0.90');
        const enA90 = {
          chk08: getChkRow('CHK-08'),
          overall: document.getElementById('overallStatusCode').textContent,
          inAstartFail: document.getElementById('inAstart').classList.contains('std-fail')
        };

        // B) F-10: Ultra-steep 107.9% (L=450, H=330) -> WARN (Model Limitation), NEVER FAIL; EN & EN_GB, EN & FA RTL
        setVal('inAstart', '0.25');
        setVal('inH', '330');
        const steepEn = {
          chk09: getChkRow('CHK-09'),
          inHWarn: document.getElementById('inH').classList.contains('std-warn'),
          inHFail: document.getElementById('inH').classList.contains('std-fail'),
          inHMsg: (document.getElementById('stdMsg_inH') || {}).textContent || '',
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        // Switch to EN_GB on same 107.9% + check H=500m / grade=57.7% GB §5.2.1 trigger
        setVal('stdModeSelect', 'EN_GB', 'change');
        const steepGb = {
          chk09: getChkRow('CHK-09'),
          inHWarn: document.getElementById('inH').classList.contains('std-warn'),
          inHFail: document.getElementById('inH').classList.contains('std-fail')
        };

        // Switch to FA RTL on steep EN_GB case
        document.getElementById('btnLang').click();
        const steepFa = {
          dir: document.documentElement.getAttribute('dir'),
          chk09: getChkRow('CHK-09'),
          inHMsg: (document.getElementById('stdMsg_inH') || {}).textContent || '',
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();

        // H=500m, L=1000m (grade=57.7% < 60%) in EN_GB -> CHK-09 PASS with GB §5.2.1 H>=500m aux drive + EN 12929-1 §10.1.1 recovery drive + >30% solid track
        setVal('inL', '1000');
        setVal('inH', '500');
        const h500Gb = {
          chk09: getChkRow('CHK-09'),
          inHWarn: document.getElementById('inH').classList.contains('std-warn'),
          inHFail: document.getElementById('inH').classList.contains('std-fail')
        };

        return { gbA50, gbA51, enA90, steepEn, steepGb, steepFa, h500Gb };
      })()`);

      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF1011 = await cdp.eval(`({
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent,
        dosChecks: document.getElementById('dossierChecksBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('presetSelect').value = 'urban12';
        document.getElementById('presetSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
      `);

      assert(res.gbA50.chk08.status === 'PASS' && !res.gbA50.inAstartFail, res.gbA50.chk08.text);
      assert(res.gbA51.chk08.status === 'FAIL' && res.gbA51.chk08.text.includes('3.1.5') && res.gbA51.inAstartFail, res.gbA51.chk08.text);
      assert(res.gbA51.overall.startsWith('FAIL'), res.gbA51.overall);
      assert(res.gbA51.inAstartMsg.includes('0.50'), res.gbA51.inAstartMsg);

      assert(res.enA90.chk08.status === 'PASS' && !res.enA90.inAstartFail && res.enA90.chk08.text.includes('GB 19402 §5.5.3'), res.enA90.chk08.text);
      assert(res.steepEn.chk09.status === 'WARN' && res.steepEn.chk09.text.includes('Model Limitation'), res.steepEn.chk09.text);
      assert(res.steepEn.inHWarn && !res.steepEn.inHFail && res.steepEn.inHMsg.includes('Model Limitation'), res.steepEn.inHMsg);
      assert(res.steepEn.dosEnv.includes('EN 13223') && res.steepEn.dosEnv.includes('GB 19402 §5.5.3') && res.steepEn.dosEnv.includes('Model Limitation'), res.steepEn.dosEnv);

      assert(res.steepGb.chk09.status === 'WARN' && res.steepGb.chk09.text.includes('GB 19402') && res.steepGb.chk09.text.includes('5.2.1'), res.steepGb.chk09.text);
      assert(res.steepGb.inHWarn && !res.steepGb.inHFail);

      assert.strictEqual(res.steepFa.dir, 'rtl');
      assert(res.steepFa.chk09.status === 'WARN' && res.steepFa.chk09.text.includes('محدودیت مدل') && res.steepFa.inHMsg.includes('محدودیت مدل'), res.steepFa.inHMsg);
      assert(res.steepFa.dosEnv.includes('محدودیت مدل') && res.steepFa.dosEnv.includes('EN 13223'), res.steepFa.dosEnv);

      assert(res.h500Gb.chk09.status === 'PASS' && !res.h500Gb.inHWarn && !res.h500Gb.inHFail, res.h500Gb.chk09.text);
      assert(res.h500Gb.chk09.text.includes('H=500 m') && res.h500Gb.chk09.text.includes('GB 19402') && res.h500Gb.chk09.text.includes('5.2.1') && res.h500Gb.chk09.text.includes('EN 12929-1 §10.1.1'), res.h500Gb.chk09.text);
      assert(printF1011.dosEnv.includes('EN 13223') && printF1011.dosEnv.includes('GB 19402 §5.5.3'), printF1011.dosEnv);
      assert(printF1011.dosChecks.includes('GB 19402 §5.2.1') && printF1011.dosChecks.includes('EN 13107 §11.6.1'), printF1011.dosChecks);
    });

    // 16. F-09 real-browser E2E: Applied brake torque vs Sb static hold capacity, HS power-flow eta direction, direct-on-sheave safety brake, GB §5.5.2 FAIL/PASS, FA RTL & Print
    await step('16. F-09: Applied vs static-hold brake torque, HS power-flow eta, direct-on-sheave safety brake, GB §5.5.2, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, v, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(v);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        const getChkRow = id => {
          const tr = Array.from(document.querySelectorAll('#validationTableBody tr')).find(r => r.textContent.includes(id));
          if (!tr) return { text: '', status: '' };
          const cells = tr.querySelectorAll('td');
          return { text: tr.textContent, status: cells.length ? cells[cells.length - 1].textContent.trim() : '' };
        };

        // A) Default urban12 EN: verify KPI, Table 3-2, Scenario Table, Tab 06 Calc Sheet & Section 4
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        const baseEn = {
          kpiBrake: document.getElementById('kpiBrake').textContent,
          kpiBrakeSub: document.getElementById('kpiBrakeSub').textContent,
          brakeTable: document.getElementById('brakeSpecBody').textContent,
          scenBody: document.getElementById('tab3ScenarioBody').textContent,
          calcSheet: document.getElementById('calcSheetBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        // B) Increase Sb from 1.5 to 2.4 -> static holding capacity increases (3.53 -> 5.65 kN·m), applied torque stays 11.57 kN·m
        setVal('inSb', '2.4');
        const sb24 = {
          kpiBrake: document.getElementById('kpiBrake').textContent,
          kpiBrakeSub: document.getElementById('kpiBrakeSub').textContent,
          brakeTable: document.getElementById('brakeSpecBody').textContent
        };
        setVal('inSb', '1.5');

        // C) Lower eta from 0.88 to 0.70 -> service HS braking torque DECREASES (158.1 -> 125.8 N·m)
        setVal('inEta', '0.70');
        const eta70 = {
          brakeTable: document.getElementById('brakeSpecBody').textContent
        };
        setVal('inEta', '0.88');

        // D) Switch to FA RTL on urban12 and verify Persian labels, direct-on-sheave mandate & Section 4
        document.getElementById('btnLang').click();
        const baseFa = {
          dir: document.documentElement.getAttribute('dir'),
          kpiBrake: document.getElementById('kpiBrake').textContent,
          brakeTable: document.getElementById('brakeSpecBody').textContent,
          calcSheet: document.getElementById('calcSheetBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();

        // E) Steep high-payload line where abServ=0.50 passes §5.5.1 yet 15% reduction FAILS GB §5.5.2 in EN_GB
        setVal('stdModeSelect', 'EN_GB', 'change');
        setVal('inL', '450');
        setVal('inH', '300');
        setVal('inEmptyMass', '1000');
        setVal('inCap', '50');
        setVal('inRopeQ', '1.5');
        setVal('inJrot', '0');
        setVal('inDbull', '2000');
        setVal('inDret', '2000');
        setVal('inAbServ', '0.50');
        setVal('inAbEmerg', '1.00');
        setVal('inSb', '2.5');
        const gb552Fail = {
          chk08: getChkRow('CHK-08'),
          overall: document.getElementById('overallStatusCode').textContent,
          brakeTable: document.getElementById('brakeSpecBody').textContent
        };

        // Restore urban12 EN for @media print verification
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        return { baseEn, sb24, eta70, baseFa, gb552Fail };
      })()`);

      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF09 = await cdp.eval(`({
        calcSheet: document.getElementById('calcSheetBody').textContent,
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });

      assert(res.baseEn.kpiBrake.includes('11.57 kN·m'), res.baseEn.kpiBrake);
      assert(res.baseEn.kpiBrakeSub.includes('6.96 kN·m') && res.baseEn.kpiBrakeSub.includes('3.53 kN·m'), res.baseEn.kpiBrakeSub);
      assert(res.baseEn.brakeTable.includes('6.96 kN·m') && res.baseEn.brakeTable.includes('11.57 kN·m') && res.baseEn.brakeTable.includes('3.53 kN·m'), res.baseEn.brakeTable);
      assert(res.baseEn.brakeTable.includes('158.1 N·m') && res.baseEn.brakeTable.includes('179.7 N·m'), res.baseEn.brakeTable);
      assert(res.baseEn.brakeTable.includes('Direct on Drive Sheave') && res.baseEn.brakeTable.includes('10.2.1') && res.baseEn.brakeTable.includes('5.1.4') && res.baseEn.brakeTable.includes('5.5.2'), res.baseEn.brakeTable);
      assert(!res.baseEn.brakeTable.includes('17.35 kN·m') && !res.baseEn.brakeTable.includes('526.8 N·m'), res.baseEn.brakeTable);
      assert(!res.baseEn.scenBody.includes('527 N·m') && res.baseEn.scenBody.includes('Direct Bullwheel'), res.baseEn.scenBody);
      assert(res.baseEn.calcSheet.includes('11.57 kN·m') && res.baseEn.calcSheet.includes('158.1 N·m') && res.baseEn.calcSheet.includes('Direct on Bullwheel'), res.baseEn.calcSheet);
      assert(res.baseEn.dosEnv.includes('10.2.1') && res.baseEn.dosEnv.includes('5.1.4') && res.baseEn.dosEnv.includes('5.5.2'), res.baseEn.dosEnv);

      assert(res.sb24.kpiBrake.includes('11.57 kN·m') && res.sb24.kpiBrakeSub.includes('5.65 kN·m'), res.sb24.kpiBrakeSub);
      assert(res.sb24.brakeTable.includes('5.65 kN·m') && res.sb24.brakeTable.includes('11.57 kN·m'), res.sb24.brakeTable);
      assert(res.eta70.brakeTable.includes('125.8 N·m'), `eta=0.70 must reduce service HS brake torque to 125.8 N·m: ${res.eta70.brakeTable}`);

      assert.strictEqual(res.baseFa.dir, 'rtl');
      assert(res.baseFa.kpiBrake.includes('11.57 kN·m') && res.baseFa.brakeTable.includes('فلکه محرک') && res.baseFa.dosEnv.includes('فلکه محرک'), res.baseFa.brakeTable);

      assert(res.gb552Fail.chk08.status === 'FAIL' && res.gb552Fail.chk08.text.includes('5.5.1–5.5.3') && res.gb552Fail.chk08.text.includes('−15% brake force'), res.gb552Fail.chk08.text);
      assert(res.gb552Fail.overall.startsWith('FAIL') && res.gb552Fail.brakeTable.includes('CANNOT STOP at 85%'), res.gb552Fail.brakeTable);

      assert(printF09.calcSheet.includes('11.57 kN·m') && printF09.calcSheet.includes('Direct on Bullwheel'), printF09.calcSheet);
      assert(printF09.dosEnv.includes('10.2.1') && printF09.dosEnv.includes('5.1.4') && printF09.dosEnv.includes('5.5.2'), printF09.dosEnv);
    });

    // 17. F-07 real-browser E2E: IWRC restrictions (EN/EN_GB, closed/open), catalog provenance transparency, d=30mm formula, strict JSON reject, FA RTL & Print
    await step('17. F-07: IWRC restrictions (EN/EN_GB, closed/open), provenance transparency, d=30mm formula, JSON reject, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, v, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(v);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        const getChkRow = id => {
          const tr = Array.from(document.querySelectorAll('#validationTableBody tr')).find(r => r.textContent.includes(id));
          if (!tr) return { text: '', status: '' };
          const cells = tr.querySelectorAll('td');
          return { text: tr.textContent, status: cells.length ? cells[cells.length - 1].textContent.trim() : '' };
        };

        // A) Default urban12 EN Closed FC (fix Dret=2000 & sheltered so sheaves/OOS pass -> 11/11 PASS with provisional FC provenance)
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inDret', '2000');
        setVal('inStationWindShelter', 'sheltered', 'change');
        const enClosedFc = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk03: getChkRow('CHK-03'),
          ropeBadge: document.getElementById('ropeClassBadge').textContent,
          hasRopeStdRef: !!document.getElementById('ropeStdRef'),
          hasProvHint: !!document.getElementById('hintRopeProvenance'),
          dos1: document.getElementById('dossierDesignBasisWrap').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent,
          coreFail: document.getElementById('inRopeCore').classList.contains('std-fail'),
          coreWarn: document.getElementById('inRopeCore').classList.contains('std-warn')
        };

        // B) Switch to IWRC in EN Closed Loop -> MBL=402, q=2.36, CHK-03 FAIL, overall FAIL [10 / 11], #inRopeCore std-fail
        setVal('inRopeCore', 'IWRC', 'change');
        const enClosedIwrc = {
          mbl: document.getElementById('inMBL').value,
          q: document.getElementById('inRopeQ').value,
          overall: document.getElementById('overallStatusCode').textContent,
          chk03: getChkRow('CHK-03'),
          coreFail: document.getElementById('inRopeCore').classList.contains('std-fail'),
          coreMsg: (document.getElementById('stdMsg_inRopeCore') || { textContent: '' }).textContent,
          kpiSub: document.getElementById('kpiTensionSub').textContent,
          dos1: document.getElementById('dossierDesignBasisWrap').textContent
        };

        // C) Switch to Open Loop in EN with IWRC (configure valid open-loop wrap/mu/abEmerg/emptyMass so only CHK-03 warns) -> CHK-03 WARN (conditional Table 3 & Table 4), overall WARN [9 / 10], #inRopeCore std-warn
        setVal('inRopeLoop', 'open', 'change');
        setVal('inWrap', '360', 'change');
        setVal('inMu', '0.28');
        setVal('inAbEmerg', '0.80');
        setVal('inEmptyMass', '3600');
        const enOpenIwrc = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk03: getChkRow('CHK-03'),
          coreFail: document.getElementById('inRopeCore').classList.contains('std-fail'),
          coreWarn: document.getElementById('inRopeCore').classList.contains('std-warn'),
          coreMsg: (document.getElementById('stdMsg_inRopeCore') || { textContent: '' }).textContent,
          kpiSub: document.getElementById('kpiTensionSub').textContent
        };

        // D) Switch to EN_GB in Open Loop with IWRC -> CHK-03 FAIL per GB 19402 §4.1.2, overall FAIL
        setVal('stdModeSelect', 'EN_GB', 'change');
        const gbOpenIwrc = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk03: getChkRow('CHK-03'),
          coreFail: document.getElementById('inRopeCore').classList.contains('std-fail'),
          coreMsg: (document.getElementById('stdMsg_inRopeCore') || { textContent: '' }).textContent
        };

        // E) Switch to Closed Loop in EN_GB with IWRC -> restore urban12 closed-loop baseline (Dret=2000), still FAIL [10 / 11] citing GB 19402 §4.1.2
        setVal('inRopeLoop', 'closed', 'change');
        setVal('inDret', '2000');
        const gbClosedIwrc = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk03: getChkRow('CHK-03'),
          coreFail: document.getElementById('inRopeCore').classList.contains('std-fail')
        };

        // F) Select IWRC d=30 mm -> MBL=628, q=3.68, Tab 06 discloses formula (not a Table 9 row)
        setVal('inRopeCatalog', '30', 'change');
        const iwrc30 = {
          d: document.getElementById('inRopeD').value,
          mbl: document.getElementById('inMBL').value,
          q: document.getElementById('inRopeQ').value,
          dos1: document.getElementById('dossierDesignBasisWrap').textContent
        };

        // G) Switch to FA RTL on EN Open Loop IWRC -> verify Persian conditional notice & provenance
        setVal('stdModeSelect', 'EN', 'change');
        setVal('inRopeCatalog', '24', 'change');
        setVal('inRopeLoop', 'open', 'change');
        document.getElementById('btnLang').click();
        const faOpenIwrc = {
          dir: document.documentElement.getAttribute('dir'),
          chk03: getChkRow('CHK-03'),
          coreWarn: document.getElementById('inRopeCore').classList.contains('std-warn'),
          coreMsg: (document.getElementById('stdMsg_inRopeCore') || { textContent: '' }).textContent,
          dos1: document.getElementById('dossierDesignBasisWrap').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();

        return { enClosedFc, enClosedIwrc, enOpenIwrc, gbOpenIwrc, gbClosedIwrc, iwrc30, faOpenIwrc };
      })()`);

      // H) Real FileReader upload of inconsistent JSON (ropeCatalog='24' with IWRC 402/2.36 under FC) must be rejected atomically!
      const badRopeJson = JSON.stringify({
        preset: 'custom',
        ropeCore: 'FC',
        ropeCatalog: '24',
        customPaxUp: 12,
        customPaxDown: 0,
        inputs: {
          stdMode: 'EN', L: 450, H: 120, cap: 12, emptyMass: 2800, v: 4.0, paxMass: 75,
          loadMode: 'asym', paxUp: 12, paxDown: 0, ropeCore: 'FC', d: 24, mbl: 402, q: 2.36,
          ropeLoop: 'closed', Dbull: 2000, Dret: 2000, T0: 30, wrap: 180, mu: 0.22,
          Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5, aStart: 0.25, abServ: 0.50, abEmerg: 1.00,
          fr: 0.010, froller: 0.025, windArea: 10.0, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60,
          iceEnabled: false, snowEnabled: false, roofArea: 10.0, Jrot: 850
        }
      });
      const jsonReject = await cdp.eval(`new Promise(resolve => {
        const beforeLoop = document.getElementById('inRopeLoop').value;
        const beforeCore = document.getElementById('inRopeCore').value;
        const fi = document.getElementById('jsonFileInput');
        const dt = new DataTransfer();
        dt.items.add(new File([${JSON.stringify(badRopeJson)}], 'bad_rope.json', { type: 'application/json' }));
        fi.files = dt.files;
        fi.dispatchEvent(new Event('change', { bubbles: true }));
        setTimeout(() => {
          resolve({
            notice: document.getElementById('globalNoticeMsg').textContent,
            afterLoop: document.getElementById('inRopeLoop').value,
            afterCore: document.getElementById('inRopeCore').value,
            beforeLoop, beforeCore
          });
        }, 120);
      })`);

      // I) @media print verification (EN Open Loop IWRC still active -> provenance & Table 3/4 conditions visible in print!)
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF07 = await cdp.eval(`({
        dos1: document.getElementById('dossierDesignBasisWrap').textContent,
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent,
        dosChecks: document.getElementById('dossierChecksBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });

      // Restore urban12 EN
      await cdp.eval(`
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('presetSelect').value = 'urban12';
        document.getElementById('presetSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
      `);

      assert.strictEqual(res.enClosedFc.overall, 'PASS [11 / 11]', res.enClosedFc.overall);
      assert.strictEqual(res.enClosedFc.chk03.status, 'PASS');
      assert(!res.enClosedFc.coreFail && !res.enClosedFc.coreWarn);
      assert.strictEqual(res.enClosedFc.ropeBadge, '6×36 · 1960 MPa');
      assert.strictEqual(res.enClosedFc.hasRopeStdRef, false);
      assert.strictEqual(res.enClosedFc.hasProvHint, false);
      assert(!res.enClosedFc.dos1.includes('Standard Table:'), res.enClosedFc.dos1);
      assert(res.enClosedFc.dos1.includes('Provisional Reference Table') && res.enClosedFc.dosEnv.includes('12385-8') && res.enClosedFc.dosEnv.includes('12385-4'));

      assert.strictEqual(res.enClosedIwrc.mbl, '402');
      assert.strictEqual(res.enClosedIwrc.q, '2.36');
      assert.strictEqual(res.enClosedIwrc.chk03.status, 'FAIL');
      assert.strictEqual(res.enClosedIwrc.overall, 'FAIL [10 / 11]', res.enClosedIwrc.overall);
      assert(res.enClosedIwrc.coreFail && res.enClosedIwrc.coreMsg.includes('12385-8'), res.enClosedIwrc.coreMsg);
      assert(res.enClosedIwrc.kpiSub.includes('IWRC prohibited'), res.enClosedIwrc.kpiSub);
      assert(res.enClosedIwrc.dos1.includes('General-Lifting Reference Table'), res.enClosedIwrc.dos1);

      assert.strictEqual(res.enOpenIwrc.chk03.status, 'WARN');
      assert.strictEqual(res.enOpenIwrc.overall, 'WARN [9 / 10]', res.enOpenIwrc.overall);
      assert(!res.enOpenIwrc.coreFail && res.enOpenIwrc.coreWarn && res.enOpenIwrc.coreMsg.includes('Table 4'), res.enOpenIwrc.coreMsg);
      assert(res.enOpenIwrc.kpiSub.includes('IWRC end-fixed cond.'), res.enOpenIwrc.kpiSub);

      assert.strictEqual(res.gbOpenIwrc.chk03.status, 'FAIL');
      assert(res.gbOpenIwrc.overall.startsWith('FAIL ['), res.gbOpenIwrc.overall);
      assert(res.gbOpenIwrc.coreFail && res.gbOpenIwrc.coreMsg.includes('4.1.2'), res.gbOpenIwrc.coreMsg);

      assert.strictEqual(res.gbClosedIwrc.chk03.status, 'FAIL');
      assert.strictEqual(res.gbClosedIwrc.overall, 'FAIL [10 / 11]', res.gbClosedIwrc.overall);
      assert(res.gbClosedIwrc.coreFail);

      assert.strictEqual(res.iwrc30.d, '30');
      assert.strictEqual(res.iwrc30.mbl, '628');
      assert.strictEqual(res.iwrc30.q, '3.68');
      assert(res.iwrc30.dos1.includes('not a Table 9 row'), res.iwrc30.dos1);

      assert.strictEqual(res.faOpenIwrc.dir, 'rtl');
      assert.strictEqual(res.faOpenIwrc.chk03.status, 'WARN');
      assert(res.faOpenIwrc.coreWarn && res.faOpenIwrc.coreMsg.includes('Table 4') && res.faOpenIwrc.dos1.includes('جدول مرجع بالابری عمومی'), res.faOpenIwrc.dos1);
      assert(res.faOpenIwrc.dosEnv.includes('12385-8') && res.faOpenIwrc.dosEnv.includes('4.1.2'));

      assert(jsonReject.notice.includes('ropeCatalog=24') && jsonReject.afterLoop === jsonReject.beforeLoop && jsonReject.afterCore === jsonReject.beforeCore, jsonReject.notice);

      assert(printF07.dos1.includes('General-Lifting Reference Table') && printF07.dos1.includes('Table 4'), printF07.dos1);
      assert(printF07.dosEnv.includes('12385-8') && printF07.dosEnv.includes('12385-4') && printF07.dosEnv.includes('4.1.2'), printF07.dosEnv);
      assert(printF07.dosChecks.includes('Table 3') && printF07.dosChecks.includes('Table 4'), printF07.dosChecks);
    });

    // 18. F-12 real-browser E2E: Out-of-service overturning (CHK-12), explicit station shelter, operating wind/ice isolation, legacy JSON warning, FA RTL & @media print
    await step('18. F-12: Out-of-service overturning (CHK-12), station shelter toggle, operating wind/ice isolation, legacy JSON default warning, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, v, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(v);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        const getChkRow = id => {
          const tr = Array.from(document.querySelectorAll('#validationTableBody tr')).find(r => r.textContent.includes(id));
          if (!tr) return { text: '', status: '' };
          const cells = tr.querySelectorAll('td');
          return { text: tr.textContent, status: cells.length ? cells[cells.length - 1].textContent.trim() : '' };
        };

        // A) Default urban12 EN (unsheltered): CHK-11 PASS (3.96), CHK-12 FAIL (0.82 < 1.40), overall FAIL [10 / 12]
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        const defaultUnshelEn = {
          shelter: document.getElementById('inStationWindShelter').value,
          hint: document.getElementById('hintStationShelter').textContent,
          overall: document.getElementById('overallStatusCode').textContent,
          chk11: getChkRow('CHK-11'),
          chk12: getChkRow('CHK-12')
        };

        // B) EN_GB (unsheltered): CHK-12 displays BOTH EN 0.82 & GB 1.14 and stays FAIL
        setVal('stdModeSelect', 'EN_GB', 'change');
        const unshelGb = {
          hint: document.getElementById('hintStationShelter').textContent,
          chk11: getChkRow('CHK-11'),
          chk12: getChkRow('CHK-12')
        };

        // C) Toggle Ice ON & windQ=0.40 -> CHK-11 updates with operating C1 combo; CHK-12 stays identical (0.82 EN | 1.14 GB) with NO C1/C2 combo
        setVal('inWindQ', '0.40');
        document.getElementById('inIceEnabled').checked = true;
        document.getElementById('inIceEnabled').dispatchEvent(new Event('change', { bubbles: true }));
        const isoIce = {
          chk11: getChkRow('CHK-11'),
          chk12: getChkRow('CHK-12')
        };

        // D) Sheltered station + Dret=2000 + EN -> CHK-12 becomes N/A with EN §9.1 / GB Table 7 basis, overall PASS [11 / 11]
        setVal('stdModeSelect', 'EN', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inDret', '2000');
        setVal('inStationWindShelter', 'sheltered', 'change');
        const shelteredPass = {
          overall: document.getElementById('overallStatusCode').textContent,
          hint: document.getElementById('hintStationShelter').textContent,
          chk11: getChkRow('CHK-11'),
          chk12: getChkRow('CHK-12'),
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        // E) Heavy unsheltered carriage (emptyMass=6000, trackGauge=2.0, windArea=8.0, windHeight=1.4, Dret=2000) -> PASS [12 / 12]
        setVal('inStationWindShelter', 'unsheltered', 'change');
        setVal('inEmptyMass', '6000');
        setVal('inTrackGauge', '2.000');
        setVal('inWindArea', '8.0');
        setVal('inWindHeight', '1.40');
        const heavyUnshelPass = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk11: getChkRow('CHK-11'),
          chk12: getChkRow('CHK-12')
        };

        // F) Switch to FA RTL on unsheltered urban12 -> verify Persian labels & CHK-12
        document.getElementById('btnResetPreset').click();
        document.getElementById('btnLang').click();
        const faUnshel = {
          dir: document.documentElement.getAttribute('dir'),
          chk12: getChkRow('CHK-12'),
          hint: document.getElementById('hintStationShelter').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };
        document.getElementById('btnLang').click();

        // Prepare sheltered PASS [11 / 11] state right before legacy JSON upload to prove legacy JSON does NOT preserve old PASS!
        setVal('inDret', '2000');
        setVal('inStationWindShelter', 'sheltered', 'change');
        const preLegacyOverall = document.getElementById('overallStatusCode').textContent;

        return { defaultUnshelEn, unshelGb, isoIce, shelteredPass, heavyUnshelPass, faUnshel, preLegacyOverall };
      })()`);

      // G) Real FileReader upload of legacy JSON lacking stationWindShelter -> defaults to unsheltered, FAIL [11 / 12], visible warn notice
      const legacyJson = JSON.stringify({
        preset: 'custom',
        ropeCore: 'FC',
        ropeCatalog: '24',
        customPaxUp: 12,
        customPaxDown: 0,
        inputs: {
          stdMode: 'EN', L: 450, H: 120, cap: 12, emptyMass: 2800, v: 4.0, paxMass: 75,
          loadMode: 'asym', paxUp: 12, paxDown: 0, ropeCore: 'FC', d: 24, mbl: 384, q: 2.07,
          ropeLoop: 'closed', Dbull: 2000, Dret: 2000, T0: 30, wrap: 180, mu: 0.22,
          Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5, aStart: 0.25, abServ: 0.50, abEmerg: 1.00,
          fr: 0.010, froller: 0.025, windArea: 10.0, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60,
          iceEnabled: false, snowEnabled: false, roofArea: 10.0, Jrot: 850
        }
      });
      const legacyUpload = await cdp.eval(`new Promise(resolve => {
        const fi = document.getElementById('jsonFileInput');
        const dt = new DataTransfer();
        dt.items.add(new File([${JSON.stringify(legacyJson)}], 'legacy_no_shelter.json', { type: 'application/json' }));
        fi.files = dt.files;
        fi.dispatchEvent(new Event('change', { bubbles: true }));
        setTimeout(() => {
          resolve({
            shelter: document.getElementById('inStationWindShelter').value,
            overall: document.getElementById('overallStatusCode').textContent,
            noticeWarn: document.getElementById('globalNoticeBanner').classList.contains('warn'),
            noticeMsg: document.getElementById('globalNoticeMsg').textContent
          });
        }, 120);
      })`);

      // H) @media print check on loaded unsheltered state
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF12 = await cdp.eval(`({
        dosChecks: document.getElementById('dossierChecksBody').textContent,
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent,
        calcSheet: document.getElementById('calcSheetBody').textContent
      })`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });

      // Restore urban12 EN
      await cdp.eval(`
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('presetSelect').value = 'urban12';
        document.getElementById('presetSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
      `);

      assert.strictEqual(res.defaultUnshelEn.shelter, 'unsheltered');
      assert.strictEqual(res.defaultUnshelEn.overall, 'FAIL [10 / 12]');
      assert.strictEqual(res.defaultUnshelEn.chk11.status, 'PASS');
      assert.strictEqual(res.defaultUnshelEn.chk12.status, 'FAIL');
      assert(res.defaultUnshelEn.chk12.text.includes('0.82') && res.defaultUnshelEn.chk12.text.includes('1.40'), res.defaultUnshelEn.chk12.text);
      assert(res.defaultUnshelEn.hint.includes('0.82') && res.defaultUnshelEn.hint.includes('1.40'), res.defaultUnshelEn.hint);

      assert.strictEqual(res.unshelGb.chk11.status, 'PASS');
      assert.strictEqual(res.unshelGb.chk12.status, 'FAIL');
      assert(res.unshelGb.chk12.text.includes('0.82') && res.unshelGb.chk12.text.includes('1.14'), res.unshelGb.chk12.text);

      assert(res.isoIce.chk11.text.includes('C1') && res.isoIce.chk11.text.includes('2.28'), res.isoIce.chk11.text);
      assert(res.isoIce.chk12.text.includes('0.82') && res.isoIce.chk12.text.includes('1.14') && !/\bC[12]\b/.test(res.isoIce.chk12.text), res.isoIce.chk12.text);

      assert.strictEqual(res.shelteredPass.overall, 'PASS [11 / 11]');
      assert.strictEqual(res.shelteredPass.chk11.status, 'PASS');
      assert.strictEqual(res.shelteredPass.chk12.status, 'N/A');
      assert(res.shelteredPass.chk12.text.includes('9.1') && res.shelteredPass.chk12.text.includes('Wind-sheltered'), res.shelteredPass.chk12.text);
      assert(res.shelteredPass.dosEnv.includes('9.1') && res.shelteredPass.dosEnv.includes('Table 7'), res.shelteredPass.dosEnv);

      assert.strictEqual(res.heavyUnshelPass.overall, 'PASS [12 / 12]');
      assert.strictEqual(res.heavyUnshelPass.chk11.status, 'PASS');
      assert.strictEqual(res.heavyUnshelPass.chk12.status, 'PASS');
      assert(res.heavyUnshelPass.chk12.text.includes('3.52'), res.heavyUnshelPass.chk12.text);

      assert.strictEqual(res.faUnshel.dir, 'rtl');
      assert.strictEqual(res.faUnshel.chk12.status, 'FAIL');
      assert(res.faUnshel.chk12.text.includes('خارج از بهره‌برداری') && res.faUnshel.chk12.text.includes('0.82'), res.faUnshel.chk12.text);
      assert(res.faUnshel.dosEnv.includes('خارج از بهره‌برداری') && res.faUnshel.dosEnv.includes('1.20'), res.faUnshel.dosEnv);

      assert.strictEqual(res.preLegacyOverall, 'PASS [11 / 11]');
      assert.strictEqual(legacyUpload.shelter, 'unsheltered');
      assert.strictEqual(legacyUpload.overall, 'FAIL [11 / 12]');
      assert.strictEqual(legacyUpload.noticeWarn, true);
      assert(legacyUpload.noticeMsg.includes('stationWindShelter') && legacyUpload.noticeMsg.includes('unsheltered'), legacyUpload.noticeMsg);

      assert(printF12.dosChecks.includes('CHK-12') && printF12.dosChecks.includes('0.82'), printF12.dosChecks);
      assert(printF12.dosEnv.includes('1.20') && printF12.dosEnv.includes('1.40'), printF12.dosEnv);
      assert(printF12.calcSheet.includes('0.82'), printF12.calcSheet);
    });

    // 19. F-13 real-browser E2E: Step-mismatched JSON atomic reject (NO red INVALID + green OK), projectNote/Lugano load, inactive-field round-trip & conflict rejection
    await step('19. F-13: Real browser stepMismatch atomic reject, projectNote/Lugano load, dirty inactive-field round-trip, conflict rejection & FA RTL', async () => {
      const luganoPath = path.join(REPO_ROOT, 'case_studies', 'lugano_100ful', 'Lugano_100FUL_Config.json');
      const luganoRaw = fs.existsSync(luganoPath) ? fs.readFileSync(luganoPath, 'utf8') : null;

      const res = await cdp.eval(`(async () => {
        const uploadText = async (raw, fname = 'cfg.json') => {
          const dt = new DataTransfer();
          dt.items.add(new File([raw], fname, { type: 'application/json' }));
          const inp = document.getElementById('jsonFileInput');
          inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          await new Promise(r => setTimeout(r, 120));
        };
        const setVal = (id, v, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(v);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };

        // Reset clean urban12 EN
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        const baselineL = document.getElementById('inL').value;
        const baselineGauge = document.getElementById('inTrackGauge').value;
        const baselinePower = document.getElementById('kpiPower').textContent;

        // A) Step-mismatched JSON (trackGauge=1.0585, step=0.001; L=600) -> MUST reject atomically BEFORE DOM mutation!
        //    No has-invalid-inputs, no wiped KPIs, NO green pass notice, L stays 450 & trackGauge stays 1.435!
        const stepBad = {
          preset: 'custom', ropeCore: 'FC', ropeCatalog: '24', customPaxUp: 12, customPaxDown: 0,
          inputs: {
            stdMode: 'EN', L: 600, H: 120, cap: 12, emptyMass: 2800, v: 4.0, paxMass: 75,
            loadMode: 'asym', paxUp: 12, paxDown: 0, customPaxUp: 12, customPaxDown: 0,
            ropeCore: 'FC', d: 24, mbl: 384, q: 2.07, ropeLoop: 'closed', Dbull: 2000, Dret: 1600,
            T0: 30, wrap: 180, mu: 0.22, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
            aStart: 0.25, abServ: 0.50, abEmerg: 1.00, wheelType: 'steel', fr: 0.01, froller: 0.025, sheaveBearing: 'roller',
            windArea: 10, windQ: 0.25, trackGauge: 1.0585, windHeight: 1.60, stationWindShelter: 'unsheltered',
            iceEnabled: false, snowEnabled: false, roofArea: 10, Jrot: 850
          }
        };
        await uploadText(JSON.stringify(stepBad), 'step_bad.json');
        const afterStepBad = {
          L: document.getElementById('inL').value,
          gauge: document.getElementById('inTrackGauge').value,
          power: document.getElementById('kpiPower').textContent,
          hasInvalid: document.body.classList.contains('has-invalid-inputs'),
          noticePass: document.getElementById('globalNoticeBanner').classList.contains('pass'),
          noticeFail: document.getElementById('globalNoticeBanner').classList.contains('fail'),
          noticeMsg: document.getElementById('globalNoticeMsg').textContent
        };

        // B) Conflict JSON (loadMode='asym' with paxUp=3, paxDown=7; AND customPaxUp=15 > cap=12) -> atomic reject with field names
        const conflictPayload = JSON.parse(JSON.stringify(stepBad));
        conflictPayload.inputs.trackGauge = 1.435;
        conflictPayload.inputs.paxUp = 3;
        conflictPayload.inputs.paxDown = 7;
        conflictPayload.customPaxUp = 15;
        conflictPayload.inputs.customPaxUp = 15;
        await uploadText(JSON.stringify(conflictPayload), 'conflict.json');
        const afterConflict = {
          L: document.getElementById('inL').value,
          hasInvalid: document.body.classList.contains('has-invalid-inputs'),
          noticeFail: document.getElementById('globalNoticeBanner').classList.contains('fail'),
          noticeMsg: document.getElementById('globalNoticeMsg').textContent
        };

        // C) Harmless projectNote JSON (and real Lugano JSON if present in workspace) loads cleanly with real HTML5 checkValidity() passing
        const notePayload = JSON.parse(JSON.stringify(stepBad));
        notePayload.inputs.trackGauge = 1.435;
        notePayload.inputs.L = 520;
        notePayload.projectNote = 'Real-browser E2E metadata note';
        await uploadText(JSON.stringify(notePayload), 'with_note.json');
        const afterNote = {
          L: document.getElementById('inL').value,
          hasInvalid: document.body.classList.contains('has-invalid-inputs'),
          noticePass: document.getElementById('globalNoticeBanner').classList.contains('pass'),
          allValidHtml5: Array.from(document.querySelectorAll('input[type="number"]')).every(el => el.disabled || el.checkValidity())
        };

        let afterLugano = null;
        const luganoRaw = ${JSON.stringify(luganoRaw)};
        if (luganoRaw) {
          await uploadText(luganoRaw, 'Lugano_100FUL_Config.json');
          afterLugano = {
            L: document.getElementById('inL').value,
            gauge: document.getElementById('inTrackGauge').value,
            cap: document.getElementById('inCap').value,
            loop: document.getElementById('inRopeLoop').value,
            hasInvalid: document.body.classList.contains('has-invalid-inputs'),
            noticePass: document.getElementById('globalNoticeBanner').classList.contains('pass'),
            noticeWarn: document.getElementById('globalNoticeBanner').classList.contains('warn'),
            noticeMsg: document.getElementById('globalNoticeMsg').textContent,
            allValidHtml5: Array.from(document.querySelectorAll('input[type="number"]')).every(el => el.disabled || el.checkValidity())
          };
        }

        // D) Dirty disabled/inactive fields -> intercept Save JSON Blob -> reload into scrambled DOM -> clean pass, no stale values!
        let capturedBlobText = null;
        const origCreate = URL.createObjectURL;
        const origClick = HTMLAnchorElement.prototype.click;
        URL.createObjectURL = blob => {
          blob.text().then(t => { capturedBlobText = t; });
          return 'blob:captured';
        };
        HTMLAnchorElement.prototype.click = function () {};
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inDret', '200');
        setVal('inT0', '-5');
        setVal('inRopeLoop', 'open', 'change');
        setVal('inRoofArea', '0.5');
        setVal('inPaxUp', '200');
        document.getElementById('btnSaveJson').click();
        await new Promise(r => setTimeout(r, 80));
        URL.createObjectURL = origCreate;
        HTMLAnchorElement.prototype.click = origClick;

        // Scramble DOM with mountain12
        setVal('presetSelect', 'mountain12', 'change');
        document.getElementById('btnResetPreset').click();
        if (capturedBlobText) {
          await uploadText(capturedBlobText, 'saved_dirty_inactive.json');
        }
        const afterDirtyReload = {
          savedOk: Boolean(capturedBlobText),
          loop: document.getElementById('inRopeLoop').value,
          Dret: document.getElementById('inDret').value,
          T0: document.getElementById('inT0').value,
          roofArea: document.getElementById('inRoofArea').value,
          paxUp: document.getElementById('inPaxUp').value,
          hasInvalid: document.body.classList.contains('has-invalid-inputs'),
          noticePass: document.getElementById('globalNoticeBanner').classList.contains('pass')
        };

        // E) FA RTL conflict message check
        document.getElementById('btnLang').click();
        await uploadText(JSON.stringify(stepBad), 'step_bad_fa.json');
        const faStepBad = {
          dir: document.documentElement.getAttribute('dir'),
          noticeFail: document.getElementById('globalNoticeBanner').classList.contains('fail'),
          noticeMsg: document.getElementById('globalNoticeMsg').textContent
        };
        document.getElementById('btnLang').click();

        // Restore defaults
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();

        return { baselineL, baselineGauge, baselinePower, afterStepBad, afterConflict, afterNote, afterLugano, afterDirtyReload, faStepBad };
      })()`);

      assert.strictEqual(res.afterStepBad.L, res.baselineL, 'Step-bad JSON MUST NOT mutate L');
      assert.strictEqual(res.afterStepBad.gauge, res.baselineGauge, 'Step-bad JSON MUST NOT mutate trackGauge');
      assert.strictEqual(res.afterStepBad.power, res.baselinePower, 'Step-bad JSON MUST NOT wipe KPIs');
      assert.strictEqual(res.afterStepBad.hasInvalid, false, 'Step-bad JSON MUST NOT leave UI in has-invalid-inputs');
      assert.strictEqual(res.afterStepBad.noticePass, false, 'Step-bad JSON MUST NOT display green pass notice');
      assert.strictEqual(res.afterStepBad.noticeFail, true, 'Step-bad JSON must display fail notice');
      assert(res.afterStepBad.noticeMsg.includes('b_g') && res.afterStepBad.noticeMsg.includes('0.001'), res.afterStepBad.noticeMsg);

      assert.strictEqual(res.afterConflict.L, res.baselineL, 'Conflict JSON MUST NOT mutate L');
      assert.strictEqual(res.afterConflict.hasInvalid, false);
      assert.strictEqual(res.afterConflict.noticeFail, true);
      assert(res.afterConflict.noticeMsg.includes('paxUp') && res.afterConflict.noticeMsg.includes('customPaxUp'), res.afterConflict.noticeMsg);

      assert.strictEqual(res.afterNote.L, '520');
      assert.strictEqual(res.afterNote.hasInvalid, false);
      assert.strictEqual(res.afterNote.noticePass, true);
      assert.strictEqual(res.afterNote.allValidHtml5, true);

      if (res.afterLugano) {
        assert.strictEqual(res.afterLugano.L, '203.8');
        assert.strictEqual(res.afterLugano.gauge, '1.058');
        assert.strictEqual(res.afterLugano.cap, '100');
        assert.strictEqual(res.afterLugano.loop, 'open');
        assert.strictEqual(res.afterLugano.hasInvalid, false);
        assert.strictEqual(res.afterLugano.noticePass, true);
        assert.strictEqual(res.afterLugano.allValidHtml5, true);
      }

      assert.strictEqual(res.afterDirtyReload.savedOk, true);
      assert.strictEqual(res.afterDirtyReload.loop, 'open');
      assert.strictEqual(res.afterDirtyReload.Dret, '2000');
      assert.strictEqual(res.afterDirtyReload.T0, '0');
      assert.strictEqual(res.afterDirtyReload.roofArea, '10');
      assert.strictEqual(res.afterDirtyReload.paxUp, '');
      assert.strictEqual(res.afterDirtyReload.hasInvalid, false);
      assert.strictEqual(res.afterDirtyReload.noticePass, true);

      assert.strictEqual(res.faStepBad.dir, 'rtl');
      assert.strictEqual(res.faStepBad.noticeFail, true);
      assert(res.faStepBad.noticeMsg.includes('b_g') && res.faStepBad.noticeMsg.includes('0.001'), res.faStepBad.noticeMsg);
    });

    // 20. F-14 + F-16 Real browser verification: separate normal/emergency slack, truthful CHK-04/05, complete Table 2-1 governing badges & T_hi/T_lo ratio header
    await step('20. F-14 + F-16: Real browser separate normal/emergency slack, gentle-slope hidden governing regimes, separate badges & T_hi/T_lo header (EN & FA)', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        const ensureLang = want => {
          if (document.documentElement.lang !== want) document.getElementById('btnLang').click();
        };
        const getChkRow = id => {
          const row = Array.from(document.querySelectorAll('#validationTableBody tr')).find(tr => tr.cells[0] && tr.cells[0].textContent.trim() === id);
          return row ? { status: row.cells[6].textContent.trim(), actual: row.cells[3].textContent.trim(), desc: row.cells[1].textContent.trim() } : null;
        };

        // A) F-14 Audit Repro in EN: L=500, H=25, T0=3, abServ=0.5, abEmerg=2.0, mu=0.35, wrap=360
        ensureLang('en');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inL', 500); setVal('inH', 25); setVal('inT0', 3);
        setVal('inAbServ', 0.5); setVal('inAbEmerg', 2.0);
        setVal('inMu', 0.35); setVal('inWrap', 360, 'change');
        const f14En = {
          chk04: getChkRow('CHK-04'),
          chk05: getChkRow('CHK-05'),
          slackVisible: document.getElementById('slackAlertBanner').classList.contains('visible'),
          slackText: document.getElementById('slackAlertText').textContent,
          sbSlack: document.getElementById('sbSlackInfo').textContent,
          calcHtml: document.getElementById('calcSheetBody').textContent
        };

        // B) F-16 Audit Repro in EN: L=500, H=25, T0=15, abEmerg=1.5
        document.getElementById('btnResetPreset').click();
        setVal('inL', 500); setVal('inH', 25); setVal('inT0', 15); setVal('inAbEmerg', 1.5);
        const ratioThEn = document.querySelector('#tab-2 thead th[data-i18n-html="thRatio"]').textContent.trim();
        const rowsEn = Array.from(document.querySelectorAll('#tensionMatrixBody tr')).map(tr => ({
          name: tr.cells[0].textContent.trim(),
          T1: tr.cells[2].textContent.trim(),
          T2: tr.cells[3].textContent.trim(),
          ratio: tr.cells[4].textContent.trim(),
          mu: tr.cells[5].textContent.trim(),
          tags: Array.from(tr.querySelectorAll('.gov-tag')).map(el => el.textContent.trim())
        }));
        const chk05F16En = getChkRow('CHK-05');

        // C) F-16 in FA (RTL) + Custom 0/12 where T1 < T2 shows ratio > 1 under truthful T_hi/T_lo header
        ensureLang('fa');
        const ratioThFa = document.querySelector('#tab-2 thead th[data-i18n-html="thRatio"]').textContent.trim();
        const rowsFa = Array.from(document.querySelectorAll('#tensionMatrixBody tr')).map(tr => ({
          name: tr.cells[0].textContent.trim(),
          mu: tr.cells[5].textContent.trim(),
          tags: Array.from(tr.querySelectorAll('.gov-tag')).map(el => el.textContent.trim())
        }));
        const dirFa = document.documentElement.dir;

        // Restore EN defaults
        ensureLang('en');
        document.getElementById('btnResetPreset').click();
        return { f14En, ratioThEn, rowsEn, chk05F16En, ratioThFa, rowsFa, dirFa };
      })()`);

      // Verify F-14 in real browser
      assert.strictEqual(res.f14En.chk04.status, 'PASS', `F-14 CHK-04 must PASS, got ${JSON.stringify(res.f14En.chk04)}`);
      assert(res.f14En.chk04.actual.includes('0.119'), `F-14 CHK-04 actual must show 0.119: ${res.f14En.chk04.actual}`);
      assert.strictEqual(res.f14En.chk05.status, 'FAIL', `F-14 CHK-05 must FAIL, got ${JSON.stringify(res.f14En.chk05)}`);
      assert(res.f14En.chk05.actual.includes('SLACK'), `F-14 CHK-05 actual must show SLACK: ${res.f14En.chk05.actual}`);
      assert.strictEqual(res.f14En.slackVisible, true);
      assert(res.f14En.slackText.includes('Emergency braking only') && res.f14En.slackText.includes('3.39') && res.f14En.slackText.includes('-3.52'), res.f14En.slackText);
      assert(res.f14En.sbSlack.includes('Emergency only') && res.f14En.sbSlack.includes('3.39') && res.f14En.sbSlack.includes('-3.52'), res.f14En.sbSlack);
      assert(res.f14En.calcHtml.includes('0.119') && !res.f14En.calcHtml.includes('9.990'), 'Dossier must show 0.119 and SLACK (not 9.990)');

      // Verify F-16 in real browser (EN & FA)
      assert(res.ratioThEn.includes('Thi/Tlo') && !res.ratioThEn.includes('T1/T2'), `EN ratio header: "${res.ratioThEn}"`);
      assert(res.ratioThFa.includes('Thi/Tlo') && !res.ratioThFa.includes('T1/T2'), `FA ratio header: "${res.ratioThFa}"`);
      assert.strictEqual(res.dirFa, 'rtl');
      assert(res.rowsEn.length >= 8, `Expected >= 8 rows, got ${res.rowsEn.length}`);
      assert.strictEqual(res.chk05F16En.status, 'FAIL');
      assert(res.chk05F16En.actual.includes('0.249'), res.chk05F16En.actual);
      assert(res.rowsEn.some(r => r.mu === '0.249' && r.tags.some(t => t.includes('erf,emg'))), `Expected emergSym row with 0.249 & erf,emg badge: ${JSON.stringify(res.rowsEn)}`);
      assert(res.rowsEn.some(r => (r.T1 === '10.88' || r.T2 === '10.88') && r.tags.some(t => t.includes('Tmin'))), `Expected emergAsc row with 10.88 & Tmin badge: ${JSON.stringify(res.rowsEn)}`);
      assert(res.rowsEn.some(r => (r.T1 === '23.76' || r.T2 === '23.76') && r.tags.some(t => t.includes('Tmax'))), `Expected emergDown row with 23.76 & Tmax badge: ${JSON.stringify(res.rowsEn)}`);
      assert(res.rowsEn.some(r => r.mu === '0.071' && r.tags.some(t => t.includes('erf,norm'))), `Expected start row with 0.071 & erf,norm badge: ${JSON.stringify(res.rowsEn)}`);
      assert(res.rowsFa.some(r => r.mu === '0.249' && r.tags.some(t => t.includes('حاکم') && t.includes('erf,emg'))), `FA rows must carry separate governing badges: ${JSON.stringify(res.rowsFa)}`);
    });

    // 21. F-15 Real Browser Verification: Wheel Type, Abt Friction & Boundaries, Sheave Bearing, Legacy JSON, FA RTL & @media print
    await step('21. F-15: Real browser wheel type (EN §7.2.3), Abt loop boundaries, separate sheave bearing, legacy JSON, FA RTL & Print', async () => {
      const res = await cdp.eval(`(async () => {
        const setVal = (id, val, ev) => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev || 'input', { bubbles: true }));
        };
        const ensureLang = want => {
          if (document.documentElement.lang !== want) document.getElementById('btnLang').click();
        };

        ensureLang('en');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();

        const steelState = {
          wheelType: document.getElementById('inWheelType').value,
          fr: document.getElementById('inFr').value,
          bearing: document.getElementById('inSheaveBearing').value,
          hintAbt: document.getElementById('hintWheelAbt').textContent,
          kpiPower: document.getElementById('kpiPower').textContent,
          t2Rows: Array.from(document.querySelectorAll('#tensionMatrixBody tr')).map(tr => tr.children[0].textContent),
          dosCol2: document.getElementById('dossierDesignBasisWrap').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        // Switch to pneumatic tyres -> auto-syncs inFr to 0.015 and Abt bend to 0.025
        setVal('inWheelType', 'pneumatic', 'change');
        const pneumState = {
          wheelType: document.getElementById('inWheelType').value,
          fr: document.getElementById('inFr').value,
          hintAbt: document.getElementById('hintWheelAbt').textContent,
          kpiPower: document.getElementById('kpiPower').textContent
        };

        // Switch to journal bearings -> increases closed-loop power further
        setVal('inSheaveBearing', 'journal', 'change');
        const journalState = {
          kpiPower: document.getElementById('kpiPower').textContent,
          dosCol2: document.getElementById('dossierDesignBasisWrap').textContent
        };

        // Switch to Open Loop -> bearing hint becomes visible and journal === roller
        setVal('inRopeLoop', 'open', 'change');
        const openJournalPower = document.getElementById('kpiPower').textContent;
        const openBearHintHidden = document.getElementById('hintSheaveBearingOpen').classList.contains('hidden');
        setVal('inSheaveBearing', 'roller', 'change');
        const openRollerPower = document.getElementById('kpiPower').textContent;

        // Boundary preset (dAcc=338m >= 216m): governing start row is inside Abt!
        setVal('presetSelect', 'boundary', 'change');
        const bndStartRow = Array.from(document.querySelectorAll('#tensionMatrixBody tr'))[0].textContent;

        // Legacy JSON upload without wheelType & sheaveBearing (preserves fr=0.012, emits warning)
        setVal('presetSelect', 'urban12', 'change');
        const legacyPayload = {
          inputs: {
            stdMode: 'EN', L: 450, H: 120, cap: 12, emptyMass: 2800, v: 4, paxMass: 75,
            loadMode: 'asym', paxUp: 12, paxDown: 0, ropeCore: 'FC', ropeCatalog: '24',
            d: 24, mbl: 384, q: 2.07, ropeLoop: 'closed', Dbull: 2000, Dret: 1600,
            T0: 30, wrap: 180, mu: 0.22, Nmotor: 1480, eta: 0.88, Ks: 1.15, Sb: 1.5,
            aStart: 0.25, abServ: 0.5, abEmerg: 1.0, fr: 0.012, froller: 0.025,
            windArea: 10, windQ: 0.25, trackGauge: 1.435, windHeight: 1.6,
            stationWindShelter: 'unsheltered', iceEnabled: false, snowEnabled: false, roofArea: 10, Jrot: 850
          }
        };
        const dt = new DataTransfer();
        dt.items.add(new File([JSON.stringify(legacyPayload)], 'legacy_f15.json', { type: 'application/json' }));
        const fInput = document.getElementById('jsonFileInput');
        fInput.files = dt.files;
        fInput.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 120));
        const legacyAfter = {
          noticeCls: document.getElementById('globalNoticeBanner').className,
          noticeMsg: document.getElementById('globalNoticeMsg').textContent,
          wheelType: document.getElementById('inWheelType').value,
          bearing: document.getElementById('inSheaveBearing').value,
          fr: document.getElementById('inFr').value
        };

        // FA RTL check
        ensureLang('fa');
        const faState = {
          dir: document.documentElement.dir,
          hintAbt: document.getElementById('hintWheelAbt').textContent,
          dosCol2: document.getElementById('dossierDesignBasisWrap').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        ensureLang('en');
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        return { steelState, pneumState, journalState, openJournalPower, openRollerPower, openBearHintHidden, bndStartRow, legacyAfter, faState };
      })()`);

      assert.strictEqual(res.steelState.wheelType, 'steel');
      assert.strictEqual(Number(res.steelState.fr), 0.010);
      assert.strictEqual(res.steelState.bearing, 'roller');
      assert(res.steelState.hintAbt.includes('0.020'), res.steelState.hintAbt);
      assert(res.steelState.kpiPower.includes('22.0 kW') && res.steelState.kpiPower.includes('IEC 22 kW'), res.steelState.kpiPower);
      assert(!res.steelState.t2Rows[0].includes('Abt'), `urban12 start must NOT have artificial Abt tag: ${res.steelState.t2Rows[0]}`);
      assert(res.steelState.t2Rows[1].includes('Abt f_r=0.020'), `urban12 cruise must show Abt f_r=0.020: ${res.steelState.t2Rows[1]}`);
      assert(res.steelState.dosCol2.includes('0.020') && res.steelState.dosCol2.includes('0.003'), res.steelState.dosCol2);
      assert(res.steelState.dosEnv.includes('7.2.3') && res.steelState.dosEnv.includes('0.020') && res.steelState.dosEnv.includes('0.003'), res.steelState.dosEnv);

      assert.strictEqual(res.pneumState.wheelType, 'pneumatic');
      assert.strictEqual(res.pneumState.fr, '0.015');
      assert(res.pneumState.hintAbt.includes('0.025'), res.pneumState.hintAbt);
      assert(res.pneumState.kpiPower !== res.steelState.kpiPower, 'Pneumatic Abt 0.025 must increase power over steel 0.020');

      assert(res.journalState.kpiPower !== res.pneumState.kpiPower, 'Journal bearing 0.010 must increase closed-loop power over roller 0.003');
      assert(res.journalState.dosCol2.includes('0.010'), res.journalState.dosCol2);

      assert.strictEqual(res.openBearHintHidden, false, 'Open Loop must show inactive return-sheave bearing hint');
      assert.strictEqual(res.openJournalPower, res.openRollerPower, 'Open Loop must have zero return-sheave bearing effect');

      assert(res.bndStartRow.includes('Abt f_r=0.020'), `boundary start (dAcc=338m >= 216m) must capture Abt f_r=0.020: ${res.bndStartRow}`);

      assert(res.legacyAfter.noticeCls.includes('warn'), res.legacyAfter.noticeCls);
      assert(res.legacyAfter.noticeMsg.includes('wheelType') && res.legacyAfter.noticeMsg.includes('sheaveBearing'), res.legacyAfter.noticeMsg);
      assert.strictEqual(res.legacyAfter.wheelType, 'steel');
      assert.strictEqual(res.legacyAfter.bearing, 'roller');
      assert.strictEqual(res.legacyAfter.fr, '0.012');

      assert.strictEqual(res.faState.dir, 'rtl');
      assert(res.faState.hintAbt.includes('0.020') && res.faState.dosCol2.includes('0.020') && res.faState.dosEnv.includes('7.2.3'), res.faState.dosEnv);

      // Verify @media print dossier includes F-15 friction disclosures
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF15 = await cdp.eval(`(() => ({
        col2: document.getElementById('dossierDesignBasisWrap').textContent,
        env: document.getElementById('dossierEnvNotesBody').textContent,
        vis: getComputedStyle(document.getElementById('tab-6')).display
      }))()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      assert.strictEqual(printF15.vis, 'block');
      assert(printF15.col2.includes('0.020') && printF15.col2.includes('0.003') && printF15.env.includes('7.2.3'), printF15.col2);
    });

    // 22. F-17 Real Browser Verification: Profile Peak Power, Triangular Drivetrain Consistency, Ks/1.6 Design Assumptions, Design-Envelope T0 Optimizer & One-Sided Roof Snow
    await step('22. F-17: Real browser profile Ppeak, triangular GR/torque, Ks/1.6 design assumptions, Design-Envelope T0 optimizer, one-sided snow, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev) => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev || 'input', { bubbles: true }));
        };
        const ensureLang = want => {
          if (document.documentElement.lang !== want) document.getElementById('btnLang').click();
        };

        // A) mountain12 Open Loop: Ppeak = 107.85 kW (not 118.71 kW)
        ensureLang('en');
        setVal('stdModeSelect', 'EN', 'change');
        setVal('presetSelect', 'mountain12', 'change');
        document.getElementById('btnResetPreset').click();
        const mtnClosedDrive = document.getElementById('driveSpecBody').textContent;
        setVal('inRopeLoop', 'open', 'change');
        const mtnOpenDrive = document.getElementById('driveSpecBody').textContent;
        const mtnOpenKpiSub = document.getElementById('kpiPowerSub').textContent;

        // B) Triangular profile (L=120, H=40, v=10, aStart=0.50, abServ=0.25 -> vPeak=6.32 m/s, Nbull=60.40 RPM, GR=24.51)
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inL', 120); setVal('inH', 40); setVal('inV', 10.0);
        setVal('inAstart', 0.50); setVal('inAbServ', 0.25);
        const triDrive = document.getElementById('driveSpecBody').textContent;
        const triKpiGR = document.getElementById('kpiGR').textContent;

        // C) Design-Envelope T0 Optimizer in sym mode on audit case L=600, H=180, mu=0.14, abServ=abEmerg=0.90
        document.getElementById('btnResetPreset').click();
        setVal('inL', 600); setVal('inH', 180); setVal('inMu', 0.14);
        setVal('inAbServ', 0.90); setVal('inAbEmerg', 0.90);
        setVal('inLoadMode', 'sym', 'change');
        document.getElementById('btnAutoT0').click();
        const symOptT0 = Number(document.getElementById('inT0').value);
        const symOptFbCls = document.getElementById('autoT0Feedback').className;

        // D) Oversized rope short10 d=32 -> clears S_t,stat <= 20, amber 'warn' naming CHK-01, CHK-02, CHK-12
        setVal('presetSelect', 'short10', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inRopeCatalog', '32', 'change');
        document.getElementById('btnAutoT0').click();
        const s32OptT0 = Number(document.getElementById('inT0').value);
        const s32FbCls = document.getElementById('autoT0Feedback').className;
        const s32FbTxt = document.getElementById('autoT0Feedback').textContent;

        // E) Fully compliant line (urban12, Dret=1920, sheltered) -> green 'pass'
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inDret', 1920);
        setVal('inStationWindShelter', 'sheltered', 'change');
        document.getElementById('btnAutoT0').click();
        const cleanFbCls = document.getElementById('autoT0Feedback').className;

        // F) One-sided roof snow (urban12, snowEnabled=true, roofArea=20) -> Mstat = 3.42 kN·m (+45.3%) & asymmetric snow governing motor
        document.getElementById('btnResetPreset').click();
        const snowCb = document.getElementById('inSnowEnabled');
        snowCb.checked = true;
        snowCb.dispatchEvent(new Event('change', { bubbles: true }));
        setVal('inRoofArea', 20);
        const snowBrake = document.getElementById('brakeSpecBody').textContent;
        const snowScen = document.getElementById('tab3ScenarioBody').textContent;
        const snowDosEnv = document.getElementById('dossierEnvNotesBody').textContent;

        // G) FA RTL check for Ks design assumption, snow & optimizer
        ensureLang('fa');
        const faState = {
          dir: document.documentElement.dir,
          ksLbl: document.querySelector('[data-i18n="lblKs"]').textContent,
          drive: document.getElementById('driveSpecBody').textContent,
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        ensureLang('en');
        snowCb.checked = false;
        snowCb.dispatchEvent(new Event('change', { bubbles: true }));
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        return { mtnClosedDrive, mtnOpenDrive, mtnOpenKpiSub, triDrive, triKpiGR, symOptT0, symOptFbCls, s32OptT0, s32FbCls, s32FbTxt, cleanFbCls, snowBrake, snowScen, snowDosEnv, faState };
      })()`);

      assert(res.mtnClosedDrive.includes('IEC 45 kW') && res.mtnClosedDrive.includes('IEC frame upgraded by design assumption'), res.mtnClosedDrive);
      assert(res.mtnOpenDrive.includes('107.85 kW') && !res.mtnOpenDrive.includes('118.71'), res.mtnOpenDrive);
      assert(res.mtnOpenKpiSub.includes('107.8 kW'), res.mtnOpenKpiSub);

      assert(res.triKpiGR.includes('24.51 : 1'), `Expected triangular GR=24.51:1, got ${res.triKpiGR}`);
      assert(res.triDrive.includes('60.40 RPM') && res.triDrive.includes('Triangular profile'), res.triDrive);

      assert(res.symOptT0 >= 23, `sym mode T0 optimizer must return full Design Envelope T0 >= 23 kN, got ${res.symOptT0}`);
      assert(res.symOptFbCls.includes('warn') && !res.symOptFbCls.includes('pass'), res.symOptFbCls);

      assert(res.s32OptT0 >= 25, `short10 d=32 T0 must clear S_t,stat <= 20, got ${res.s32OptT0}`);
      assert(res.s32FbCls.includes('warn') && !res.s32FbCls.includes('pass'), res.s32FbCls);
      assert(res.s32FbTxt.includes('CHK-01') && res.s32FbTxt.includes('CHK-02') && res.s32FbTxt.includes('CHK-12'), res.s32FbTxt);

      assert(res.cleanFbCls.includes('pass'), res.cleanFbCls);

      assert(res.snowBrake.includes('3.42 kN·m'), `Expected one-sided snow Mstat=3.42 kN·m, got: ${res.snowBrake}`);
      assert(res.snowScen.includes('n+snow/0') || res.snowScen.includes('One-Sided Snow'), res.snowScen);
      assert(res.snowDosEnv.includes('one-sided roof snow') && res.snowDosEnv.includes('design assumptions'), res.snowDosEnv);

      assert.strictEqual(res.faState.dir, 'rtl');
      assert(res.faState.ksLbl.includes('فرض طراحی'), res.faState.ksLbl);
      assert(res.faState.drive.includes('فرض طراحی') && res.faState.dosEnv.includes('برف یک‌طرفه'), res.faState.dosEnv);

      // Verify @media print dossier includes F-17 disclosures
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF17 = await cdp.eval(`(() => ({
        calc: document.getElementById('calcSheetBody').textContent,
        env: document.getElementById('dossierEnvNotesBody').textContent,
        vis: getComputedStyle(document.getElementById('tab-6')).display
      }))()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      assert.strictEqual(printF17.vis, 'block');
      assert(printF17.calc.includes('design assumptions') && printF17.env.includes('F-17'), printF17.calc);
    });

    // 23. F-18 real-browser E2E: abServ<=abEmerg, fr/froller EN/GB minima, Jrot=0 basis/limitation, visible Preset Custom clamp, separate manual cap & JSON
    await step('23. F-18: Real browser abServ<=abEmerg guard, fr/froller minima, Jrot=0 toggle, visible Preset Custom clamp, manual cap, JSON, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        const getChkRow = id => {
          const rows = Array.from(document.querySelectorAll('#validationTableBody tr'));
          const tr = rows.find(r => r.cells && r.cells[0] && r.cells[0].textContent.trim() === id);
          return tr ? tr.textContent.replace(/\\s+/g, ' ').trim() : '';
        };

        // Setup clean sheltered urban12 (Dret=2000) -> PASS [11 / 11]
        setVal('stdModeSelect', 'EN', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inDret', '2000');
        setVal('inStationWindShelter', 'sheltered', 'change');
        const cleanOverall = document.getElementById('overallStatusCode').textContent;

        // A) abServ=1.50 > abEmerg=0.40 -> hard invalid block, KPIs cleared, red highlights & inline error
        setVal('inAbServ', '1.50');
        setVal('inAbEmerg', '0.40');
        const badBrake = {
          overall: document.getElementById('overallStatusCode').textContent,
          kpiPower: document.getElementById('kpiPower').textContent,
          errVisible: document.getElementById('inputErrorBanner').classList.contains('visible'),
          errMsg: document.getElementById('inputErrorMsg').textContent,
          servInv: document.getElementById('inAbServ').classList.contains('input-invalid'),
          emgInv: document.getElementById('inAbEmerg').classList.contains('input-invalid'),
          inlineEmg: document.getElementById('stdMsg_inAbEmerg') ? document.getElementById('stdMsg_inAbEmerg').textContent : ''
        };

        // Restore valid equal braking 0.90 === 0.90 -> PASS
        setVal('inAbEmerg', '0.90');
        setVal('inAbServ', '0.90');
        const eqBrakeOverall = document.getElementById('overallStatusCode').textContent;

        // B) fr = 0 & froller = 0 -> FAIL (never PASS), inline alerts & dossier disclosure
        setVal('inAbEmerg', '1.00');
        setVal('inAbServ', '0.50');
        setVal('inFr', '0');
        const zeroFr = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk04: getChkRow('CHK-04'),
          inFrCls: document.getElementById('inFr').className,
          inlineFr: document.getElementById('stdMsg_inFr') ? document.getElementById('stdMsg_inFr').textContent : ''
        };
        setVal('inFr', '0.010');
        setVal('inFroller', '0');
        const zeroFrol = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk04: getChkRow('CHK-04'),
          inFrolCls: document.getElementById('inFroller').className,
          inlineFrol: document.getElementById('stdMsg_inFroller') ? document.getElementById('stdMsg_inFroller').textContent : ''
        };

        // C) Jrot = 0 unacknowledged -> WARN (Model Limitation), checkbox visible & enabled; checking it -> PASS with disclosure
        setVal('inFroller', '0.025');
        setVal('inJrot', '0');
        const jrotUnack = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk10: getChkRow('CHK-10'),
          inJrotCls: document.getElementById('inJrot').className,
          cbDisabled: document.getElementById('inJrotAccountedElsewhere').disabled,
          rowHidden: document.getElementById('jrotElsewhereRow').classList.contains('hidden')
        };
        const cb = document.getElementById('inJrotAccountedElsewhere');
        cb.checked = true;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
        const jrotDecl = {
          overall: document.getElementById('overallStatusCode').textContent,
          chk10: getChkRow('CHK-10'),
          dosEnv: document.getElementById('dossierEnvNotesBody').textContent
        };

        // D) Preset switch urban12 (12/0) -> short10 (cap=10): visible clamp 12/0 -> 10/0 (no silent edit) & Custom valid
        document.getElementById('btnResetPreset').click();
        setVal('presetSelect', 'short10', 'change');
        const presetClampEn = {
          up: document.getElementById('inPaxUp').value,
          dn: document.getElementById('inPaxDown').value,
          noticeVis: document.getElementById('globalNoticeBanner').classList.contains('visible'),
          noticeCls: document.getElementById('globalNoticeBanner').className,
          noticeMsg: document.getElementById('globalNoticeMsg').textContent,
          inlineVis: !document.getElementById('customPaxAdjustRow').classList.contains('hidden'),
          inlineMsg: document.getElementById('hintCustomPaxAdjust').textContent,
          scenHead: document.getElementById('tab3ScenarioHead').textContent,
          scenBody: document.getElementById('tab3ScenarioBody').textContent
        };
        document.getElementById('btnLang').click(); // switch to FA RTL
        const presetClampFa = {
          dir: document.documentElement.getAttribute('dir'),
          noticeMsg: document.getElementById('globalNoticeMsg').textContent,
          inlineMsg: document.getElementById('hintCustomPaxAdjust').textContent
        };
        document.getElementById('btnLang').click(); // back to EN

        // Switch active loadMode to custom after short10 switch -> stays valid (no stale INVALID!)
        setVal('inLoadMode', 'custom', 'change');
        const customAfterSwitchErr = document.getElementById('inputErrorBanner').classList.contains('visible');

        // E) Manual capacity change stays separate (does NOT silently mutate user Custom 8/4)
        setVal('presetSelect', 'urban12', 'change');
        document.getElementById('btnResetPreset').click();
        setVal('inPaxUp', '8');
        setVal('inPaxDown', '4');
        setVal('inCap', '6');
        const manualCap = {
          up: document.getElementById('inPaxUp').value,
          dn: document.getElementById('inPaxDown').value,
          errVisible: document.getElementById('inputErrorBanner').classList.contains('visible'),
          scenBody: document.getElementById('tab3ScenarioBody').textContent
        };

        // Leave Jrot=0 unacknowledged on sheltered urban12 for @media print verification
        document.getElementById('btnResetPreset').click();
        setVal('inDret', '2000');
        setVal('inStationWindShelter', 'sheltered', 'change');
        setVal('inJrot', '0');

        return { cleanOverall, badBrake, eqBrakeOverall, zeroFr, zeroFrol, jrotUnack, jrotDecl, presetClampEn, presetClampFa, customAfterSwitchErr, manualCap };
      })()`);

      assert.strictEqual(res.cleanOverall, 'PASS [11 / 11]');
      assert(res.badBrake.errVisible && res.badBrake.servInv && res.badBrake.emgInv && res.badBrake.kpiPower === '—', JSON.stringify(res.badBrake));
      assert(res.badBrake.inlineEmg.includes('1.50') && res.badBrake.inlineEmg.includes('0.40'), res.badBrake.inlineEmg);
      assert.strictEqual(res.eqBrakeOverall, 'PASS [11 / 11]');
      assert(res.zeroFr.overall.startsWith('FAIL') && res.zeroFr.inFrCls.includes('std-fail') && res.zeroFr.chk04.includes('7.2.3'), JSON.stringify(res.zeroFr));
      assert(res.zeroFrol.overall.startsWith('FAIL') && res.zeroFrol.inFrolCls.includes('std-fail') && res.zeroFrol.chk04.includes('7.2.3'), JSON.stringify(res.zeroFrol));
      assert(res.jrotUnack.overall.startsWith('WARN') && res.jrotUnack.inJrotCls.includes('std-warn') && !res.jrotUnack.cbDisabled && !res.jrotUnack.rowHidden, JSON.stringify(res.jrotUnack));
      assert.strictEqual(res.jrotDecl.overall, 'PASS [11 / 11]');
      assert(res.jrotDecl.chk10.includes('J_rot=0') && res.jrotDecl.chk10.includes('9.4') && res.jrotDecl.dosEnv.includes('J_rot = 0'), res.jrotDecl.chk10);
      assert.strictEqual(res.presetClampEn.up, '10');
      assert.strictEqual(res.presetClampEn.dn, '0');
      assert(res.presetClampEn.noticeVis && res.presetClampEn.noticeCls.includes('warn') && res.presetClampEn.noticeMsg.includes('12/0') && res.presetClampEn.noticeMsg.includes('10/0'), JSON.stringify(res.presetClampEn));
      assert(res.presetClampEn.inlineVis && res.presetClampEn.inlineMsg.includes('12/0') && res.presetClampEn.inlineMsg.includes('10/0'), res.presetClampEn.inlineMsg);
      assert(!res.presetClampEn.scenBody.includes('Invalid for current capacity'), res.presetClampEn.scenBody);
      assert.strictEqual(res.presetClampFa.dir, 'rtl');
      assert(res.presetClampFa.noticeMsg.includes('12/0') && res.presetClampFa.noticeMsg.includes('10/0') && /[\u0600-\u06FF]/.test(res.presetClampFa.noticeMsg), res.presetClampFa.noticeMsg);
      assert.strictEqual(res.customAfterSwitchErr, false, 'Custom mode after short10 switch must be valid');
      assert.strictEqual(res.manualCap.up, '8');
      assert.strictEqual(res.manualCap.errVisible, false);
      assert(res.manualCap.scenBody.includes('Invalid for current capacity'), res.manualCap.scenBody);

      // F) Real FileReader upload: reject abServ > abEmerg atomically + accept legacy Jrot=0 with warning (WARN, never PASS)
      const jsonCheck = await cdp.eval(`(async () => {
        const upload = async (obj) => {
          const inp = document.getElementById('jsonFileInput');
          const dt = new DataTransfer();
          dt.items.add(new File([JSON.stringify(obj)], 'test_f18.json', { type: 'application/json' }));
          inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          await new Promise(r => setTimeout(r, 80));
        };
        const base = {
          stdMode: 'EN', L: 450, H: 120, cap: 12, emptyMass: 2800, v: 4.0, paxMass: 75,
          loadMode: 'asym', paxUp: 12, paxDown: 0, ropeCore: 'FC', d: 24, mbl: 384, q: 2.07,
          ropeLoop: 'closed', Dbull: 2000, Dret: 2000, T0: 30, wrap: 180, mu: 0.22, Nmotor: 1480,
          eta: 0.88, Ks: 1.15, Sb: 1.5, aStart: 0.25, abServ: 1.50, abEmerg: 0.40,
          wheelType: 'steel', fr: 0.010, froller: 0.025, sheaveBearing: 'roller',
          windArea: 10.0, windQ: 0.25, trackGauge: 1.435, windHeight: 1.60,
          stationWindShelter: 'sheltered', iceEnabled: false, snowEnabled: false, roofArea: 10.0, Jrot: 850
        };
        await upload({ inputs: base });
        const badBrakeUpload = {
          noticeCls: document.getElementById('globalNoticeBanner').className,
          noticeMsg: document.getElementById('globalNoticeMsg').textContent,
          jrotPreserved: document.getElementById('inJrot').value
        };
        const legacyJ0 = Object.assign({}, base, { abServ: 0.50, abEmerg: 1.00, Jrot: 0 });
        await upload({ inputs: legacyJ0 });
        const legacyJ0Upload = {
          noticeCls: document.getElementById('globalNoticeBanner').className,
          noticeMsg: document.getElementById('globalNoticeMsg').textContent,
          overall: document.getElementById('overallStatusCode').textContent,
          cbChecked: document.getElementById('inJrotAccountedElsewhere').checked
        };
        return { badBrakeUpload, legacyJ0Upload };
      })()`);
      assert(jsonCheck.badBrakeUpload.noticeCls.includes('fail') && jsonCheck.badBrakeUpload.jrotPreserved === '0', JSON.stringify(jsonCheck.badBrakeUpload));
      assert(jsonCheck.legacyJ0Upload.noticeCls.includes('warn') && jsonCheck.legacyJ0Upload.overall.startsWith('WARN') && !jsonCheck.legacyJ0Upload.cbChecked, JSON.stringify(jsonCheck.legacyJ0Upload));

      // G) @media print dossier includes F-18 Model Limitation for Jrot=0
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF18 = await cdp.eval(`(() => ({
        dosEnv: document.getElementById('dossierEnvNotesBody').textContent,
        dosChk: document.getElementById('dossierChecksBody').textContent,
        vis: getComputedStyle(document.getElementById('tab-6')).display
      }))()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      assert.strictEqual(printF18.vis, 'block');
      assert(printF18.dosEnv.includes('F-18') && printF18.dosEnv.includes('J_rot = 0') && printF18.dosChk.includes('Model Limitation'), printF18.dosEnv);

      // Restore default urban12
      await cdp.eval(`(() => { document.getElementById('btnResetPreset').click(); })()`);
    });

    // 24. F-19 + F-23 + F-24 real-browser E2E: Audit basis truth, no unfounded Compliant claims, program version in print header,
    //     Open-Loop T0/Dret parity, catalog dropdown provenance, dynamic MathML (snow & v_peak), real Lugano steps (203.80 m / 1.058 m),
    //     inAlpha <-> inH reconciliation without divergence & FA RTL
    await step('24. F-19 + F-23 + F-24: Real browser audit basis, version, Open-Loop T0, catalog labels, MathML, real steps, alpha/H sync, FA RTL & Print', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, v, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(v);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();

        // A) F-19: Audit basis & zero unfounded Compliant / 112 claims in EN & FA
        const enBasis = document.querySelector('#tab-6 .std-basis-note').textContent;
        const t4HasStdBasisNote = !!document.querySelector('#tab-4 .std-basis-note');
        const t6HasPrintSub = !!document.querySelector('#tab-6 [data-i18n="printSub"]');
        const t6HasBasisHeader = !!document.getElementById('t6DesignBasisHeader');
        const enT4Header = document.getElementById('t4HeaderBar').textContent;
        const enVerPrint = document.getElementById('printMetaVer').textContent;
        const enDosMeta = document.getElementById('dossierMetaBlock').textContent;

        // Make fully passing sheltered urban12 to inspect #overallStatusText
        setVal('inDret', '1920');
        setVal('inStationWindShelter', 'sheltered', 'change');
        const enPassStamp = document.getElementById('overallStatusText').textContent;

        // B) F-23: Open-Loop T0 & Dret parity in Tab 06 + IWRC 30mm dropdown tag + Snow & Triangular MathML
        setVal('inRopeLoop', 'open', 'change');
        const enOpenCol1 = document.getElementById('dossierDesignBasisWrap').textContent;
        const enOpenCol2 = document.getElementById('dossierDesignBasisWrap').textContent;

        const fcOpt24 = Array.from(document.getElementById('inRopeCatalog').options).find(o => o.value === '24').textContent;
        setVal('inRopeCore', 'IWRC', 'change');
        const iwOpt28 = Array.from(document.getElementById('inRopeCatalog').options).find(o => o.value === '28').textContent;
        const iwOpt30 = Array.from(document.getElementById('inRopeCatalog').options).find(o => o.value === '30').textContent;

        // Snow ON -> + Snow in Tab 01 & m_snow MathML in Tab 06 Report
        const snowCb = document.getElementById('inSnowEnabled');
        snowCb.checked = true; snowCb.dispatchEvent(new Event('change', { bubbles: true }));
        const hasSnowT1 = document.getElementById('tab1SummaryBody').textContent.includes('+ Snow');
        const hasSnowMathT6 = document.getElementById('calcSheetBody').innerHTML.includes('<mtext>snow</mtext>');
        snowCb.checked = false; snowCb.dispatchEvent(new Event('change', { bubbles: true }));

        // Triangular profile (L=60, H=15, v=8.0) -> v_peak < v in Tab 01/03 & v_peak MathML in Tab 06 Report
        document.getElementById('btnResetPreset').click();
        setVal('inL', '60'); setVal('inH', '15'); setVal('inV', '8.0');
        const hasVpeakT3Drive = document.getElementById('driveSpecBody').textContent.includes('vpeak') && document.getElementById('driveSpecBody').innerHTML.includes('&lt; <span class="sym"><i>v</i></span>');
        const hasVpeakT3Brake = document.getElementById('brakeSpecBody').textContent.includes('vpeak') && document.getElementById('brakeSpecBody').innerHTML.includes('&lt; <span class="sym"><i>v</i></span>');
        const hasVpeakT6 = document.getElementById('calcSheetBody').innerHTML.includes('<msub><mi>v</mi><mtext>peak</mtext></msub>');

        // C) F-24: Direct native HTML5 entry of Lugano TST real length 203.80 m & gauge 1.058 m
        document.getElementById('btnResetPreset').click();
        setVal('inL', '203.80');
        setVal('inH', '50.30');
        setVal('inTrackGauge', '1.058');
        const realStepCheck = {
          validL: document.getElementById('inL').checkValidity(),
          validH: document.getElementById('inH').checkValidity(),
          validBg: document.getElementById('inTrackGauge').checkValidity(),
          hasInvalid: document.body.classList.contains('has-invalid-inputs'),
          datGeom: document.getElementById('datGeomVal').textContent,
          t1Ref: document.getElementById('t1GeomRef').textContent
        };

        // D) F-24: inAlpha -> inH sync & blur reconciliation (L=20, alpha=15.00 -> H=5.18, blur snaps alpha to 15.01)
        document.getElementById('btnResetPreset').click();
        setVal('inL', '20');
        const alphaEl = document.getElementById('inAlpha');
        alphaEl.value = '15.00';
        alphaEl.dispatchEvent(new Event('input', { bubbles: true }));
        const duringTyping = {
          H: document.getElementById('inH').value,
          hintGrade: document.getElementById('hintGrade').textContent
        };
        alphaEl.dispatchEvent(new Event('blur'));
        const afterBlur = {
          alphaVal: alphaEl.value,
          datGeom: document.getElementById('datGeomVal').textContent,
          t1Summary: document.getElementById('tab1SummaryBody').textContent
        };

        // E) FA RTL verification
        document.getElementById('btnResetPreset').click();
        setVal('inDret', '1920');
        setVal('inStationWindShelter', 'sheltered', 'change');
        setVal('inRopeLoop', 'open', 'change');
        document.getElementById('btnLang').click();
        const faCheck = {
          dir: document.documentElement.dir,
          basis: document.querySelector('#tab-6 .std-basis-note').textContent,
          dosMeta: document.getElementById('dossierMetaBlock').textContent,
          passStamp: document.getElementById('overallStatusText').textContent,
          verPrint: document.getElementById('printMetaVer').textContent,
          openCol1: document.getElementById('dossierDesignBasisWrap').textContent
        };
        document.getElementById('btnLang').click();
        document.getElementById('btnResetPreset').click();

        return {
          enBasis, t4HasStdBasisNote, t6HasPrintSub, t6HasBasisHeader, enT4Header, enVerPrint, enDosMeta, enPassStamp,
          enOpenCol1, enOpenCol2, fcOpt24, iwOpt28, iwOpt30,
          hasSnowT1, hasSnowMathT6, hasVpeakT3Drive, hasVpeakT3Brake, hasVpeakT6,
          realStepCheck, duringTyping, afterBlur, faCheck
        };
      })()`);

      assert.strictEqual(res.t4HasStdBasisNote, false, '#tab-4 must NOT contain .std-basis-note (Report only)');
      assert.strictEqual(res.t6HasPrintSub, false, '#tab-6 header must NOT contain printSub scope subtitle');
      assert.strictEqual(res.t6HasBasisHeader, false, '#tab-6 must NOT contain #t6DesignBasisHeader');
      assert(!res.enBasis.includes('112') && res.enBasis.includes('12 selected computational checks') && /zero checks from EN 1908/i.test(res.enBasis), res.enBasis);
      assert(!/\bCompliant\b/.test(res.enPassStamp) && !/\bCompliant\b/.test(res.enT4Header), `${res.enPassStamp} | ${res.enT4Header}`);
      assert(res.enVerPrint.includes('v3.0.0') && res.enVerPrint.includes('6.3') && res.enDosMeta.includes('v3.0.0') && res.enDosMeta.includes('Urban 12-Pax'), `${res.enVerPrint} | ${res.enDosMeta}`);
      assert(res.enOpenCol1.includes('N/A (Open Loop)') && !res.enOpenCol1.includes('= 0 kN'), res.enOpenCol1);
      assert(res.enOpenCol2.includes('N/A (Open Loop)'), res.enOpenCol2);
      assert.strictEqual(res.fcOpt24, 'd = 24 mm | MBL = 384 kN | q = 2.07 kg/m', res.fcOpt24);
      assert.strictEqual(res.iwOpt28, 'd = 28 mm | MBL = 547 kN | q = 3.21 kg/m', res.iwOpt28);
      assert.strictEqual(res.iwOpt30, 'd = 30 mm | MBL = 628 kN | q = 3.68 kg/m', res.iwOpt30);
      assert.strictEqual(res.hasSnowT1, true);
      assert.strictEqual(res.hasSnowMathT6, true);
      assert.strictEqual(res.hasVpeakT3Drive, true);
      assert.strictEqual(res.hasVpeakT3Brake, true);
      assert.strictEqual(res.hasVpeakT6, true);
      assert.strictEqual(res.realStepCheck.validL, true);
      assert.strictEqual(res.realStepCheck.validH, true);
      assert.strictEqual(res.realStepCheck.validBg, true);
      assert.strictEqual(res.realStepCheck.hasInvalid, false);
      assert(res.realStepCheck.datGeom.includes('203.80') && res.realStepCheck.datGeom.includes('50.30'), res.realStepCheck.datGeom);
      assert(res.realStepCheck.t1Ref.includes('203.80') && res.realStepCheck.t1Ref.includes('50.30'), res.realStepCheck.t1Ref);
      assert.strictEqual(res.duringTyping.H, '5.18');
      assert(res.duringTyping.hintGrade.includes('15.01°'), res.duringTyping.hintGrade);
      assert.strictEqual(res.afterBlur.alphaVal, '15.01');
      assert(res.afterBlur.datGeom.includes('15.01°') && res.afterBlur.t1Summary.includes('15.01°'), res.afterBlur.datGeom);
      assert.strictEqual(res.faCheck.dir, 'rtl');
      assert(!res.faCheck.basis.includes('112') && res.faCheck.basis.includes('12 بررسی محاسباتی منتخب') && res.faCheck.basis.includes('EN 1908'), res.faCheck.basis);
      assert(res.faCheck.dosMeta.includes('v3.0.0') && res.faCheck.dosMeta.includes('اروپایی'), res.faCheck.dosMeta);
      assert(!res.faCheck.passStamp.includes('انطباق کامل'), res.faCheck.passStamp);
      assert(res.faCheck.verPrint.includes('v3.0.0'), res.faCheck.verPrint);
      assert(res.faCheck.openCol1.includes('ندارد (حلقه باز)') && !res.faCheck.openCol1.includes('= 0 kN'), res.faCheck.openCol1);

      // F) @media print header shows clean 2-row essential metadata without printSub
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printF23 = await cdp.eval(`(() => ({
        verVis: getComputedStyle(document.querySelector('.print-dossier-header')).display,
        verTxt: document.getElementById('printMetaVer').textContent,
        stdTxt: document.getElementById('printMetaStd').textContent,
        hasPrintSub: !!document.querySelector('.print-dossier-header [data-i18n="printSub"]')
      }))()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      assert.strictEqual(printF23.verVis, 'flex');
      assert.strictEqual(printF23.hasPrintSub, false, '.print-dossier-header must NOT contain printSub');
      assert(printF23.verTxt.includes('v3.0.0') && printF23.verTxt.includes('6.3'), printF23.verTxt);
      assert(printF23.stdTxt.includes('BS EN') && printF23.stdTxt.includes('Urban 12-Pax') && printF23.stdTxt.includes('FAIL [10 / 12]'), printF23.stdTxt);
    });

    // 25. F-20 Real-browser verification: Pause, real v(x) motion, Emergency Brake Reverse lock, Scrubber reset, Reverse charts, Light/Dark themes, FA/EN & @media print
    await step('25. F-20: Real browser Pause, v(x) motion, Brake-locked Reverse, Scrubber reset, Reverse charts, Dark/Light themes, FA/EN & Print (charts + banners + Sec 1..8)', async () => {
      // A) Real browser Pause, real v(x) speed contrast (ramp vs cruise), Reverse lock during Emergency Brake & Scrubber reset
      const simRes = await cdp.eval(`(async () => {
        const setVal = (id, val, ev = 'input') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-5"]').click();

        // Ensure paused initially (?pause=1), verify Pause freezes car completely over 180ms
        const scrub = document.getElementById('simScrubber');
        scrub.value = '200';
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        const posPaused0 = document.getElementById('simHudPos').textContent;
        const carPaused0 = document.getElementById('topCar1').getAttribute('transform');
        await new Promise(r => setTimeout(r, 180));
        const posPaused1 = document.getElementById('simHudPos').textContent;
        const carPaused1 = document.getElementById('topCar1').getAttribute('transform');

        // Start playback at 2x speed, compare real frame motion in ramp (x ≈ 4.5 m, v ≈ 1.5 m/s) vs cruise (x = 200 m, v = 4.0 m/s)
        document.querySelector('.spd-btn[data-spd="2"]').click();
        scrub.value = '10'; // x = 4.5 m (ramp)
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('btnPlayPause').click(); // play
        const xRamp0 = parseFloat(document.getElementById('simHudPos').textContent.match(/x = ([0-9.]+)/)[1]);
        await new Promise(r => setTimeout(r, 260));
        const xRamp1 = parseFloat(document.getElementById('simHudPos').textContent.match(/x = ([0-9.]+)/)[1]);
        const dRamp = xRamp1 - xRamp0;

        scrub.value = '444'; // x ≈ 200 m (cruise)
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        const xCr0 = parseFloat(document.getElementById('simHudPos').textContent.match(/x = ([0-9.]+)/)[1]);
        await new Promise(r => setTimeout(r, 260));
        const xCr1 = parseFloat(document.getElementById('simHudPos').textContent.match(/x = ([0-9.]+)/)[1]);
        const dCruise = xCr1 - xCr0;

        // Engage Emergency Brake while playing at cruise -> Reverse MUST lock & car MUST NOT slide backwards
        document.querySelector('.spd-btn[data-spd="1"]').click();
        scrub.value = '500';
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('btnEmergBrake').click();
        const revDisabledBraking = document.getElementById('btnReverse').disabled;
        const revLockTitleEn = document.getElementById('btnReverse').title;
        const overlayShownBraking = !document.getElementById('topBrakeOverlay').classList.contains('hidden');
        const dirBeforeClick = document.getElementById('simHudDir').textContent;
        const xBrake0 = parseFloat(document.getElementById('simHudPos').textContent.match(/x = ([0-9.]+)/)[1]);
        document.getElementById('btnReverse').click(); // ignored while braking
        await new Promise(r => setTimeout(r, 180));
        const xBrake1 = parseFloat(document.getElementById('simHudPos').textContent.match(/x = ([0-9.]+)/)[1]);
        const dirAfterClick = document.getElementById('simHudDir').textContent;

        // Drag Scrubber during braking -> MUST reset brake state, unlock Reverse & show profile v(x)
        document.getElementById('btnPlayPause').click(); // pause after testing brake (or scrub directly while braking)
        // Re-engage brake while paused (v0 = 0, STOPPED) and scrub directly while braking!
        document.getElementById('btnEmergBrake').click();
        const brakingWhilePaused = !document.getElementById('topBrakeOverlay').classList.contains('hidden') && document.getElementById('btnReverse').disabled;
        const zoneStoppedBeforeScrub = document.getElementById('simHudZone').textContent;
        scrub.value = '250';
        scrub.dispatchEvent(new Event('input', { bubbles: true }));
        const afterScrub = {
          revDisabled: document.getElementById('btnReverse').disabled,
          overlayHidden: document.getElementById('topBrakeOverlay').classList.contains('hidden'),
          vel: document.getElementById('simHudVel').textContent,
          zone: document.getElementById('simHudZone').textContent
        };

        // Click Reverse while paused -> verify HUD + Charts dir=-1 + Light/Dark canvas pixel rendering
        document.getElementById('btnReverse').click();
        const revHudDirEn = document.getElementById('simHudDir').textContent;
        const revHudP = document.getElementById('simHudP').textContent;
        const revCursor1En = document.getElementById('chartCursorTag1').textContent;
        const revCursor2En = document.getElementById('chartCursorTag2').textContent;

        const inspectCanvas = id => {
          const c = document.getElementById(id);
          const ctx = c.getContext('2d');
          const bg = Array.from(ctx.getImageData(2, 2, 1, 1).data);
          const sample = ctx.getImageData(0, 0, c.width, c.height).data;
          let nonBg = 0;
          for (let i = 0; i < sample.length; i += 64) {
            if (Math.abs(sample[i] - bg[0]) + Math.abs(sample[i + 1] - bg[1]) + Math.abs(sample[i + 2] - bg[2]) > 25) nonBg++;
          }
          return {
            w: c.width, h: c.height, bg, nonBg,
            dir: c.dataset.renderedDir, theme: c.dataset.renderedTheme,
            lang: c.dataset.renderedLang, state: c.dataset.renderedState
          };
        };

        document.querySelector('[data-tab="tab-2"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const t2LightRev = inspectCanvas('tensionChart');
        document.querySelector('[data-tab="tab-3"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const t3LightRev = inspectCanvas('powerChart');

        // Toggle Dark Theme and inspect canvas background pixel
        document.getElementById('btnTheme').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const t3DarkRev = inspectCanvas('powerChart');

        // Switch to FA (RTL) while in Reverse and inspect HUD & chart tags + brake lock FA tooltip
        document.getElementById('btnLang').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const faDir = document.documentElement.dir;
        const faHudDir = document.getElementById('simHudDir').textContent;
        const faCursor1 = document.getElementById('chartCursorTag1').textContent;
        document.getElementById('btnEmergBrake').click();
        const faRevLockTitle = document.getElementById('btnReverse').title;
        document.getElementById('btnEmergBrake').click(); // release (starts playing)
        document.getElementById('btnPlayPause').click(); // pause again
        document.getElementById('btnLang').click(); // back to EN
        document.getElementById('btnTheme').click(); // back to Light
        document.getElementById('btnReverse').click(); // back to Fwd (+1)

        return {
          posPaused0, posPaused1, carPaused0, carPaused1,
          dRamp, dCruise,
          revDisabledBraking, revLockTitleEn, overlayShownBraking,
          dirBeforeClick, dirAfterClick, xBrake0, xBrake1,
          brakingWhilePaused, zoneStoppedBeforeScrub, afterScrub,
          revHudDirEn, revHudP, revCursor1En, revCursor2En,
          t2LightRev, t3LightRev, t3DarkRev,
          faDir, faHudDir, faCursor1, faRevLockTitle
        };
      })()`);

      assert.strictEqual(simRes.posPaused0, simRes.posPaused1, 'Pause must freeze HUD position');
      assert.strictEqual(simRes.carPaused0, simRes.carPaused1, 'Pause must freeze SVG car transform');
      assert(simRes.dRamp > 0.05 && simRes.dCruise > 0.2, `Both ramp (${simRes.dRamp}) and cruise (${simRes.dCruise}) must advance while playing`);
      assert(simRes.dRamp < simRes.dCruise * 0.75, `Ramp motion (${simRes.dRamp.toFixed(3)} m) must be slower than cruise (${simRes.dCruise.toFixed(3)} m) per real v(x)`);
      assert.strictEqual(simRes.revDisabledBraking, true, 'Reverse button must be disabled during emergency brake');
      assert(simRes.revLockTitleEn.includes('locked'), simRes.revLockTitleEn);
      assert.strictEqual(simRes.overlayShownBraking, true);
      assert.strictEqual(simRes.dirBeforeClick, simRes.dirAfterClick, 'Clicking Reverse during brake must not change direction');
      assert(simRes.xBrake1 >= simRes.xBrake0, `Car must not slide backwards during brake (${simRes.xBrake0} -> ${simRes.xBrake1})`);
      assert.strictEqual(simRes.brakingWhilePaused, true);
      assert.strictEqual(simRes.zoneStoppedBeforeScrub, 'STOPPED');
      assert.strictEqual(simRes.afterScrub.revDisabled, false, 'Scrubbing must reset brake and unlock Reverse');
      assert.strictEqual(simRes.afterScrub.overlayHidden, true, 'Scrubbing must hide brake overlay');
      assert.strictEqual(simRes.afterScrub.vel, 'v = 4.00 m/s', simRes.afterScrub.vel);
      assert.strictEqual(simRes.afterScrub.zone, 'CRUISE', simRes.afterScrub.zone);
      assert(simRes.revHudDirEn.includes('Rev'), simRes.revHudDirEn);
      assert(parseFloat(simRes.revHudP.replace(/[^0-9.-]/g, '')) < -2, simRes.revHudP);
      assert(simRes.revCursor1En.includes('Rev') && simRes.revCursor2En.includes('Rev'), `${simRes.revCursor1En} | ${simRes.revCursor2En}`);
      assert.strictEqual(simRes.t2LightRev.dir, '-1');
      assert.strictEqual(simRes.t3LightRev.dir, '-1');
      assert(simRes.t2LightRev.nonBg > 20 && simRes.t3LightRev.nonBg > 20, 'Reverse charts must actually render visible curves');
      assert(simRes.t3LightRev.bg[0] > 240 && simRes.t3LightRev.bg[1] > 240 && simRes.t3LightRev.bg[2] > 240, `Light chart bg must be white, got ${simRes.t3LightRev.bg}`);
      assert(simRes.t3DarkRev.bg[0] < 40 && simRes.t3DarkRev.bg[1] < 45 && simRes.t3DarkRev.bg[2] < 55, `Dark chart bg must be dark slate, got ${simRes.t3DarkRev.bg}`);
      assert.strictEqual(simRes.faDir, 'rtl');
      assert(simRes.faHudDir.includes('برگشت') && simRes.faCursor1.includes('برگشت'), `${simRes.faHudDir} | ${simRes.faCursor1}`);
      assert(simRes.faRevLockTitle.includes('قفل'), simRes.faRevLockTitle);

      // B) Print completeness from Tab 01 (hidden charts!) in Dark Theme + Slack Rope banner active -> EN & FA
      const prePrint = await cdp.eval(`(() => {
        document.getElementById('btnResetPreset').click();
        const c1Before = document.getElementById('tensionChart').dataset.renderCount || '';
        // Trigger slack rope so #slackAlertBanner is visible on screen, while Tab 01 is active (Tab 02 & Tab 03 hidden)
        document.querySelector('[data-tab="tab-1"]').click();
        const t0El = document.getElementById('inT0');
        t0El.value = '0';
        t0El.dispatchEvent(new Event('input', { bubbles: true }));
        document.documentElement.setAttribute('data-theme', 'dark');
        return { c1Before, c1StillStaleWhileHidden: document.getElementById('tensionChart').dataset.renderCount || '' };
      })()`);

      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const printEn = await cdp.eval(`(() => {
        const vis = id => {
          const el = document.getElementById(id);
          return el ? getComputedStyle(el).display : null;
        };
        const chartInfo = id => {
          const c = document.getElementById(id);
          const r = c.getBoundingClientRect();
          const ctx = c.getContext('2d');
          const bg = Array.from(ctx.getImageData(2, 2, 1, 1).data);
          const data = ctx.getImageData(0, 0, c.width, c.height).data;
          let nonBg = 0;
          for (let i = 0; i < data.length; i += 64) {
            if (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 25) nonBg++;
          }
          return { boxDisplay: getComputedStyle(c.closest('.sheet-box')).display, h: Math.round(r.height), bg, nonBg, theme: c.dataset.renderedTheme, state: c.dataset.renderedState, rc: c.dataset.renderCount };
        };
        // Collect visible print section titles in rendered flex-order sequence
        const panes = ['tab-6', 'tab-2', 'tab-3', 'tab-4', 'tab-5'].map(id => document.getElementById(id));
        panes.sort((a, b) => Number(getComputedStyle(a).order || 0) - Number(getComputedStyle(b).order || 0));
        const secHeadings = [];
        for (const p of panes) {
          for (const h of p.querySelectorAll('.prop-group-head, .print-sec-head')) {
            if (getComputedStyle(h).display !== 'none') {
              const sp = h.querySelector('span');
              if (sp && /Section\\s+\\d+|بخش\\s+\\d+/.test(sp.textContent)) secHeadings.push(sp.textContent.trim());
            }
          }
        }
        return {
          slackBanner: vis('slackAlertBanner'),
          errBanner: vis('inputErrorBanner'),
          noticeBanner: vis('globalNoticeBanner'),
          btnSlack: vis('btnSlackAutoT0'),
          btnErr: vis('btnErrReset'),
          btnPrintDos: vis('btnPrintDossier'),
          dosCompHead: vis('dossierComplianceHead'),
          c1: chartInfo('tensionChart'),
          c2: chartInfo('powerChart'),
          secHeadings,
          metaDate: document.getElementById('printMetaDate').textContent,
          metaStd: document.getElementById('printMetaStd').textContent
        };
      })()`);

      // Switch to FA while still in print check (screen -> FA -> print) to verify Persian continuous sections 1..8 & RTL print charts
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`document.getElementById('btnLang').click();`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const printFa = await cdp.eval(`(() => {
        const panes = ['tab-6', 'tab-2', 'tab-3', 'tab-4', 'tab-5'].map(id => document.getElementById(id));
        panes.sort((a, b) => Number(getComputedStyle(a).order || 0) - Number(getComputedStyle(b).order || 0));
        const secHeadings = [];
        for (const p of panes) {
          for (const h of p.querySelectorAll('.prop-group-head, .print-sec-head')) {
            if (getComputedStyle(h).display !== 'none') {
              const sp = h.querySelector('span');
              if (sp && /بخش\\s+\\d+/.test(sp.textContent)) secHeadings.push(sp.textContent.trim());
            }
          }
        }
        return {
          dir: document.documentElement.dir,
          secHeadings,
          metaDate: document.getElementById('printMetaDate').textContent,
          c1Theme: document.getElementById('tensionChart').dataset.renderedTheme,
          c1Lang: document.getElementById('tensionChart').dataset.renderedLang,
          c2Theme: document.getElementById('powerChart').dataset.renderedTheme,
          c2Lang: document.getElementById('powerChart').dataset.renderedLang
        };
      })()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`(() => {
        document.documentElement.setAttribute('data-theme', 'light');
        document.getElementById('btnLang').click();
        document.getElementById('btnResetPreset').click();
      })()`);

      // Assertions for Print EN (including freshness: printed renderCount advances past pre-edit count!)
      assert(Number(printEn.c1.rc) > Number(prePrint.c1Before || 0),
        `Printed tensionChart must reflect fresh post-edit state (rc=${printEn.c1.rc} vs before=${prePrint.c1Before})`);
      assert(Number(printEn.c2.rc) > Number(prePrint.c1Before || 0),
        `Printed powerChart must reflect fresh post-edit state (rc=${printEn.c2.rc} vs before=${prePrint.c1Before})`);
      assert.strictEqual(printEn.slackBanner, 'none', 'Slack banner must be hidden in @media print');
      assert.strictEqual(printEn.errBanner, 'none', 'Error banner must be hidden in @media print');
      assert.strictEqual(printEn.noticeBanner, 'none', 'Notice banner must be hidden in @media print');
      assert.strictEqual(printEn.btnSlack, 'none', '#btnSlackAutoT0 must be hidden in @media print');
      assert.strictEqual(printEn.btnErr, 'none', '#btnErrReset must be hidden in @media print');
      assert.strictEqual(printEn.btnPrintDos, 'none', '#btnPrintDossier must be hidden in @media print');
      assert.strictEqual(printEn.dosCompHead, 'none', 'Duplicate Tab 06 Section 5 compliance head stays hidden in print');
      assert.strictEqual(printEn.c1.boxDisplay, 'block', '#tab2ChartBox MUST print (not display:none)');
      assert.strictEqual(printEn.c2.boxDisplay, 'block', '#tab3ChartBox MUST print (not display:none)');
      assert(printEn.c1.h >= 150 && printEn.c2.h >= 150, `Printed charts must have visible height: ${printEn.c1.h}, ${printEn.c2.h}`);
      assert.strictEqual(printEn.c1.theme, 'print-light');
      assert.strictEqual(printEn.c2.theme, 'print-light');
      assert(printEn.c1.bg[0] > 240 && printEn.c1.bg[1] > 240 && printEn.c1.bg[2] > 240, `Print tensionChart must have crisp white bg even from Dark Theme, got ${printEn.c1.bg}`);
      assert(printEn.c2.bg[0] > 240 && printEn.c2.bg[1] > 240 && printEn.c2.bg[2] > 240, `Print powerChart must have crisp white bg even from Dark Theme, got ${printEn.c2.bg}`);
      assert(printEn.c1.nonBg > 20 && printEn.c2.nonBg > 20, `Printed charts from hidden Tab 01 must NOT be blank (nonBg=${printEn.c1.nonBg}, ${printEn.c2.nonBg})`);
      assert.strictEqual(printEn.secHeadings.length, 8, `Expected exactly 8 continuous print sections, got ${printEn.secHeadings.length}: ${JSON.stringify(printEn.secHeadings)}`);
      printEn.secHeadings.forEach((h, i) => {
        assert(h.startsWith(`Section ${i + 1}:`), `Print section #${i + 1} out of sequence: ${h}`);
      });
      assert(printEn.metaDate.includes('DATE:') && printEn.metaStd.includes('BS EN') && printEn.metaStd.includes('Scenario:') && /(PASS|WARN|FAIL)\s*\[\d+\s*\/\s*\d+\]/.test(printEn.metaStd), `${printEn.metaDate} | ${printEn.metaStd}`);

      // Assertions for Print FA
      assert.strictEqual(printFa.dir, 'rtl');
      assert.strictEqual(printFa.secHeadings.length, 8, `Expected 8 continuous FA print sections, got: ${JSON.stringify(printFa.secHeadings)}`);
      printFa.secHeadings.forEach((h, i) => {
        assert(h.startsWith(`بخش ${i + 1}:`), `FA print section #${i + 1} out of sequence: ${h}`);
      });
      assert(printFa.metaDate.includes('تاریخ:'), printFa.metaDate);
      assert.strictEqual(printFa.c1Theme, 'print-light');
      assert.strictEqual(printFa.c2Theme, 'print-light');
      assert.strictEqual(printFa.c1Lang, 'fa');
      assert.strictEqual(printFa.c2Lang, 'fa');
    });

    // 26. F-21 Real-browser Mobile (<= 680 px) & Persian RTL Layout Verification (Audit §4.3 coverage closure)
    await step('26. F-21: Real browser mobile viewport (390x844 <= 680px) & Persian RTL layout responsiveness across Tabs 01-06', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 390, height: 844, deviceScaleFactor: 1, mobile: false
      });
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);

      const mobRes = await cdp.eval(`(async () => {
        const trackCount = (el, prop) => {
          if (!el) return 0;
          const val = getComputedStyle(el)[prop] || '';
          return val.trim().split(/\\s+/).filter(Boolean).length;
        };
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-1"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const enMob = {
          vw: window.innerWidth,
          dir: document.documentElement.dir,
          lang: document.documentElement.lang,
          datumCols: trackCount(document.querySelector('.datum-strip'), 'gridTemplateColumns'),
          splitCols: trackCount(document.querySelector('#tab-1 .inputs-grid-2'), 'gridTemplateColumns'),
          overall: document.getElementById('overallStatusCode').textContent,
          btnVisible: document.getElementById('overallStatusBtn').getBoundingClientRect().width > 40
        };

        // Switch to Tab 04 & Tab 06 in mobile EN
        document.querySelector('[data-tab="tab-4"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        enMob.t4HeaderFlex = getComputedStyle(document.getElementById('t4HeaderBar')).display === 'flex';
        document.querySelector('[data-tab="tab-6"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        enMob.dossierCardBlock = getComputedStyle(document.querySelector('#dossierDesignBasisWrap .design-basis-table tr.db-input-row')).display === 'block';

        // Switch to Persian RTL on mobile viewport (390x844)
        document.getElementById('btnLang').click();
        document.querySelector('[data-tab="tab-1"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const faMob = {
          vw: window.innerWidth,
          dir: document.documentElement.dir,
          lang: document.documentElement.lang,
          bodyDir: getComputedStyle(document.body).direction,
          datumCols: trackCount(document.querySelector('.datum-strip'), 'gridTemplateColumns'),
          splitCols: trackCount(document.querySelector('#tab-1 .inputs-grid-2'), 'gridTemplateColumns'),
          geomSub: document.getElementById('datGeomSub').textContent,
          overall: document.getElementById('overallStatusCode').textContent
        };

        document.querySelector('[data-tab="tab-4"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        faMob.t4HeaderFlex = getComputedStyle(document.getElementById('t4HeaderBar')).display === 'flex';
        faMob.t4Badge = document.getElementById('t4StdBadge').textContent;
        faMob.hasPersianDigits = /[\\u06F0-\\u06F9\\u0660-\\u0669]/.test(
          document.getElementById('kpiPower').textContent +
          document.getElementById('kpiTension').textContent +
          document.getElementById('validationTableBody').textContent
        );
        faMob.hasNaN = /\\bNaN\\b|\\bInfinity\\b|\\bundefined\\b/.test(
          document.getElementById('validationTableBody').textContent +
          document.getElementById('calcSheetBody').textContent
        );

        // Restore EN & Tab 01
        document.getElementById('btnLang').click();
        document.querySelector('[data-tab="tab-1"]').click();
        return { enMob, faMob };
      })()`);

      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
      });

      assert.strictEqual(mobRes.enMob.vw, 390);
      assert.strictEqual(mobRes.enMob.dir, 'ltr');
      assert.strictEqual(mobRes.enMob.datumCols, 2, `Mobile <=680px .datum-strip must collapse to 2 columns, got ${mobRes.enMob.datumCols}`);
      assert.strictEqual(mobRes.enMob.t4HeaderFlex, true, 'Mobile Tab 04 compact header bar must use flex layout');
      assert.strictEqual(mobRes.enMob.splitCols, 1, `Mobile <=680px .split-layout must collapse to 1 column, got ${mobRes.enMob.splitCols}`);
      assert.strictEqual(mobRes.enMob.dossierCardBlock, true, 'Mobile <=680px .design-basis-table rows must render as vertical cards (display: block)');
      assert.strictEqual(mobRes.enMob.overall, 'FAIL [10 / 12]');
      assert.strictEqual(mobRes.enMob.btnVisible, true);

      assert.strictEqual(mobRes.faMob.vw, 390);
      assert.strictEqual(mobRes.faMob.dir, 'rtl');
      assert.strictEqual(mobRes.faMob.lang, 'fa');
      assert.strictEqual(mobRes.faMob.bodyDir, 'rtl');
      assert.strictEqual(mobRes.faMob.datumCols, 2, `FA Mobile .datum-strip must collapse to 2 columns, got ${mobRes.faMob.datumCols}`);
      assert.strictEqual(mobRes.faMob.t4HeaderFlex, true, 'FA Mobile Tab 04 compact header bar must use flex layout');
      assert.strictEqual(mobRes.faMob.splitCols, 1, `FA Mobile .split-layout must collapse to 1 column, got ${mobRes.faMob.splitCols}`);
      assert(mobRes.faMob.geomSub.includes('شیب:'), mobRes.faMob.geomSub);
      assert(mobRes.faMob.t4Badge.includes('اروپایی'), mobRes.faMob.t4Badge);
      assert.strictEqual(mobRes.faMob.overall, 'FAIL [10 / 12]');
      assert.strictEqual(mobRes.faMob.hasPersianDigits, false, 'FA mobile output must keep uniform ASCII digits');
      assert.strictEqual(mobRes.faMob.hasNaN, false, 'Zero NaN/Infinity/undefined in FA mobile layout');
    });

    // 27. Simplified Table 4-1 (7 columns): exact header order, Key Inputs +N toggle, clean Allowable Limit, isolated Reference & N/A reasons
    await step('27. Simplified Table 4-1 (7 columns): exact order, key inputs +N expand/collapse, clean limits, Reference isolation & N/A reasons', async () => {
      const res = await cdp.eval(`(() => {
        const setVal = (id, val, ev = 'change') => {
          const el = document.getElementById(id);
          el.value = String(val);
          el.dispatchEvent(new Event(ev, { bubbles: true }));
        };
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-4"]').click();
        const headers = Array.from(document.querySelectorAll('#tab-4 .table-checks-audit thead th')).map(th => th.textContent.trim());
        const rows = Array.from(document.querySelectorAll('#validationTableBody tr'));
        const rowInfo = rows.map(tr => {
          const inputsCell = tr.cells[2];
          const refCell = tr.cells[5];
          const primaryChips = Array.from(inputsCell.querySelectorAll(':scope > .chk-inputs-wrap > .basis-input-chip'));
          const moreBtn = inputsCell.querySelector('.inputs-more-btn');
          const extraWrap = inputsCell.querySelector('.chk-inputs-extra');
          const refs = Array.from(refCell.querySelectorAll('.basis-ref[data-ref-id]'));
          return {
            id: tr.cells[0].textContent.trim(),
            colCount: tr.cells.length,
            status: tr.getAttribute('data-check-status'),
            hasShortReason: !!tr.cells[1].querySelector('.chk-short-reason'),
            primaryCount: primaryChips.length,
            hasIxxCode: /\\bI-\\d{2}\\b/.test(inputsCell.textContent),
            hasMoreBtn: !!moreBtn,
            extraHiddenInit: extraWrap ? extraWrap.hidden : true,
            limitText: tr.cells[4].textContent.trim(),
            refCount: refs.length,
            refCellHasChips: refCell.querySelectorAll('.basis-input-chip').length > 0
          };
        });

        // Test clicking +N button on CHK-03 toggles extra inputs open and closed
        const chk03Btn = document.querySelector('#validationTableBody tr[data-check-id="CHK-03"] .inputs-more-btn');
        const chk03Extra = document.querySelector('#validationTableBody tr[data-check-id="CHK-03"] .chk-inputs-extra');
        const initText = chk03Btn ? chk03Btn.textContent.trim() : '';
        if (chk03Btn) chk03Btn.click();
        const openState = {
          expanded: chk03Btn ? chk03Btn.getAttribute('aria-expanded') : null,
          btnText: chk03Btn ? chk03Btn.textContent.trim() : '',
          extraVisible: chk03Extra ? !chk03Extra.hidden : false,
          extraChipCount: chk03Extra ? chk03Extra.querySelectorAll('.basis-input-chip').length : 0
        };
        if (chk03Btn) chk03Btn.click();
        const closedState = {
          expanded: chk03Btn ? chk03Btn.getAttribute('aria-expanded') : null,
          btnText: chk03Btn ? chk03Btn.textContent.trim() : '',
          extraHidden: chk03Extra ? chk03Extra.hidden : false
        };

        // Test ice ON adds C1/C2 tag under Calculated Value
        const iceCb = document.getElementById('inIceEnabled');
        iceCb.checked = true; iceCb.dispatchEvent(new Event('change', { bubbles: true }));
        const chk03GovIce = document.querySelector('#validationTableBody tr[data-check-id="CHK-03"] .chk-gov-tag')?.textContent.trim() || '';
        iceCb.checked = false; iceCb.dispatchEvent(new Event('change', { bubbles: true }));

        setVal('inRopeLoop', 'open', 'change');
        setVal('inStationWindShelter', 'sheltered', 'change');
        const naChk02 = document.querySelector('#validationTableBody tr[data-check-id="CHK-02"] .chk-short-reason');
        const naChk12 = document.querySelector('#validationTableBody tr[data-check-id="CHK-12"] .chk-short-reason');
        const resObj = {
          headers,
          rowCount: rows.length,
          rowInfo,
          initText,
          openState,
          closedState,
          chk03GovIce,
          naChk02Text: naChk02 ? naChk02.textContent.trim() : '',
          naChk12Text: naChk12 ? naChk12.textContent.trim() : ''
        };
        document.getElementById('btnResetPreset').click();
        return resObj;
      })()`);

      assert.deepStrictEqual(res.headers, ['ID', 'Criterion', 'Inputs', 'Calculated Value', 'Allowable Limit', 'Reference', 'Status']);
      assert.strictEqual(res.rowCount, 12);
      for (const r of res.rowInfo) {
        assert.strictEqual(r.colCount, 7, `${r.id} must have 7 cells`);
        assert(r.primaryCount >= 1 && r.primaryCount <= 5, `${r.id} primary inputs must be 1..5, got ${r.primaryCount}`);
        assert.strictEqual(r.hasIxxCode, false, `${r.id} Inputs cell must NOT show I-xx codes`);
        if (r.status === 'pass') assert.strictEqual(r.hasShortReason, false, `PASS row ${r.id} must have no extra Criterion text`);
        assert(!/\(EN|\(GB|GB §|TSG|IEC 60034/.test(r.limitText), `${r.id} Allowable Limit must not repeat standard refs: ${r.limitText}`);
        assert(r.refCount >= 1, `${r.id} must have >= 1 .basis-ref[data-ref-id] in Reference col`);
        assert.strictEqual(r.refCellHasChips, false, `${r.id} Reference col must not contain input chips`);
      }
      assert(/^\+\d+$/.test(res.initText), `CHK-03 +N button initial text mismatch: ${res.initText}`);
      assert.strictEqual(res.openState.expanded, 'true');
      assert.strictEqual(res.openState.extraVisible, true);
      assert(res.openState.extraChipCount >= 10, `CHK-03 extra inputs must expand >=10 chips, got ${res.openState.extraChipCount}`);
      assert.strictEqual(res.closedState.expanded, 'false');
      assert.strictEqual(res.closedState.extraHidden, true);
      assert.strictEqual(res.closedState.btnText, res.initText);
      assert(/n\/0\s*·\s*C[12]/.test(res.chk03GovIce), `CHK-03 with ice must show n/0 · C1/C2 tag, got: ${res.chk03GovIce}`);
      assert(res.naChk02Text.includes('Open Loop'), `CHK-02 N/A reason missing: ${res.naChk02Text}`);
      assert(res.naChk12Text.includes('sheltered'), `CHK-12 N/A reason missing: ${res.naChk12Text}`);
    });

    // 28. Design Basis D6: Out-of-range input shows Design Basis table without switching to Tab 06, marks Out of range, halts header without verdict & keeps print blocked
    await step('28. Design Basis (D6): Out-of-range input shows Design Basis table on current tab with Out of range, halted header & blocked print', async () => {
      const res = await cdp.eval(`(() => {
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-1"]').click();
        const elV = document.getElementById('inV');
        elV.value = '25';
        elV.dispatchEvent(new Event('input', { bubbles: true }));

        const wrap = document.getElementById('invalidDesignBasisWrap');
        const vRow = wrap.querySelector('tr[data-input-key="v"]');
        const header = wrap.querySelector('.db-header');

        document.getElementById('btnPrint').click();
        const noticeEn = document.getElementById('globalNoticeMsg').textContent;

        document.getElementById('btnLang').click();
        const vRowFa = wrap.querySelector('tr[data-input-key="v"]');
        const headerFa = wrap.querySelector('.db-header');

        const out = {
          activeTab: document.querySelector('.tab-pane.active').id,
          wrapVisible: !wrap.classList.contains('hidden') && getComputedStyle(wrap).display !== 'none',
          headerEn: header ? header.textContent : '',
          hasVerdictInHeaderEn: !!(header && /PASS|FAIL|WARN|\\[\\d+\\s*\\/\\s*\\d+\\]/.test(header.textContent)),
          vRowStatusEn: vRow ? vRow.getAttribute('data-input-status') : '',
          vRowTextEn: vRow ? vRow.textContent : '',
          noticeEn,
          headerFa: headerFa ? headerFa.textContent : '',
          vRowTextFa: vRowFa ? vRowFa.textContent : ''
        };

        document.getElementById('btnLang').click();
        document.getElementById('btnResetPreset').click();
        return out;
      })()`);

      assert.strictEqual(res.activeTab, 'tab-1', 'User stays on Tab 01 without switching to Tab 06');
      assert.strictEqual(res.wrapVisible, true, 'D6 #invalidDesignBasisWrap must be visible on Tab 01');
      assert(res.headerEn.includes('Calculation halted'), res.headerEn);
      assert.strictEqual(res.hasVerdictInHeaderEn, false, `D6 header must NOT show overall verdict or check numbers: ${res.headerEn}`);
      assert.strictEqual(res.vRowStatusEn, 'out_of_range');
      assert(res.vRowTextEn.includes('25') && res.vRowTextEn.includes('Out of range'), res.vRowTextEn);
      assert(res.noticeEn.includes('invalid'), `Print must remain blocked in D6 invalid state: ${res.noticeEn}`);
      assert(res.headerFa.includes('محاسبه متوقف شد'), res.headerFa);
      assert(res.vRowTextFa.includes('خارج از بازه'), res.vRowTextFa);
    });

    // 29. Design Basis @media print (D2): Header & full 5-group inputs table appear exactly once, Basis column hides numeric values & keeps .basis-ref
    await step('29. Design Basis @media print (D2): Header & full 5-group table appear once, Basis hides values & keeps .basis-ref', async () => {
      await cdp.eval(`document.getElementById('btnResetPreset').click();`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const pRes = await cdp.eval(`(() => {
        const isVis = el => {
          if (!el) return false;
          let cur = el;
          while (cur && cur.nodeType === 1) {
            if (getComputedStyle(cur).display === 'none') return false;
            cur = cur.parentElement;
          }
          return true;
        };
        const visibleDbHeaders = Array.from(document.querySelectorAll('.db-header')).filter(isVis);
        const printHeaderVis = isVis(document.querySelector('.print-dossier-header'));
        const printHeaderHasSub = !!document.querySelector('.print-dossier-header [data-i18n="printSub"]');
        const visibleTables = Array.from(document.querySelectorAll('.design-basis-table')).filter(isVis);
        const visibleGroups = Array.from(document.querySelectorAll('#dossierDesignBasisWrap tr.db-group-row')).filter(isVis);
        const visibleInputs = Array.from(document.querySelectorAll('#dossierDesignBasisWrap tr.db-input-row')).filter(isVis);
        const moreBtnsVisible = Array.from(document.querySelectorAll('#validationTableBody .inputs-more-btn')).filter(isVis);
        const basisRefsVisible = Array.from(document.querySelectorAll('#validationTableBody .basis-ref[data-ref-id]')).filter(isVis);
        const t4ScopeNotesVisible = Array.from(document.querySelectorAll('#tab-4 .std-basis-note')).filter(isVis);
        const t6ScopeNotesVisible = Array.from(document.querySelectorAll('#tab-6 .std-basis-note')).filter(isVis);
        return {
          dbHeaderCount: visibleDbHeaders.length,
          printHeaderVis,
          printHeaderHasSub,
          tableCount: visibleTables.length,
          groupCount: visibleGroups.length,
          inputCount: visibleInputs.length,
          moreBtnsVisibleCount: moreBtnsVisible.length,
          basisRefsVisibleCount: basisRefsVisible.length,
          t4ScopeNotesCount: t4ScopeNotesVisible.length,
          t6ScopeNotesCount: t6ScopeNotesVisible.length
        };
      })()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });

      assert.strictEqual(pRes.dbHeaderCount, 0, 'Basis of This Result header must NOT appear in print');
      assert.strictEqual(pRes.printHeaderVis, true, 'Clean 2-row .print-dossier-header must be visible in print');
      assert.strictEqual(pRes.printHeaderHasSub, false, '.print-dossier-header must NOT include scope subtitle');
      assert.strictEqual(pRes.tableCount, 1, `Design Basis inputs table must appear exactly once in print, got ${pRes.tableCount}`);
      assert.strictEqual(pRes.groupCount, 5, `All 5 input groups must appear in print, got ${pRes.groupCount}`);
      assert.strictEqual(pRes.inputCount, 41, `All 41 input rows must appear in print (D2), got ${pRes.inputCount}`);
      assert.strictEqual(pRes.moreBtnsVisibleCount, 0, 'Table 4-1 +N buttons must be hidden in print');
      assert.strictEqual(pRes.t4ScopeNotesCount, 0, 'Tab 04 must NOT contain .std-basis-note in print');
      assert.strictEqual(pRes.t6ScopeNotesCount, 1, 'Tab 06 Report must print .std-basis-note once');
      assert(pRes.basisRefsVisibleCount >= 12, `Table 4-1 .basis-ref must remain visible in print, got ${pRes.basisRefsVisibleCount}`);
    });

    // 30. Mobile 390x844 (FA & EN): Zero horizontal overflow on Tab 04 & Tab 06, vertical cards active & LTR on numbers/clauses
    await step('30. Mobile 390x844 (FA & EN): Zero horizontal scroll, vertical cards active & LTR on numbers/clauses', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 390, height: 844, deviceScaleFactor: 2, mobile: true
      });
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const mRes = await cdp.eval(`(async () => {
        const inspect = async (lang) => {
          if (document.documentElement.lang !== lang) document.getElementById('btnLang').click();
          document.querySelector('[data-tab="tab-4"]').click();
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const t4Scroll = document.scrollingElement.scrollWidth;
          const t4Vw = window.innerWidth;
          const t4TheadHidden = getComputedStyle(document.querySelector('#tab-4 .table-checks-audit thead')).display === 'none';
          const t4CardBlock = getComputedStyle(document.querySelector('#validationTableBody tr')).display === 'block';
          const t4RefDir = getComputedStyle(document.querySelector('#validationTableBody .basis-ref bdi')).direction;
          const t4IdDir = getComputedStyle(document.querySelector('#validationTableBody .chk-cell-id bdi')).direction;

          document.querySelector('[data-tab="tab-6"]').click();
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const t6Scroll = document.scrollingElement.scrollWidth;
          const t6Vw = window.innerWidth;
          const t6TheadHidden = getComputedStyle(document.querySelector('#dossierDesignBasisWrap .design-basis-table thead')).display === 'none';
          const t6CardBlock = getComputedStyle(document.querySelector('#dossierDesignBasisWrap tr.db-input-row')).display === 'block';
          const t6CodeDir = getComputedStyle(document.querySelector('#dossierDesignBasisWrap .db-code')).direction;
          return { t4Scroll, t4Vw, t4TheadHidden, t4CardBlock, t4RefDir, t4IdDir, t6Scroll, t6Vw, t6TheadHidden, t6CardBlock, t6CodeDir };
        };
        const en = await inspect('en');
        const fa = await inspect('fa');
        if (document.documentElement.lang !== 'en') document.getElementById('btnLang').click();
        document.querySelector('[data-tab="tab-1"]').click();
        return { en, fa };
      })()`);
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
      });

      for (const [lang, r] of [['en', mRes.en], ['fa', mRes.fa]]) {
        assert(r.t4Scroll <= r.t4Vw, `[${lang}] Tab 04 horizontal overflow at 390px: scrollWidth=${r.t4Scroll} > innerWidth=${r.t4Vw}`);
        assert(r.t6Scroll <= r.t6Vw, `[${lang}] Tab 06 horizontal overflow at 390px: scrollWidth=${r.t6Scroll} > innerWidth=${r.t6Vw}`);
        assert.strictEqual(r.t4TheadHidden, true, `[${lang}] Tab 04 table thead must hide on mobile`);
        assert.strictEqual(r.t4CardBlock, true, `[${lang}] Tab 04 rows must render as vertical cards`);
        assert.strictEqual(r.t6TheadHidden, true, `[${lang}] Tab 06 Design Basis thead must hide on mobile`);
        assert.strictEqual(r.t6CardBlock, true, `[${lang}] Tab 06 Design Basis rows must render as vertical cards`);
        assert.strictEqual(r.t4RefDir, 'ltr', `[${lang}] .basis-ref bdi must be LTR`);
        assert.strictEqual(r.t4IdDir, 'ltr', `[${lang}] Check ID bdi must be LTR`);
        assert.strictEqual(r.t6CodeDir, 'ltr', `[${lang}] Input code bdi must be LTR`);
      }
    });

    // 31. All 6 Concise Tab Labels in FA & EN (tab buttons & statusbar indicator)
    await step('31. Tab labels & statusbar indicator match concise FA/EN names across all 6 tabs', async () => {
      const expected = [
        { tab: 'tab-1', idx: '01', en: 'Inputs', fa: 'ورودی‌ها' },
        { tab: 'tab-2', idx: '02', en: 'Rope & Sheaves', fa: 'کابل و فلکه‌ها' },
        { tab: 'tab-3', idx: '03', en: 'Outputs', fa: 'خروجی‌ها' },
        { tab: 'tab-4', idx: '04', en: 'Checks', fa: 'بررسی‌ها' },
        { tab: 'tab-5', idx: '05', en: 'Schematic', fa: 'شماتیک' },
        { tab: 'tab-6', idx: '06', en: 'Report', fa: 'گزارش' }
      ];
      const res = await cdp.eval(`(() => {
        const tabs = ['tab-1', 'tab-2', 'tab-3', 'tab-4', 'tab-5', 'tab-6'];
        const collect = () => tabs.map((tab, i) => {
          const btn = document.querySelector('[data-tab="' + tab + '"]');
          btn.click();
          const lblEl = btn.querySelector('[data-i18n="navTab' + (i + 1) + '"]');
          return {
            tab,
            btn: lblEl ? lblEl.textContent.trim() : '',
            sb: document.getElementById('sbTabIndicator').textContent.trim()
          };
        });
        if (document.documentElement.lang !== 'en') document.getElementById('btnLang').click();
        const en = collect();
        document.getElementById('btnLang').click();
        const fa = collect();
        document.getElementById('btnLang').click();
        document.querySelector('[data-tab="tab-1"]').click();
        return { en, fa };
      })()`);

      expected.forEach((exp, i) => {
        assert.strictEqual(res.en[i].btn, exp.en, `EN ${exp.tab} button label`);
        assert.strictEqual(res.en[i].sb, `TAB ${exp.idx} / 06 · ${exp.en}`, `EN ${exp.tab} statusbar`);
        assert.strictEqual(res.fa[i].btn, exp.fa, `FA ${exp.tab} button label`);
        assert.strictEqual(res.fa[i].sb, `تب ${exp.idx} / 06 · ${exp.fa}`, `FA ${exp.tab} statusbar`);
      });
    });

    // 32. Standard Ref Card — Mouse Hover Delay (<300ms closed, >300ms open), Hoverable Card, Leave Close, Swap, Multi-Limit Context, IEC & Range
    await step('32. Standard Ref Card (Mouse): 300ms delay, card stay-open, leave close, swap, multi-limit context (D7), IEC (D8) & range (D5)', async () => {
      await cdp.eval(`(() => {
        if (document.documentElement.lang !== 'en') document.getElementById('btnLang').click();
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-4"]').click();
      })()`);
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);

      const getRect = async (sel) => cdp.eval(`(() => {
        const el = document.querySelector(${JSON.stringify(sel)});
        if (!el) return null;
        let r = el.getBoundingClientRect();
        if (r.top < 40 || r.bottom > window.innerHeight - 40) {
          el.scrollIntoView({ block: 'center', inline: 'nearest' });
          r = el.getBoundingClientRect();
        }
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: r.width, h: r.height };
      })()`);

      const ref1 = await getRect('#validationTableBody tr[data-check-id="CHK-01"] .basis-ref[data-ref-id="EN12927_T6"]');
      assert(ref1, 'Missing CHK-01 EN12927_T6 .basis-ref button');

      // Hover ref1: must stay hidden before 300ms, open after 300ms
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: ref1.x, y: ref1.y });
      await new Promise(r => setTimeout(r, 120));
      const before300 = await cdp.eval(`document.getElementById('stdRefCard').hidden`);
      assert.strictEqual(before300, true, 'Card must NOT open before 300ms hover delay');

      await new Promise(r => setTimeout(r, 260));
      const after300 = await cdp.eval(`(() => {
        const card = document.getElementById('stdRefCard');
        const trig = document.querySelector('#validationTableBody tr[data-check-id="CHK-01"] .basis-ref[data-ref-id="EN12927_T6"]');
        const r = card.getBoundingClientRect();
        return {
          hidden: card.hidden,
          text: card.textContent,
          ariaDesc: trig.getAttribute('aria-describedby'),
          boxShadow: getComputedStyle(card).boxShadow,
          cx: Math.round(r.left + r.width / 2),
          cy: Math.round(r.top + r.height / 2)
        };
      })()`);
      assert.strictEqual(after300.hidden, false, 'Card must open after 300ms hover');
      assert.strictEqual(after300.ariaDesc, 'stdRefCard', 'aria-describedby must point to stdRefCard while open');
      assert.strictEqual(after300.boxShadow, 'none', 'Card must have zero box-shadow (D2)');
      assert(after300.text.includes('BS EN 12927:2019') && after300.text.includes('Table 6') && after300.text.includes('D_bull/d') && !after300.text.includes('D_ret/d'),
        `CHK-01 card must show EN12927_T6 and D_bull/d only: ${after300.text}`);

      // Move pointer into the card -> stays open
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: after300.cx, y: after300.cy });
      await new Promise(r => setTimeout(r, 240));
      const inCardStillOpen = await cdp.eval(`!document.getElementById('stdRefCard').hidden`);
      assert.strictEqual(inCardStillOpen, true, 'Card must remain open when pointer enters card');

      // Move pointer to 2nd ref on CHK-01 -> swaps to GB 19402 4.2.5.1 (single clause only)
      const ref2 = await getRect('#validationTableBody tr[data-check-id="CHK-01"] .basis-ref[data-ref-id="GB19402_4_2_5_1"]');
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: ref2.x, y: ref2.y });
      await new Promise(r => setTimeout(r, 120));
      const swapped = await cdp.eval(`({ hidden: document.getElementById('stdRefCard').hidden, text: document.getElementById('stdRefCard').textContent })`);
      assert.strictEqual(swapped.hidden, false, 'Card must remain open when hovering 2nd ref');
      assert(swapped.text.includes('GB 19402-2012') && swapped.text.includes('4.2.5.1') && !swapped.text.includes('BS EN 12927:2019'),
        `Card must swap strictly to 2nd clause: ${swapped.text}`);

      // Leave to neutral top-left area -> closes after 150ms
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
      await new Promise(r => setTimeout(r, 240));
      const afterLeave = await cdp.eval(`({
        hidden: document.getElementById('stdRefCard').hidden,
        ariaDesc: document.querySelector('#validationTableBody tr[data-check-id="CHK-01"] .basis-ref[data-ref-id="GB19402_4_2_5_1"]').getAttribute('aria-describedby')
      })`);
      assert.strictEqual(afterLeave.hidden, true, 'Card must close after leaving trigger & card');
      assert.strictEqual(afterLeave.ariaDesc, null, 'aria-describedby must be removed when closed');

      // Hover IEC 60034-1 (CHK-10) -> outsideProjectRefs notice & ZERO limits section (Decision 8)
      const iecPos = await getRect('#validationTableBody tr[data-check-id="CHK-10"] .basis-ref[data-ref-id="IEC_60034_1"]');
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: iecPos.x, y: iecPos.y });
      await new Promise(r => setTimeout(r, 380));
      const iecCard = await cdp.eval(`(() => {
        const c = document.getElementById('stdRefCard');
        return { hidden: c.hidden, text: c.textContent, hasLimits: !!c.querySelector('.std-ref-limits') };
      })()`);
      assert.strictEqual(iecCard.hidden, false);
      assert.strictEqual(iecCard.hasLimits, false, 'IEC_60034_1 card must NOT render limits section (D8)');
      assert(iecCard.text.includes('IEC 60034-1') && iecCard.text.includes('not included in the project reference collection') && iecCard.text.includes('CHK-10'),
        `Unexpected IEC card content: ${iecCard.text}`);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
      await new Promise(r => setTimeout(r, 220));

      // Switch to EN_GB and hover range GB19402_5_5_1_TO_5_5_3 -> shows all 3 members (Decision 5)
      await cdp.eval(`(() => {
        document.getElementById('stdModeSelect').value = 'EN_GB';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
      const rngPos = await getRect('#validationTableBody tr[data-check-id="CHK-08"] .basis-ref[data-ref-id="GB19402_5_5_1_TO_5_5_3"]');
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rngPos.x, y: rngPos.y });
      await new Promise(r => setTimeout(r, 380));
      const rngCard = await cdp.eval(`(() => {
        const c = document.getElementById('stdRefCard');
        return {
          hidden: c.hidden,
          members: Array.from(c.querySelectorAll('.std-ref-member')).map(m => m.getAttribute('data-member-ref-id')),
          text: c.textContent
        };
      })()`);
      assert.strictEqual(rngCard.hidden, false);
      assert.deepStrictEqual(rngCard.members, ['GB19402_5_5_1', 'GB19402_5_5_2', 'GB19402_5_5_3'], 'Range card must display all 3 members');
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 });
      await new Promise(r => setTimeout(r, 220));
    });

    // 33. Standard Ref Card — Keyboard Navigation (Tab opens immediately, Esc closes & retains focus on trigger)
    await step('33. Standard Ref Card (Keyboard): Focus/Tab opens immediately, Esc closes & keeps focus on trigger', async () => {
      await cdp.eval(`(() => {
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.querySelector('[data-tab="tab-4"]').click();
        const firstBtn = document.querySelector('#validationTableBody tr[data-check-id="CHK-01"] .basis-ref[data-ref-id="EN12927_T6"]');
        firstBtn.focus();
      })()`);

      const onFocus = await cdp.eval(`(() => {
        const c = document.getElementById('stdRefCard');
        const active = document.activeElement;
        return {
          hidden: c.hidden,
          text: c.textContent,
          activeRef: active ? active.getAttribute('data-ref-id') : null,
          ariaDesc: active ? active.getAttribute('aria-describedby') : null
        };
      })()`);
      assert.strictEqual(onFocus.hidden, false, 'Focusing .basis-ref must open card immediately');
      assert.strictEqual(onFocus.activeRef, 'EN12927_T6');
      assert.strictEqual(onFocus.ariaDesc, 'stdRefCard');

      // Press Escape -> card closes & focus stays on exact same .basis-ref trigger
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      const afterEsc = await cdp.eval(`(() => {
        const c = document.getElementById('stdRefCard');
        const active = document.activeElement;
        return {
          hidden: c.hidden,
          activeRef: active ? active.getAttribute('data-ref-id') : null,
          activeChk: active ? active.getAttribute('data-check-id') : null,
          ariaDesc: active ? active.getAttribute('aria-describedby') : null
        };
      })()`);
      assert.strictEqual(afterEsc.hidden, true, 'Esc must close card');
      assert.strictEqual(afterEsc.activeRef, 'EN12927_T6', 'Esc must keep focus on the trigger button');
      assert.strictEqual(afterEsc.activeChk, 'CHK-01');
      assert.strictEqual(afterEsc.ariaDesc, null);

      // Press Tab -> advances to 2nd .basis-ref and opens its card
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      const afterTab = await cdp.eval(`(() => {
        const c = document.getElementById('stdRefCard');
        const active = document.activeElement;
        return { hidden: c.hidden, activeRef: active ? active.getAttribute('data-ref-id') : null, text: c.textContent };
      })()`);
      assert.strictEqual(afterTab.hidden, false, 'Tab onto next .basis-ref must open card');
      assert.strictEqual(afterTab.activeRef, 'GB19402_4_2_5_1');
      assert(afterTab.text.includes('GB 19402-2012') && afterTab.text.includes('4.2.5.1'), afterTab.text);
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    });

    // 34. Standard Ref Card — Touch / Pointer Coarse (44x44px hit targets, zero overlap, tap toggle, outside tap & Close button)
    await step('34. Standard Ref Card (Touch/Coarse): >=44x44px non-overlapping hit targets, tap toggle, outside tap & Close button', async () => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 360, height: 740, deviceScaleFactor: 1, mobile: false
      });
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
      await cdp.send('Emulation.setEmulatedMedia', {
        media: 'screen',
        features: [{ name: 'pointer', value: 'coarse' }]
      });
      await cdp.eval(`(() => {
        document.querySelector('[data-tab="tab-4"]').click();
      })()`);
      await cdp.eval(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);

      // Verify every .basis-ref has >= 44x44px hit area and ZERO overlap with adjacent .basis-ref in same row
      const hitAudit = await cdp.eval(`(() => {
        const rows = Array.from(document.querySelectorAll('#validationTableBody tr'));
        const small = [];
        const overlaps = [];
        let total = 0;
        for (const tr of rows) {
          const btns = Array.from(tr.querySelectorAll('.basis-ref[data-ref-id]'));
          const rects = btns.map(b => ({ id: b.getAttribute('data-ref-id'), r: b.getBoundingClientRect() }));
          for (const item of rects) {
            total++;
            if (item.r.width < 43.5 || item.r.height < 43.5) {
              small.push({ chk: tr.getAttribute('data-check-id'), id: item.id, w: item.r.width, h: item.r.height });
            }
          }
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i].r;
              const b = rects[j].r;
              const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (xOverlap > 0.5 && yOverlap > 0.5) {
                overlaps.push({ chk: tr.getAttribute('data-check-id'), a: rects[i].id, b: rects[j].id, xOverlap, yOverlap });
              }
            }
          }
        }
        return { total, small, overlaps };
      })()`);
      assert(hitAudit.total >= 20, `Expected >=20 atomic .basis-ref buttons, got ${hitAudit.total}`);
      assert.deepStrictEqual(hitAudit.small, [], `Coarse-pointer .basis-ref hit target < 44x44px: ${JSON.stringify(hitAudit.small)}`);
      assert.deepStrictEqual(hitAudit.overlaps, [], `Coarse-pointer adjacent .basis-ref overlap detected: ${JSON.stringify(hitAudit.overlaps)}`);

      // Real touch tap on first .basis-ref -> opens bottom sheet card with Close button
      const tapPt = await cdp.eval(`(() => {
        const b = document.querySelector('#validationTableBody tr[data-check-id="CHK-01"] .basis-ref[data-ref-id="EN12927_T6"]');
        b.scrollIntoView({ block: 'center' });
        const r = b.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })()`);
      await cdp.send('Input.synthesizeTapGesture', { x: tapPt.x, y: tapPt.y, gestureSourceType: 'touch' });
      await new Promise(r => setTimeout(r, 120));

      const afterTap1 = await cdp.eval(`(() => {
        const c = document.getElementById('stdRefCard');
        const closeBtn = c.querySelector('[data-std-ref-close]');
        const cr = closeBtn ? closeBtn.getBoundingClientRect() : null;
        return {
          hidden: c.hidden,
          isBottomSheet: c.classList.contains('is-bottom-sheet'),
          hasClose: !!closeBtn,
          closePt: cr ? { x: Math.round(cr.left + cr.width / 2), y: Math.round(cr.top + cr.height / 2) } : null
        };
      })()`);
      assert.strictEqual(afterTap1.hidden, false, 'Touch tap must open card');
      assert.strictEqual(afterTap1.isBottomSheet, true, 'At 360px card must render as bottom sheet');
      assert.strictEqual(afterTap1.hasClose, true, 'Touch card must display Close button');

      // Tap Close button -> closes card
      await cdp.send('Input.synthesizeTapGesture', { x: afterTap1.closePt.x, y: afterTap1.closePt.y, gestureSourceType: 'touch' });
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(await cdp.eval(`document.getElementById('stdRefCard').hidden`), true, 'Close button tap must close card');

      // Tap again to open, then tap same ref to toggle closed
      await cdp.send('Input.synthesizeTapGesture', { x: tapPt.x, y: tapPt.y, gestureSourceType: 'touch' });
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(await cdp.eval(`document.getElementById('stdRefCard').hidden`), false, 'Re-tap must open card');
      await cdp.send('Input.synthesizeTapGesture', { x: tapPt.x, y: tapPt.y, gestureSourceType: 'touch' });
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(await cdp.eval(`document.getElementById('stdRefCard').hidden`), true, 'Second tap on same ref must toggle card closed');

      // Tap again to open, then tap outside -> closes card
      await cdp.send('Input.synthesizeTapGesture', { x: tapPt.x, y: tapPt.y, gestureSourceType: 'touch' });
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(await cdp.eval(`document.getElementById('stdRefCard').hidden`), false, 'Tap must re-open card');
      await cdp.send('Input.synthesizeTapGesture', { x: 10, y: 10, gestureSourceType: 'touch' });
      await new Promise(r => setTimeout(r, 120));
      assert.strictEqual(await cdp.eval(`document.getElementById('stdRefCard').hidden`), true, 'Outside tap must close card');

      // Restore desktop pointer
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen', features: [] });
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
      });
    });

    // 35. Standard Ref Card — Viewport Positioning & Bottom Sheet in Both FA & EN at 1366x768 & 360x740
    await step('35. Standard Ref Card (Positioning): 1366x768 & 360x740 (bottom sheet) in both FA & EN stay 100% inside viewport', async () => {
      for (const vp of [{ w: 1366, h: 768 }, { w: 360, h: 740 }]) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: false
        });
        for (const lang of ['en', 'fa']) {
          const vpRes = await cdp.eval(`(async () => {
            if (document.documentElement.lang !== ${JSON.stringify(lang)}) document.getElementById('btnLang').click();
            document.querySelector('[data-tab="tab-4"]').click();
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const allBtns = Array.from(document.querySelectorAll('#validationTableBody .basis-ref[data-ref-id]'));
            // Pick first, last, and right/left edge-most button
            let edgeBtn = allBtns[0];
            for (const b of allBtns) {
              const br = b.getBoundingClientRect();
              const er = edgeBtn.getBoundingClientRect();
              if (${JSON.stringify(lang)} === 'en' ? br.right > er.right : br.left < er.left) edgeBtn = b;
            }
            const targets = [allBtns[0], allBtns[allBtns.length - 1], edgeBtn];
            const checks = [];
            for (const btn of targets) {
              btn.scrollIntoView({ block: 'center', inline: 'nearest' });
              await new Promise(r => requestAnimationFrame(r));
              btn.click();
              await new Promise(r => requestAnimationFrame(r));
              const c = document.getElementById('stdRefCard');
              const r = c.getBoundingClientRect();
              // Verify internal card scroll does NOT close the card
              c.dispatchEvent(new Event('scroll', { bubbles: false }));
              const stillOpenAfterCardScroll = !c.hidden;
              checks.push({
                refId: btn.getAttribute('data-ref-id'),
                hidden: c.hidden,
                dir: c.dir,
                isBottomSheet: c.classList.contains('is-bottom-sheet'),
                stillOpenAfterCardScroll,
                left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height
              });
            }
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            return { vw: document.documentElement.clientWidth, vh: document.documentElement.clientHeight, checks };
          })()`);

          for (const ch of vpRes.checks) {
            assert.strictEqual(ch.hidden, false, `[${vp.w}x${vp.h}/${lang}/${ch.refId}] Card must be open`);
            assert.strictEqual(ch.dir, lang === 'fa' ? 'rtl' : 'ltr', `[${vp.w}x${vp.h}/${lang}] Card dir mismatch`);
            assert.strictEqual(ch.stillOpenAfterCardScroll, true, 'Internal card scroll must NOT close card');
            assert(ch.left >= -0.5 && ch.right <= vpRes.vw + 0.5 && ch.top >= -0.5 && ch.bottom <= vpRes.vh + 0.5,
              `[${vp.w}x${vp.h}/${lang}/${ch.refId}] Card outside viewport: ${JSON.stringify(ch)} (vw=${vpRes.vw}, vh=${vpRes.vh})`);
            if (vp.w < 680) {
              assert.strictEqual(ch.isBottomSheet, true, `[360px/${lang}] Must render as bottom sheet`);
              assert(Math.abs(ch.bottom - vpRes.vh) <= 2, `[360px/${lang}] Bottom sheet must anchor to viewport bottom: bottom=${ch.bottom}, vh=${vpRes.vh}`);
              assert(ch.height <= vp.h * 0.70, `[360px/${lang}] Bottom sheet height must be <= 68vh: h=${ch.height}`);
            } else {
              assert.strictEqual(ch.isBottomSheet, false, `[1366px/${lang}] Desktop must not be bottom sheet`);
              assert(ch.width <= 562, `[1366px/${lang}] Card max-width <= 560px, got ${ch.width}`);
            }
          }
        }
      }
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
      });
      await cdp.eval(`(() => { if (document.documentElement.lang !== 'en') document.getElementById('btnLang').click(); })()`);
    });

    // 36. Standard Ref Card Close on Input/StdMode Change & Print Mode Appendix + Plain-Text Table 4-1 Refs
    await step('36. Standard Ref Print & Re-render: Card closes on stdMode/input change; @media print hides card, shows expanded #stdRefAppendix & plain-text refs', async () => {
      // Open card on EN, then switch to EN_GB -> card MUST close immediately
      const closeOnChange = await cdp.eval(`(() => {
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-4"]').click();
        const b1 = document.querySelector('#validationTableBody tr[data-check-id="CHK-08"] .basis-ref[data-ref-id="EN12930_7_2_2"]');
        b1.click();
        const wasOpen = !document.getElementById('stdRefCard').hidden;
        document.getElementById('stdModeSelect').value = 'EN_GB';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        const closedAfterMode = document.getElementById('stdRefCard').hidden;
        // Click updated CHK-08 ref in EN_GB -> shows new content
        const bGb = document.querySelector('#validationTableBody tr[data-check-id="CHK-08"] .basis-ref[data-ref-id="GB19402_3_1_5"]');
        bGb.click();
        const newOpenText = document.getElementById('stdRefCard').textContent;
        return { wasOpen, closedAfterMode, newOpenText };
      })()`);
      assert.strictEqual(closeOnChange.wasOpen, true);
      assert.strictEqual(closeOnChange.closedAfterMode, true, 'Changing stdMode must close open card');
      assert(closeOnChange.newOpenText.includes('GB 19402-2012') && closeOnChange.newOpenText.includes('3.1.5'), `Re-opening after stdMode change must show updated ref: ${closeOnChange.newOpenText}`);

      // Emulate @media print while card is open in EN_GB -> card hidden, #stdRefAppendix visible with 5.5.1/5.5.2/5.5.3 rows (no duplicate range), plain-text Table 4-1 refs
      await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
      const printRes = await cdp.eval(`(() => {
        const card = document.getElementById('stdRefCard');
        const app = document.getElementById('stdRefAppendix');
        const appRows = Array.from(document.querySelectorAll('#stdRefAppendixBody tr')).map(tr => tr.getAttribute('data-ref-id'));
        const t4RefBtn = document.querySelector('#validationTableBody .basis-ref');
        const t4RefStyle = getComputedStyle(t4RefBtn);
        const t4Lines = Array.from(document.querySelectorAll('#validationTableBody tr')).map(tr => ({
          id: tr.getAttribute('data-check-id'),
          text: tr.querySelector('.basis-refs-line').textContent
        }));
        return {
          cardDisplay: getComputedStyle(card).display,
          appDisplay: getComputedStyle(app).display,
          appOrder: getComputedStyle(app).order,
          appRows,
          btnBorderBottom: t4RefStyle.borderBottomStyle,
          btnBg: t4RefStyle.backgroundColor,
          t4Lines,
          tab2Refs: document.querySelectorAll('#tab2ChecksBody .basis-ref').length,
          dosRefs: document.querySelectorAll('#dossierChecksBody .basis-ref').length
        };
      })()`);
      await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
      await cdp.eval(`(() => {
        document.getElementById('stdModeSelect').value = 'EN';
        document.getElementById('stdModeSelect').dispatchEvent(new Event('change', { bubbles: true }));
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-1"]').click();
      })()`);

      assert.strictEqual(printRes.cardDisplay, 'none', 'Floating card must be hidden in @media print');
      assert.strictEqual(printRes.appDisplay, 'block', '#stdRefAppendix must be visible in @media print');
      assert.strictEqual(printRes.appOrder, '6', '#stdRefAppendix must print after Section 8 (order: 6)');
      assert(!printRes.appRows.includes('GB19402_5_5_1_TO_5_5_3'), 'Print appendix must NOT contain duplicate range wrapper row');
      assert(printRes.appRows.includes('GB19402_5_5_1') && printRes.appRows.includes('GB19402_5_5_2') && printRes.appRows.includes('GB19402_5_5_3'),
        `Print appendix in EN_GB must expand 5.5.1, 5.5.2, 5.5.3: ${JSON.stringify(printRes.appRows)}`);
      assert.strictEqual(printRes.btnBorderBottom, 'none', '.basis-ref must have no underline/border in print');
      assert.strictEqual(printRes.t4Lines.find(r => r.id === 'CHK-01').text, 'BS EN 12927 Table 6 / GB 19402 4.2.5.1');
      assert.strictEqual(printRes.t4Lines.find(r => r.id === 'CHK-08').text, 'GB 19402 §3.1.5, §5.1.1, §5.5.1–5.5.3 / TSG S7005 §2.5 & §3.2.5');
      assert(printRes.tab2Refs >= 6, `Table 2-2 must have interactive .basis-ref buttons, got ${printRes.tab2Refs}`);
      assert(printRes.dosRefs >= 12, `Tab 06 dossierChecksBody must have interactive .basis-ref buttons, got ${printRes.dosRefs}`);
    });

    // 37. Printed-Standard Sheet Design & Site-Wide Reference Card Activation Across All Tabs (Tab 01, 02, 03, 04, 06)
    await step('37. Printed-Standard Card Design & Site-Wide Activation: Tabs 01/02/03/04/06 open crisp printed-standard cards with equations/tables & zero shadow/blue/radius', async () => {
      const siteWide = await cdp.eval(`(() => {
        const tabs = [
          { tab: 'tab-1', sel: '#tab1SummaryBody .basis-ref[data-ref-id="EN12929_1_5_2"]' },
          { tab: 'tab-2', sel: '#tab2ChecksBody .basis-ref[data-ref-id="EN12930_8_1"]' },
          { tab: 'tab-3', sel: '#brakeSpecBody .basis-ref[data-ref-id="GB19402_5_5_2"]' },
          { tab: 'tab-6', sel: '#calcSheetBody .basis-ref[data-ref-id="EN12930_8_1"]' }
        ];
        const results = [];
        for (const item of tabs) {
          document.querySelector('[data-tab="' + item.tab + '"]').click();
          const btn = document.querySelector(item.sel);
          if (!btn) { results.push({ tab: item.tab, found: false }); continue; }
          btn.click();
          const card = document.getElementById('stdRefCard');
          const cs = getComputedStyle(card);
          results.push({
            tab: item.tab,
            found: true,
            hidden: card.hidden,
            hasEq: !!card.querySelector('.std-ref-eq-row'),
            hasSymTbl: !!card.querySelector('.std-ref-sym-table'),
            boxShadow: cs.boxShadow,
            borderRadius: cs.borderRadius,
            bg: cs.backgroundColor,
            textLen: card.textContent.trim().length
          });
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        }
        document.querySelector('[data-tab="tab-1"]').click();
        return results;
      })()`);
      for (const r of siteWide) {
        assert.strictEqual(r.found, true, `Missing interactive .basis-ref in ${r.tab}`);
        assert.strictEqual(r.hidden, false, `Clicking ref in ${r.tab} must open card`);
        assert.strictEqual(r.boxShadow, 'none', `Printed-standard card in ${r.tab} must have zero box-shadow`);
        assert.strictEqual(r.borderRadius, '0px', `Printed-standard card in ${r.tab} must have 0px border-radius`);
        assert(r.textLen > 60, `Card in ${r.tab} must render full clause content`);
      }
      const eqTab2 = siteWide.find(r => r.tab === 'tab-2');
      assert(eqTab2.hasEq && eqTab2.hasSymTbl, 'EN 12930 §8.1 card opened from Tab 02 must render centered equation (5) and symbol table');
    });

    // 38. Main-Tab Formula Simplification E2E (EN & FA)
    await step('38. Main-Tab Formula Removal: 3-col Tables 1-1 & 3-1, clean Table 3-2, concise Tab 04 titles, conditional q_eff/v_peak & Report MathML kept', async () => {
      const res = await cdp.eval(`(() => {
        document.getElementById('btnResetPreset').click();
        const inspect = () => {
          const t1Cols = document.querySelector('#tab1SummaryBody').closest('table').querySelectorAll('thead th').length;
          const t3Cols = document.querySelector('#driveSpecBody').closest('table').querySelectorAll('thead th').length;
          const t4Cols = document.querySelector('#validationTableBody').closest('table').querySelectorAll('thead th').length;
          const mainMath = document.querySelectorAll('#tab-1 math, #tab-2 math, #tab-3 math, #tab-4 math').length;
          const reportMath = document.querySelectorAll('#calcSheetBody math').length;
          const iecRowText = document.querySelectorAll('#driveSpecBody tr')[3].textContent;
          const brakeText = document.getElementById('brakeSpecBody').textContent;
          const t4Titles = Array.from(document.querySelectorAll('#validationTableBody td.chk-cell-name strong')).map(el => el.textContent.trim());
          return { t1Cols, t3Cols, t4Cols, mainMath, reportMath, iecRowText, brakeText, t4Titles };
        };
        const en = inspect();
        document.getElementById('btnLang').click();
        const fa = inspect();
        document.getElementById('btnLang').click();
        return { en, fa };
      })()`);

      for (const [lang, s] of [['EN', res.en], ['FA', res.fa]]) {
        assert.strictEqual(s.t1Cols, 3, `${lang} Table 1-1 must have 3 columns`);
        assert.strictEqual(s.t3Cols, 3, `${lang} Table 3-1 must have 3 columns`);
        assert.strictEqual(s.t4Cols, 7, `${lang} Table 4-1 must keep 7 columns`);
        assert.strictEqual(s.mainMath, 0, `${lang} main tabs 01-04 must render 0 <math> elements`);
        assert(s.reportMath >= 8, `${lang} Report #calcSheetBody must keep >= 8 <math> elements, got ${s.reportMath}`);
        assert(s.iecRowText.includes('IEC 60034-1') && s.iecRowText.includes('/1.6'), `${lang} IEC row missing short Ks/1.6 note: ${s.iecRowText}`);
        assert(!s.brakeText.includes('T_bull/GR') && !s.brakeText.includes('T_HS ='), `${lang} Table 3-2 must not show redundant equations`);
        for (const title of s.t4Titles) {
          assert(!title.includes('='), `${lang} Tab 04 check title must not include '=' equation: "${title}"`);
        }
      }
    });

    // 39. Inputs Consolidation (Balanced 2-Col Tab 01) & Pure Outputs Tab 03 E2E
    await step('39. Tab 01 balanced 2-col inputs, Tab 03 pure outputs (zero inputs), Rope inputs in Tab 02 & Tab 01 error badge routing', async () => {
      const res = await cdp.eval(`(async () => {
        const trackCount = el => (getComputedStyle(el).gridTemplateColumns || '').trim().split(/\\s+/).filter(Boolean).length;
        document.getElementById('btnResetPreset').click();
        document.querySelector('[data-tab="tab-1"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const grid = document.querySelector('#tab-1 .inputs-grid-2');
        const col1Rect = document.getElementById('tab1Col1Box').getBoundingClientRect();
        const col2Rect = document.getElementById('tab1Col2Box').getBoundingClientRect();
        const elevRect = document.getElementById('tab1ElevBox').getBoundingClientRect();
        const sumRect = document.getElementById('tab1SummaryBox').getBoundingClientRect();

        const tab1MovedIds = ['inNmotor', 'inEta', 'inKs', 'inJrot', 'inAstart', 'inAbServ', 'inAbEmerg', 'inSb', 'inWindArea', 'inWindQ', 'inTrackGauge', 'inWindHeight', 'inStationWindShelter', 'inIceEnabled', 'inSnowEnabled', 'inRoofArea'];
        const allMovedInTab1 = tab1MovedIds.every(id => !!document.querySelector('#tab-1 #' + id));
        const ropeInTab2 = ['inRopeCore', 'inRopeD', 'inDbull', 'inDret', 'inT0', 'inMu'].every(id => !!document.querySelector('#tab-2 #' + id));

        // Trigger moved field alert (inAstart=0.10) -> badge appears on navTab1Count, navTab3Count stays hidden
        const aEl = document.getElementById('inAstart');
        aEl.value = '0.10';
        aEl.dispatchEvent(new Event('input', { bubbles: true }));
        const badge1AfterErr = document.getElementById('navTab1Count').textContent;
        const badge1Hidden = document.getElementById('navTab1Count').classList.contains('hidden');
        const badge3Hidden = document.getElementById('navTab3Count').classList.contains('hidden');
        document.getElementById('btnResetPreset').click();

        // Inspect Tab 03 pure outputs
        document.querySelector('[data-tab="tab-3"]').click();
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const tab3Controls = document.querySelectorAll('#tab-3 input, #tab-3 select, #tab-3 textarea, #tab-3 aside').length;
        const tab3ChartW = document.getElementById('powerChart').getBoundingClientRect().width;
        const tab3DriveW = document.getElementById('driveSpecBody').closest('.sheet-box').getBoundingClientRect().width;
        document.querySelector('[data-tab="tab-1"]').click();

        return {
          gridCols: trackCount(grid),
          col1Top: Math.round(col1Rect.top),
          col2Top: Math.round(col2Rect.top),
          elevBelowCols: elevRect.top >= Math.max(col1Rect.bottom, col2Rect.bottom) - 2,
          sumBelowElev: sumRect.top >= elevRect.bottom - 2,
          elevFullWidth: elevRect.width > col1Rect.width * 1.6,
          allMovedInTab1,
          ropeInTab2,
          badge1AfterErr,
          badge1Hidden,
          badge3Hidden,
          tab3Controls,
          tab3ChartW,
          tab3DriveW
        };
      })()`);

      assert.strictEqual(res.gridCols, 2, `Desktop Tab 01 inputs grid must have 2 columns, got ${res.gridCols}`);
      assert(Math.abs(res.col1Top - res.col2Top) <= 4, `Tab 01 columns must align side-by-side: ${res.col1Top} vs ${res.col2Top}`);
      assert.strictEqual(res.elevBelowCols, true, 'Elevation profile must appear below both input columns');
      assert.strictEqual(res.sumBelowElev, true, 'Summary table must appear below elevation profile');
      assert.strictEqual(res.elevFullWidth, true, 'Elevation profile must span full width across both columns');
      assert.strictEqual(res.allMovedInTab1, true, 'All moved Outputs inputs must live inside #tab-1');
      assert.strictEqual(res.ropeInTab2, true, 'Rope & Sheaves inputs must remain inside #tab-2');
      assert.strictEqual(res.badge1Hidden, false, 'Moved field error must show badge on Tab 01');
      assert.strictEqual(res.badge1AfterErr, '1', `Expected Tab 01 badge count 1, got ${res.badge1AfterErr}`);
      assert.strictEqual(res.badge3Hidden, true, 'Tab 03 Outputs must keep badge hidden');
      assert.strictEqual(res.tab3Controls, 0, `Tab 03 Outputs must have 0 input controls/aside, got ${res.tab3Controls}`);
      assert(res.tab3ChartW > 400 && res.tab3DriveW > 600, `Tab 03 outputs must render full-width (${res.tab3DriveW} / ${res.tab3ChartW})`);
    });

    // Check zero uncaught runtime exceptions across the entire real-browser session
    const runtimeExceptions = cdp.events.filter(e => e.method === 'Runtime.exceptionThrown');
    assert.strictEqual(runtimeExceptions.length, 0, `Uncaught browser exceptions: ${JSON.stringify(runtimeExceptions)}`);

    console.log(`\nALL ${passed} REAL-BROWSER CHROMIUM E2E VERIFICATION SUITES PASSED!`);
  } finally {
    if (cdp) cdp.close();
    try { proc.kill(); } catch (_) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
}

run().catch(err => {
  console.error('REAL-BROWSER E2E FAILED:', err);
  process.exit(1);
});
