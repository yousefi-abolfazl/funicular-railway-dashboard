/**
 * Independent Analytical, Standards & UI-Contract Verification Suite
 * Target: deliverables/Funicular_Engineering_Dashboard.html
 *
 * Verifies every engineering formula directly against first-principles hand
 * calculations and clauses of BS EN 12929-1:2015, BS EN 12930:2015,
 * BS EN 12927:2019, BS EN 13796-1:2017, BS EN 13107:2015, and GB 19402-2012,
 * plus full Save/Load JSON round-trip, Open-Loop T0 optimizer lock,
 * instantaneous-velocity emergency brake test, and bilingual FA/EN hygiene.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const REPO_ROOT = path.resolve(__dirname, '..');
const DELIV_HTML = path.join(REPO_ROOT, 'deliverables', 'Funicular_Engineering_Dashboard.html');
const ROOT_INDEX = path.join(REPO_ROOT, 'index.html');
const DASHBOARD_HTML = fs.existsSync(DELIV_HTML) ? DELIV_HTML : ROOT_INDEX;
const html = fs.readFileSync(DASHBOARD_HTML, 'utf8');

const mScript = html.match(/<script>([\s\S]*?)<\/script>/);
assert(mScript, 'Missing <script> block in Funicular_Engineering_Dashboard.html');
const code = mScript[1];
const mPure = code.match(/\/\* ==PURE_MODEL_START== \*\/([\s\S]*?)\/\* ==PURE_MODEL_END== \*\//);
const mFmt = code.match(/\/\* ==VIEW_FORMATTERS_START== \*\/([\s\S]*?)\/\* ==VIEW_FORMATTERS_END== \*\//);
const mI18n = code.match(/(const I18N = \{[\s\S]*?Object\.assign\(I18N\.en,[\s\S]*?\}\);)/);
const mFieldLbl = code.match(/(const FIELD_LABELS = \{[\s\S]*?\n  \};)/);
assert(mPure && mFmt && mI18n && mFieldLbl, 'Failed to extract pure model and view formatter blocks');

const eng = new Function(`
  ${mPure[1]}
  ${mI18n[1]}
  ${mFieldLbl[1]}
  ${mFmt[1]}
  return {
    G, IEC_MOTORS, CHECK_IDS, DESIGN_STD, ENV_STD, computeRopeIceLoad, ROPE_STD, ROPE_CATALOG, PRESETS,
    INPUT_UNITS, INPUT_GROUPS, INPUT_META_BY_KEY, STANDARD_REFS, CHECK_BASIS_INPUTS,
    INPUT_NUMERIC_SPECS, SELECT_OPTION_SPECS,
    isBasisConditionActive, getActiveBasisInputsForCheck, resolveCheckStandardRefs,
    resolveCheckClauseParts, composeClauseFromParts, extractRefIdsFromParts,
    formatStdRefLabel, getApplicableRefLimits, collectActiveStandardRefs,
    computeStandardRopeProps, classifyRopeProps,
    evaluateRopeCorePolicy: (typeof evaluateRopeCorePolicy !== 'undefined' ? evaluateRopeCorePolicy : undefined),
    computeFunicular, findOptimalT0, evaluateChecksModel, summarizeChecks,
    computeAllLoadScenariosModel,
    evaluateDesignEnvelopeModel: (typeof evaluateDesignEnvelopeModel !== 'undefined' ? evaluateDesignEnvelopeModel : undefined),
    aggregateEnvelopeCheckModel: (typeof aggregateEnvelopeCheckModel !== 'undefined' ? aggregateEnvelopeCheckModel : undefined),
    evaluatePhysicalConsistencyModel: (typeof evaluatePhysicalConsistencyModel !== 'undefined' ? evaluatePhysicalConsistencyModel : undefined),
    reconcileCustomPaxForPresetModel: (typeof reconcileCustomPaxForPresetModel !== 'undefined' ? reconcileCustomPaxForPresetModel : undefined),
    validateInputsModel: (typeof validateInputsModel !== 'undefined' ? validateInputsModel : undefined),
    validateConfigDataModel: (typeof validateConfigDataModel !== 'undefined' ? validateConfigDataModel : undefined),
    buildDesignBasisModel: (typeof buildDesignBasisModel !== 'undefined' ? buildDesignBasisModel : undefined),
    formatDesignBasisForView: (typeof formatDesignBasisForView !== 'undefined' ? formatDesignBasisForView : undefined),
    formatStdRefCardHtml: (typeof formatStdRefCardHtml !== 'undefined' ? formatStdRefCardHtml : undefined),
    formatStdRefAppendixRowsHtml: (typeof formatStdRefAppendixRowsHtml !== 'undefined' ? formatStdRefAppendixRowsHtml : undefined),
    I18N,
    formatCheckForView, evaluateValidation, computeAllLoadScenarios
  };
`)();

const approx = (a, b, tol = 1e-9, msg = '') => {
  assert(Math.abs(a - b) <= tol, `${msg}: expected ${b}, got ${a} (diff=${Math.abs(a - b)})`);
};

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`[PASS] ${name}`);
}

/**
 * Minimal deterministic DOM harness to execute the actual dashboard script
 * end-to-end (Save/Load JSON round-trip, Open-Loop autoOptimizeT0 lock,
 * Emergency Brake at v=0 and mid-trip, and FA/EN rendering).
 */
function createDashboardRuntime() {
  const elems = new Map();
  const makeClassList = () => {
    const set = new Set();
    return {
      add: (...c) => c.forEach(x => set.add(x)),
      remove: (...c) => c.forEach(x => set.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) { if (set.has(c)) set.delete(c); else set.add(c); }
        else if (force) set.add(c); else set.delete(c);
      },
      contains: c => set.has(c),
      toString: () => Array.from(set).join(' ')
    };
  };
  const canvasLogs = { tensionChart: [], powerChart: [] };
  const makeCtx = id => ({
    setTransform() {},
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    setLineDash() {},
    translate() {},
    rotate() {},
    fillText(txt) { if (canvasLogs[id]) canvasLogs[id].push(String(txt)); }
  });
  const liveMsgRows = new Set();
  const makeElem = (id, tag = 'div', initVal = '') => {
    const listeners = {};
    const attrs = {};
    let _id = id;
    let _className = '';
    let _textContent = '';
    let _innerHTML = '';
    const classList = makeClassList();
    const el = {
      get id() { return _id; },
      set id(v) {
        _id = String(v);
        if (_id) elems.set(_id, el);
      },
      tagName: tag.toUpperCase(),
      value: initVal,
      get textContent() { return _textContent; },
      set textContent(v) {
        _textContent = String(v === null || v === undefined ? '' : v);
        _innerHTML = _textContent;
      },
      get innerHTML() { return _innerHTML; },
      set innerHTML(v) {
        _innerHTML = String(v === null || v === undefined ? '' : v);
        _textContent = _innerHTML.replace(/<[^>]+>/g, '');
      },
      disabled: false,
      checked: false,
      style: {},
      dataset: {},
      parentNode: null,
      children: [],
      get nextSibling() {
        if (!el.parentNode) return null;
        const idx = el.parentNode.children.indexOf(el);
        return (idx >= 0 && idx + 1 < el.parentNode.children.length) ? el.parentNode.children[idx + 1] : null;
      },
      get className() { return _className || classList.toString(); },
      set className(v) {
        _className = String(v || '');
        const parts = _className.trim().split(/\s+/).filter(Boolean);
        // Reset classList to match className
        const cur = classList.toString().split(/\s+/).filter(Boolean);
        cur.forEach(c => classList.remove(c));
        parts.forEach(c => classList.add(c));
        if (parts.includes('std-msg-row')) liveMsgRows.add(el);
      },
      classList,
      _listeners: listeners,
      addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
      dispatchEvent: ev => { (listeners[ev] || []).forEach(fn => fn({ target: el, preventDefault() {} })); },
      click: () => { (listeners.click || []).forEach(fn => fn({ target: el, preventDefault() {} })); },
      setAttribute: (k, v) => { attrs[k] = String(v); },
      getAttribute: k => (Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null),
      hasAttribute: k => Object.prototype.hasOwnProperty.call(attrs, k),
      removeAttribute: k => { delete attrs[k]; },
      appendChild: child => {
        if (child.parentNode) {
          const i = child.parentNode.children.indexOf(child);
          if (i >= 0) child.parentNode.children.splice(i, 1);
        }
        child.parentNode = el;
        el.children.push(child);
        if (child.classList && child.classList.contains('std-msg-row')) liveMsgRows.add(child);
        return child;
      },
      insertBefore: (node, refNode) => {
        if (node.parentNode) {
          const i = node.parentNode.children.indexOf(node);
          if (i >= 0) node.parentNode.children.splice(i, 1);
        }
        node.parentNode = el;
        const idx = refNode ? el.children.indexOf(refNode) : -1;
        if (idx >= 0) el.children.splice(idx, 0, node);
        else el.children.push(node);
        if (node.classList && node.classList.contains('std-msg-row')) liveMsgRows.add(node);
        return node;
      },
      remove: () => {
        if (el.parentNode) {
          const i = el.parentNode.children.indexOf(el);
          if (i >= 0) el.parentNode.children.splice(i, 1);
          el.parentNode = null;
        }
        liveMsgRows.delete(el);
        if (_id && _id.startsWith('stdMsgRow_')) elems.delete(_id);
        el.children.forEach(c => {
          if (c.id && c.id.startsWith('stdMsg_')) elems.delete(c.id);
          if (c.children) c.children.forEach(gc => { if (gc.id && gc.id.startsWith('stdMsg_')) elems.delete(gc.id); });
        });
      },
      closest: sel => {
        let cur = el;
        const wantTag = sel.toUpperCase();
        while (cur) {
          if (cur.tagName === wantTag) return cur;
          cur = cur.parentNode;
        }
        return null;
      },
      scrollIntoView: () => {},
      getBoundingClientRect: () => ({ width: (id === 'tensionChart' || id === 'powerChart') ? 800 : 0, height: 205 }),
      getContext: () => makeCtx(id)
    };
    return el;
  };

  // Pre-seed all elements referenced by ID in HTML and capture data-i18n attributes
  const i18nElems = [];
  for (const m of html.matchAll(/<([a-zA-Z0-9]+)([^>]*)>/g)) {
    const attrs = m[2];
    const idM = attrs.match(/\bid="([^"]+)"/);
    const i18nM = attrs.match(/\bdata-i18n="([^"]+)"/);
    const i18nHtmlM = attrs.match(/\bdata-i18n-html="([^"]+)"/);
    if (idM && !elems.has(idM[1])) {
      elems.set(idM[1], makeElem(idM[1], m[1]));
    }
    if (i18nM || i18nHtmlM) {
      const el = idM ? elems.get(idM[1]) : makeElem(`__anon_${i18nElems.length}`, m[1]);
      if (i18nM) el.setAttribute('data-i18n', i18nM[1]);
      if (i18nHtmlM) el.setAttribute('data-i18n-html', i18nHtmlM[1]);
      i18nElems.push(el);
    }
  }
  // Wrap inline-alert-eligible inputs inside mock tbody > tr > td so closest('tr') & insertBefore behave like real DOM
  const mockTbody = makeElem('__mockPropTbody', 'tbody');
  ['inL', 'inH', 'inAlpha', 'inV', 'inCap', 'inPaxUp', 'inPaxDown', 'inRopeCore', 'inRopeD', 'inDbull', 'inDret', 'inAstart', 'inAbServ', 'inAbEmerg'].forEach(inpId => {
    const inp = elems.get(inpId);
    if (!inp) return;
    const tr = makeElem(`__row_${inpId}`, 'tr');
    const td = makeElem(`__td_${inpId}`, 'td');
    td.appendChild(inp);
    tr.appendChild(td);
    mockTbody.appendChild(tr);
  });

  // Populate real <select> options from HTML and enforce browser select semantics (unknown value -> '')
  for (const sm of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)) {
    const idM = sm[1].match(/\bid="([^"]+)"/);
    if (!idM) continue;
    const selEl = elems.get(idM[1]);
    if (!selEl) continue;
    const optVals = Array.from(sm[2].matchAll(/<option\b[^>]*\bvalue="([^"]*)"/g)).map(om => om[1]);
    selEl.options = optVals.map(v => ({ value: v, textContent: '' }));
    let _val = optVals[0] || '';
    Object.defineProperty(selEl, 'value', {
      get() { return _val; },
      set(v) {
        const str = String(v);
        _val = optVals.includes(str) ? str : '';
      },
      enumerable: true,
      configurable: true
    });
  }

  // Initialize select defaults
  elems.get('stdModeSelect').value = 'EN';
  elems.get('presetSelect').value = 'urban12';
  elems.get('inPaxMass').value = '75';
  elems.get('inLoadMode').value = 'asym';
  elems.get('inRopeLoop').value = 'closed';
  elems.get('inWrap').value = '180';
  elems.get('inNmotor').value = '1480';
  elems.get('inRopeCore').value = 'FC';
  elems.get('inRopeCatalog').value = '24';

  let lastBlobText = null;
  let lastAlert = null;
  let printCallCount = 0;
  let lastThemeDuringPrint = null;

  const doc = {
    title: '',
    documentElement: {
      lang: 'fa',
      dir: 'rtl',
      _attrs: { 'data-theme': 'light' },
      setAttribute(k, v) { this._attrs[k] = v; },
      getAttribute(k) { return this._attrs[k]; }
    },
    body: { classList: makeClassList() },
    getElementById: id => {
      if (!elems.has(id)) elems.set(id, makeElem(id));
      return elems.get(id);
    },
    querySelectorAll: sel => {
      if (sel === '[data-i18n]') return i18nElems.filter(e => e.getAttribute('data-i18n'));
      if (sel === '[data-i18n-html]') return i18nElems.filter(e => e.getAttribute('data-i18n-html'));
      if (sel === '.std-msg-row') return Array.from(liveMsgRows);
      if (sel === '.eng-input') return Array.from(elems.values()).filter(e => e.tagName === 'INPUT');
      return [];
    },
    addEventListener: () => {},
    createElement: tag => {
      const el = makeElem('', tag);
      el.href = '';
      el.download = '';
      return el;
    }
  };

  const win = {
    location: { search: '' },
    devicePixelRatio: 1,
    addEventListener: () => {},
    print: () => {
      printCallCount++;
      lastThemeDuringPrint = doc.documentElement.getAttribute('data-theme');
    }
  };

  class MockBlob {
    constructor(parts) {
      this.text = parts.join('');
      lastBlobText = this.text;
    }
  }
  const MockURL = {
    createObjectURL: () => 'blob:mock',
    revokeObjectURL: () => {}
  };

  // Expose internal helpers cleanly at the end of the IIFE for verification
  const instrumented = code.replace(
    /requestAnimationFrame\(stepAnimation\);\s*\n\}\)\(\);/,
    'window.__DASH__ = { anim, appState: (typeof appState !== "undefined" ? appState : null), CHECK_IDS, getActiveCheckCount, DESIGN_STD, ENV_STD, computeRopeIceLoad, PRESETS, ROPE_CATALOG, inlineOwners, customPaxState, validateAndReadInputs, computeFunicular, findOptimalT0, evaluateChecksModel, formatCheckForView, evaluateValidation, summarizeChecks, computeAllLoadScenarios, buildEnvDossierSummary, autoOptimizeT0, applyPreset, applyLanguage, buildConfigSnapshot, applyLoadedConfig, renderUI, renderInvalidUI, renderTab2, drawCharts, updateDynamicVisuals, stepAnimation, clearAllInlineStdAlerts, mountFieldInlineMessages: (typeof mountFieldInlineMessages !== "undefined" ? mountFieldInlineMessages : null) };\n})();'
  );

  const runner = new Function(
    'window', 'document', 'Blob', 'URL', 'alert', 'requestAnimationFrame', 'getComputedStyle', 'URLSearchParams', 'FileReader',
    instrumented
  );
  runner(
    win, doc, MockBlob, MockURL,
    msg => { lastAlert = msg; },
    () => {},
    () => ({ getPropertyValue: () => '#333' }),
    URLSearchParams,
    class MockFileReader {}
  );

  return {
    api: win.__DASH__,
    $: id => doc.getElementById(id),
    doc,
    i18nElems,
    canvasLogs,
    clearCanvasLogs: () => { canvasLogs.tensionChart.length = 0; canvasLogs.powerChart.length = 0; },
    getLastBlobText: () => lastBlobText,
    resetBlobText: () => { lastBlobText = null; },
    getLastAlert: () => lastAlert,
    resetAlert: () => { lastAlert = null; },
    getPrintStats: () => ({ count: printCallCount, lastTheme: lastThemeDuringPrint }),
    resetPrintStats: () => { printCallCount = 0; lastThemeDuringPrint = null; }
  };
}

// 1. Independent First-Principles Hand Calculation + Lateral Wind Independence (EN 13107 §7.3.3.7)
check('1. Hand-calculated geometry, masses, lateral wind (EN 13107 §7.3.3.7 / EN 13796-1 / GB) & tensions', () => {
  const s = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const r = eng.computeFunicular(s);

  const g = 9.81;
  const sinA = 120 / 450;
  const cosA = Math.sqrt(1 - sinA * sinA);
  const alphaDeg = Math.asin(sinA) * 180 / Math.PI;
  const gradePct = (sinA / cosA) * 100;
  const horizL = 450 * cosA;
  approx(r.sinA, sinA, 1e-12, 'sinA');
  approx(r.cosA, cosA, 1e-12, 'cosA');
  approx(r.alphaDeg, alphaDeg, 1e-12, 'alphaDeg');
  approx(r.gradePct, gradePct, 1e-12, 'gradePct');
  approx(r.horizL, horizL, 1e-12, 'horizL');

  // Masses & rotary equivalent mass (default urban12 FC: d=24 mm, MBL=384 kN, q=2.07 kg/m — provisional reference catalog)
  const mFull = 2800 + 12 * 75; // 3700 kg
  const mEmpty = 2800;
  const mRopeTot = 2 * 2.07 * 450; // 1863 kg
  const mLin = mFull + mEmpty + mRopeTot; // 8363 kg
  const mEqRot = 850 / Math.pow(2.0 / 2, 2); // 850 kg
  approx(r.mFull, mFull, 1e-12, 'mFull');
  approx(r.mLinActive, mLin, 1e-12, 'mLinActive');
  approx(r.mEqRot, mEqRot, 1e-12, 'mEqRot');

  // Lateral wind perpendicular to track axis:
  // EN 13796-1 §6.2.3(b)(1): cf = 1.2 in BS EN mode; GB 19402-2012 Table 2: cf = 1.3 in EN_GB mode
  approx(r.cf, 1.2, 1e-12, 'EN cf = 1.2');
  approx(r.Fw, 0.25 * 1000 * 1.2 * 10.0, 1e-12, 'EN lateral Fw = 3000 N');
  const rGBWind = eng.computeFunicular(Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12));
  approx(rGBWind.cf, 1.3, 1e-12, 'GB cf = 1.3');
  approx(rGBWind.Fw, 0.25 * 1000 * 1.3 * 10.0, 1e-12, 'GB lateral Fw = 3250 N');

  // Crucial physical invariant: windQ = 0 vs windQ = 0.25 must have ZERO longitudinal effect on tensions & motor power
  const rNoWind = eng.computeFunicular(Object.assign({}, s, { windQ: 0 }));
  approx(r.Tmax, rNoWind.Tmax, 1e-12, 'Tmax independent of windQ');
  approx(r.Tmin, rNoWind.Tmin, 1e-12, 'Tmin independent of windQ');
  approx(r.Pmech, rNoWind.Pmech, 1e-12, 'Pmech independent of windQ');
  approx(r.Pmotor, rNoWind.Pmotor, 1e-12, 'Pmotor independent of windQ');
  approx(r.Prms, rNoWind.Prms, 1e-12, 'Prms independent of windQ');
  approx(r.Ppeak, rNoWind.Ppeak, 1e-12, 'Ppeak independent of windQ');
  approx(r.TbrakeEmergBull, rNoWind.TbrakeEmergBull, 1e-12, 'Brake torque independent of lateral wind');

  // Nominal cruise tensions at midspan inside Abt loop (motionDir = +1, acc = 0, steel bend fr = 0.020, roller bearing f_sheave = 0.003)
  const ropeBranch = 2.07 * 450; // 931.5 kg
  const T1Cruise = (30000 * (1 + 0.003) + mFull * g * (sinA + 0.020 * cosA) + ropeBranch * g * (sinA + 0.025 * cosA)) / 1000;
  const T2Cruise = (30000 * (1 - 0.003) + mEmpty * g * (sinA - 0.020 * cosA) + ropeBranch * g * (sinA - 0.025 * cosA)) / 1000;
  approx(r.cruiseTen.T1, T1Cruise, 1e-10, 'T1Cruise');
  approx(r.cruiseTen.T2, T2Cruise, 1e-10, 'T2Cruise');

  // Downhill emergency braking at station (motionDir = -1, acc = +1.0 m/s^2, straight fr = 0.010, roller bearing f_sheave = 0.003)
  const T1EmergDown = (30000 * (1 - 0.003) + mFull * g * (sinA - 0.01 * cosA) + ropeBranch * g * (sinA - 0.025 * cosA) + (mFull + ropeBranch) * 1.0) / 1000;
  const T2EmergDown = (30000 * (1 + 0.003) + mEmpty * g * (sinA + 0.01 * cosA) + ropeBranch * g * (sinA + 0.025 * cosA) - (mEmpty + ropeBranch) * 1.0) / 1000;
  approx(r.emergTenA.T1, T1EmergDown, 1e-10, 'T1EmergDown');
  approx(r.emergTenA.T2, T2EmergDown, 1e-10, 'T2EmergDown');

  // Power, Gearbox, Frictionless Static Hold Brake Torque (worst-case gravity hold per EN 12930 §7.5.1; applied M_stat + M_dyn per F-09)
  const FuNom = T1Cruise - T2Cruise;
  const Pmech = FuNom * 4.0;
  const Pmotor = (Pmech / 0.88) * 1.15;
  const Nbull = (60 * 4.0) / (Math.PI * 2.0);
  const GR = 1480 / Nbull;
  const Mstat = ((mFull - mEmpty) * g * sinA) * 1.0; // motionDir = 0, no longitudinal wind
  const MdynServ = mLin * 0.5 * 1.0 + 850 * (2 * 0.5 / 2.0);
  const MdynEmerg = mLin * 1.0 * 1.0 + 850 * (2 * 1.0 / 2.0);
  const TbrakeServBull = Mstat + MdynServ;
  const TbrakeEmergBull = Mstat + MdynEmerg;
  const TbrakeHoldCapBull = 1.5 * Mstat;
  const TbrakeServHigh = (TbrakeServBull * 0.88) / GR;
  approx(r.Pmech, Pmech, 1e-10, 'Pmech');
  approx(r.Pmotor, Pmotor, 1e-10, 'Pmotor');
  assert.strictEqual(r.motorIEC, 22, 'IEC motor for urban12 (EN §7.2.3 Abt 2.0% + bearing 0.3%) must be 22 kW');
  approx(r.Nbull, Nbull, 1e-10, 'Nbull');
  approx(r.GR, GR, 1e-10, 'GR');
  approx(r.MstatBull, Mstat, 1e-8, 'MstatBull');
  approx(r.TbrakeServBull, TbrakeServBull, 1e-8, 'TbrakeServBull (applied)');
  approx(r.TbrakeEmergBull, TbrakeEmergBull, 1e-8, 'TbrakeEmergBull (applied)');
  approx(r.TbrakeHoldCapBull, TbrakeHoldCapBull, 1e-8, 'TbrakeHoldCapBull (Sb*Mstat)');
  approx(r.TbrakeServHigh, TbrakeServHigh, 1e-8, 'TbrakeServHigh (power-flow T_bull*eta/GR)');

  // Cycle RMS Power (BS EN 12930 §9.1–9.4)
  assert(r.Prms > 10 && r.Prms < r.Ppeak, `Prms out of physical bounds: ${r.Prms}`);
  assert(r.reqIEC >= r.Prms * s.Ks - 1e-9, 'reqIEC must cover Prms * Ks');

  // Default urban12 (EN, unsheltered): 10/12 pass; CHK-02 (D_ret/d = 66.7 < 80) & CHK-12 (S_ot,oos = 0.82 < 1.40) honestly FAIL
  const checks = eng.evaluateValidation(s, r);
  assert.strictEqual(checks.length, 12, 'Expected 12 compliance checks');
  assert.strictEqual(checks.filter(c => c.status === 'pass').length, 10, 'urban12 (EN, unsheltered) must pass 10/12 (CHK-02 & CHK-12 fail)');
  assert.strictEqual(checks.find(c => c.id === 'CHK-02').status, 'fail', 'urban12 (EN) CHK-02 must FAIL (66.7 < 80)');
  assert.strictEqual(checks.find(c => c.id === 'CHK-12').status, 'fail', 'urban12 (EN, unsheltered) CHK-12 must FAIL (0.82 < 1.40)');
});

// 2. Trapezoidal & Short-Line Triangular Kinematics + Stopping Distances
check('2. Unified trapezoidal & triangular kinematics + vPeak stopping distances', () => {
  const sTrap = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const rTrap = eng.computeFunicular(sTrap);
  assert.strictEqual(rTrap.isTriangular, false);
  approx(rTrap.dAcc, 32.0, 1e-12, 'dAcc');
  approx(rTrap.dDec, 16.0, 1e-12, 'dDec');
  approx(rTrap.tripTime, 124.5, 1e-12, 'tripTime');
  approx(rTrap.stopDistServ, 16.0, 1e-12, 'stopDistServ');
  approx(rTrap.stopDistEmerg, 8.0, 1e-12, 'stopDistEmerg');

  const rFast = eng.computeFunicular(Object.assign({}, sTrap, { aStart: 1.0 }));
  approx(rFast.dAcc, 8.0, 1e-12, 'dAcc with aStart=1.0');
  assert.strictEqual(rTrap.getKinematicsAt(10, 1).zone, 'acc');
  assert.strictEqual(rFast.getKinematicsAt(10, 1).zone, 'cruise');

  const sTri = Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, { L: 40, H: 8, v: 6.0, aStart: 0.25, abServ: 0.50, abEmerg: 1.0 });
  const rTri = eng.computeFunicular(sTri);
  const vPeakExp = Math.sqrt((2 * 40 * 0.25 * 0.50) / (0.25 + 0.50));
  assert.strictEqual(rTri.isTriangular, true);
  approx(rTri.vPeak, vPeakExp, 1e-12, 'vPeak');
  approx(rTri.dAcc + rTri.dDec, 40.0, 1e-12, 'dAcc + dDec = L');
  approx(rTri.stopDistServ, (vPeakExp * vPeakExp) / (2 * 0.50), 1e-12, 'triangular stopDistServ');
  approx(rTri.stopDistEmerg, (vPeakExp * vPeakExp) / (2 * 1.0), 1e-12, 'triangular stopDistEmerg');
  assert(rTri.stopDistServ < 40, 'triangular stopDistServ must be < L');
});

// 3. Standards Compliance Clauses (BS EN vs Strict EN + GB 19402)
check('3. EN vs Strict GB 19402 clauses (CHK-01..CHK-12) & uncapped utilization', () => {
  const sGB = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { Dbull: 1800, abServ: 0.45, abEmerg: 1.75 });
  const cGB = eng.evaluateValidation(sGB, eng.computeFunicular(sGB));
  assert.strictEqual(cGB.find(c => c.id === 'CHK-01').status, 'fail', 'GB 4.2.5.1 requires D_bull/d >= 80');
  assert.strictEqual(cGB.find(c => c.id === 'CHK-08').status, 'fail', 'GB 5.5.1 requires abServ >= 0.50');

  const sTSG = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { abServ: 0.50, abEmerg: 1.75 });
  const cTSG = eng.evaluateValidation(sTSG, eng.computeFunicular(sTSG));
  assert.strictEqual(cTSG.find(c => c.id === 'CHK-08').status, 'warn', 'TSG 2.5 warns above 1.50 m/s^2');

  const sSplice = Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, { mbl: 1200 });
  const cSplice = eng.evaluateValidation(sSplice, eng.computeFunicular(sSplice));
  assert.strictEqual(cSplice.find(c => c.id === 'CHK-03').status, 'fail', 'EN 12927 Table 5 / EN 12930 §7.5.2(d) FAILs closed-loop spliced-rope S_t,stat > 20.0');

  const rEN = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12));
  const rGB = eng.computeFunicular(Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12));
  const rOpenGB = eng.computeFunicular(Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { ropeLoop: 'open', T0: 0 }));
  approx(rEN.Ttrip, 5.0, 1e-12, 'urban12 EN Ttrip = max(5.0, 0.5*q*g*H)');
  approx(rGB.Ttrip, Math.max(5.0, 0.5 * rGB.TmaxCar), 1e-12, 'urban12 GB Ttrip = max(5.0, 0.5*TmaxCar) at running gear (GB §8.6.2)');
  assert(rOpenGB.TmaxCar < rOpenGB.Tmax - 2.0, 'Open Loop car-end TmaxCar must be strictly below bullwheel Tmax');
  approx(rOpenGB.Ttrip, Math.max(5.0, 0.5 * rOpenGB.TmaxCar), 1e-12, 'Open Loop GB Ttrip uses car-end TmaxCar, not bullwheel Tmax');

  // Headless model defense-in-depth (UI/JSON validation blocks pax > cap upstream in Suites 14 & 50)
  const sPax = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'custom', cap: 12, paxUp: 18, paxDown: 0 });
  const rPax = eng.computeFunicular(sPax);
  const cPax = eng.evaluateValidation(sPax, rPax);
  assert.strictEqual(rPax.mFull, 2800 + 18 * 75);
  assert.strictEqual(cPax.find(c => c.id === 'CHK-08').status, 'fail');
  approx(cPax.find(c => c.id === 'CHK-08').util, 150.0, 1e-9, 'uncapped custom pax util');

  const sSteep = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 450, H: 427.5 });
  const cSteep = eng.evaluateValidation(sSteep, eng.computeFunicular(sSteep));
  assert.strictEqual(cSteep.find(c => c.id === 'CHK-09').status, 'warn', 'F-10: >100% slope is a Model Limitation WARN, never an unfounded standards FAIL');
  assert(cSteep.find(c => c.id === 'CHK-09').util > 300, 'uncapped slope util > 300%');

  const sBig = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { L: 2000, H: 900, v: 14, emptyMass: 12000, cap: 100, paxUp: 100, paxDown: 0, ropeLoop: 'open', q: 8 });
  const rBig = eng.computeFunicular(sBig);
  const cBig = eng.evaluateValidation(sBig, rBig);
  assert.strictEqual(rBig.motorOutOfRange, true);
  assert.strictEqual(rBig.motorIEC, null);
  assert.strictEqual(cBig.find(c => c.id === 'CHK-10').status, 'fail');
  assert(cBig.find(c => c.id === 'CHK-10').util > 100, 'uncapped IEC util > 100%');
});

// 4. Open-Loop Hard Lock on T0 Optimizer (GB 19402 §5.11.1)
check('4. Open-Loop completely locks inT0, qdT0, btnAutoT0, btnSlackAutoT0 & programmatic autoOptimizeT0()', () => {
  const rt = createDashboardRuntime();
  rt.$('inRopeLoop').value = 'open';
  rt.api.renderUI();
  assert.strictEqual(rt.$('inT0').disabled, true, 'inT0 must be disabled in open loop');
  assert.strictEqual(rt.$('qdT0').disabled, true, 'qdT0 must be disabled in open loop');
  assert.strictEqual(rt.$('btnAutoT0').disabled, true, 'btnAutoT0 must be disabled in open loop');
  assert.strictEqual(rt.$('btnSlackAutoT0').disabled, true, 'btnSlackAutoT0 must be disabled in open loop');

  // Even when invoked programmatically, autoOptimizeT0 must NEVER switch ropeLoop to closed
  rt.api.autoOptimizeT0();
  assert.strictEqual(rt.$('inRopeLoop').value, 'open', 'autoOptimizeT0 must never mutate open loop to closed');
  assert(rt.$('autoT0Feedback').textContent.includes('Open Loop'), 'Open-loop lock feedback must appear in default EN');

  // Switch to FA and verify Persian open-loop lock message
  rt.api.applyLanguage('fa');
  rt.api.autoOptimizeT0();
  assert.strictEqual(rt.$('inRopeLoop').value, 'open', 'Still open loop in FA');
  assert(rt.$('autoT0Feedback').textContent.includes('حلقه باز'), 'Open-loop lock feedback must appear in FA');
});

// 5. Simulator Emergency Brake Based on Actual Instantaneous Velocity (v0 = 0 & mid-ramp)
check('5. Simulator emergency brake uses true v0 (0.0 m at station/pause; exact v0^2/(2*a_b) mid-ramp)', () => {
  const rt = createDashboardRuntime();
  // Case A: Paused at mid-track -> v0 must be 0, stop dist 0.0 m (0.0 s), Car Stopped
  rt.api.anim.playing = false;
  rt.api.anim.progress = 0.5;
  rt.$('btnEmergBrake').click();
  assert.strictEqual(rt.api.anim.braking, true);
  assert.strictEqual(rt.api.anim.brakeInitVel, 0);
  assert.strictEqual(rt.api.anim.brakeVel, 0);
  assert(rt.$('svgTopBrakeText').textContent.includes('0.0 m (0.0 s)'), `Expected 0.0 m (0.0 s) while paused, got: ${rt.$('svgTopBrakeText').textContent}`);
  assert(rt.$('svgTopBrakeText').textContent.includes('Car Stopped'), 'Expected Car Stopped in default EN at v0=0');

  // Release brake & test Case B: Playing at station (progress = 0 -> curKin.v = 0)
  rt.$('btnEmergBrake').click();
  rt.api.anim.playing = true;
  rt.api.anim.progress = 0;
  rt.$('btnEmergBrake').click();
  assert.strictEqual(rt.api.anim.brakeInitVel, 0, 'At station x=0, v0 must be 0 (no artificial 0.1 floor)');
  assert(rt.$('svgTopBrakeText').textContent.includes('0.0 m (0.0 s)'));

  // Release brake & test Case C: Playing inside acceleration ramp (x = 8 m -> v0 = sqrt(2*0.25*8) = 2.0 m/s)
  rt.$('btnEmergBrake').click();
  rt.api.anim.playing = true;
  rt.api.anim.dir = 1;
  rt.api.anim.progress = 8 / 450; // x = 8 m -> v0 = 2.0 m/s -> s_b = 4 / (2*1) = 2.0 m, t_b = 2.0 s
  rt.$('btnEmergBrake').click();
  approx(rt.api.anim.brakeInitVel, 2.0, 1e-6, 'Mid-ramp v0 = 2.0 m/s');
  assert(rt.$('svgTopBrakeText').textContent.includes('2.0 m (2.0 s)'), `Expected 2.0 m (2.0 s), got: ${rt.$('svgTopBrakeText').textContent}`);

  // Verify FA banner text at v0 = 0 too
  rt.api.applyLanguage('fa');
  rt.$('btnEmergBrake').click(); // release
  rt.api.anim.playing = false;
  rt.$('btnEmergBrake').click();
  assert(rt.$('svgTopBrakeText').textContent.includes('واگن متوقف | فاصله توقف: 0.0 m (0.0 s)'));
});

// 6. Full Save / Load JSON Round-Trip (Including ropeCore, Zeros, Open Loop, Custom Pax, EN_GB & Invalid Reject)
check('6. Save/Load JSON full round-trip (ropeCore, zeros, open-loop, custom pax, EN_GB) & invalid input/JSON guards', () => {
  const rt = createDashboardRuntime();
  const ALL_37_KEYS = [
    'stdMode','L','H','cap','emptyMass','v','paxMass','loadMode','paxUp','paxDown',
    'ropeCore','d','mbl','q','ropeLoop','Dbull','Dret','T0','wrap','mu','Nmotor','eta','Ks','Sb',
    'aStart','abServ','abEmerg','fr','froller','windArea','windQ','trackGauge','windHeight',
    'iceEnabled','snowEnabled','roofArea','Jrot'
  ];

  // Configure complex scenario with IWRC core, valid zeros (paxDown/T0/Jrot), open loop, custom pax, EN_GB & min operating wind
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('inL').value = '620';
  rt.$('inH').value = '155';
  rt.$('inAlpha').value = (Math.asin(155 / 620) * 180 / Math.PI).toFixed(2);
  rt.$('inCap').value = '12';
  rt.$('inEmptyMass').value = '3100';
  rt.$('inV').value = '5.5';
  rt.$('inPaxMass').value = '80';
  rt.$('inLoadMode').value = 'custom';
  rt.$('inPaxUp').value = '11';
  rt.$('inPaxDown').value = '0';
  rt.$('inRopeCore').value = 'IWRC';
  rt.$('inRopeD').value = '26';
  rt.$('inMBL').value = '472';
  rt.$('inRopeQ').value = '2.76';
  rt.$('inRopeLoop').value = 'open';
  rt.$('inDbull').value = '2200';
  rt.$('inDret').value = '2100';
  rt.$('inT0').value = '0';
  rt.$('inWrap').value = '270';
  rt.$('inMu').value = '0.24';
  rt.$('inNmotor').value = '980';
  rt.$('inEta').value = '0.90';
  rt.$('inKs').value = '1.20';
  rt.$('inSb').value = '1.6';
  rt.$('inAstart').value = '0.30';
  rt.$('inAbServ').value = '0.55';
  rt.$('inAbEmerg').value = '1.10';
  rt.$('inFr').value = '0.012';
  rt.$('inFroller').value = '0.020';
  rt.$('inWindArea').value = '10';
  rt.$('inWindQ').value = '0.25';
  rt.$('inTrackGauge').value = '1.500';
  rt.$('inWindHeight').value = '1.75';
  rt.$('inIceEnabled').checked = false;
  rt.$('inSnowEnabled').checked = false;
  rt.$('inRoofArea').value = '12.5';
  rt.$('inJrot').value = '0';
  rt.api.renderUI();

  const beforeVal = rt.api.validateAndReadInputs();
  assert.strictEqual(beforeVal.valid, true, 'Complex round-trip scenario must be valid');
  const beforeInputs = Object.assign({}, beforeVal.s);
  const beforeOut = rt.api.computeFunicular(beforeInputs);

  // Trigger Save JSON
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const savedJson = rt.getLastBlobText();
  assert(savedJson && savedJson.length > 50, 'Save JSON must produce valid JSON payload');
  const parsedSnap = JSON.parse(savedJson);
  ALL_37_KEYS.forEach(k => assert(Object.prototype.hasOwnProperty.call(parsedSnap.inputs, k), `Saved JSON missing key ${k}`));

  // Reset to a completely different preset before loading back
  rt.api.applyPreset('short10');
  rt.$('stdModeSelect').value = 'EN';
  rt.api.renderUI();

  // Load JSON back
  const loadRes = rt.api.applyLoadedConfig(savedJson);
  assert.strictEqual(loadRes.ok, true, 'applyLoadedConfig must succeed');

  const afterVal = rt.api.validateAndReadInputs();
  assert.strictEqual(afterVal.valid, true, 'Loaded scenario must be valid');
  const afterInputs = afterVal.s;
  const afterOut = rt.api.computeFunicular(afterInputs);

  // Verify ALL 37 input keys match identically (including ropeCore, zeros & new env fields!)
  ALL_37_KEYS.forEach(k => {
    assert.strictEqual(afterInputs[k], beforeInputs[k], `Round-trip mismatch on key ${k}`);
  });
  assert.strictEqual(rt.$('inRopeCore').value, 'IWRC', 'IWRC rope core must round-trip cleanly');
  assert.strictEqual(rt.$('inRopeCatalog').value, '26', 'Matching IWRC wire rope catalog should auto-restore to 26');

  // Verify computed outputs match bit-for-bit
  approx(afterOut.Tmax, beforeOut.Tmax, 1e-12, 'Round-trip Tmax');
  approx(afterOut.Tmin, beforeOut.Tmin, 1e-12, 'Round-trip Tmin');
  approx(afterOut.Pmotor, beforeOut.Pmotor, 1e-12, 'Round-trip Pmotor');
  approx(afterOut.GR, beforeOut.GR, 1e-12, 'Round-trip GR');
  approx(afterOut.TbrakeEmergBull, beforeOut.TbrakeEmergBull, 1e-12, 'Round-trip TbrakeEmergBull');
  approx(afterOut.Fw, beforeOut.Fw, 1e-12, 'Round-trip wind preserved');
  approx(afterOut.mEqRot, 0, 1e-12, 'Round-trip zero Jrot preserved');

  // Verify Save JSON blocks saving when inputs are invalid/empty (EN default + FA)
  rt.resetBlobText();
  rt.$('inL').value = '';
  rt.$('btnSaveJson').click();
  assert.strictEqual(rt.getLastBlobText(), null, 'Save JSON must NOT export blob when inputs are invalid');
  assert(rt.$('globalNoticeMsg').textContent.includes('Cannot save JSON'), 'Expected EN save error banner');

  // Verify Load JSON rejects malformed JSON with bilingual error
  const badEn = rt.api.applyLoadedConfig('{"empty": 1}');
  assert.strictEqual(badEn.ok, false);
  assert.strictEqual(rt.$('globalNoticeMsg').textContent, 'Invalid JSON configuration file.');

  rt.api.applyLanguage('fa');
  const badFa = rt.api.applyLoadedConfig('{not-valid-json');
  assert.strictEqual(badFa.ok, false);
  assert.strictEqual(rt.$('globalNoticeMsg').textContent, 'فایل پیکربندی JSON نامعتبر است.');
});

// 7. Bilingual UI Hygiene & Complete Translation Contract Check
check('7. Bilingual UI labels (no leaked Grade/Payload/Bull/Serv/Min S_t/Closed Loop/pole in FA) & DOM guards', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('fa');

  assert(rt.$('datGeomSub').innerHTML.includes('شیب:'), 'datGeomSub must use شیب: in FA');
  assert(!rt.$('datGeomSub').innerHTML.includes('Grade:'), 'datGeomSub must not leak Grade: in FA');
  assert(rt.$('hintGrade').innerHTML.includes('شیب:'), 'hintGrade must use شیب: in FA');
  assert(rt.$('hintPayload').innerHTML.includes('بار مفید:'), 'hintPayload must use بار مفید: in FA');
  assert(rt.$('kpiGearSub').innerHTML.includes('فلکه محرک:'), 'kpiGearSub must use فلکه محرک: in FA');
  assert(rt.$('kpiBrakeSub').innerHTML.includes('سرویس:'), 'kpiBrakeSub must use سرویس: in FA');
  assert(rt.$('kpiTensionSub').innerHTML.includes('حداقل'), 'kpiTensionSub must use حداقل in FA');
  assert(rt.$('t2MatrixRef').innerHTML.includes('بارگذاری:'), 't2MatrixRef must use بارگذاری: in FA');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('حلقه بسته'), 'Tab 06 must use حلقه بسته in FA');
  assert(!rt.$('dossierDesignBasisWrap').innerHTML.includes('Closed Loop'), 'Tab 06 must not leak Closed Loop in FA');
  assert(rt.$('sbWindInfo').innerHTML.includes('بار باد عرضی'), 'Status bar must show lateral wind in FA');

  // Check motor pole options & SVG open-loop label
  assert(html.includes('data-i18n="optMotor980"'));
  assert(html.includes("optMotor1480: '1480 RPM (4 قطب)'"));
  assert(html.includes("optMotor1480: '1480 RPM (4-pole)'"));
  rt.$('inRopeLoop').value = 'open';
  rt.api.renderUI();
  assert.strictEqual(rt.$('svgT0Val').textContent, 'باز', 'svgT0Val must show باز in FA open-loop');
  rt.api.applyLanguage('en');
  assert.strictEqual(rt.$('svgT0Val').textContent, 'Open', 'svgT0Val must show Open in EN open-loop');
  assert(rt.$('datGeomSub').innerHTML.includes('Grade:'), 'datGeomSub must show Grade: in EN');
  assert(rt.$('hintPayload').innerHTML.includes('Payload:'), 'hintPayload must show Payload: in EN');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('Open Loop'), 'Tab 06 must show Open Loop in EN');

  // Check autoT0Feedback placement is ABOVE action-footer in HTML
  const fbPos = html.indexOf('id="autoT0Feedback"');
  const afPos = html.indexOf('class="action-footer"');
  assert(fbPos > 0 && afPos > fbPos, 'autoT0Feedback must be placed above action-footer for desktop visibility');
  assert(html.includes('id="topBrakeRect" x="192" y="264" width="496"'), 'topBrakeOverlay rect must be widened to 496px');
});

// 8. Unified HTML5 & JS min/max/step Validation (Zero stepMismatch & Out-of-Range Blocking)
check('8. Unified HTML5/JS min-max blocking (v=999, L=99999, mu=5) & zero stepMismatch across all presets/catalog', () => {
  // Parse every <input type="number"> from generated HTML and verify HTML5 step/min/max math
  const inputSpecs = {};
  for (const m of html.matchAll(/<input[^>]*type="number"[^>]*>/g)) {
    const tag = m[0];
    const id = (tag.match(/\bid="([^"]+)"/) || [])[1];
    const min = Number((tag.match(/\bmin="([^"]+)"/) || [])[1]);
    const max = Number((tag.match(/\bmax="([^"]+)"/) || [])[1]);
    const step = Number((tag.match(/\bstep="([^"]+)"/) || [])[1]);
    const val = Number((tag.match(/\bvalue="([^"]+)"/) || [])[1]);
    assert(id && Number.isFinite(min) && Number.isFinite(max) && Number.isFinite(step), `Incomplete number input attrs: ${tag}`);
    inputSpecs[id] = { min, max, step, val };
  }
  assert.strictEqual(Object.keys(inputSpecs).length, 33, 'Expected 33 numeric inputs');
  assert.strictEqual(inputSpecs.inAlpha.step, 0.01, 'inAlpha step must be 0.01');
  assert.strictEqual(inputSpecs.inRopeQ.step, 0.01, 'inRopeQ step must be 0.01');
  assert.strictEqual(inputSpecs.inDbull.step, 1, 'inDbull step must be 1');
  assert.strictEqual(inputSpecs.inFr.step, 0.001, 'inFr step must be 0.001');
  assert.strictEqual(inputSpecs.inJrot.min, 0, 'inJrot min must be 0');

  const isHtml5Valid = (id, v) => {
    const sp = inputSpecs[id];
    if (v < sp.min - 1e-12 || v > sp.max + 1e-12) return false;
    const scale = Math.round(1 / sp.step);
    const diff = Math.abs(Math.round((v - sp.min) * scale) - (v - sp.min) * scale);
    return diff < 1e-6;
  };

  // Every default value in HTML must pass HTML5 validity
  Object.keys(inputSpecs).forEach(id => {
    assert(isHtml5Valid(id, inputSpecs[id].val), `Default HTML5 step/range mismatch on ${id}=${inputSpecs[id].val}`);
  });

  // Every preset & every rope catalog option must pass HTML5 validity AND JS validateAndReadInputs()
  const rt = createDashboardRuntime();
  const fieldMap = {
    L: 'inL', H: 'inH', cap: 'inCap', emptyMass: 'inEmptyMass', v: 'inV',
    paxUp: 'inPaxUp', paxDown: 'inPaxDown', d: 'inRopeD', mbl: 'inMBL', q: 'inRopeQ',
    Dbull: 'inDbull', Dret: 'inDret', T0: 'inT0', mu: 'inMu', eta: 'inEta',
    Ks: 'inKs', Sb: 'inSb', aStart: 'inAstart', abServ: 'inAbServ', abEmerg: 'inAbEmerg',
    fr: 'inFr', froller: 'inFroller', windArea: 'inWindArea', windQ: 'inWindQ',
    trackGauge: 'inTrackGauge', windHeight: 'inWindHeight', roofArea: 'inRoofArea', Jrot: 'inJrot'
  };
  for (const pk of Object.keys(eng.PRESETS)) {
    rt.api.applyPreset(pk);
    const vr = rt.api.validateAndReadInputs();
    assert.strictEqual(vr.valid, true, `Preset ${pk} must be valid: ${vr.errors.join('; ')}`);
    const alphaVal = Number(rt.$('inAlpha').value);
    assert(isHtml5Valid('inAlpha', alphaVal), `Preset ${pk} inAlpha=${alphaVal} failed HTML5 step/range`);
    Object.keys(fieldMap).forEach(k => {
      const id = fieldMap[k];
      assert(isHtml5Valid(id, Number(rt.$(id).value)), `Preset ${pk} ${id}=${rt.$(id).value} failed HTML5 step/range`);
    });
  }
  for (const core of ['FC', 'IWRC']) {
    for (const rk of Object.keys(eng.ROPE_CATALOG[core])) {
      const c = eng.ROPE_CATALOG[core][rk];
      assert(isHtml5Valid('inRopeD', c.d), `Catalog ${core}/${rk} d=${c.d} invalid`);
      assert(isHtml5Valid('inMBL', c.mbl), `Catalog ${core}/${rk} mbl=${c.mbl} invalid`);
      assert(isHtml5Valid('inRopeQ', c.q), `Catalog ${core}/${rk} q=${c.q} invalid`);
    }
  }

  // Out-of-range inputs MUST be blocked by validateAndReadInputs()
  const outOfRangeCases = [
    ['inV', '999'],
    ['inL', '99999'],
    ['inMu', '5'],
    ['inEta', '0.20'],
    ['inCap', '151'],
    ['inCap', '500'],
    ['inSb', '0.5']
  ];
  for (const [id, badVal] of outOfRangeCases) {
    rt.api.applyPreset('urban12');
    rt.$(id).value = badVal;
    const vr = rt.api.validateAndReadInputs();
    assert.strictEqual(vr.valid, false, `Expected ${id}=${badVal} to be blocked as invalid`);
    assert(vr.invalidIds.includes(id), `Expected ${id} in invalidIds`);
  }

  // Standard-FAIL test scenarios inside UI bounds MUST still be accepted as valid inputs
  rt.api.applyPreset('urban12');
  rt.$('inV').value = '15';
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'v=15 m/s must remain valid input to test CHK-07 FAIL');
  // Custom pax > cap is now strictly blocked as an INVALID INPUT (never reaches computeFunicular)
  rt.api.applyPreset('urban12');
  rt.$('inLoadMode').value = 'custom';
  rt.$('inCap').value = '15';
  rt.$('inPaxUp').value = '18';
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'cap=15 & paxUp=18 must be rejected at input validation');
});

// 9. Complete Clearing of Stale Visuals, H>=L Angle Clear, Quick Dock Sync & Simulator Lock in renderInvalidUI()
check('9. renderInvalidUI clears Tab 01 SVG/geometry, H>=L inAlpha, Quick Dock qdV sync, sim controls, charts & dossier', () => {
  const rt = createDashboardRuntime();
  rt.api.applyPreset('urban12');
  rt.clearCanvasLogs();

  // Trigger invalid out-of-range speed (v = 999)
  rt.$('inV').value = '999';
  rt.api.renderUI();

  // Quick Dock Tab 05 must stay synced with invalid raw input & simulator controls disabled
  assert.strictEqual(rt.$('qdV').value, '999', 'qdV must mirror invalid inV = 999');
  assert.strictEqual(rt.$('btnPlayPause').disabled, true, 'btnPlayPause must be disabled on invalid input');
  assert.strictEqual(rt.$('btnReverse').disabled, true, 'btnReverse must be disabled on invalid input');
  assert.strictEqual(rt.$('btnEmergBrake').disabled, true, 'btnEmergBrake must be disabled on invalid input');
  assert.strictEqual(rt.$('simScrubber').disabled, true, 'simScrubber must be disabled on invalid input');
  assert(rt.$('txtPlayPause').textContent.includes('Stopped'), 'btnPlayPause text must show stopped state');

  assert(rt.$('t1ElevContent').classList.contains('hidden'), 'Tab 01 elevation SVG content must be hidden on invalid input');
  assert(!rt.$('t1ElevInvalid').classList.contains('hidden'), 'Tab 01 elevation invalid overlay must be visible');
  assert.strictEqual(rt.$('t1TxtH').textContent, 'H = —', 't1TxtH must be cleared in DOM');
  assert.strictEqual(rt.$('t1TxtLh').textContent, 'L_h = — | L = —', 't1TxtLh must be cleared in DOM');
  assert.strictEqual(rt.$('t1TxtAlpha').textContent, 'α = —', 't1TxtAlpha must be cleared in DOM');
  assert(rt.$('t1GeomRef').textContent.includes('INVALID'), 't1GeomRef must indicate invalid');
  assert(rt.$('sbWindInfo').innerHTML.includes('INVALID'), 'sbWindInfo must indicate invalid');
  assert(rt.$('hintGrade').innerHTML.includes('—'), 'hintGrade must be cleared');
  assert(rt.$('hintKmh').innerHTML.includes('—'), 'hintKmh must be cleared');
  assert(rt.$('hintPayload').innerHTML.includes('—'), 'hintPayload must be cleared');
  assert(rt.$('hintRatioBull').innerHTML.includes('—'), 'hintRatioBull must be cleared');
  assert(rt.$('hintRatioRet').innerHTML.includes('—'), 'hintRatioRet must be cleared');
  assert(rt.canvasLogs.tensionChart.some(t => t.includes('INVALID INPUT')), 'tensionChart must render invalid message on canvas');
  assert(rt.canvasLogs.powerChart.some(t => t.includes('INVALID INPUT')), 'powerChart must render invalid message on canvas');
  assert.strictEqual(rt.$('simHudVel').textContent, 'v = —', 'Tab 05 velocity HUD must be cleared');
  assert.strictEqual(rt.$('svgT1Badge').textContent, 'T₁ = —', 'Tab 05 SVG T1 badge must be cleared');
  assert(rt.$('dossierMetaBlock').innerHTML.includes('INVALID INPUT'), 'Tab 06 compact meta bar must show INVALID INPUT');
  assert(rt.$('invalidDesignBasisWrap').innerHTML.includes('Calculation halted'), 'D6 invalidDesignBasisWrap header must show Calculation halted');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('Operating Speed') && rt.$('dossierDesignBasisWrap').innerHTML.includes('Out of range'), 'Tab 06 Design Basis table must show Operating Speed out of range');
  assert(!rt.$('invalidDesignBasisWrap').classList.contains('hidden') && rt.$('invalidDesignBasisWrap').innerHTML.includes('Out of range'), 'D6 invalidDesignBasisWrap must be visible without switching to Tab 06');

  // Test H >= L clears inAlpha & emits a single clean geometry error (no duplicate angle error)
  rt.api.applyPreset('urban12');
  rt.$('inH').value = '500';
  rt.$('inH').dispatchEvent('input');
  assert.strictEqual(rt.$('inAlpha').value, '', 'inAlpha must be cleared when H >= L');
  const vrHL = rt.api.validateAndReadInputs();
  assert.strictEqual(vrHL.valid, false);
  assert.strictEqual(vrHL.errors.length, 1, `Expected single clear H>=L error, got: ${vrHL.errors.join(' | ')}`);
  assert(vrHL.errors[0].includes('Geometry Error'), 'Expected Geometry Error for H >= L');
  assert.strictEqual(rt.$('t1TxtH').textContent, 'H = —', 't1TxtH cleared on H >= L');

  // Restoring valid H auto-recalculates inAlpha & re-enables simulator controls
  rt.$('inH').value = '120';
  rt.$('inH').dispatchEvent('input');
  assert.strictEqual(rt.$('inAlpha').value, '15.47', 'inAlpha must auto-recalculate once H < L');
  assert.strictEqual(rt.$('btnPlayPause').disabled, false, 'btnPlayPause must re-enable on valid input');
  assert(!rt.$('t1ElevContent').classList.contains('hidden'), 'Tab 01 elevation SVG content must restore on valid input');
  assert(rt.$('t1ElevInvalid').classList.contains('hidden'), 'Tab 01 invalid overlay must hide on valid input');
});

// 10. Default EN Load (Zero Hidden Persian), Full FA Switch, GB 19402 Table 2 Wind Clause & >630 kW KPI Non-Truncation
check('10. Default EN load (0 Persian in DOM), FA switch, full GB 19402 Table 2 wind ref & compact >630 kW KPI', () => {
  // Verify raw static HTML opens in English LTR with zero Persian characters above <script>
  assert(html.includes('<html lang="en" dir="ltr" data-theme="light">'), 'HTML must default to lang="en" dir="ltr"');
  assert(html.includes('<title>Funicular Railway</title>'), 'HTML <title> must default to Funicular Railway');
  const rawBodyBeforeScript = html.slice(html.indexOf('<body>'), html.indexOf('<script>'));
  const persianRe = /[\u0600-\u06FF]/;
  assert(!persianRe.test(rawBodyBeforeScript), 'Raw static HTML body must contain zero Persian text on default EN load');

  // Verify live runtime defaults directly to EN without calling applyLanguage()
  const rt = createDashboardRuntime();
  assert.strictEqual(rt.doc.documentElement.lang, 'en', 'Default runtime lang must be en');
  assert.strictEqual(rt.doc.documentElement.dir, 'ltr', 'Default runtime dir must be ltr');
  assert.strictEqual(rt.doc.title, 'Funicular Railway', 'Default runtime title must be Funicular Railway');
  assert(!persianRe.test(rt.$('svgTopBrakeText').textContent), `Hidden Persian leaked in EN #svgTopBrakeText: ${rt.$('svgTopBrakeText').textContent}`);
  assert(!persianRe.test(rt.$('t1ElevInvalidTxt').textContent), `Hidden Persian leaked in EN #t1ElevInvalidTxt: ${rt.$('t1ElevInvalidTxt').textContent}`);
  rt.i18nElems.forEach(el => {
    const txt = (el.textContent || '') + (el.innerHTML || '');
    assert(!persianRe.test(txt), `Persian leaked in default EN element ${el.id || el.getAttribute('data-i18n')}: ${txt}`);
  });

  // Verify full GB 19402 Table 2 alongside EN 12930 §6.5.4, EN 13107 §7.3.3.7 & EN 13796-1 §6.2.3 across Tab 01, 03 & 06
  assert(html.includes('EN 12930 §6.5.4 · EN 13107 §7.3.3.7 · EN 13796-1 §6.2.3 · GB 19402 Table 2'), 'Tab 03 wind header must cite GB 19402 Table 2');
  assert(rt.$('tab1SummaryBody').innerHTML.includes('GB 19402 Table 2'), 'Tab 01 wind row must cite full GB 19402 Table 2');
  assert(rt.$('calcSheetBody').innerHTML.includes('GB 19402 Table 2'), 'Tab 06 calc sheet must cite full GB 19402 Table 2');
  assert(!rt.$('calcSheetBody').innerHTML.includes('GB Table 2'), 'Tab 06 must not abbreviate GB 19402 Table 2');

  // Verify > 630 kW KPI layout is compact and non-truncating (value + (> 630 kW) in #kpiPower, Out of IEC Range in #kpiPowerSub)
  rt.$('inL').value = '3000';
  rt.$('inH').value = '1500';
  rt.$('inAlpha').value = '30.00';
  rt.$('inV').value = '16';
  rt.$('inEmptyMass').value = '20000';
  rt.$('inCap').value = '30';
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeQ').value = '15';
  rt.$('inEta').value = '0.60';
  rt.api.renderUI();
  assert(rt.$('kpiPower').classList.contains('out-of-range'), 'kpiPower must apply compact out-of-range class');
  assert(rt.$('kpiPower').innerHTML.includes('(&gt; 630 kW)'), 'kpiPower must show concise (> 630 kW) label');
  assert(rt.$('kpiPower').title.includes('Out of IEC Range'), 'kpiPower must expose full tooltip title');
  assert(rt.$('kpiPowerSub').innerHTML.includes('Out of IEC Range'), 'kpiPowerSub must display Out of IEC Range in EN');

  // Switch to FA and verify > 630 kW FA label + full FA panel/chart localization
  rt.api.applyLanguage('fa');
  assert.strictEqual(rt.doc.documentElement.lang, 'fa');
  assert.strictEqual(rt.doc.documentElement.dir, 'rtl');
  assert.strictEqual(rt.doc.title, 'قطار فونیکولار');
  assert(rt.$('kpiPowerSub').innerHTML.includes('خارج از رنج IEC'), 'kpiPowerSub must display خارج از رنج IEC in FA');

  rt.api.applyPreset('urban12');
  rt.clearCanvasLogs();
  rt.api.applyLanguage('fa');
  assert(rt.$('t4StdBadge').textContent.includes('اروپایی'), 't4StdBadge must be localized in FA');
  assert(rt.$('t1TxtAbt').textContent.includes('دوراهی ابت'), 't1TxtAbt must be localized in FA');
  assert(rt.$('t1LowStTxt').textContent.includes('ایستگاه پایین'), 't1LowStTxt must be localized in FA');
  assert(rt.$('t1TopStTxt').textContent.includes('محرک'), 't1TopStTxt must be localized in FA');
  assert(rt.$('calcSheetBody').innerHTML.includes('سینماتیک محرکه'), 'Tab 06 must localize Drive Kinematics in FA');
  assert(!rt.$('calcSheetBody').innerHTML.includes('Drive Kinematics'), 'Tab 06 must not leak Drive Kinematics in FA');
  assert(rt.canvasLogs.tensionChart.some(t => t.includes('کشش کابل [kN]')), 'tensionChart Y-axis must be localized in FA');
  assert(rt.canvasLogs.tensionChart.some(t => t.includes('T₁(x) کشنده')), 'tensionChart legend must be localized in FA');
  assert(rt.canvasLogs.powerChart.some(t => t.includes('توان شفت [kW]')), 'powerChart Y-axis must be localized in FA');
  assert(rt.canvasLogs.powerChart.some(t => t.includes('سرعت [m/s]')), 'powerChart velocity axis must be localized in FA');
});

// 11. Dual-Core Wire Rope Catalog (Provisional FC & EN 12385-4 IWRC Ref), Dynamic Provenance Refs, Presets Sync & F-07 Closed-Loop IWRC FAIL
check('11. Dual-core reference catalog (FC provisional / IWRC EN 12385-4 lifting ref), provenance refs, preset sync & closed-loop IWRC FAIL', () => {
  const EXPECTED_FC = {
    14: [131, 0.71], 16: [171, 0.92], 18: [216, 1.17], 20: [267, 1.44], 22: [323, 1.74],
    24: [384, 2.07], 26: [450, 2.43], 28: [522, 2.82], 30: [600, 3.24], 32: [682, 3.69]
  };
  const EXPECTED_IWRC = {
    14: [137, 0.80], 16: [179, 1.05], 18: [226, 1.33], 20: [279, 1.64], 22: [338, 1.98],
    24: [402, 2.36], 26: [472, 2.76], 28: [547, 3.21], 30: [628, 3.68], 32: [715, 4.19]
  };
  for (const d of Object.keys(EXPECTED_FC)) {
    const fc = eng.ROPE_CATALOG.FC[d];
    const iw = eng.ROPE_CATALOG.IWRC[d];
    assert.strictEqual(fc.mbl, EXPECTED_FC[d][0], `FC ${d}mm MBL`);
    approx(fc.q, EXPECTED_FC[d][1], 1e-9, `FC ${d}mm q`);
    assert.strictEqual(iw.mbl, EXPECTED_IWRC[d][0], `IWRC ${d}mm MBL`);
    approx(iw.q, EXPECTED_IWRC[d][1], 1e-9, `IWRC ${d}mm q`);
  }

  // All 4 presets must default to FC and match ROPE_CATALOG.FC
  for (const pk of Object.keys(eng.PRESETS)) {
    const p = eng.PRESETS[pk];
    assert.strictEqual(p.ropeCore, 'FC', `Preset ${pk} must default to FC`);
    const cat = eng.ROPE_CATALOG.FC[p.ropeCatalog];
    assert(cat, `Preset ${pk} catalog size missing`);
    assert.strictEqual(p.d, cat.d, `Preset ${pk} d sync`);
    assert.strictEqual(p.mbl, cat.mbl, `Preset ${pk} mbl sync`);
    approx(p.q, cat.q, 1e-9, `Preset ${pk} q sync`);
  }

  // Runtime core switching & clean Tab 02 rope badge + full Tab 06 provenance in EN and FA
  const rt = createDashboardRuntime();
  assert.strictEqual(rt.$('inRopeCore').value, 'FC', 'Default core must be FC');
  assert.strictEqual(rt.$('inMBL').value, 384, 'Default FC MBL must be 384');
  approx(Number(rt.$('inRopeQ').value), 2.07, 1e-9, 'Default FC q must be 2.07');
  assert.strictEqual(rt.$('ropeClassBadge').textContent, '6×36 · 1960 MPa');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('Provisional Reference Table') && rt.$('dossierDesignBasisWrap').innerHTML.includes('EN 12385-8'), 'Tab 06 must show transparent FC provisional provenance');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]', 'urban12 FC unsheltered must honestly report FAIL [10 / 12] (CHK-02 & CHK-12)');

  // Switch core to IWRC in closed loop -> catalog values, MBL/q & Tab 06 provenance update, and CHK-03 FAILS per EN 12927 Table 3 / EN 12385-8 §5.5 (9/12)
  rt.$('inRopeCore').value = 'IWRC';
  rt.$('inRopeCore').dispatchEvent('change');
  assert.strictEqual(rt.$('inMBL').value, 402, 'IWRC 24mm MBL must be 402');
  approx(Number(rt.$('inRopeQ').value), 2.36, 1e-9, 'IWRC 24mm q must be 2.36');
  assert.strictEqual(rt.$('ropeClassBadge').textContent, '6×36 · 1960 MPa');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('General-Lifting Reference Table') && rt.$('dossierDesignBasisWrap').innerHTML.includes('12385-4'), 'Tab 06 must show transparent IWRC lifting-ref provenance');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [9 / 12]', 'urban12 closed-loop IWRC unsheltered must FAIL CHK-02, CHK-03 & CHK-12 [9 / 12]');

  // Switch to FA and verify provenance persists in Tab 06 while Tab 02 badge stays concise
  rt.api.applyLanguage('fa');
  assert.strictEqual(rt.$('ropeClassBadge').textContent, '6×36 · 1960 MPa');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('جدول مرجع بالابری عمومی') && rt.$('dossierDesignBasisWrap').innerHTML.includes('12385-4'));

  // Switch back to FC and verify restoration
  rt.$('inRopeCore').value = 'FC';
  rt.$('inRopeCore').dispatchEvent('change');
  assert.strictEqual(rt.$('inMBL').value, 384);
  approx(Number(rt.$('inRopeQ').value), 2.07, 1e-9);
  assert.strictEqual(rt.$('ropeClassBadge').textContent, '6×36 · 1960 MPa');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('جدول مرجع موقت'));
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');
});

// 12. Open Carriage Capacity (1..150 Pax) & Removal of Hard-Coded 12-Pax Constraint in CHK-08
check('12. Open carriage capacity (max 150) & CHK-08 passes for cap=25/60/150, fails only when pax > cap or accel fails', () => {
  // Verify HTML max="150" on inCap/rngCap and synced default max="12" on inPaxUp/inPaxDown
  assert(html.includes('id="inCap" min="1" max="150"'), 'inCap must have max="150"');
  assert(html.includes('id="rngCap" min="1" max="150"'), 'rngCap must have max="150"');
  assert(html.includes('id="inPaxUp" min="0" max="12"'), 'inPaxUp default HTML max must match default cap=12');
  assert(html.includes('id="inPaxDown" min="0" max="12"'), 'inPaxDown default HTML max must match default cap=12');
  assert(!html.includes('paxWithin12') && !html.includes('capWithin12'), 'Hard-coded 12-pax variables must be removed');
  assert(!html.includes('12-Pax Limit') && !html.includes('قید ظرفیت 12 نفره'), 'Hard-coded 12-pax CHK-08 labels must be removed');

  // Test 25-pax & 60-pax scaled funicular scenarios (with EN 12927 Table 6 D_ret/d >= 80) -> CHK-08 MUST PASS with util === 100%
  const s25 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    cap: 25, paxUp: 25, paxDown: 0, emptyMass: 5200,
    d: 28, mbl: 522, q: 2.82, Dbull: 2300, Dret: 2240, T0: 45
  });
  const r25 = eng.computeFunicular(s25);
  const c25 = eng.evaluateValidation(s25, r25);
  const chk8_25 = c25.find(c => c.id === 'CHK-08');
  assert.strictEqual(chk8_25.status, 'pass', 'cap=25 (asym 25/0) CHK-08 must PASS');
  approx(chk8_25.util, 100.0, 1e-9, 'cap=25 util must be 100% (25/25)');
  assert.strictEqual(c25.filter(c => c.status === 'pass').length, 12, 'Scaled 25-pax funicular should pass 12/12 (incl. unsheltered CHK-12)');

  const s60 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    cap: 60, paxUp: 60, paxDown: 0, emptyMass: 10500,
    d: 32, mbl: 682, q: 3.69, Dbull: 2600, Dret: 2560, T0: 60, wrap: 270
  });
  const r60 = eng.computeFunicular(s60);
  const c60 = eng.evaluateValidation(s60, r60);
  const chk8_60 = c60.find(c => c.id === 'CHK-08');
  assert.strictEqual(chk8_60.status, 'pass', 'cap=60 (asym 60/0) CHK-08 must PASS');
  approx(chk8_60.util, 100.0, 1e-9, 'cap=60 util must be 100% (60/60)');
  assert.strictEqual(c60.filter(c => c.status === 'pass').length, 12, 'Scaled 60-pax funicular should pass 12/12 (incl. unsheltered CHK-12)');

  // Test runtime validation with cap=25, cap=60, cap=150 and custom paxUp > cap -> FAIL
  const rt = createDashboardRuntime();
  rt.api.applyPreset('urban12');
  rt.$('inCap').value = '60';
  rt.$('inLoadMode').value = 'asym';
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'cap=60 must pass input validation');
  rt.$('inCap').value = '150';
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'cap=150 must pass input validation');

  // Custom paxUp > cap -> CHK-08 FAIL
  const sOver = Object.assign({}, s25, { loadMode: 'custom', cap: 25, paxUp: 28, paxDown: 0 });
  const cOver = eng.evaluateValidation(sOver, eng.computeFunicular(sOver));
  const chk8_over = cOver.find(c => c.id === 'CHK-08');
  assert.strictEqual(chk8_over.status, 'fail', 'paxUp=28 > cap=25 must FAIL CHK-08');
  approx(chk8_over.util, (28 / 25) * 100, 1e-9, 'paxUp=28/cap=25 util must be 112%');

  // Custom paxUp=151 -> blocked by input validator
  rt.$('inLoadMode').value = 'custom';
  rt.$('inCap').value = '150';
  rt.$('inPaxUp').value = '151';
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'paxUp=151 must be blocked');
});

// 13. Quiet Single-Source Inline Standard Alerts (All 10 Mandatory Scenarios + Accessibility & System-Check Exclusion)
check('13. Inline standard alerts: all 10 mandatory scenarios, ownership, aggregation, Quick-Dock, tab counts & a11y', () => {
  const rt = createDashboardRuntime();
  const hasStdCls = id => rt.$(id).classList.contains('std-fail') || rt.$(id).classList.contains('std-warn');
  const getMsgLines = id => {
    const msgEl = rt.$('stdMsg_' + id);
    if (!msgEl || !msgEl.innerHTML) return [];
    const matches = Array.from(msgEl.innerHTML.matchAll(/<div class="std-msg-line std-(fail|warn)">([\s\S]*?)<\/div>/g));
    return matches.map(m => ({ sev: m[1], html: m[2], visibleText: m[2].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '') }));
  };

  // Baseline urban12: 1 honest CHK-02 inline alert on inDret (1600/24 = 66.7 < 80); raising Dret=1920 clears all inline alerts
  assert.strictEqual(rt.doc.querySelectorAll('.std-msg-row').length, 1, 'urban12 default must have 1 inline message row (CHK-02)');
  assert(rt.$('inDret').classList.contains('std-fail'), 'urban12 default inDret must have std-fail');
  assert(rt.$('navTab1Count').classList.contains('hidden'));
  assert.strictEqual(rt.$('navTab2Count').textContent, '1');
  assert(rt.$('navTab3Count').classList.contains('hidden'));
  rt.$('inDret').value = '1920';
  rt.$('inDret').dispatchEvent('input');
  assert.strictEqual(rt.doc.querySelectorAll('.std-msg-row').length, 0, 'Compliant Dret=1920 must have 0 inline message rows');
  assert(rt.$('navTab2Count').classList.contains('hidden'));

  // Scenario 1a: Typing in inRopeD triggers ratio failures (< 80) -> ONLY inRopeD tinted (std-fail)
  rt.$('inRopeD').value = '30';
  rt.$('inRopeD').dispatchEvent('input');
  assert(rt.$('inRopeD').classList.contains('std-fail'), '1a: inRopeD must have std-fail (< 80)');
  assert(!hasStdCls('inDbull') && !hasStdCls('inDret'), '1a: inDbull and inDret must NOT be tinted');
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-invalid'), 'true', '1a: FAIL must set aria-invalid="true"');
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-describedby'), 'stdMsg_inRopeD');

  // Scenario 1b: Selecting from inRopeCatalog triggers ratio failures (< 80) -> ONLY inRopeD tinted
  rt.api.applyPreset('urban12');
  rt.$('inRopeCatalog').value = '30';
  rt.$('inRopeCatalog').dispatchEvent('change');
  assert(rt.$('inRopeD').classList.contains('std-fail'), '1b: catalog selection must move ownership to inRopeD');
  assert(!hasStdCls('inDbull') && !hasStdCls('inDret'), '1b: sheaves must stay clean');

  // Scenario 2: Editing D_bull or D_ret -> ONLY that sheave tinted (starting from compliant Dret=1920)
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '1920';
  rt.$('inDret').dispatchEvent('input');
  rt.$('inDbull').value = '1300'; // 1300/24 = 54.2 < 80 -> FAIL
  rt.$('inDbull').dispatchEvent('input');
  assert(rt.$('inDbull').classList.contains('std-fail'), '2a: inDbull must have std-fail');
  assert.strictEqual(rt.$('inDbull').getAttribute('aria-invalid'), 'true', '2a: FAIL must set aria-invalid="true"');
  assert(!hasStdCls('inRopeD') && !hasStdCls('inDret'), '2a: only inDbull tinted');
  assert.strictEqual(rt.$('navTab2Count').textContent, '1');

  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '900'; // 900/24 = 37.5 < 80 -> FAIL
  rt.$('inDret').dispatchEvent('input');
  assert(rt.$('inDret').classList.contains('std-fail'), '2b: inDret must have std-fail');
  assert(!hasStdCls('inRopeD') && !hasStdCls('inDbull'), '2b: only inDret tinted');
  assert.strictEqual(rt.$('navTab2Count').textContent, '1');

  // Scenario 3: Multi-check aggregation on inRopeD (both CHK-01 & CHK-02 FAIL at d=30 & d=36 -> 2 fail lines under inRopeD, counter = 2)
  rt.api.applyPreset('urban12');
  rt.$('inRopeD').value = '30'; // 2000/30=66.7 FAIL, 1600/30=53.3 FAIL
  rt.$('inRopeD').dispatchEvent('input');
  let dLines = getMsgLines('inRopeD');
  assert.strictEqual(dLines.length, 2, '3a: 2 fail lines under inRopeD');
  assert(dLines.every(l => l.sev === 'fail'), '3a: both lines fail (< 80)');
  assert(rt.$('inRopeD').classList.contains('std-fail') && !rt.$('inRopeD').classList.contains('std-warn'));
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-invalid'), 'true');
  assert.strictEqual(rt.$('navTab2Count').textContent, '2', '3a: Tab 02 counter must be 2');
  assert(rt.$('navTab2Count').classList.contains('fail'));

  rt.$('inRopeD').value = '36'; // 2000/36=55.6 FAIL, 1600/36=44.4 FAIL
  rt.$('inRopeD').dispatchEvent('input');
  dLines = getMsgLines('inRopeD');
  assert.strictEqual(dLines.length, 2, '3b: 2 fail lines under inRopeD');
  assert.strictEqual(dLines[0].sev, 'fail', '3b: CHK-01 line is fail');
  assert.strictEqual(dLines[1].sev, 'fail', '3b: CHK-02 line is fail');
  assert(rt.$('inRopeD').classList.contains('std-fail'), '3b: field box is fail');
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-invalid'), 'true', '3b: fail sets aria-invalid="true"');
  assert(!hasStdCls('inDbull') && !hasStdCls('inDret'), '3b: only inRopeD tinted');
  assert.strictEqual(rt.$('navTab2Count').textContent, '2', '3b: Tab 02 counter must be 2');
  assert(rt.$('navTab2Count').classList.contains('fail'));

  // Scenario 4: While both ratios are on inRopeD, edit ONLY inDbull (both remain failing) -> CHK-01 moves to inDbull, CHK-02 stays on inRopeD
  rt.$('inDbull').value = '1900'; // 1900/36 = 52.8 FAIL; 1600/36 = 44.4 FAIL
  rt.$('inDbull').dispatchEvent('input');
  assert(rt.$('inDbull').classList.contains('std-fail'), '4: CHK-01 moved to inDbull (fail)');
  assert.strictEqual(getMsgLines('inDbull').length, 1);
  assert(rt.$('inRopeD').classList.contains('std-fail') && !rt.$('inRopeD').classList.contains('std-warn'), '4: CHK-02 stayed on inRopeD (fail)');
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-invalid'), 'true', '4: inRopeD still fail -> aria-invalid="true"');
  assert.strictEqual(getMsgLines('inRopeD').length, 1);
  assert(!hasStdCls('inDret'));
  assert.strictEqual(rt.$('navTab2Count').textContent, '2');

  // Scenario 5: Custom mode — enter pax first, then reduce cap -> INVALID INPUT, ONLY inCap highlighted with 2 lines & Tab 01 counter = 2
  rt.api.applyPreset('urban12');
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  rt.$('inPaxUp').value = '10';
  rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '8';
  rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inCap').value = '6';
  rt.$('inCap').dispatchEvent('input');
  assert(rt.$('inCap').classList.contains('input-invalid'), '5: inCap must be input-invalid');
  assert(!rt.$('inPaxUp').classList.contains('input-invalid') && !rt.$('inPaxDown').classList.contains('input-invalid'), '5: inPaxUp & inPaxDown must NOT be red');
  assert.strictEqual(getMsgLines('inCap').length, 2, '5: both car violations aggregated under inCap');
  assert.strictEqual(rt.$('navTab1Count').textContent, '2', '5: Tab 01 counter must count active messages (2)');

  // Scenario 6: Slope Model-Limitation (>100% / 45°) alert via inAlpha -> ONLY inAlpha tinted (std-warn), qdH/qdL clean; then edit qdH -> qdH & inH tinted (std-warn) + title set
  rt.api.applyPreset('urban12');
  rt.$('inAlpha').value = '48'; // tan(48)=111.1% > 100% -> Model Limitation WARN (never standards FAIL)
  rt.$('inAlpha').dispatchEvent('input');
  assert(rt.$('inAlpha').classList.contains('std-warn') && !rt.$('inAlpha').classList.contains('std-fail'), '6a: inAlpha must be std-warn (Model Limitation)');
  assert(!hasStdCls('inH') && !hasStdCls('inL') && !hasStdCls('qdH') && !hasStdCls('qdL'), '6a: inH/inL/qdH/qdL must remain clean');
  assert.strictEqual(rt.$('qdH').getAttribute('title'), null);

  rt.$('qdH').value = '380'; // 380/450 -> grade 157.7% > 100% -> Model Limitation WARN
  rt.$('qdH').dispatchEvent('input');
  assert(!hasStdCls('inAlpha'), '6b: inAlpha cleared when qdH takes ownership');
  assert(rt.$('inH').classList.contains('std-warn') && !rt.$('inH').classList.contains('std-fail'), '6b: inH must be std-warn (Model Limitation, not std-fail)');
  assert(rt.$('qdH').classList.contains('std-warn') && !rt.$('qdH').classList.contains('std-fail'), '6b: qdH must be std-warn (Model Limitation, not std-fail)');
  assert(!hasStdCls('qdL') && !hasStdCls('inL'), '6b: qdL/inL clean');
  assert(rt.$('qdH').getAttribute('title') && rt.$('qdH').getAttribute('title').includes('157.7%'), `6b: qdH must have concise cause title, got: ${rt.$('qdH').getAttribute('title')}`);
  assert.strictEqual(rt.$('qdH').getAttribute('aria-invalid'), null, '6b: qdH Model Limitation WARN must not set aria-invalid');
  assert.strictEqual(rt.$('qdH').getAttribute('aria-describedby'), 'stdMsg_qdH');

  // Scenario 7: Preset (boundary) & JSON load restore default owners (D_bull, D_ret, H, paxUp, paxDown)
  rt.api.applyPreset('boundary');
  assert(rt.$('inDbull').classList.contains('std-fail'), '7a: boundary CHK-01 defaults to inDbull (fail < 80)');
  assert(rt.$('inDret').classList.contains('std-fail'), '7a: boundary CHK-02 defaults to inDret (fail < 80)');
  assert(!hasStdCls('inRopeD'), '7a: boundary must NOT tint inRopeD');
  assert(rt.$('inV').classList.contains('std-warn') && rt.$('qdV').classList.contains('std-warn'), '7a: boundary CHK-07 tints inV & qdV');
  assert.strictEqual(rt.$('navTab1Count').textContent, '1');
  assert.strictEqual(rt.$('navTab2Count').textContent, '2');

  // Corrupt owners first, then load valid-input JSON with standard-fail items -> must reset to default owners
  rt.$('inRopeD').value = '36'; rt.$('inRopeD').dispatchEvent('input');
  const errJson = JSON.stringify({
    inputs: Object.assign({}, eng.PRESETS.urban12, {
      stdMode: 'EN', H: 380, Dbull: 1300, Dret: 900, loadMode: 'custom', cap: 10, paxUp: 10, paxDown: 0
    })
  });
  assert.strictEqual(rt.api.applyLoadedConfig(errJson).ok, true);
  assert(rt.$('inDbull').classList.contains('std-fail'), '7b: JSON load defaults CHK-01 to inDbull');
  assert(rt.$('inDret').classList.contains('std-fail'), '7b: JSON load defaults CHK-02 to inDret');
  assert(rt.$('inH').classList.contains('std-warn') && rt.$('qdH').classList.contains('std-warn'), '7b: JSON load defaults CHK-09 Model Limitation (>100%) to inH/qdH as std-warn');
  assert(!hasStdCls('inRopeD') && !hasStdCls('inCap') && !hasStdCls('inAlpha'), '7b: non-default owners clean after JSON load');

  // Scenario 8: Editing an unrelated field must NOT move existing owner
  rt.api.applyPreset('urban12');
  rt.$('inRopeD').value = '36';
  rt.$('inRopeD').dispatchEvent('input');
  rt.$('inEmptyMass').value = '3500';
  rt.$('inEmptyMass').dispatchEvent('input');
  assert(rt.$('inRopeD').classList.contains('std-fail'), '8: unrelated edit must keep error on inRopeD');
  assert(!hasStdCls('inDbull') && !hasStdCls('inDret'));

  // Scenario 9: Fixing error clears tint, message row, ARIA attrs & tab counters completely (default urban12 passes 10/12: CHK-02 & CHK-12 fail)
  rt.$('inRopeD').value = '24';
  rt.$('inRopeD').dispatchEvent('input');
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '1920';
  rt.$('inDret').dispatchEvent('input');
  assert.strictEqual(rt.doc.querySelectorAll('.std-msg-row').length, 0, '9: all message rows removed when Dret >= 80d');
  assert(!hasStdCls('inRopeD') && !hasStdCls('inDbull') && !hasStdCls('inDret'));
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-describedby'), null);
  assert.strictEqual(rt.$('inRopeD').getAttribute('aria-invalid'), null);
  assert(rt.$('navTab1Count').classList.contains('hidden') && rt.$('navTab2Count').classList.contains('hidden') && rt.$('navTab3Count').classList.contains('hidden'));
  const baseChecks = rt.api.evaluateValidation(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12), rt.api.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12)));
  assert.strictEqual(baseChecks.filter(c => c.status === 'pass').length, 10, '9: default urban12 passes 10/11 (CHK-02 fails)');

  // Scenario 10: No visual FAIL/WARN text next to inputs, aria-label untouched, Tab 01 multi-accel count (moved from Tab 03), live FA/EN & EN_GB switch, and system checks (CHK-03,04,05,06,10) NEVER tint inputs
  rt.api.applyPreset('urban12');
  rt.$('inAstart').value = '0.10'; rt.$('inAstart').dispatchEvent('input'); // FAIL
  rt.$('inAbServ').value = '0.30'; rt.$('inAbServ').dispatchEvent('input'); // FAIL
  rt.$('inAbEmerg').value = '1.75'; rt.$('inAbEmerg').dispatchEvent('input'); // OK in EN, WARN in EN_GB
  assert.strictEqual(rt.$('navTab1Count').textContent, '2', '10: 2 accel failures in Tab 01 (EN)');
  assert(rt.$('navTab3Count').classList.contains('hidden'), '10: Tab 03 Outputs must never show input error badge');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('stdModeSelect').dispatchEvent('change');
  assert.strictEqual(rt.$('navTab1Count').textContent, '3', '10: 3 accel alerts in Tab 01 (EN_GB adds TSG warn)');
  assert(rt.$('navTab3Count').classList.contains('hidden'), '10: Tab 03 Outputs badge stays hidden in EN_GB');
  assert(rt.$('inAbEmerg').classList.contains('std-warn') && rt.$('inAbEmerg').getAttribute('aria-invalid') === null, '10: TSG warn must not set aria-invalid');

  // Verify zero visual FAIL/WARN in both EN and FA and untouched aria-label across all active messages
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    for (const fid of ['inAstart', 'inAbServ', 'inAbEmerg']) {
      assert.strictEqual(rt.$(fid).getAttribute('aria-label'), null, `10: aria-label on ${fid} must remain untouched`);
      const lines = getMsgLines(fid);
      assert(lines.length >= 1, `10: expected message under ${fid} in ${lang}`);
      lines.forEach(l => {
        assert(!/\b(FAIL|WARN)\b/i.test(l.visibleText), `10: visual FAIL/WARN leaked in ${fid} (${lang}): ${l.visibleText}`);
      });
    }
  }

  // System-only failures (CHK-03 S_t, CHK-04/05 Euler, CHK-06 T_min, CHK-10 IEC >630 kW) must NEVER project onto inputs
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('inL').value = '2800';
  rt.$('inH').value = '1200'; // grade = 47.4% <= 60% (CHK-09 PASS)
  rt.$('inH').dispatchEvent('input');
  rt.$('inV').value = '11.5'; // <= 12 (CHK-07 PASS)
  rt.$('inEmptyMass').value = '18000';
  rt.$('inCap').value = '150';
  rt.$('inLoadMode').value = 'asym';
  rt.$('inMBL').value = '150'; // triggers CHK-03 S_t FAIL
  rt.$('inRopeQ').value = '14';
  rt.$('inEta').value = '0.60'; // pushes reqIEC > 630 kW -> triggers CHK-10 FAIL
  rt.$('inRopeLoop').value = 'open'; // triggers CHK-04/05/06 Euler & T_min < 0.5*T_max FAIL
  rt.$('inMu').value = '0.08';
  rt.$('inDbull').value = '2000'; // 2000/24=83.3 >= 80 (CHK-01 PASS)
  rt.$('inDret').value = '2000'; // 2000/24=83.3 >= 80 (CHK-02 PASS)
  rt.api.renderUI();
  const sysVal = rt.api.validateAndReadInputs();
  assert.strictEqual(sysVal.valid, true, '10: system-failure scenario must have valid numeric inputs');
  const sysChecks = rt.api.evaluateValidation(sysVal.s, rt.api.computeFunicular(sysVal.s));
  assert.strictEqual(sysChecks.find(c => c.id === 'CHK-03').status, 'fail', '10: CHK-03 S_t failed');
  assert.strictEqual(sysChecks.find(c => c.id === 'CHK-04').status, 'fail', '10: CHK-04 Euler norm failed');
  assert.strictEqual(sysChecks.find(c => c.id === 'CHK-05').status, 'fail', '10: CHK-05 Euler emerg failed');
  assert.strictEqual(sysChecks.find(c => c.id === 'CHK-06').status, 'fail', '10: CHK-06 T_min failed');
  assert.strictEqual(sysChecks.find(c => c.id === 'CHK-10').status, 'fail', '10: CHK-10 IEC failed');
  assert.strictEqual(rt.doc.querySelectorAll('.std-msg-row').length, 0, '10: system-only failures must NEVER render inline message rows');
  assert(rt.$('navTab1Count').classList.contains('hidden') && rt.$('navTab2Count').classList.contains('hidden') && rt.$('navTab3Count').classList.contains('hidden'), '10: system-only failures must NOT increment input tab counters');
});

// 14. Custom-Mode Hard Input Validation Guard: pax <= cap (No Calculation, Dynamic max Sync, Last-Edited Highlight, JSON Reject)
check('14. Custom pax > cap hard input guard: blocks calc/charts/sim/print/T0, syncs max, highlights last-edited only, rejects JSON', () => {
  const rt = createDashboardRuntime();
  const getMsgLines = id => {
    const msgEl = rt.$('stdMsg_' + id);
    if (!msgEl || !msgEl.innerHTML) return [];
    const matches = Array.from(msgEl.innerHTML.matchAll(/<div class="std-msg-line std-(fail|warn)">([\s\S]*?)<\/div>/g));
    return matches.map(m => ({ sev: m[1], visibleText: m[2].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '') }));
  };

  // A) Dynamic max sync on initial load, preset switch, cap change & JSON load
  assert.strictEqual(rt.$('inPaxUp').getAttribute('max'), '12', 'Initial urban12 max must be 12');
  assert.strictEqual(rt.$('inPaxDown').getAttribute('max'), '12', 'Initial urban12 max must be 12');
  rt.api.applyPreset('short10');
  assert.strictEqual(rt.$('inPaxUp').getAttribute('max'), '10', 'short10 preset must sync pax max to 10');
  assert.strictEqual(rt.$('inPaxDown').getAttribute('max'), '10', 'short10 preset must sync pax max to 10');
  rt.api.applyPreset('urban12');
  rt.$('inCap').value = '25';
  rt.$('inCap').dispatchEvent('input');
  assert.strictEqual(rt.$('inPaxUp').getAttribute('max'), '25', 'Cap edit must sync paxUp max to 25');
  assert.strictEqual(rt.$('inPaxDown').getAttribute('max'), '25', 'Cap edit must sync paxDown max to 25');

  // B) Type paxUp > cap (Car 1) -> INVALID INPUT, NO calculation, NO CHK-08 FAIL, ONLY inPaxUp red, value NOT silently clamped
  rt.api.applyPreset('urban12');
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  rt.clearCanvasLogs();
  rt.$('inPaxUp').value = '15';
  rt.$('inPaxUp').dispatchEvent('input');
  assert.strictEqual(rt.$('inPaxUp').value, '15', 'User-typed paxUp must NOT be silently clamped');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'paxUp > cap must fail input validation');
  assert(rt.$('inPaxUp').classList.contains('input-invalid'), 'ONLY inPaxUp must be red');
  assert(!rt.$('inCap').classList.contains('input-invalid') && !rt.$('inPaxDown').classList.contains('input-invalid'), 'inCap and inPaxDown must stay clean');
  assert.strictEqual(rt.$('inPaxUp').getAttribute('aria-invalid'), 'true');
  assert.strictEqual(rt.$('inPaxUp').getAttribute('aria-describedby'), 'stdMsg_inPaxUp');
  assert.strictEqual(getMsgLines('inPaxUp').length, 1);
  assert(!/\b(FAIL|WARN)\b/i.test(getMsgLines('inPaxUp')[0].visibleText), 'No visual FAIL/WARN label next to input');
  assert.strictEqual(rt.$('navTab1Count').textContent, '1');
  assert.strictEqual(rt.$('kpiPower').textContent, '—', 'Stale KPIs must be cleared');
  assert.strictEqual(rt.$('btnPlayPause').disabled, true, 'Simulator must be halted');
  assert(rt.canvasLogs.tensionChart.some(t => t.includes('INVALID INPUT')), 'Charts must be halted');
  assert(rt.$('validationTableBody').innerHTML.includes('ERR-IN') && !rt.$('validationTableBody').innerHTML.includes('CHK-08'), 'Must report ERR-IN, NOT standard CHK-08 FAIL');
  // Auto-optimize T0 & Save JSON blocked
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  assert.strictEqual(rt.getLastBlobText(), null, 'Save JSON must be blocked when paxUp > cap');
  rt.api.autoOptimizeT0();
  assert(rt.$('autoT0Feedback').textContent.includes('fix invalid inputs'), 'Auto-Optimize T0 must halt on invalid pax');

  // C) Type paxDown > cap separately (Car 2) -> ONLY inPaxDown red, no calculation
  rt.$('inPaxUp').value = '10';
  rt.$('inPaxUp').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'Fixing paxUp restores valid calculation');
  rt.$('inPaxDown').value = '14';
  rt.$('inPaxDown').dispatchEvent('input');
  assert.strictEqual(rt.$('inPaxDown').value, '14', 'User-typed paxDown must NOT be clamped');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false);
  assert(rt.$('inPaxDown').classList.contains('input-invalid'), 'ONLY inPaxDown must be red');
  assert(!rt.$('inCap').classList.contains('input-invalid') && !rt.$('inPaxUp').classList.contains('input-invalid'));
  assert.strictEqual(getMsgLines('inPaxDown').length, 1);
  assert.strictEqual(rt.$('navTab1Count').textContent, '1');
  assert.strictEqual(rt.$('kpiPower').textContent, '—');

  // D) Both cars simultaneously > cap -> both messages shown, Tab 01 counter = 2, inCap clean
  rt.$('inPaxUp').value = '15';
  rt.$('inPaxUp').dispatchEvent('input');
  assert(rt.$('inPaxUp').classList.contains('input-invalid') && rt.$('inPaxDown').classList.contains('input-invalid'));
  assert(!rt.$('inCap').classList.contains('input-invalid'), 'inCap stays clean when pax fields were edited');
  assert.strictEqual(getMsgLines('inPaxUp').length, 1);
  assert.strictEqual(getMsgLines('inPaxDown').length, 1);
  assert.strictEqual(rt.$('navTab1Count').textContent, '2', 'Tab 01 counter must count both active messages');

  // E) Valid pax first, then lower cap below them -> ONLY inCap red, both causes under inCap, pax values untouched, no calculation
  rt.api.applyPreset('urban12');
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  rt.$('inPaxUp').value = '10'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '8'; rt.$('inPaxDown').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true);
  rt.$('inCap').value = '6'; rt.$('inCap').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false);
  assert.strictEqual(rt.$('inPaxUp').value, '10', 'inPaxUp must NOT be silently clamped when cap lowers');
  assert.strictEqual(rt.$('inPaxDown').value, '8', 'inPaxDown must NOT be silently clamped when cap lowers');
  assert.strictEqual(rt.$('inPaxUp').getAttribute('max'), '6', 'Spinner max synced to 6');
  assert.strictEqual(rt.$('inPaxDown').getAttribute('max'), '6', 'Spinner max synced to 6');
  assert(rt.$('inCap').classList.contains('input-invalid'), 'ONLY inCap must be red');
  assert(!rt.$('inPaxUp').classList.contains('input-invalid') && !rt.$('inPaxDown').classList.contains('input-invalid'), 'Neither pax box should be red when cap was lowered');
  assert.strictEqual(getMsgLines('inCap').length, 2, 'Both car causes shown under inCap');
  assert.strictEqual(rt.$('navTab1Count').textContent, '2');
  assert.strictEqual(rt.$('kpiPower').textContent, '—', 'No stale calculation output');

  // F) Load mode switch guard: leaving stale paxDown > cap while in asym, then switching back to custom -> blocked before calculation
  rt.$('inLoadMode').value = 'asym'; rt.$('inLoadMode').dispatchEvent('change');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'asym mode valid with cap=6');
  rt.$('inLoadMode').value = 'custom'; rt.$('inLoadMode').dispatchEvent('change');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'Returning to custom with stale paxDown=8 > cap=6 must immediately block calculation');
  assert(rt.$('inPaxDown').classList.contains('input-invalid'), 'Offending paxDown highlighted on mode switch');
  assert(!rt.$('inCap').classList.contains('input-invalid'));
  assert.strictEqual(rt.$('kpiPower').textContent, '—');

  // G) JSON with pax > cap -> ATOMICALLY REJECTED (ok=false), previous valid urban12 state completely untouched, clear field error shown
  rt.api.applyPreset('urban12');
  const kpiPowerBeforeBadJson = rt.$('kpiPower').innerHTML;
  const badPaxJson = JSON.stringify({
    inputs: Object.assign({}, eng.PRESETS.urban12, { loadMode: 'custom', cap: 10, paxUp: 12, paxDown: 11 })
  });
  const jsonRes = rt.api.applyLoadedConfig(badPaxJson);
  assert.strictEqual(jsonRes.ok, false, 'JSON with pax > cap must be rejected');
  assert.strictEqual(String(rt.$('inCap').value), '12', 'Atomic rejection must preserve previous valid cap=12');
  assert.strictEqual(rt.$('inPaxUp').getAttribute('max'), '12', 'Atomic rejection must preserve previous pax max=12');
  assert.strictEqual(rt.$('kpiPower').innerHTML, kpiPowerBeforeBadJson, 'Atomic rejection must preserve previous valid KPIs');
  assert(!rt.$('inPaxUp').classList.contains('input-invalid') && !rt.$('inPaxDown').classList.contains('input-invalid') && !rt.$('inCap').classList.contains('input-invalid'), 'Atomic JSON rejection must not leave invalid red borders on preserved valid state');
  assert(rt.$('globalNoticeMsg').textContent.includes('invalid inputs') && rt.$('globalNoticeMsg').textContent.includes('Car 1'), 'Invalid JSON notice must clearly identify offending field');

  // H) Bilingual FA check while invalid via user input & full recovery when fixed
  rt.$('inCap').value = '10'; rt.$('inCap').dispatchEvent('input');
  rt.$('inLoadMode').value = 'custom'; rt.$('inLoadMode').dispatchEvent('change');
  rt.$('inPaxUp').value = '12'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '11'; rt.$('inPaxDown').dispatchEvent('input');
  rt.api.applyLanguage('fa');
  assert(getMsgLines('inPaxUp')[0].visibleText.includes('مسافر واگن 1'), 'FA inline message translated live');
  assert(!/\b(FAIL|WARN)\b/i.test(getMsgLines('inPaxUp')[0].visibleText));

  rt.$('inPaxUp').value = '10'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '9'; rt.$('inPaxDown').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'Fixing both pax restores valid state');
  assert.strictEqual(getMsgLines('inPaxUp').length, 0, 'inPaxUp inline error removed');
  assert.strictEqual(getMsgLines('inPaxDown').length, 0, 'inPaxDown inline error removed');
  assert.strictEqual(getMsgLines('inCap').length, 0, 'inCap inline error removed');
  assert(!rt.$('inPaxUp').classList.contains('input-invalid') && !rt.$('inPaxDown').classList.contains('input-invalid') && !rt.$('inCap').classList.contains('input-invalid'));
  assert.strictEqual(rt.$('inPaxUp').getAttribute('aria-invalid'), null);
  assert.strictEqual(rt.$('inPaxUp').getAttribute('aria-describedby'), null);
  assert(rt.$('navTab1Count').classList.contains('hidden'), 'Tab 01 counter hidden once fixed');
  assert.strictEqual(rt.$('btnPlayPause').disabled, false, 'Simulator resumed');

  // Verify default urban12 & all valid presets preserve exact physics outputs and honest CHK-02 + CHK-12 FAIL [10 / 12]
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');
  assert(rt.$('kpiTension').innerHTML.includes('46.1 kN') && rt.$('kpiTension').innerHTML.includes('8.33'));
  assert(rt.$('kpiPower').innerHTML.includes('22.0 kW') && rt.$('kpiPower').innerHTML.includes('IEC 22 kW'));
});

// 15. Single-Source Limit Text Parity (CHK-01, CHK-02, CHK-07 Inline Alerts === Tab 04 Limit in EN & FA, BS EN & EN_GB, WARN & FAIL + RTL Bidi Isolation)
check('15. Single-source limit text parity: chk01/chk02/chk07 inline limits match Tab 04 limit verbatim in FA/EN & EN/EN_GB + RTL bidi', () => {
  // Confirm zero separate secondary floor variables exist in generated dashboard
  assert(!html.includes('bullReq') && !html.includes('retReq') && !html.includes('vActiveLim'), 'Separate inline limit variables must be removed');

  const rt = createDashboardRuntime();
  const stripHtml = s => String(s).replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');

  const matrix = [
    // CHK-01: FAIL in both EN & EN_GB whenever D_bull/d < 80 (BS EN 12927 Table 6 / GB 19402 4.2.5.1)
    { chkId: 'CHK-01', fieldId: 'inDbull', stdMode: 'EN',    patch: { inDbull: '1600' }, expSev: 'fail' },
    { chkId: 'CHK-01', fieldId: 'inDbull', stdMode: 'EN',    patch: { inDbull: '1300' }, expSev: 'fail' },
    { chkId: 'CHK-01', fieldId: 'inDbull', stdMode: 'EN_GB', patch: { inDbull: '1600' }, expSev: 'fail' },
    { chkId: 'CHK-01', fieldId: 'inDbull', stdMode: 'EN_GB', patch: { inDbull: '1300' }, expSev: 'fail' },
    // CHK-02: FAIL in both EN & EN_GB whenever D_ret/d < 80 (BS EN 12927 Table 6 / GB 19402 4.2.5.1)
    { chkId: 'CHK-02', fieldId: 'inDret',  stdMode: 'EN',    patch: { inDret: '1200' },  expSev: 'fail' },
    { chkId: 'CHK-02', fieldId: 'inDret',  stdMode: 'EN',    patch: { inDret: '900' },   expSev: 'fail' },
    { chkId: 'CHK-02', fieldId: 'inDret',  stdMode: 'EN_GB', patch: { inDret: '1600' },  expSev: 'fail' },
    { chkId: 'CHK-02', fieldId: 'inDret',  stdMode: 'EN_GB', patch: { inDret: '900' },   expSev: 'fail' },
    // CHK-07: WARN in EN (13.0), FAIL in EN (15.0), FAIL in EN_GB (13.0 & 15.0)
    { chkId: 'CHK-07', fieldId: 'inV',     stdMode: 'EN',    patch: { inV: '13.0' },     expSev: 'warn' },
    { chkId: 'CHK-07', fieldId: 'inV',     stdMode: 'EN',    patch: { inV: '15.0' },     expSev: 'fail' },
    { chkId: 'CHK-07', fieldId: 'inV',     stdMode: 'EN_GB', patch: { inV: '13.0' },     expSev: 'fail' },
    { chkId: 'CHK-07', fieldId: 'inV',     stdMode: 'EN_GB', patch: { inV: '15.0' },     expSev: 'fail' }
  ];

  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    for (const tc of matrix) {
      rt.api.applyPreset('urban12');
      rt.$('stdModeSelect').value = tc.stdMode;
      rt.$('stdModeSelect').dispatchEvent('change');
      for (const [k, v] of Object.entries(tc.patch)) {
        rt.$(k).value = v;
        rt.$(k).dispatchEvent('input');
      }
      const val = rt.api.validateAndReadInputs();
      assert.strictEqual(val.valid, true, `${tc.chkId}/${tc.stdMode}/${lang} must be valid input`);
      const checks = rt.api.evaluateValidation(val.s, rt.api.computeFunicular(val.s));
      const chk = checks.find(c => c.id === tc.chkId);
      assert.strictEqual(chk.status, tc.expSev, `${tc.chkId}/${tc.stdMode}/${lang} status`);
      assert.strictEqual(chk.inlineAlerts.length, 1, `${tc.chkId} must emit 1 inline alert`);

      const msgEl = rt.$('stdMsg_' + tc.fieldId);
      assert(msgEl && msgEl.innerHTML, `Missing inline message for ${tc.fieldId} (${tc.chkId}/${tc.stdMode}/${lang})`);
      const visTxt = stripHtml(msgEl.innerHTML);
      assert(visTxt.includes(chk.limit), `Inline limit mismatch for ${tc.chkId}/${tc.stdMode}/${lang}: expected "${chk.limit}" inside "${visTxt}"`);
      assert(visTxt.includes(chk.clause), `Inline clause mismatch for ${tc.chkId}/${tc.stdMode}/${lang}: expected "${chk.clause}" inside "${visTxt}"`);
      assert(chk.inlineAlerts[0].text.includes(chk.limit), `Plain text limit mismatch for ${tc.chkId}/${tc.stdMode}/${lang}`);
      assert(!/\b(FAIL|WARN)\b/i.test(visTxt), `Visual FAIL/WARN leaked in ${tc.chkId}/${lang}: ${visTxt}`);

      // Verify Quick-Dock qdV title also carries verbatim chk07 limit
      if (tc.fieldId === 'inV') {
        const qdTitle = rt.$('qdV').getAttribute('title') || '';
        assert(qdTitle.includes(chk.limit), `qdV title must contain exact Tab 04 limit "${chk.limit}", got: "${qdTitle}"`);
      }

      // RTL bidi rule: in FA, Persian words (اسکچ / کشش) must NEVER be trapped inside <bdi dir="ltr">...</bdi>
      if (lang === 'fa' && /[\u0600-\u06FF]/.test(chk.limit)) {
        assert(!/<bdi dir="ltr">[^<]*[\u0600-\u06FF]/.test(msgEl.innerHTML), `Persian word trapped inside <bdi dir="ltr"> in ${tc.chkId}: ${msgEl.innerHTML}`);
      }
    }
  }
});

// 16. Unified Model-Driven Open Loop Behavior (Model, CHK-02 N/A, nPass/9 Counts, Both SVGs, Frozen returnSpokes, JSON Dret Preservation & FA/EN)
check('16. Unified Open Loop: model hasReturnSheave, CHK-02 na (active denom 11 unsheltered / 10 sheltered), Tab 02/04/05/06, frozen returnSpokes (0 NaN) & JSON Dret round-trip', () => {
  const rt = createDashboardRuntime();
  const getMsgLines = id => {
    const msgEl = rt.$('stdMsg_' + id);
    if (!msgEl || !msgEl.innerHTML) return [];
    const matches = Array.from(msgEl.innerHTML.matchAll(/<div class="std-msg-line std-(fail|warn)">([\s\S]*?)<\/div>/g));
    return matches.map(m => ({ sev: m[1], text: m[2].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '') }));
  };

  // Test 1: Default urban12 (Closed Loop) unchanged: 10/10 PASS, full SVGs visible
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const clVal = rt.api.validateAndReadInputs();
  assert.strictEqual(clVal.valid, true);
  assert.strictEqual(clVal.s.Dret, 1600);
  const clRes = rt.api.computeFunicular(clVal.s);
  assert.strictEqual(clRes.hasReturnSheave, true);
  approx(clRes.ratioRet, 1600 / 24, 1e-12, 'Closed Loop ratioRet');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');
  assert.strictEqual(rt.$('navComplianceCount').textContent, '10/12');
  assert.strictEqual(rt.$('csTotalVal').textContent, '12');
  assert.strictEqual(rt.$('inDret').disabled, false);
  assert.strictEqual(rt.$('inT0').disabled, false);
  assert.strictEqual(rt.$('topReturnAssembly').style.display, '');
  assert.strictEqual(rt.$('returnGroup').style.display, '');
  assert.strictEqual(rt.$('topTail1').style.display, '');
  assert.strictEqual(rt.$('topTail2').style.display, '');
  assert.strictEqual(rt.$('sideRetSheave').style.display, '');
  assert.strictEqual(rt.$('sideTailCable').style.display, '');
  assert.strictEqual(rt.$('svgRetTitle').textContent, 'Return / Tensioning Station');
  assert.strictEqual(rt.$('sideBotLbl').textContent, 'Lower Station (T₀)');

  // Test 2: Switch to Open Loop -> both SVGs hide lower sheave/spokes/T0/counter-cable, update titles, zero NaN in animation
  rt.api.anim.retAngle = 42.5;
  rt.$('returnSpokes').setAttribute('transform', 'rotate(42.5)');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');

  const olVal = rt.api.validateAndReadInputs();
  assert.strictEqual(olVal.valid, true);
  assert.strictEqual(olVal.s.Dret, null, 'Open Loop model s.Dret must be null');
  assert.strictEqual(olVal.s.T0, 0, 'Open Loop model s.T0 must be 0');
  assert.strictEqual(String(rt.$('inDret').value), '1600', 'inDret input value must be preserved in DOM');
  const olRes = rt.api.computeFunicular(olVal.s);
  assert.strictEqual(olRes.hasReturnSheave, false, 'Open Loop hasReturnSheave must be false');
  assert.strictEqual(olRes.ratioRet, null, 'Open Loop ratioRet must be null');

  assert.strictEqual(rt.$('topReturnAssembly').style.display, 'none', 'topReturnAssembly hidden in Open Loop');
  assert.strictEqual(rt.$('returnGroup').style.display, 'none', 'returnGroup hidden in Open Loop');
  assert.strictEqual(rt.$('topTail1').style.display, 'none', 'topTail1 hidden in Open Loop');
  assert.strictEqual(rt.$('topTail2').style.display, 'none', 'topTail2 hidden in Open Loop');
  assert.strictEqual(rt.$('sideRetSheave').style.display, 'none', 'sideRetSheave hidden in Open Loop');
  assert.strictEqual(rt.$('sideTailCable').style.display, 'none', 'sideTailCable hidden in Open Loop');
  assert.strictEqual(rt.$('svgRetTitle').textContent, 'Lower Station (Open Loop)');
  assert.strictEqual(rt.$('sideBotLbl').textContent, 'Lower Station (Open Loop)');
  assert.strictEqual(rt.$('svgRetInfo').textContent, '');
  // Verify sideCable in Open Loop starts at lower car (x > x0=120 when progress=0.15)
  rt.api.anim.progress = 0.25;
  rt.api.updateDynamicVisuals();
  assert(parseFloat(rt.$('sideCable').getAttribute('x1')) > 300, 'Open Loop sideCable must start at lower car, not lower station');

  // Step animation frames (playing AND braking) -> retAngle must stay frozen at 42.5 (zero NaN) and returnSpokes untouched
  rt.api.anim.playing = true;
  rt.api.anim.braking = false;
  rt.api.anim.lastTs = 1000;
  rt.api.stepAnimation(1040);
  rt.api.stepAnimation(1080);
  assert(Number.isFinite(rt.api.anim.retAngle) && rt.api.anim.retAngle === 42.5, `retAngle must remain frozen at 42.5, got ${rt.api.anim.retAngle}`);
  assert.strictEqual(rt.$('returnSpokes').getAttribute('transform'), 'rotate(42.5)', 'returnSpokes must not rotate in Open Loop');
  rt.api.anim.braking = true;
  rt.api.anim.brakeVel = 2.0;
  rt.api.stepAnimation(1120);
  assert(Number.isFinite(rt.api.anim.retAngle) && rt.api.anim.retAngle === 42.5, 'retAngle must not become NaN during Open Loop braking');
  rt.api.anim.braking = false;

  // Test 3: Tab 02 in Open Loop -> inT0 & inDret disabled, Table 2-2 shows N/A without NaN/0.0, carrying invalid/bad inDret clears all errors
  assert.strictEqual(rt.$('inT0').disabled, true, 'inT0 disabled in Open Loop');
  assert.strictEqual(rt.$('qdT0').disabled, true, 'qdT0 disabled in Open Loop');
  assert.strictEqual(rt.$('inDret').disabled, true, 'inDret disabled in Open Loop');
  assert.strictEqual(rt.$('hintRatioRet').innerHTML, '— (Open Loop)');
  assert(rt.$('tab2ChecksBody').innerHTML.includes('badge-rect na') && rt.$('tab2ChecksBody').innerHTML.includes('>N/A<'), 'Table 2-2 must show N/A badge for CHK-02');
  assert(!rt.$('tab2ChecksBody').innerHTML.includes('NaN') && !rt.$('tab2ChecksBody').innerHTML.includes('null'), 'Table 2-2 must contain zero NaN/null');

  // 3a: Carry invalid numeric inDret (100 < min 400) from Closed -> Open
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '100';
  rt.$('inDret').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'inDret=100 invalid in Closed Loop');
  assert(rt.$('inDret').classList.contains('input-invalid'));
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'Switching to Open Loop must skip invalid inDret');
  assert(!rt.$('inDret').classList.contains('input-invalid'), 'inDret must not stay input-invalid in Open Loop');
  assert(!rt.$('inDret').classList.contains('std-fail') && !rt.$('inDret').classList.contains('std-warn'));
  assert(rt.$('navTab2Count').classList.contains('hidden'), 'Tab 02 counter must be 0/hidden');
  assert.strictEqual(String(rt.$('inDret').value), '100', 'inDret display value must not be wiped');

  // 3b: Carry standard-failing inDret (900 -> D_ret/d=37.5 FAIL) from Closed -> Open
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '900';
  rt.$('inDret').dispatchEvent('input');
  assert(rt.$('inDret').classList.contains('std-fail'));
  assert.strictEqual(rt.$('navTab2Count').textContent, '1');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  assert(!rt.$('inDret').classList.contains('std-fail') && !rt.$('inDret').classList.contains('std-warn'), 'CHK-02 std-fail must clear in Open Loop');
  assert.strictEqual(rt.doc.querySelectorAll('.std-msg-row').length, 0, 'Zero inline std message rows left in Open Loop');
  assert(rt.$('navTab2Count').classList.contains('hidden'), 'Tab 02 counter cleared in Open Loop');

  // Test 4: Changing d in Open Loop to trigger D_bull/d FAIL -> ONLY CHK-01 alerts on inRopeD, ZERO false CHK-02 alert
  rt.api.applyPreset('urban12');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  rt.$('inRopeD').value = '36'; // 2000/36 = 55.6 FAIL (CHK-01); in Closed Loop 1600/36=44.4 would ALSO warn CHK-02!
  rt.$('inRopeD').dispatchEvent('input');
  const dAlerts = getMsgLines('inRopeD');
  assert.strictEqual(dAlerts.length, 1, `Only CHK-01 should alert on inRopeD in Open Loop, got ${dAlerts.length}: ${JSON.stringify(dAlerts)}`);
  assert(dAlerts[0].text.includes('Dbull/d') && !dAlerts[0].text.includes('Dret/d'), `Alert must be strictly CHK-01, got: ${dAlerts[0].text}`);
  assert.strictEqual(rt.$('navTab2Count').textContent, '1', 'Tab 02 counter must be 1 (only CHK-01)');

  // Test 5: Top bar, Tab 04 badge, Tab 04 summary & table, Tab 06 report all show CHK-02=na, util='—', denominator=9
  rt.api.applyPreset('urban12');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inWrap').value = '360';
  rt.$('inEmptyMass').value = '6000';
  rt.$('inRopeLoop').dispatchEvent('change');
  const c5Val = rt.api.validateAndReadInputs();
  const c5Checks = rt.api.evaluateValidation(c5Val.s, rt.api.computeFunicular(c5Val.s));
  const c5Sum = rt.api.summarizeChecks(c5Checks);
  const chk02 = c5Checks.find(c => c.id === 'CHK-02');
  assert.strictEqual(chk02.status, 'na');
  assert.strictEqual(chk02.actual, '—');
  assert.strictEqual(chk02.util, null);
  assert.strictEqual(chk02.inlineAlerts.length, 0);
  assert.strictEqual(c5Sum.nActive, 11, 'Active checks in Open Loop (unsheltered) must be 11 (12 total minus CHK-02 na)');
  assert.strictEqual(c5Sum.nPass + c5Sum.nWarn + c5Sum.nFail, 11, 'na must not be counted in pass/warn/fail');
  assert.strictEqual(rt.$('overallStatusCode').textContent, `${c5Sum.overallState.toUpperCase()} [${c5Sum.nPass} / 11]`);
  assert.strictEqual(rt.$('navComplianceCount').textContent, `${c5Sum.nPass}/11`);
  assert.strictEqual(rt.$('csTotalVal').textContent, '11');
  assert(rt.$('dossierComplianceRef').textContent.includes(`${c5Sum.nPass} / 11`), 'Tab 06 header must report nPass / 11');
  assert(rt.$('validationTableBody').innerHTML.includes('badge-rect na') && rt.$('validationTableBody').innerHTML.includes('>—<'));
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('N/A (Open Loop)') && !rt.$('dossierDesignBasisWrap').innerHTML.includes('null'));
  assert(rt.$('calcSheetBody').innerHTML.includes('N/A (Open Loop)') && !rt.$('calcSheetBody').innerHTML.includes('NaN'));
  assert(rt.$('dossierChecksBody').innerHTML.includes('badge-rect na'));

  // Test 6: Save JSON in Open Loop (preserving inDret=2150) -> load after preset change -> switch to Closed Loop restores exact 2150, SVGs & CHK-02
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '2150';
  rt.$('inDret').dispatchEvent('input');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const openJson = rt.getLastBlobText();
  assert(openJson, 'Save JSON in Open Loop must succeed');
  const openParsed = JSON.parse(openJson);
  assert.strictEqual(openParsed.inputs.ropeLoop, 'open');
  assert.strictEqual(openParsed.inputs.Dret, 2150, 'Saved Open Loop JSON must preserve inDret=2150');

  rt.api.applyPreset('short10'); // sets inDret=1200, ropeLoop=closed
  assert.strictEqual(String(rt.$('inDret').value), '1200');
  const reloadRes = rt.api.applyLoadedConfig(openJson);
  assert.strictEqual(reloadRes.ok, true, 'Reloading Open Loop JSON must succeed');
  assert.strictEqual(rt.$('inRopeLoop').value, 'open');
  assert.strictEqual(String(rt.$('inDret').value), '2150', 'Reloaded Open Loop JSON must restore inDret=2150 in DOM');
  assert.strictEqual(rt.$('inDret').disabled, true);
  assert.strictEqual(rt.$('csTotalVal').textContent, '11');

  // Switch back to Closed Loop -> exact 2150 restored into model, both SVGs & CHK-02 restored
  rt.$('inRopeLoop').value = 'closed';
  rt.$('inRopeLoop').dispatchEvent('change');
  const backVal = rt.api.validateAndReadInputs();
  assert.strictEqual(backVal.valid, true);
  assert.strictEqual(backVal.s.Dret, 2150, 'Returning to Closed Loop must use restored Dret=2150');
  const backRes = rt.api.computeFunicular(backVal.s);
  assert.strictEqual(backRes.hasReturnSheave, true);
  approx(backRes.ratioRet, 2150 / 24, 1e-12, 'Restored Closed Loop ratioRet');
  assert.strictEqual(rt.$('inDret').disabled, false);
  assert.strictEqual(rt.$('csTotalVal').textContent, '12');
  assert.strictEqual(rt.$('topReturnAssembly').style.display, '');
  assert.strictEqual(rt.$('sideRetSheave').style.display, '');
  assert.strictEqual(rt.$('sideTailCable').style.display, '');
  assert.strictEqual(rt.$('svgRetInfo').textContent, 'D = 2150 mm');
  assert.strictEqual(rt.$('svgRetTitle').textContent, 'Return / Tensioning Station');
  assert.strictEqual(rt.$('sideBotLbl').textContent, 'Lower Station (T₀)');

  // Test 7: Bilingual FA / EN verification in Open Loop
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  rt.api.applyLanguage('fa');
  assert.strictEqual(rt.$('svgRetTitle').textContent, 'ایستگاه پایین (حلقه باز)');
  assert.strictEqual(rt.$('sideBotLbl').textContent, 'ایستگاه پایین (حلقه باز)');
  assert.strictEqual(rt.$('hintRatioRet').innerHTML, '— (حلقه باز)');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('ندارد (حلقه باز)'), 'Tab 06 FA must show ندارد (حلقه باز)');
  assert(rt.$('calcSheetBody').innerHTML.includes('ندارد (حلقه باز)'), 'Tab 06 calc sheet FA must show ندارد (حلقه باز)');
  assert(rt.$('validationTableBody').innerHTML.includes('حلقهٔ باز'), 'Tab 04 FA must show concise Open Loop N/A reason on CHK-02');
  assert(rt.$('dossierChecksBody').innerHTML.includes('غیرکاربردی'), 'Tab 06 FA must describe CHK-02 as غیرکاربردی');

  rt.api.applyLanguage('en');
  assert.strictEqual(rt.$('svgRetTitle').textContent, 'Lower Station (Open Loop)');
  assert.strictEqual(rt.$('sideBotLbl').textContent, 'Lower Station (Open Loop)');
  assert(!/[\u0600-\u06FF]/.test(rt.$('validationTableBody').innerHTML), 'Zero Persian leak in EN Tab 04 Open Loop');
  assert(!/[\u0600-\u06FF]/.test(rt.$('dossierDesignBasisWrap').innerHTML), 'Zero Persian leak in EN Tab 06 Open Loop');
  assert(!/[\u0600-\u06FF]/.test(rt.$('calcSheetBody').innerHTML), 'Zero Persian leak in EN calc sheet Open Loop');
});

// 17. Simultaneous 3-Scenario Comparison (Asymmetric, Symmetric, Custom), Independent Custom State, Envelope Selection & JSON Round-Trip
check('17. Simultaneous 3-scenario comparison (Tab 03 & Tab 06), independent Custom state, invalid Custom guard, Open Loop active denom, JSON & Reset', () => {
  const rt = createDashboardRuntime();

  // Test 1: Default urban12 -> all 3 columns shown simultaneously in Tab 03 & Tab 06, "Required:" per scenario, envelope "Final Selected Line Motor", active values unchanged
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const v1 = rt.api.validateAndReadInputs();
  const all1 = rt.api.computeAllLoadScenarios(v1.s, { up: '12', down: '0' });
  assert.strictEqual(all1.activeKey, 'asym');
  assert.strictEqual(all1.scenarios.asym.valid, true);
  assert.strictEqual(all1.scenarios.sym.valid, true);
  assert.strictEqual(all1.scenarios.custom.valid, true);
  assert.strictEqual(all1.envelope.governingKey, 'asym');
  assert.strictEqual(all1.envelope.motorIEC, 22);
  assert.strictEqual(all1.envelope.reqIEC, Math.max(all1.scenarios.asym.r.reqIEC, all1.scenarios.sym.r.reqIEC, all1.scenarios.custom.r.reqIEC));
  // Active urban12 KPIs reflect EN §7.2.3 Abt 2.0% + bearing 0.3%; overall verdict honestly reports FAIL [10 / 12] (CHK-02 & CHK-12)
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');
  assert(rt.$('kpiPower').innerHTML.includes('22.0 kW') && rt.$('kpiPower').innerHTML.includes('IEC 22 kW'));
  assert(rt.$('kpiTension').innerHTML.includes('46.1 kN') && rt.$('kpiTension').innerHTML.includes('8.33'));
  // Both Tab 03 & Tab 06 render all 3 columns + Required label + Final Selected Line Motor envelope
  for (const [hId, bId] of [['tab3ScenarioHead', 'tab3ScenarioBody'], ['dossierScenarioHead', 'dossierScenarioBody']]) {
    const hHtml = rt.$(hId).innerHTML;
    const bHtml = rt.$(bId).innerHTML;
    assert(hHtml.includes('Critical Asymmetric') && hHtml.includes('Symmetric Full') && hHtml.includes('Custom (12/0)'), `${hId} must show all 3 columns`);
    assert(hHtml.includes('scen-col-active') && hHtml.includes('Active'), `${hId} must highlight active column`);
    assert(bHtml.includes('Required: IEC 22 kW'), `${bId} must label scenario motor as Required`);
    assert(bHtml.includes('Final Selected Line Motor') && bHtml.includes('Governing: Critical Asymmetric (12/0)'), `${bId} must show final selected motor envelope`);
    assert(!bHtml.includes('NaN') && !bHtml.includes('undefined'), `${bId} zero NaN/undefined`);
  }

  // Test 2: Enter 8/4 in Custom, then switch active scenario to Symmetric Full -> Custom (8/4) computes live, Symmetric active, envelope still governed by Asymmetric
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inLoadMode').value = 'sym';
  rt.$('inLoadMode').dispatchEvent('change');

  assert.strictEqual(String(rt.$('inPaxUp').value), '8', 'Switching to sym must preserve Custom paxUp=8');
  assert.strictEqual(String(rt.$('inPaxDown').value), '4', 'Switching to sym must preserve Custom paxDown=4');
  const v2 = rt.api.validateAndReadInputs();
  const all2 = rt.api.computeAllLoadScenarios(v2.s, { up: rt.$('inPaxUp').value, down: rt.$('inPaxDown').value });
  assert.strictEqual(all2.activeKey, 'sym');
  assert.strictEqual(all2.scenarios.custom.valid, true);
  assert.strictEqual(all2.scenarios.custom.paxUp, 8);
  assert.strictEqual(all2.scenarios.custom.paxDown, 4);
  approx(all2.scenarios.custom.r.mUp, 2800 + 8 * 75, 1e-9, 'Custom(8/4) mUp');
  approx(all2.scenarios.custom.r.mDown, 2800 + 4 * 75, 1e-9, 'Custom(8/4) mDown');
  assert.strictEqual(all2.envelope.governingKey, 'asym', 'Envelope must stay governed by Asymmetric');
  assert.strictEqual(all2.envelope.motorIEC, 22);
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (8/4)'), 'Header must show Custom (8/4)');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Symmetric Full<span class="scen-active-tag">Active</span>'), 'Symmetric Full must be marked Active');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('3400 / 3100 kg'), 'Custom (8/4) live masses rendered');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('Governing: Critical Asymmetric (12/0)'), 'Envelope governed by Asymmetric');

  // Test 3: While Symmetric Full is active, edit inPaxUp/inPaxDown directly (8/4 -> 10/2) -> editable, ONLY Custom column updates, active stays sym, selector label matches spec, preset change preserves Custom
  assert(!rt.$('customPaxUpWrap').classList.contains('hidden'), 'inPaxUp row must remain visible in sym mode');
  assert(!rt.$('customPaxDownWrap').classList.contains('hidden'), 'inPaxDown row must remain visible in sym mode');
  assert.strictEqual(rt.$('inPaxUp').disabled, false, 'inPaxUp must remain editable in sym mode');
  assert.strictEqual(rt.$('inPaxDown').disabled, false, 'inPaxDown must remain editable in sym mode');
  const symPowerBefore = rt.$('kpiPower').innerHTML;
  rt.$('inPaxUp').value = '10'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '2'; rt.$('inPaxDown').dispatchEvent('input');
  assert.strictEqual(rt.$('inLoadMode').value, 'sym', 'Editing Custom pax must NOT auto-switch active scenario');
  assert.strictEqual(rt.$('kpiPower').innerHTML, symPowerBefore, 'Active Symmetric KPIs must not change when Custom pax edited');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (10/2)'), 'Custom column header updated live to 10/2');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('3550 / 2950 kg'), 'Custom column body updated live to 10/2 masses');
  // Selector label check (EN & FA)
  const loadModeEl = rt.i18nElems.find(e => e.getAttribute('data-i18n') === 'lblLoadMode');
  assert.strictEqual(loadModeEl.textContent, 'Active Scenario (Detail View)', 'EN selector label must be Active Scenario (Detail View)');
  rt.api.applyLanguage('fa');
  assert.strictEqual(loadModeEl.textContent, 'سناریوی فعال برای نمایش جزئیات', 'FA selector label must be سناریوی فعال برای نمایش جزئیات');
  rt.api.applyLanguage('en');
  // Switching preset via #presetSelect must NOT overwrite Custom (10/2)
  rt.$('presetSelect').value = 'mountain12';
  rt.$('presetSelect').dispatchEvent('change');
  assert.strictEqual(String(rt.$('inPaxUp').value), '10', 'Preset change must preserve Custom paxUp');
  assert.strictEqual(String(rt.$('inPaxDown').value), '2', 'Preset change must preserve Custom paxDown');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (10/2)'), 'Header preserves Custom (10/2) across preset switch');

  // Test 4: Lower inCap from 12 to 6 while Asymmetric is active & Custom is 8/4 -> Custom stays 8/4 (NOT overwritten), Asym & Sym compute cleanly, ONLY Custom column invalid
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  assert.strictEqual(rt.$('inLoadMode').value, 'asym');
  rt.$('inCap').value = '6'; rt.$('inCap').dispatchEvent('input');
  assert.strictEqual(String(rt.$('inPaxUp').value), '8', 'Lowering inCap in asym must NOT overwrite Custom paxUp=8');
  assert.strictEqual(String(rt.$('inPaxDown').value), '4', 'Lowering inCap in asym must NOT overwrite Custom paxDown=4');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'Asymmetric active with cap=6 must remain valid');
  const v4 = rt.api.validateAndReadInputs();
  const all4 = rt.api.computeAllLoadScenarios(v4.s, { up: '8', down: '4' });
  assert.strictEqual(all4.scenarios.asym.valid, true);
  assert.strictEqual(all4.scenarios.sym.valid, true);
  assert.strictEqual(all4.scenarios.custom.valid, false, 'Custom (8/4) must be invalid for cap=6');
  assert(all4.scenarios.custom.reason.includes('6'), 'Invalid reason must cite capacity 6');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('Invalid for current capacity'), 'Tab 03 Custom column must show neutral invalid message');
  assert(rt.$('dossierScenarioBody').innerHTML.includes('Invalid for current capacity'), 'Tab 06 Custom column must show neutral invalid message');
  assert(!rt.$('tab3ScenarioBody').innerHTML.includes('NaN'), 'Zero NaN when Custom column is invalid');

  // Test 5: Switch active scenario to Custom in that same state (cap=6, 8/4) -> hard invalid guard blocks calculation
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'Active Custom with 8/4 > cap=6 must be hard-blocked');
  assert(rt.$('inPaxUp').classList.contains('input-invalid'), 'Offending inPaxUp must be highlighted red');
  assert.strictEqual(rt.$('kpiPower').textContent, '—', 'Stale KPIs must be cleared');
  assert.strictEqual(rt.$('btnPlayPause').disabled, true, 'Simulator must be halted');

  // Test 6: Open Loop -> denominator in all 3 scenario columns is nActive (9), zero NaN
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  const v6 = rt.api.validateAndReadInputs();
  const all6 = rt.api.computeAllLoadScenarios(v6.s, { up: '8', down: '4' });
  assert.strictEqual(all6.scenarios.asym.summary.nActive, 11);
  assert.strictEqual(all6.scenarios.sym.summary.nActive, 11);
  assert.strictEqual(all6.scenarios.custom.summary.nActive, 11);
  const slash11Matches = rt.$('tab3ScenarioBody').innerHTML.match(/\/ 11<\/bdi>/g) || [];
  assert.strictEqual(slash11Matches.length, 3, `Expected all 3 columns to show / 11 in Open Loop (unsheltered), found ${slash11Matches.length}`);
  assert(!rt.$('tab3ScenarioBody').innerHTML.includes('NaN'), 'Zero NaN in Open Loop 3-scenario table');

  // Test 7: Save JSON while Symmetric is active with Custom (8/4), reset, reload -> Custom (8/4) restored in header + legacy JSON compatibility
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inLoadMode').value = 'sym';
  rt.$('inLoadMode').dispatchEvent('change');
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const symCustJson = rt.getLastBlobText();
  assert(symCustJson, 'Save JSON must succeed');
  const parsedSymCust = JSON.parse(symCustJson);
  assert.strictEqual(parsedSymCust.inputs.loadMode, 'sym');
  assert.strictEqual(parsedSymCust.inputs.customPaxUp, 8, 'JSON must save customPaxUp=8');
  assert.strictEqual(parsedSymCust.inputs.customPaxDown, 4, 'JSON must save customPaxDown=4');

  rt.api.applyPreset('short10'); // overwrites everything including Custom -> 10/0
  assert.strictEqual(String(rt.$('inPaxUp').value), '10');
  const load7 = rt.api.applyLoadedConfig(symCustJson);
  assert.strictEqual(load7.ok, true);
  assert.strictEqual(rt.$('inLoadMode').value, 'sym', 'Reloaded active mode must be sym');
  assert.strictEqual(String(rt.$('inPaxUp').value), '8', 'Reloaded Custom paxUp must be 8');
  assert.strictEqual(String(rt.$('inPaxDown').value), '4', 'Reloaded Custom paxDown must be 4');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (8/4)'), 'Reloaded header must display Custom (8/4)');
  assert(rt.$('dossierScenarioHead').innerHTML.includes('Custom (8/4)'), 'Tab 06 header must display Custom (8/4)');

  // Legacy JSON without customPaxUp/customPaxDown: in custom mode reads paxUp/paxDown; in sym mode resets Custom cleanly to cap/cap (no stale DOM leak)
  const legacyCustomJson = JSON.stringify({ inputs: Object.assign({}, eng.PRESETS.urban12, { loadMode: 'custom', paxUp: 7, paxDown: 3 }) });
  assert.strictEqual(rt.api.applyLoadedConfig(legacyCustomJson).ok, true);
  assert.strictEqual(String(rt.$('inPaxUp').value), '7');
  assert.strictEqual(String(rt.$('inPaxDown').value), '3');
  const legacySymJson = JSON.stringify({ inputs: Object.assign({}, eng.PRESETS.urban12, { loadMode: 'sym', paxUp: 12, paxDown: 12 }) });
  assert.strictEqual(rt.api.applyLoadedConfig(legacySymJson).ok, true);
  assert.strictEqual(rt.$('inLoadMode').value, 'sym');
  assert.strictEqual(String(rt.$('inPaxUp').value), '12', 'Legacy non-custom JSON without customPaxUp resets to loaded mode default (no stale 7)');
  assert.strictEqual(String(rt.$('inPaxDown').value), '12', 'Legacy non-custom JSON without customPaxDown resets to loaded mode default (no stale 3)');

  // Test 8: Reset button (#btnResetPreset) cleanly restores entire form & comparison table to initial default
  rt.api.applyPreset('urban12');
  rt.$('inL').value = '700'; rt.$('inL').dispatchEvent('input');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inLoadMode').value = 'sym'; rt.$('inLoadMode').dispatchEvent('change');
  rt.$('btnResetPreset').click();
  assert.strictEqual(String(rt.$('inL').value), '450', 'Reset restores L=450');
  assert.strictEqual(rt.$('inLoadMode').value, 'asym', 'Reset restores active scenario to asym');
  assert.strictEqual(String(rt.$('inPaxUp').value), '12', 'Reset restores Custom paxUp=12');
  assert.strictEqual(String(rt.$('inPaxDown').value), '0', 'Reset restores Custom paxDown=0');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (12/0)'), 'Reset restores comparison table header');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');

  // Test 9: Bilingual FA / EN wording check (Required = موتور لازم, Envelope = موتور منتخب نهایی خط, zero Persian in EN)
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inCap').value = '6'; rt.$('inCap').dispatchEvent('input');
  rt.api.applyLanguage('fa');
  const faBody = rt.$('tab3ScenarioBody').innerHTML;
  assert(faBody.includes('موتور لازم:'), 'FA scenario rows must label motor as موتور لازم');
  assert(faBody.includes('موتور منتخب نهایی خط'), 'FA envelope row must use موتور منتخب نهایی خط');
  assert(faBody.includes('نامعتبر برای ظرفیت فعلی'), 'FA invalid Custom column message');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('فعال'), 'FA active pill');
  assert(rt.$('tab3ScenarioNote').textContent.includes('کنترل‌های اضطراری'), 'FA emergency footnote present');

  rt.api.applyLanguage('en');
  const enHead = rt.$('tab3ScenarioHead').innerHTML;
  const enBody = rt.$('tab3ScenarioBody').innerHTML;
  assert(!/[\u0600-\u06FF]/.test(enHead) && !/[\u0600-\u06FF]/.test(enBody), 'Zero Persian leak in EN 3-scenario table');
  assert(enBody.includes('Required:') && enBody.includes('Final Selected Line Motor'));
});

// 18. Overturning Check (CHK-11), Wind Floor, Dual-Combination Rope Ice (EN 12930 §6.5.5.3 & §7.2.4(a)), Roof Snow (GB 19402 §3.6.8.3) & Official Dossier Notes
check('18. CHK-11 overturning (S_ot>=2.0), wind floor, dual-combo ice (§7.2.4(a)), roof snow (§3.6.8.3), 4 dossier notes & JSON/Reset', () => {
  const rt = createDashboardRuntime();

  // Test 1: Default urban12 (ice OFF, snow OFF) -> prior outputs unchanged, CHK-11 passes in BS EN (cf=1.2) & EN_GB (cf=1.3), nActive=11 closed / 10 open
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const sEn = rt.api.validateAndReadInputs().s;
  const rEn = rt.api.computeFunicular(sEn);
  const cEn = rt.api.evaluateValidation(sEn, rEn);
  const chk11En = cEn.find(c => c.id === 'CHK-11');
  const sinA = 120 / 450, cosA = Math.sqrt(1 - sinA * sinA);
  const expMrest = 2800 * 9.81 * cosA * (1.435 / 2);
  const expMotEn = 0.25 * 1000 * 1.2 * 10.0 * 1.60;
  const expMotGb = 0.25 * 1000 * 1.3 * 10.0 * 1.60;
  approx(rEn.Mrest, expMrest, 1e-6, 'M_rest empty car');
  approx(rEn.Mot, expMotEn, 1e-6, 'M_ot EN cf=1.2');
  approx(rEn.Sot, expMrest / expMotEn, 1e-9, 'S_ot EN');
  assert.strictEqual(chk11En.status, 'pass', 'urban12 EN CHK-11 must PASS');
  assert.strictEqual(rt.api.summarizeChecks(cEn).nActive, 12, 'Closed Loop (unsheltered) nActive = 12');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');

  // Switch to EN_GB -> cf=1.3, lower S_ot still >= 2.0 -> PASS
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('stdModeSelect').dispatchEvent('change');
  const sGb = rt.api.validateAndReadInputs().s;
  const rGb = rt.api.computeFunicular(sGb);
  const cGb = rt.api.evaluateValidation(sGb, rGb);
  approx(rGb.cf, 1.3, 1e-12, 'EN_GB cf = 1.3');
  approx(rGb.Mot, expMotGb, 1e-6, 'M_ot GB cf=1.3');
  approx(rGb.Sot, expMrest / expMotGb, 1e-9, 'S_ot GB');
  assert(rGb.Sot < rEn.Sot, 'GB cf=1.3 yields stricter (smaller) S_ot than EN cf=1.2');
  assert.strictEqual(cGb.find(c => c.id === 'CHK-11').status, 'pass');

  // Open Loop (unsheltered) nActive = 11 (CHK-02 na)
  rt.$('stdModeSelect').value = 'EN';
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  assert.strictEqual(rt.$('csTotalVal').textContent, '11', 'Open Loop (unsheltered) nActive = 11 (CHK-02 na)');

  // Test 2: Wind pressure floor (min 0.25 kN/m²) & strictly positive wind area (min 0.5 m²) block artificial CHK-11 bypass
  rt.api.applyPreset('urban12');
  for (const [id, badVal] of [['inWindQ', '0'], ['inWindQ', '0.24'], ['inWindArea', '0'], ['inWindArea', '0.4']]) {
    rt.api.applyPreset('urban12');
    rt.$(id).value = badVal;
    rt.$(id).dispatchEvent('input');
    assert.strictEqual(rt.api.validateAndReadInputs().valid, false, `${id}=${badVal} MUST be rejected`);
    assert(rt.$(id).classList.contains('input-invalid'), `${id}=${badVal} must highlight invalid`);
  }

  // Test 3: Overturning FAIL (CHK-11) via high q_w, high h_w, or narrow b_g -> CHK-11 FAIL, ZERO input boxes red!
  for (const [id, val] of [['inWindQ', '0.80'], ['inWindHeight', '3.50'], ['inTrackGauge', '0.65']]) {
    rt.api.applyPreset('urban12');
    rt.$(id).value = val;
    rt.$(id).dispatchEvent('input');
    const vr = rt.api.validateAndReadInputs();
    assert.strictEqual(vr.valid, true, `${id}=${val} must remain valid numeric input`);
    const rr = rt.api.computeFunicular(vr.s);
    assert(rr.Sot < 2.0, `${id}=${val} should violate S_ot < 2.0, got ${rr.Sot}`);
    const chks = rt.api.evaluateValidation(vr.s, rr);
    const c11 = chks.find(c => c.id === 'CHK-11');
    assert.strictEqual(c11.status, 'fail', `${id}=${val} must FAIL CHK-11`);
    assert.strictEqual(c11.inlineAlerts.length, 0, 'CHK-11 must emit 0 inline alerts');
    assert(!rt.$(id).classList.contains('std-fail') && !rt.$(id).classList.contains('input-invalid'), `${id} must NOT turn red for system check CHK-11`);
    assert(rt.$('navTab3Count').classList.contains('hidden'), 'CHK-11 failure must NOT increment Tab 03 input counter');
  }

  // Test 4: Ice Curtain ON on urban12 -> exact EN 12930 §6.5.5.3 linear interpolation + separate §7.2.4(a)(1)/(2) combos, NO 100%+100%, accurate governing tags & 3-scenario sync
  rt.api.applyPreset('urban12');
  const rBase = rt.api.computeFunicular(rt.api.validateAndReadInputs().s);
  rt.$('inIceEnabled').checked = true;
  rt.$('inIceEnabled').dispatchEvent('change');
  const sIce = rt.api.validateAndReadInputs().s;
  const rIce = rt.api.computeFunicular(sIce);
  const expWIce = 11.1 + ((24 - 10) / 90) * (57.8 - 11.1); // 18.364444... N/m
  const expQIce = expWIce / 9.81; // 1.872013... kg/m
  approx(rIce.wIceNm, expWIce, 1e-9, 'EN 12930 §6.5.5.3 linear interpolation w_ice(24mm)');
  approx(rIce.qIceKgM, expQIce, 1e-9, 'q_ice(24mm)');
  assert.strictEqual(rIce.envCombos.active, true);
  const c1 = rIce.envCombos.combo1;
  const c2 = rIce.envCombos.combo2;
  approx(c1.windFactor, 1.00, 1e-12); approx(c1.iceFactor, 0.40, 1e-12);
  approx(c2.windFactor, 0.80, 1e-12); approx(c2.iceFactor, 1.00, 1e-12);
  approx(c1.qEff, 2.07 + 0.40 * expQIce, 1e-9, 'C1 q_eff = q + 0.40*q_ice');
  approx(c2.qEff, 2.07 + 1.00 * expQIce, 1e-9, 'C2 q_eff = q + 1.00*q_ice');
  approx(c1.Fw, rBase.Fw, 1e-9, 'C1 wind = 100% Fw');
  approx(c2.Fw, 0.80 * rBase.Fw, 1e-9, 'C2 wind = 80% Fw');
  assert(c1.Sot < c2.Sot, 'C1 (100% wind) must be more critical than C2 (80% wind) for overturning');
  assert(c2.Tmax > c1.Tmax && c2.Tmax > rBase.Tmax, 'C2 (100% ice) must be more critical for peak rope tension');
  assert(c2.Pmotor > c1.Pmotor && c2.Pmotor > rBase.Pmotor, 'C2 (100% ice) must govern motor power');
  assert(c2.TbrakeEmergBull > c1.TbrakeEmergBull && c2.TbrakeEmergBull > rBase.TbrakeEmergBull, 'C2 (100% ice) must govern emergency brake');
  assert.strictEqual(rIce.envCombos.governing.wind, 'C1', 'Overturning governed by C1');
  assert.strictEqual(rIce.envCombos.governing.tension, 'C2', 'Peak tension governed by C2');
  assert.strictEqual(rIce.envCombos.governing.motor, 'C2', 'Drive motor governed by C2');
  assert.strictEqual(rIce.envCombos.governing.brake, 'C2', 'Brake torque governed by C2');
  approx(rIce.Fw, c1.Fw, 1e-9);
  approx(rIce.Tmax, c2.Tmax, 1e-9);
  assert(!rt.$('envComboStatus').classList.contains('hidden'), 'Tab 03 dual-combo status box visible when ice ON');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('Ice/Wind: C2 (OT: C1)'), '3-scenario table synced with governing ice/wind combos');
  approx(eng.computeRopeIceLoad(8).wIceNm, 11.1, 1e-12, 'd <= 10 mm -> 11.1 N/m');
  approx(eng.computeRopeIceLoad(100).wIceNm, 57.8, 1e-12, 'd >= 100 mm -> 57.8 N/m');

  // Test 5: Carriage Roof Snow ON -> exact GB 19402 §3.6.8.3 (0.5m * 0.4 kN/m³ = 0.20 kN/m²), increases T_max/brake/power, S_ot UNCHANGED, EN 13796-1 §6.2.16(a)(2) note shown
  rt.api.applyPreset('urban12');
  assert.strictEqual(rt.$('inRoofArea').disabled, true, 'inRoofArea disabled when snow OFF');
  rt.$('inSnowEnabled').checked = true;
  rt.$('inSnowEnabled').dispatchEvent('change');
  assert.strictEqual(rt.$('inRoofArea').disabled, false, 'inRoofArea enabled when snow ON');
  const sSnow = rt.api.validateAndReadInputs().s;
  const rSnow = rt.api.computeFunicular(sSnow);
  const expMSnow = (0.5 * 0.4 * 1000 * 10.0) / 9.81; // 203.8736 kg/car
  approx(rSnow.mSnow, expMSnow, 1e-9, 'GB 19402 §3.6.8.3 m_snow');
  assert(rSnow.Tmax > rBase.Tmax, 'Roof snow must increase Tmax');
  assert(rSnow.TbrakeEmergBull > rBase.TbrakeEmergBull, 'Roof snow must increase emergency brake torque');
  assert(rSnow.Pmotor > rBase.Pmotor && rSnow.Ppeak > rBase.Ppeak, 'Roof snow must increase motor & peak power');
  approx(rSnow.Mrest, rBase.Mrest, 1e-12, 'Roof snow MUST NOT be added to overturning restoring moment M_rest');
  approx(rSnow.Sot, rBase.Sot, 1e-12, 'Roof snow MUST keep S_ot strictly unchanged');
  assert(rt.$('dossierEnvNotesBody').innerHTML.includes('EN 13796-1 §6.2.16(a)(2)'), 'Snow ON must disclose non-auto wind-area enlargement in Tab 06');

  // Test 6: Official Tab 06 Notes in BOTH OFF and ON states (all 4 required sections)
  rt.api.applyPreset('urban12');
  const notesOff = rt.$('dossierEnvNotesBody').innerHTML;
  assert(notesOff.includes('EN 13796-1 §6.2.16(b)') && notesOff.includes('EN 12930 §6.5.5.2'), 'OFF state must show mandatory omission note');
  assert(notesOff.includes('designer geometric assumptions') && notesOff.includes('b_g') && notesOff.includes('h_w'), 'OFF state must disclose designer geometric assumptions');
  assert(notesOff.includes('Longitudinal') && notesOff.includes('EN 13796-1 §6.2.16(a)(2)') && notesOff.includes('GB 19402 §3.6.8.1 Eq. 2') && notesOff.includes('BS EN 13107 §7.3.3.8'), 'OFF state must show explicit out-of-scope boundary');

  rt.$('inIceEnabled').checked = true;
  rt.$('inSnowEnabled').checked = true;
  rt.$('inSnowEnabled').dispatchEvent('change');
  const notesBothOn = rt.$('dossierEnvNotesBody').innerHTML;
  assert(!notesBothOn.includes('Mandatory Omission Notice'), 'Omission notice clears when both ice & snow are ON');
  assert(notesBothOn.includes('EN 12930 §7.2.4(a)(1)') && notesBothOn.includes('EN 12930 §7.2.4(a)(2)'), 'Both ON shows governing EN 12930 §7.2.4(a) combinations');
  assert(notesBothOn.includes('GB 19402 §3.6.8.3') && notesBothOn.includes('EN 13796-1 §6.2.16(a)(2)'), 'Both ON shows snow mass & wind-area clarification');
  assert(notesBothOn.includes('designer geometric assumptions') && notesBothOn.includes('Out-of-Scope'), 'Assumptions & out-of-scope notes persist');

  // Test 7: JSON Save/Load (with all new fields), legacy JSON fallback, and Reset button
  rt.$('inTrackGauge').value = '1.600';
  rt.$('inWindHeight').value = '1.85';
  rt.$('inRoofArea').value = '14.5';
  rt.$('inRoofArea').dispatchEvent('input');
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const envJson = rt.getLastBlobText();
  assert(envJson, 'Save JSON with ice/snow/gauge/height/roofArea must succeed');
  const parsedEnv = JSON.parse(envJson);
  assert.strictEqual(parsedEnv.inputs.trackGauge, 1.6);
  assert.strictEqual(parsedEnv.inputs.windHeight, 1.85);
  assert.strictEqual(parsedEnv.inputs.iceEnabled, true);
  assert.strictEqual(parsedEnv.inputs.snowEnabled, true);
  assert.strictEqual(parsedEnv.inputs.roofArea, 14.5);

  rt.api.applyPreset('short10');
  assert.strictEqual(rt.$('inIceEnabled').checked, false);
  assert.strictEqual(rt.$('inSnowEnabled').checked, false);
  const relRes = rt.api.applyLoadedConfig(envJson);
  assert.strictEqual(relRes.ok, true);
  approx(Number(rt.$('inTrackGauge').value), 1.6, 1e-9);
  approx(Number(rt.$('inWindHeight').value), 1.85, 1e-9);
  assert.strictEqual(rt.$('inIceEnabled').checked, true);
  assert.strictEqual(rt.$('inSnowEnabled').checked, true);
  approx(Number(rt.$('inRoofArea').value), 14.5, 1e-9);
  assert.strictEqual(rt.$('inRoofArea').disabled, false);

  // Legacy JSON without the 5 new keys -> safely restores defaults without error
  const legacyObj = Object.assign({}, eng.PRESETS.urban12);
  delete legacyObj.trackGauge; delete legacyObj.windHeight; delete legacyObj.iceEnabled; delete legacyObj.snowEnabled; delete legacyObj.roofArea;
  const legRes = rt.api.applyLoadedConfig(JSON.stringify({ inputs: legacyObj }));
  assert.strictEqual(legRes.ok, true, 'Legacy JSON without new env keys must load cleanly');
  approx(Number(rt.$('inTrackGauge').value), 1.435, 1e-9);
  approx(Number(rt.$('inWindHeight').value), 1.60, 1e-9);
  assert.strictEqual(rt.$('inIceEnabled').checked, false);
  assert.strictEqual(rt.$('inSnowEnabled').checked, false);
  approx(Number(rt.$('inRoofArea').value), 10.0, 1e-9);

  // Reset restores all new fields & checkboxes
  rt.$('inIceEnabled').checked = true; rt.$('inSnowEnabled').checked = true; rt.$('inTrackGauge').value = '1.800';
  rt.$('inSnowEnabled').dispatchEvent('change');
  rt.$('btnResetPreset').click();
  assert.strictEqual(rt.$('inIceEnabled').checked, false);
  assert.strictEqual(rt.$('inSnowEnabled').checked, false);
  assert.strictEqual(rt.$('inRoofArea').disabled, true);
  approx(Number(rt.$('inTrackGauge').value), 1.435, 1e-9);
  approx(Number(rt.$('inWindHeight').value), 1.60, 1e-9);

  // Test 8: Bilingual FA / EN verification (no Persian in EN; rich Persian in FA)
  rt.api.applyLanguage('fa');
  assert(rt.$('validationTableBody').innerHTML.includes('پایداری واگن در برابر واژگونی باد جانبی'), 'FA CHK-11 label');
  assert(rt.$('dossierEnvNotesBody').innerHTML.includes('موارد خارج از محدوده') && rt.$('dossierEnvNotesBody').innerHTML.includes('فرض هندسی طراح'), 'FA official notes');
  rt.api.applyLanguage('en');
  assert(!/[\u0600-\u06FF]/.test(rt.$('validationTableBody').innerHTML), 'Zero Persian leak in EN Tab 04');
  assert(!/[\u0600-\u06FF]/.test(rt.$('dossierEnvNotesBody').innerHTML), 'Zero Persian leak in EN Tab 06 env notes');
});

// 19. Effective Rope Mass with Ice (q_eff) & Symbolic Formula Display (Strictly Model-Driven, Ice-ON Only)
check('19. Effective unit rope mass with ice (q_eff) in Tab 02, Tab 03, Tab 06 & A4 print (Ice-ON only, strict model/UI separation)', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');

  // 1. Ice OFF (default urban12): ZERO q_eff hints, ZERO extra Tab 06 row, ZERO extra input text
  assert(rt.$('hintRopeQEff').classList.contains('hidden'), 'Ice OFF: Tab 02 hintRopeQEff must be hidden');
  assert.strictEqual(rt.$('hintRopeQEff').innerHTML, '', 'Ice OFF: Tab 02 hintRopeQEff must be empty');
  assert(rt.$('envComboStatus').classList.contains('hidden'), 'Ice OFF: Tab 03 envComboStatus must be hidden');
  assert(!rt.$('dossierDesignBasisWrap').innerHTML.includes('<sub>eff</sub>'), 'Ice OFF: dossierDesignBasisWrap must have no q_eff');
  assert.strictEqual((rt.$('calcSheetBody').innerHTML.match(/<tr>/g) || []).length, 9, 'Ice OFF: Tab 06 calcSheetBody must have exactly 9 rows');
  assert(!rt.$('calcSheetBody').innerHTML.includes('Effective Unit Rope Mass with Ice'), 'Ice OFF: no q_eff row in Tab 06');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');

  // 2. Ice ON (urban12): Verify model fields & all 3 UI locations in EN and FA
  rt.$('inIceEnabled').checked = true;
  rt.$('inIceEnabled').dispatchEvent('change');
  const sOn = rt.api.validateAndReadInputs().s;
  const rOn = rt.api.computeFunicular(sOn);
  const c1 = rOn.envCombos.combo1;
  const c2 = rOn.envCombos.combo2;
  const expC1Q = c1.qEff.toFixed(2); // 2.82
  const expC2Q = c2.qEff.toFixed(2); // 3.94
  approx(rOn.qBase, 2.07, 1e-12, 'Model exposes r.qBase');
  assert.strictEqual(rOn.iceRefClause, 'EN 12930 §6.5.5.3 & EN 12930 §7.2.4(a)', 'Model exposes iceRefClause');
  assert.strictEqual(expC1Q, '2.82', 'urban12 C1 q_eff = 2.82 kg/m');
  assert.strictEqual(expC2Q, '3.94', 'urban12 C2 q_eff = 3.94 kg/m');

  // EN checks across Tab 02, Tab 03, Tab 06
  assert(!rt.$('hintRopeQEff').classList.contains('hidden'), 'Ice ON (EN): Tab 02 hintRopeQEff visible');
  const hqEn = rt.$('hintRopeQEff').innerHTML;
  assert(hqEn.includes('Effective w/ ice:') && hqEn.includes(`${expC1Q} / ${expC2Q} kg/m`), `Tab 02 EN hint mismatch: ${hqEn}`);
  assert(!/[\u0600-\u06FF]/.test(hqEn), 'Zero Persian in Tab 02 EN hintRopeQEff');

  const ecsEn = rt.$('envComboStatus').innerHTML;
  assert(!rt.$('envComboStatus').classList.contains('hidden'), 'Ice ON (EN): envComboStatus visible');
  assert(ecsEn.includes('<i>q</i><sub>eff</sub>') && ecsEn.includes('<i>k</i><sub>ice</sub>') && ecsEn.includes('<i>q</i><sub>ice</sub>'), 'Tab 03 EN envComboStatus must show symbolic formula q_eff = q + k_ice·q_ice');
  assert(ecsEn.includes(`=${c1.iceFactor.toFixed(2)}`) && ecsEn.includes(`=${expC1Q} kg/m`), 'Tab 03 EN envComboStatus must show C1 iceFactor & q_eff from model');
  assert(ecsEn.includes(`=${c2.iceFactor.toFixed(2)}`) && ecsEn.includes(`=${expC2Q} kg/m`), 'Tab 03 EN envComboStatus must show C2 iceFactor & q_eff from model');
  assert(ecsEn.includes(rOn.envCombos.clause), 'Tab 03 EN envComboStatus must cite model combo clause');
  assert(!/[\u0600-\u06FF]/.test(ecsEn), 'Zero Persian in Tab 03 EN envComboStatus');

  const dos1En = rt.$('dossierDesignBasisWrap').innerHTML;
  assert(dos1En.includes(`${expC1Q} (${c1.id}) / ${expC2Q} (${c2.id}) kg/m`), `Tab 06 EN dossierDesignBasisWrap must display C1/C2 q_eff: ${dos1En}`);
  const csEn = rt.$('calcSheetBody').innerHTML;
  assert.strictEqual((csEn.match(/<tr>/g) || []).length, 10, 'Ice ON (EN): Tab 06 calcSheetBody must have 10 rows');
  assert(csEn.includes('Effective Unit Rope Mass with Ice'), 'Tab 06 EN must include q_eff analytical row');
  assert(csEn.includes('<msub><mi>q</mi><mtext>eff</mtext></msub>') && csEn.includes('<mfrac><msub><mi>w</mi><mtext>ice</mtext></msub><mi>g</mi></mfrac>'), 'Tab 06 EN must render native MathML EQ.ropeIceEff');
  assert(csEn.includes(`${rOn.wIceNm.toFixed(2)} N/m`) && csEn.includes(`${rOn.qIceKgM.toFixed(2)} kg/m`), 'Tab 06 EN q_eff row must display w_ice & q_ice');
  const csEnPlain = csEn.replace(/<[^>]+>/g, '');
  assert(csEn.includes(`${expC1Q} kg/m`) && csEn.includes(`${expC2Q} kg/m`) && csEnPlain.includes(rOn.iceRefClause) && csEn.includes('data-ref-id="EN12930_6_5_5_3"'), 'Tab 06 EN q_eff row must display both q_eff and interactive model clause');
  assert(!/[\u0600-\u06FF]/.test(csEn), 'Zero Persian in Tab 06 EN calcSheetBody');

  // FA checks across Tab 02, Tab 03, Tab 06
  rt.api.applyLanguage('fa');
  const hqFa = rt.$('hintRopeQEff').innerHTML;
  assert(hqFa.includes('جرم مؤثر با یخ:') && hqFa.includes(`${expC1Q} / ${expC2Q} kg/m`) && hqFa.includes('dir="ltr"'), `Tab 02 FA hint mismatch: ${hqFa}`);
  const ecsFa = rt.$('envComboStatus').innerHTML;
  assert(ecsFa.includes('<i>q</i><sub>eff</sub>') && ecsFa.includes(`=${c1.iceFactor.toFixed(2)}`) && ecsFa.includes(`=${expC1Q} kg/m`) && ecsFa.includes(`=${expC2Q} kg/m`), 'Tab 03 FA envComboStatus must show formula, iceFactor & q_eff');
  assert(!ecsFa.includes('%W'), 'Tab 03 FA envComboStatus must not leak English %W');
  const dos1Fa = rt.$('dossierDesignBasisWrap').innerHTML;
  assert(dos1Fa.includes('جرم مؤثر با یخ:') && dos1Fa.includes(`${expC1Q} (${c1.id}) / ${expC2Q} (${c2.id}) kg/m`), 'Tab 06 FA dossierDesignBasisWrap must show q_eff');
  const csFa = rt.$('calcSheetBody').innerHTML;
  assert.strictEqual((csFa.match(/<tr>/g) || []).length, 10, 'Ice ON (FA): Tab 06 calcSheetBody must have 10 rows');
  const csFaPlain = csFa.replace(/<[^>]+>/g, '');
  assert(csFa.includes('جرم مؤثر واحد طول کابل با یخ') && csFa.includes('<msub><mi>q</mi><mtext>eff</mtext></msub>') && csFaPlain.includes(rOn.iceRefClause) && csFa.includes('data-ref-id="EN12930_6_5_5_3"'), 'Tab 06 FA q_eff row intact');

  // 3. Invalid input while Ice is ON must clear & hide hintRopeQEff and envComboStatus
  rt.$('inWindQ').value = '0.10';
  rt.$('inWindQ').dispatchEvent('input');
  assert(rt.$('hintRopeQEff').classList.contains('hidden') && rt.$('hintRopeQEff').innerHTML === '', 'Invalid input clears/hides hintRopeQEff');
  assert(rt.$('envComboStatus').classList.contains('hidden'), 'Invalid input hides envComboStatus');

  // 4. Turning Ice back OFF cleanly removes all q_eff UI traces
  rt.api.applyPreset('urban12');
  assert(rt.$('hintRopeQEff').classList.contains('hidden') && rt.$('hintRopeQEff').innerHTML === '');
  assert.strictEqual((rt.$('calcSheetBody').innerHTML.match(/<tr>/g) || []).length, 9);
  assert(!rt.$('dossierDesignBasisWrap').innerHTML.includes('<sub>eff</sub>'));

  // 5. Strict Model/UI Separation source check: renderUI & renderTab6 must NOT hardcode 100%W/80%W/40%I/100%I or compute q + iceFactor*qIce
  const renderUiSrc = html.slice(html.indexOf('function renderUI()'), html.indexOf('function renderTab6('));
  const renderTab6Src = html.slice(html.indexOf('function renderTab6('), html.indexOf('function setupCanvas('));
  assert(!/(100%W|80%W|40%I|100%I|100% باد|80% باد|40% یخ|100% یخ)/.test(renderUiSrc + renderTab6Src), 'UI layer must NOT hardcode wind/ice combination percentages');
  assert(!/s\.q\s*\+/.test(renderUiSrc + renderTab6Src), 'UI layer must NOT manually add ice mass to s.q');
});

// 20. Auto-Sync MBL & q on Manual Diameter (d) & Core (FC / IWRC) Changes + Source Classification ('table' / 'formula' / 'custom')
check('20. Auto-sync MBL & q on manual d & core (FC/IWRC) edits, ropeSource classification, JSON custom preservation & Tab 06 disclosure', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');

  // Test 1: Default urban12 (d=24 mm, FC) -> unchanged 384 kN, 2.07 kg/m, ropeSource='table'
  let vr = rt.api.validateAndReadInputs();
  let r = rt.api.computeFunicular(vr.s);
  assert.strictEqual(vr.s.d, 24);
  assert.strictEqual(vr.s.mbl, 384);
  approx(vr.s.q, 2.07, 1e-9);
  assert.strictEqual(r.ropeSource, 'table', 'Test 1: urban12 default ropeSource must be table');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('Provisional Reference Table (Unverified'));

  // Test 2: Manual d = 8 mm (FC) -> auto-updates MBL=43 kN, q=0.23 kg/m, CHK-03 FAIL, ropeSource='formula'
  rt.$('inRopeD').value = '8';
  rt.$('inRopeD').dispatchEvent('input');
  const expMbl8 = Math.round((0.340 * 64 * 1960) / 1000); // 43
  const expQ8 = Math.round(((0.360 * 64) / 100) * 100) / 100; // 0.23
  assert.strictEqual(Number(rt.$('inMBL').value), expMbl8, `Test 2: FC 8mm MBL must auto-update to ${expMbl8}`);
  approx(Number(rt.$('inRopeQ').value), expQ8, 1e-9, `Test 2: FC 8mm q must auto-update to ${expQ8}`);
  assert.strictEqual(rt.$('inRopeCatalog').value, 'custom', 'Test 2: non-catalog d=8 sets dropdown to custom');
  vr = rt.api.validateAndReadInputs();
  assert.strictEqual(vr.valid, true, 'Test 2: d=8 with auto-synced MBL/q must remain valid');
  r = rt.api.computeFunicular(vr.s);
  assert.strictEqual(r.ropeSource, 'formula', 'Test 2: d=8 ropeSource must be formula');
  const c8 = rt.api.evaluateValidation(vr.s, r);
  assert.strictEqual(c8.find(c => c.id === 'CHK-03').status, 'fail', 'Test 2: d=8 (MBL=43 kN) must FAIL CHK-03 (S_t)');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('Provisional Reference Formula (Unverified'));

  // Test 2b: Empty/invalid d must NOT overwrite MBL & q
  rt.$('inRopeD').value = '';
  rt.$('inRopeD').dispatchEvent('input');
  assert.strictEqual(Number(rt.$('inMBL').value), expMbl8, 'Empty d must not overwrite inMBL');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'Empty d remains invalid');

  // Test 3: Manual d = 28 mm (FC, in catalog) -> auto-updates 522 kN, 2.82 kg/m, catalog='28', ropeSource='table', D/d alert ownership stays on inRopeD
  rt.api.applyPreset('urban12');
  rt.$('inRopeD').value = '28';
  rt.$('inRopeD').dispatchEvent('input');
  assert.strictEqual(Number(rt.$('inMBL').value), 522, 'Test 3: FC 28mm MBL must be 522');
  approx(Number(rt.$('inRopeQ').value), 2.82, 1e-9, 'Test 3: FC 28mm q must be 2.82');
  assert.strictEqual(rt.$('inRopeCatalog').value, '28', 'Test 3: dropdown auto-selects 28');
  r = rt.api.computeFunicular(rt.api.validateAndReadInputs().s);
  assert.strictEqual(r.ropeSource, 'table', 'Test 3: d=28 ropeSource must be table');
  assert(rt.$('inRopeD').classList.contains('std-fail'), 'Test 3: D/d failure ownership stays on inRopeD (2000/28=71.4 < 80)');
  assert(!rt.$('inDbull').classList.contains('std-fail') && !rt.$('inDbull').classList.contains('std-warn') && !rt.$('inDret').classList.contains('std-fail') && !rt.$('inDret').classList.contains('std-warn'), 'Test 3: sheaves must NOT take ownership');

  // Test 4: Manual edit of MBL = 410 kN on urban12 -> preserved, catalog='custom', ropeSource='custom'
  rt.api.applyPreset('urban12');
  rt.$('inMBL').value = '410';
  rt.$('inMBL').dispatchEvent('input');
  assert.strictEqual(Number(rt.$('inMBL').value), 410, 'Test 4: manual MBL=410 preserved');
  assert.strictEqual(rt.$('inRopeCatalog').value, 'custom', 'Test 4: catalog switches to custom');
  r = rt.api.computeFunicular(rt.api.validateAndReadInputs().s);
  assert.strictEqual(r.ropeSource, 'custom', 'Test 4: ropeSource must be custom');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('User Custom Values'));

  // Test 5: After manual MBL=410, switch core FC -> IWRC -> auto-syncs to 402 kN, 2.36 kg/m, catalog='24', ropeSource='table'
  rt.$('inRopeCore').value = 'IWRC';
  rt.$('inRopeCore').dispatchEvent('change');
  assert.strictEqual(Number(rt.$('inMBL').value), 402, 'Test 5: switching to IWRC auto-syncs MBL=402 even after custom edit');
  approx(Number(rt.$('inRopeQ').value), 2.36, 1e-9, 'Test 5: switching to IWRC auto-syncs q=2.36');
  assert.strictEqual(rt.$('inRopeCatalog').value, '24', 'Test 5: dropdown auto-syncs to 24');
  r = rt.api.computeFunicular(rt.api.validateAndReadInputs().s);
  assert.strictEqual(r.ropeSource, 'table', 'Test 5: ropeSource returns to table');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('General-Lifting Reference Table (NOT EN 12385-8'));

  // Test 5b: Non-catalog d=25 with IWRC -> formula values & ropeSource='formula'
  rt.$('inRopeD').value = '25';
  rt.$('inRopeD').dispatchEvent('input');
  assert.strictEqual(Number(rt.$('inMBL').value), Math.round((0.356 * 625 * 1960) / 1000)); // 436
  approx(Number(rt.$('inRopeQ').value), Math.round(((0.409 * 625) / 100) * 100) / 100, 1e-9); // 2.56
  assert.strictEqual(rt.api.computeFunicular(rt.api.validateAndReadInputs().s).ropeSource, 'formula');

  // Test 6: Save & Load JSON with custom MBL=410 -> preserved without overwrite & ropeSource='custom'
  rt.api.applyPreset('urban12');
  rt.$('inMBL').value = '410';
  rt.$('inMBL').dispatchEvent('input');
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const customJson = rt.getLastBlobText();
  assert(customJson, 'Test 6: JSON save must succeed');
  rt.api.applyPreset('mountain12');
  assert.strictEqual(Number(rt.$('inMBL').value), 522);
  const loadRes = rt.api.applyLoadedConfig(customJson);
  assert.strictEqual(loadRes.ok, true, 'Test 6: JSON load must succeed');
  assert.strictEqual(Number(rt.$('inRopeD').value), 24);
  assert.strictEqual(Number(rt.$('inMBL').value), 410, 'Test 6: custom MBL=410 preserved after JSON load');
  approx(Number(rt.$('inRopeQ').value), 2.07, 1e-9);
  assert.strictEqual(rt.$('inRopeCatalog').value, 'custom');
  assert.strictEqual(rt.api.computeFunicular(rt.api.validateAndReadInputs().s).ropeSource, 'custom');

  // Test 7: Bilingual FA / EN Tab 06 source strings & zero Persian leak in EN + strict Model/UI separation
  rt.api.applyLanguage('fa');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('مقادیر سفارشی کاربر (User Custom — تأییدنشده)'), 'FA custom source label');
  rt.$('inRopeD').value = '8'; rt.$('inRopeD').dispatchEvent('input');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('فرمول مرجع موقت (تأییدنشده)'), 'FA formula source label');
  rt.$('inRopeD').value = '24'; rt.$('inRopeD').dispatchEvent('input');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('جدول مرجع موقت (تأییدنشده با متن کامل استاندارد)'), 'FA table source label');
  rt.api.applyLanguage('en');
  assert(!/[\u0600-\u06FF]/.test(rt.$('dossierDesignBasisWrap').innerHTML), 'Zero Persian in EN Tab 06 rope source');

  // Ensure zero K/W/1960 rope formula constants exist in UI handlers or renderTab6
  const uiHandlersSrc = html.slice(html.indexOf('function renderTab6('), html.indexOf('function buildConfigSnapshot('));
  assert(!/\b(0\.340|0\.356|0\.360|0\.409)\b/.test(uiHandlersSrc), 'UI layer must NOT duplicate K/W rope constants');
});

// 21. Golden Baseline Regression Check (11 Reference Cases vs Pre-Phase-1 Snapshot)
check('21. Golden baseline parity across all 4 presets (EN & EN_GB), Open Loop, Ice & Roof Snow', () => {
  const baselinePath = path.join(__dirname, 'baseline_presets.json');
  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');

  const normVal = v => (typeof v === 'number' && !Number.isFinite(v)) ? String(v) : v;
  const cmpVal = (actual, expected, label) => {
    const a = normVal(actual);
    if (typeof expected === 'number') {
      assert.strictEqual(typeof a, 'number', `${label}: expected number, got ${typeof a}`);
      approx(a, expected, 1e-12, label);
    } else {
      assert.strictEqual(a, expected, `${label}: expected ${expected}, got ${a}`);
    }
  };

  for (const [name, exp] of Object.entries(baseline.cases)) {
    const s = Object.assign({}, rt.api.PRESETS[exp.presetKey], exp.overrides);
    const r = rt.api.computeFunicular(s);
    const checks = rt.api.evaluateValidation(s, r);
    const summary = rt.api.summarizeChecks(checks);
    const allSc = rt.api.computeAllLoadScenarios(s, { up: String(s.paxUp), down: String(s.paxDown) });

    for (const [k, v] of Object.entries(exp.outputs)) {
      if (k === 'startTen' || k === 'cruiseTen' || k === 'emergTenA' || k === 'emergTenB') {
        approx(r[k].T1, v.T1, 1e-12, `${name}.${k}.T1`);
        approx(r[k].T2, v.T2, 1e-12, `${name}.${k}.T2`);
      } else if (k === 'envCombos') {
        approx(r.envCombos.combo1.qEff, v.combo1.qEff, 1e-12, `${name}.combo1.qEff`);
        approx(r.envCombos.combo1.Sot, v.combo1.Sot, 1e-12, `${name}.combo1.Sot`);
        approx(r.envCombos.combo1.Tmax, v.combo1.Tmax, 1e-12, `${name}.combo1.Tmax`);
        approx(r.envCombos.combo1.Pmotor, v.combo1.Pmotor, 1e-12, `${name}.combo1.Pmotor`);
        approx(r.envCombos.combo2.qEff, v.combo2.qEff, 1e-12, `${name}.combo2.qEff`);
        approx(r.envCombos.combo2.Sot, v.combo2.Sot, 1e-12, `${name}.combo2.Sot`);
        approx(r.envCombos.combo2.Tmax, v.combo2.Tmax, 1e-12, `${name}.combo2.Tmax`);
        approx(r.envCombos.combo2.Pmotor, v.combo2.Pmotor, 1e-12, `${name}.combo2.Pmotor`);
        assert.deepStrictEqual(r.envCombos.governing, v.governing, `${name}.envCombos.governing`);
      } else {
        cmpVal(r[k], v, `${name}.${k}`);
      }
    }

    assert.deepStrictEqual(summary, exp.summary, `${name}.summary`);
    assert.strictEqual(allSc.envelope.governingKey, exp.envelope.governingKey, `${name}.envelope.governingKey`);
    approx(allSc.envelope.reqIEC, exp.envelope.reqIEC, 1e-12, `${name}.envelope.reqIEC`);
    assert.strictEqual(allSc.envelope.motorIEC, exp.envelope.motorIEC, `${name}.envelope.motorIEC`);
    assert.strictEqual(allSc.envelope.outOfRange, exp.envelope.outOfRange, `${name}.envelope.outOfRange`);

    assert.strictEqual(checks.length, exp.checks.length, `${name}.checks.length`);
    for (let i = 0; i < exp.checks.length; i++) {
      const ac = checks[i];
      const ec = exp.checks[i];
      assert.strictEqual(ac.id, ec.id, `${name}.checks[${i}].id`);
      assert.strictEqual(ac.status, ec.status, `${name}.${ec.id}.status`);
      assert.strictEqual(ac.actual, ec.actual, `${name}.${ec.id}.actual`);
      assert.strictEqual(ac.limit, ec.limit, `${name}.${ec.id}.limit`);
      cmpVal(ac.util, ec.util, `${name}.${ec.id}.util`);
      assert.strictEqual(ac.clause, ec.clause, `${name}.${ec.id}.clause`);
    }
  }
});

// 22. Symmetric Normal Euler Check (Both Directions & Start/Cruise/Service-Brake Regimes) + Model-Driven Table 2-1
check('22. Reverse-loading symmetric Euler (start, cruise & service brake, paxDown > paxUp) and model-driven Table 2-1 without UI recomputation', () => {
  const symMu = (ten, wrapDeg) => {
    const hi = Math.max(ten.T1, ten.T2);
    const lo = Math.min(ten.T1, ten.T2);
    return (1 / (wrapDeg * Math.PI / 180)) * Math.log(hi / lo);
  };
  const maxNormMu = (s, r) => {
    const frAt = x => (x >= r.abtLoop.xStart - 1e-12 && x <= r.abtLoop.xEnd + 1e-12) ? r.abtLoop.effectiveFr : s.fr;
    const g = (x, acc, dir) => r.getTensionsAt(x, acc, r.mUp, r.mDown, frAt(x), dir);
    return Math.max(...[
      g(0, s.aStart, +1), g(s.L, s.aStart, +1), g(0, 0, +1), g(s.L * 0.5, 0, +1), g(s.L, 0, +1),
      g(0, -s.abServ, +1), g(s.L, -s.abServ, +1), g(0, -s.aStart, -1), g(s.L, -s.aStart, -1),
      g(0, 0, -1), g(s.L * 0.5, 0, -1), g(s.L, 0, -1), g(0, s.abServ, -1), g(s.L, s.abServ, -1)
    ].map(p => symMu(p, s.wrap)));
  };

  // Case A: mountain12 Custom 0/60 with T0=30, mu=0.12, wrap=180 -> T2 > T1; bidirectional normal envelope governs & FAILS CHK-04
  const sRevFail = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, {
    loadMode: 'custom', cap: 60, paxUp: 0, paxDown: 60, T0: 30, mu: 0.12, wrap: 180
  });
  const rRevFail = eng.computeFunicular(sRevFail);
  assert(rRevFail.startTen.T2 > rRevFail.startTen.T1, 'Case A: startTen.T2 must exceed startTen.T1');
  assert(rRevFail.cruiseTen.T2 > rRevFail.cruiseTen.T1, 'Case A: cruiseTen.T2 must exceed cruiseTen.T1');
  const expStartMuA = symMu(rRevFail.startTen, 180);
  const expCruiseMuA = symMu(rRevFail.cruiseTen, 180);
  const expFullNormMuA = maxNormMu(sRevFail, rRevFail);
  assert(expCruiseMuA > expStartMuA, 'Case A: cruise friction demand must exceed forward start friction demand in reverse loading');
  assert(expFullNormMuA >= expCruiseMuA && expFullNormMuA > rRevFail.muZulNorm, 'Case A: bidirectional normal friction demand must exceed muZulNorm (0.0804)');
  approx(rRevFail.muErfNorm, expFullNormMuA, 1e-12, 'Case A: muErfNorm must equal full bidirectional normal Euler envelope');
  const chk04A = eng.evaluateValidation(sRevFail, rRevFail).find(c => c.id === 'CHK-04');
  assert.strictEqual(chk04A.status, 'fail', 'Case A: CHK-04 must FAIL for reverse loading 0/60');

  // Case B: urban12 Custom 0/12 with T0=30, mu=0.12, wrap=180 -> start has T1 > T2, cruise/service-brake/rev-start flip to T2 > T1 and reverse start has HIGHER friction!
  const sRevMild = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    loadMode: 'custom', cap: 12, paxUp: 0, paxDown: 12, T0: 30, mu: 0.12, wrap: 180
  });
  const rRevMild = eng.computeFunicular(sRevMild);
  assert(rRevMild.startTen.T1 > rRevMild.startTen.T2, 'Case B: startTen has T1 > T2');
  assert(rRevMild.cruiseTen.T2 > rRevMild.cruiseTen.T1, 'Case B: cruiseTen flips to T2 > T1');
  const expStartMuB = symMu(rRevMild.startTen, 180);
  const expCruiseMuB = symMu(rRevMild.cruiseTen, 180);
  const expFullNormMuB = maxNormMu(sRevMild, rRevMild);
  assert(expFullNormMuB > expStartMuB && expFullNormMuB >= expCruiseMuB, 'Case B: full bidirectional normal demand exceeds forward start & cruise demand');
  approx(rRevMild.muErfNorm, expFullNormMuB, 1e-12, 'Case B: muErfNorm must catch governing bidirectional normal regime');

  // Case C: Forward loading 60/0 on same mountain12 setup -> FAILS CHK-04 and matches full normal envelope
  const sFwdFail = Object.assign({}, sRevFail, { paxUp: 60, paxDown: 0 });
  const rFwdFail = eng.computeFunicular(sFwdFail);
  assert(rFwdFail.startTen.T1 > rFwdFail.startTen.T2, 'Case C: forward loading startTen.T1 > T2');
  approx(rFwdFail.muErfNorm, maxNormMu(sFwdFail, rFwdFail), 1e-12, 'Case C: forward muErfNorm matches full bidirectional normal envelope');
  assert.strictEqual(eng.evaluateValidation(sFwdFail, rFwdFail).find(c => c.id === 'CHK-04').status, 'fail');

  // Case D: Model exposes precomputed tensionRegimes (>= 8 entries incl. servBrake, startRev & all 4 emergency braking regimes) with exact symmetric ratio, muErf & sf
  assert(Array.isArray(rRevFail.tensionRegimes) && rRevFail.tensionRegimes.length >= 8, `Model must return >= 8 tensionRegimes, got ${rRevFail.tensionRegimes && rRevFail.tensionRegimes.length}`);
  const rgStart = rRevFail.tensionRegimes.find(rg => rg.key === 'start');
  const rgCruise = rRevFail.tensionRegimes.find(rg => rg.key === 'cruise');
  const rgServ = rRevFail.tensionRegimes.find(rg => rg.key === 'servBrake');
  const rgStartRev = rRevFail.tensionRegimes.find(rg => rg.key === 'startRev');
  const rgEmergSym = rRevFail.tensionRegimes.find(rg => rg.key === 'emergSym');
  const rgEmergAsc = rRevFail.tensionRegimes.find(rg => rg.key === 'emergAsc');
  assert(rgStart && rgCruise && rgServ && rgStartRev && rgEmergSym && rgEmergAsc, 'tensionRegimes must expose start, cruise, servBrake, startRev, emergSym & emergAsc');
  approx(rgStart.muErf, expStartMuA, 1e-12, 'tensionRegimes[start].muErf');
  approx(rgCruise.muErf, expCruiseMuA, 1e-12, 'tensionRegimes[cruise].muErf');
  approx(rgStart.ratio, rRevFail.startTen.T2 / rRevFail.startTen.T1, 1e-12, 'tensionRegimes[start].ratio (max/min)');
  approx(rgCruise.ratio, rRevFail.cruiseTen.T2 / rRevFail.cruiseTen.T1, 1e-12, 'tensionRegimes[cruise].ratio (max/min)');

  // Case E: Live UI runtime (Tab 02 Table 2-1, Tab 02/04 CHK-04 & Tab 03 Custom column) reflects model values cleanly
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('mountain12');
  rt.$('inCap').value = '60';
  rt.$('inLoadMode').value = 'custom';
  rt.$('inPaxUp').value = '0';
  rt.$('inPaxDown').value = '60';
  rt.$('inT0').value = '30';
  rt.$('inMu').value = '0.12';
  rt.$('inWrap').value = '180';
  rt.api.renderUI();

  const t2MatrixHtml = rt.$('tensionMatrixBody').innerHTML;
  assert(t2MatrixHtml.includes(expStartMuA.toFixed(3)), `Table 2-1 must display start mu_erf=${expStartMuA.toFixed(3)}, got: ${t2MatrixHtml}`);
  assert(t2MatrixHtml.includes(expCruiseMuA.toFixed(3)), `Table 2-1 must display cruise mu_erf=${expCruiseMuA.toFixed(3)}, got: ${t2MatrixHtml}`);
  assert(t2MatrixHtml.includes(expFullNormMuA.toFixed(3)), `Table 2-1 must display governing normal mu_erf=${expFullNormMuA.toFixed(3)}`);
  assert(!t2MatrixHtml.includes('>0.000<'), 'Table 2-1 must NOT display false 0.000 in reverse loading');
  assert(rt.$('tab2ChecksBody').innerHTML.includes(expFullNormMuA.toFixed(3)), 'Tab 02 CHK-04 must show governing normal mu_erf');
  assert(rt.$('validationTableBody').innerHTML.includes(`= ${expFullNormMuA.toFixed(3)}`), 'Tab 04 CHK-04 must show governing normal mu_erf');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes(`= ${expFullNormMuA.toFixed(3)}`), 'Tab 03 Custom scenario must show governing normal mu_erf');

  // Strict Model/UI separation: renderTab2 must NOT recompute Euler friction, tension ratio, or cable SF
  const renderTab2Src = html.slice(html.indexOf('function renderTab2('), html.indexOf('function renderScenarioComparisonTable('));
  assert(!/\b(Math\.log|wrapRad|calcMu|calcRatio|calcSf)\b/.test(renderTab2Src), 'renderTab2 must NOT recompute Euler/ratio/SF in UI');
  assert(!/\b0\.05\b/.test(renderTab2Src), 'renderTab2 must NOT hardcode slack threshold 0.05');
});

// 23. Strict Atomic Pre-Apply JSON Validation (Select Allowlists, Types, Ranges, Missing/Extra Keys & Empty Custom Fields)
check('23. Atomic JSON pre-apply validation (selects, ranges, types, missing/extra keys, no partial mutation) & empty Custom behavior', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');

  const baseSnap = rt.api.buildConfigSnapshot();
  assert.strictEqual(baseSnap.ok, true, 'Baseline urban12 snapshot must be valid');
  const baseValidJson = JSON.stringify(baseSnap.data);

  const captureState = () => ({
    L: String(rt.$('inL').value),
    H: String(rt.$('inH').value),
    v: String(rt.$('inV').value),
    cap: String(rt.$('inCap').value),
    Nmotor: String(rt.$('inNmotor').value),
    wrap: String(rt.$('inWrap').value),
    paxMass: String(rt.$('inPaxMass').value),
    stdMode: String(rt.$('stdModeSelect').value),
    loadMode: String(rt.$('inLoadMode').value),
    ropeLoop: String(rt.$('inRopeLoop').value),
    ice: rt.$('inIceEnabled').checked,
    kpiPower: rt.$('kpiPower').innerHTML,
    kpiGR: rt.$('kpiGR').textContent,
    kpiBrake: rt.$('kpiBrake').textContent,
    overall: rt.$('overallStatusCode').textContent,
    playDisabled: rt.$('btnPlayPause').disabled
  });

  const assertRejectedAtomically = (label, mutator, expectedFieldToken) => {
    rt.api.applyLanguage('en');
    rt.api.applyPreset('urban12');
    const before = captureState();
    const payload = JSON.parse(baseValidJson);
    mutator(payload);
    const res = rt.api.applyLoadedConfig(JSON.stringify(payload));
    const after = captureState();
    assert.strictEqual(res.ok, false, `${label}: invalid JSON must return ok=false`);
    assert.deepStrictEqual(after, before, `${label}: invalid JSON must NOT mutate previous valid state`);
    const notice = rt.$('globalNoticeMsg').textContent;
    assert(notice.includes(expectedFieldToken), `${label}: error notice must identify "${expectedFieldToken}", got: "${notice}"`);
    assert(!notice.includes('Infinity') && !notice.includes('NaN'), `${label}: notice must not leak Infinity/NaN`);
  };

  // 1) Invalid <select> options (would silently become '' -> 0 -> GR=0 / Infinity in real browser!)
  assertRejectedAtomically('Invalid Nmotor select (1500)', p => { p.inputs.Nmotor = 1500; p.inputs.L = 700; }, 'Nmotor');
  assertRejectedAtomically('Invalid wrap select (200)', p => { p.inputs.wrap = 200; p.inputs.L = 700; }, 'wrap');
  assertRejectedAtomically('Invalid paxMass select (90)', p => { p.inputs.paxMass = 90; }, 'paxMass');
  assertRejectedAtomically('Invalid stdMode select (ISO)', p => { p.inputs.stdMode = 'ISO'; }, 'stdMode');
  assertRejectedAtomically('Invalid loadMode select (half)', p => { p.inputs.loadMode = 'half'; }, 'loadMode');
  assertRejectedAtomically('Invalid ropeLoop select (semi)', p => { p.inputs.ropeLoop = 'semi'; }, 'ropeLoop');
  assertRejectedAtomically('Invalid ropeCore select (STEEL)', p => { p.inputs.ropeCore = 'STEEL'; p.ropeCore = 'STEEL'; }, 'ropeCore');

  // 2) Out-of-range numeric values & cross-field constraints (must NOT mutate DOM or wipe KPIs)
  assertRejectedAtomically('Out-of-range speed (v=999)', p => { p.inputs.v = 999; p.inputs.L = 800; }, '(v)');
  assertRejectedAtomically('Out-of-range windQ (0.10 < 0.25)', p => { p.inputs.windQ = 0.10; }, 'q_w');
  assertRejectedAtomically('Geometry H >= L', p => { p.inputs.L = 400; p.inputs.H = 450; }, 'H');
  assertRejectedAtomically('Custom paxUp > cap', p => { p.inputs.loadMode = 'custom'; p.inputs.cap = 10; p.inputs.paxUp = 12; p.inputs.paxDown = 0; p.inputs.customPaxUp = 12; p.inputs.customPaxDown = 0; }, 'Car 1');

  // 3) Wrong types (non-numeric string / boolean / null / non-integer in integer field / string in boolean)
  assertRejectedAtomically('String in numeric L ("abc")', p => { p.inputs.L = 'abc'; }, '(L)');
  assertRejectedAtomically('Boolean in numeric v (true)', p => { p.inputs.v = true; }, '(v)');
  assertRejectedAtomically('Null in numeric eta', p => { p.inputs.eta = null; }, 'η');
  assertRejectedAtomically('Float in integer cap (12.5)', p => { p.inputs.cap = 12.5; }, '(n)');
  assertRejectedAtomically('String in boolean iceEnabled ("false")', p => { p.inputs.iceEnabled = 'false'; }, 'iceEnabled');

  // 4) Missing required field & unknown extra field
  assertRejectedAtomically('Missing required L', p => { delete p.inputs.L; p.inputs.H = 100; }, '(L)');
  assertRejectedAtomically('Missing required Dbull', p => { delete p.inputs.Dbull; }, 'D_bull');
  assertRejectedAtomically('Missing required T0 in closed loop', p => { delete p.inputs.T0; }, 'T₀');
  assertRejectedAtomically('Unknown extra field inside inputs', p => { p.inputs.unknownBogusField = 42; p.inputs.L = 650; }, 'unknownBogusField');
  assertRejectedAtomically('Unknown extra field at root', p => { p.unknownRootKey = 'x'; p.inputs.L = 650; }, 'unknownRootKey');

  // 5) Empty Custom passenger fields behavior (non-Custom active vs switching to Custom)
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = '';
  rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '';
  rt.$('inPaxDown').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'Empty Custom fields must NOT break active asym calculation');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]', 'Active asym urban12 preserves honest FAIL [10 / 12] (CHK-02 & CHK-12)');
  const scenEmptyEn = rt.$('tab3ScenarioBody').innerHTML;
  assert(scenEmptyEn.includes('>N/A<'), 'Custom column must display N/A badge when empty');
  assert(!scenEmptyEn.includes('Invalid for current capacity'), 'Empty Custom column must NOT blame current capacity');
  assert(scenEmptyEn.includes('Empty or non-numeric input'), 'Empty Custom column must report empty input cause');

  // Bilingual FA check for empty Custom column wording
  rt.api.applyLanguage('fa');
  const scenEmptyFa = rt.$('tab3ScenarioBody').innerHTML;
  assert(scenEmptyFa.includes('>N/A<'), 'FA Custom column shows N/A badge when empty');
  assert(!scenEmptyFa.includes('نامعتبر برای ظرفیت فعلی'), 'FA empty Custom column must NOT blame current capacity');
  rt.api.applyLanguage('en');

  // Save & reload JSON with empty Custom fields in asym mode preserves valid asym & empty Custom N/A
  const emptyCustomSnap = rt.api.buildConfigSnapshot();
  assert.strictEqual(emptyCustomSnap.ok, true, 'Saving JSON with empty Custom fields in asym mode must succeed');
  rt.api.applyPreset('mountain12');
  const reloadEmptyCust = rt.api.applyLoadedConfig(JSON.stringify(emptyCustomSnap.data));
  assert.strictEqual(reloadEmptyCust.ok, true, 'Reloading valid JSON with empty Custom fields in asym mode must succeed');
  assert.strictEqual(String(rt.$('inPaxUp').value), '', 'Reloaded empty inPaxUp stays empty');
  assert.strictEqual(String(rt.$('inPaxDown').value), '', 'Reloaded empty inPaxDown stays empty');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('>N/A<'), 'Reloaded empty Custom column remains N/A');

  // Switching active mode to Custom while fields are empty -> hard invalid block (no silent 0 or NaN!)
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  const vrEmptyCustom = rt.api.validateAndReadInputs();
  assert.strictEqual(vrEmptyCustom.valid, false, 'Switching to Custom with empty pax fields MUST block calculation');
  assert(vrEmptyCustom.invalidIds.includes('inPaxUp') && vrEmptyCustom.invalidIds.includes('inPaxDown'));
  assert.strictEqual(rt.$('kpiPower').textContent, '—', 'Empty Custom active must clear KPIs (no silent 0/NaN)');
  assert.strictEqual(rt.$('btnPlayPause').disabled, true, 'Simulator halted on empty active Custom');

  // 6) Valid current JSON reloads identically without any change in computed outputs
  rt.api.applyPreset('short10');
  const reloadBase = rt.api.applyLoadedConfig(baseValidJson);
  assert.strictEqual(reloadBase.ok, true, 'Valid current JSON must load cleanly');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');
  assert(rt.$('kpiPower').innerHTML.includes('22.0 kW') && rt.$('kpiPower').innerHTML.includes('IEC 22 kW'));
  assert(rt.$('kpiGR').textContent.includes('38.75'));
});

// 24. Safe Text Rendering & XSS Defense-in-Depth (Scenario Table, Custom Inputs, Invalid Summary & JSON Path)
check('24. Safe HTML escaping against XSS in scenario comparison table, renderInvalidUI & JSON payloads (preserving internal HTML)', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');

  const xssPayload = '<img src=x onerror=alert(1)>';
  const xssPayload2 = '<b>"quote" & \'apos\'</b>';

  // A) JSON path: Phase 3 atomic validator rejects malicious string in customPaxUp before DOM is touched
  const snap = rt.api.buildConfigSnapshot();
  const maliciousJson = JSON.parse(JSON.stringify(snap.data));
  maliciousJson.customPaxUp = xssPayload;
  maliciousJson.inputs.customPaxUp = xssPayload;
  const jsonRes = rt.api.applyLoadedConfig(JSON.stringify(maliciousJson));
  assert.strictEqual(jsonRes.ok, false, 'JSON containing XSS string in customPaxUp must be rejected');
  assert(!rt.$('tab3ScenarioHead').innerHTML.includes('<img'), 'Tab 03 scenario head must not contain <img after malicious JSON');
  assert(!rt.$('dossierScenarioHead').innerHTML.includes('<img'), 'Tab 06 scenario head must not contain <img after malicious JSON');

  // B) Display-layer defense-in-depth: direct malicious string in Custom inputs (non-Custom active mode) MUST be escaped in innerHTML
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = xssPayload;
  rt.$('inPaxDown').value = xssPayload2;
  rt.api.renderUI();

  for (const headId of ['tab3ScenarioHead', 'dossierScenarioHead']) {
    const h = rt.$(headId).innerHTML;
    assert(!h.includes('<img'), `${headId} must NEVER inject raw <img> HTML tag, got: ${h}`);
    assert(!h.includes('<b>"quote"'), `${headId} must NEVER inject raw <b> HTML tag, got: ${h}`);
    assert(h.includes('&lt;img src=x onerror=alert(1)&gt;'), `${headId} must render escaped XSS payload as harmless text`);
    assert(h.includes('&lt;b&gt;&quot;quote&quot; &amp; &#39;apos&#39;&lt;/b&gt;'), `${headId} must escape quotes/ampersands/tags`);
    // Internal legitimate markup must remain intact
    assert(h.includes('<span class="scen-active-tag">Active</span>'), `${headId} must preserve internal active pill HTML`);
  }

  // C) Display-layer defense-in-depth: renderInvalidUI must escape error summary strings before inserting into innerHTML tables
  rt.api.renderInvalidUI({
    valid: false,
    errors: [`Injected ${xssPayload} & "err"`],
    invalidIds: ['inL'],
    inlineErrors: [],
    rawValues: { L: xssPayload }
  });
  for (const sinkId of ['validationTableBody', 'tab1SummaryBody', 'tab2ChecksBody', 'tensionMatrixBody', 'driveSpecBody', 'brakeSpecBody', 'tab3ScenarioBody', 'dossierScenarioBody', 'calcSheetBody', 'dossierChecksBody', 'dossierDesignBasisWrap', 'invalidDesignBasisWrap', 'dossierEnvNotesBody']) {
    const sHtml = rt.$(sinkId).innerHTML;
    assert(!sHtml.includes('<img'), `${sinkId} must NEVER contain raw <img tag`);
    assert(sHtml.includes('&lt;img src=x onerror=alert(1)&gt;'), `${sinkId} must render escaped error text`);
  }
  // Plain textContent banner keeps unescaped plain text (not double-escaped entities)
  assert(rt.$('inputErrorMsg').textContent.includes(xssPayload), 'inputErrorMsg uses textContent directly');

  // D) Recovery & internal trusted HTML preservation in both EN and FA (MathML, <span class="sym">, slackAlertText)
  rt.api.applyPreset('urban12');
  assert(rt.$('calcSheetBody').innerHTML.includes('<math>'), 'Internal MathML equations preserved');
  assert(rt.$('slackAlertText').innerHTML.includes('<span class="sym"><i>T</i><sub>min</sub></span>'), 'Internal slackAlert HTML preserved');
  rt.api.applyLanguage('fa');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('<span class="sym">'), 'FA internal symbol HTML preserved');
});

// 25. Simulator Signed Instantaneous Power (Forward vs Reverse & Braking) + Model-Driven Telemetry (No UI Abt/Power Duplication)
check('25. Simulator signed power in forward/Reverse/braking (heavy up vs down, sym, 0/12) & model-driven Abt telemetry', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');

  const s = rt.api.validateAndReadInputs().s;
  const r = rt.api.computeFunicular(s);

  // A) Model exposes abtLoop metadata (EN 12930 §7.2.3 steel bend = 0.020) and getInstantTelemetryAt()
  assert(r.abtLoop && r.abtLoop.startFrac === 0.36 && r.abtLoop.endFrac === 0.64 && r.abtLoop.minFr === 0.020, 'Model must expose abtLoop constants (steel minFr=0.020)');
  assert.strictEqual(typeof r.getInstantTelemetryAt, 'function', 'Model must expose getInstantTelemetryAt()');

  // B) urban12 (12/0, heavy Car 1) at mid-track outside Abt (f=0.25 -> x=112.5m) & inside Abt (f=0.50 -> x=225m)
  rt.api.anim.playing = true;
  rt.api.anim.braking = false;
  rt.api.anim.dir = 1;
  rt.api.anim.progress = 0.25;
  rt.api.updateDynamicVisuals();
  const hudFwdOut = rt.$('simHudP').textContent;
  const telFwdOut = r.getInstantTelemetryAt(0.25 * s.L, +1);
  assert(telFwdOut.PinstKw > 15.5 && telFwdOut.PinstKw < 17, `Forward cruise outside Abt must be positive motoring (~16.3 kW), got ${telFwdOut.PinstKw}`);
  assert.strictEqual(hudFwdOut, `P = ${telFwdOut.PinstKw.toFixed(1)} kW`, `HUD must display model forward power, got ${hudFwdOut}`);
  assert.strictEqual(rt.$('simHudZone').textContent, 'CRUISE', 'Forward motoring cruise shows CRUISE');

  rt.api.anim.progress = 0.50;
  rt.api.updateDynamicVisuals();
  const telFwdAbt = r.getInstantTelemetryAt(0.50 * s.L, +1);
  assert.strictEqual(telFwdAbt.inAbt, true, 'x=0.50L must be flagged inside Abt loop');
  assert(telFwdAbt.PinstKw > telFwdOut.PinstKw, 'Abt higher rolling friction must increase positive motoring power');
  assert.strictEqual(rt.$('simHudP').textContent, `P = ${telFwdAbt.PinstKw.toFixed(1)} kW`);

  // C) Press Reverse -> heavy Car 1 descending (dir = -1): power MUST be NEGATIVE (regenerative/braking)
  rt.api.anim.progress = 0.25;
  rt.$('btnReverse').click();
  assert.strictEqual(rt.api.anim.dir, -1, 'btnReverse must flip anim.dir to -1');
  const telRevOut = r.getInstantTelemetryAt(0.25 * s.L, -1);
  assert(telRevOut.PinstKw < -3.5 && telRevOut.PinstKw > -5.5, `Reverse heavy-down outside Abt must be negative (~ -4.0 kW), got ${telRevOut.PinstKw}`);
  assert.strictEqual(telRevOut.isRegenerative, true);
  assert.strictEqual(rt.$('simHudP').textContent, `P = ${telRevOut.PinstKw.toFixed(1)} kW`, `HUD must show negative power after Reverse, got ${rt.$('simHudP').textContent}`);
  assert(rt.$('simHudZone').textContent.includes('REGEN'), `EN regenerative cruise zone must indicate REGEN, got ${rt.$('simHudZone').textContent}`);

  // Inside Abt after Reverse: still negative, smaller magnitude because higher rolling friction resists descent
  rt.api.anim.progress = 0.50;
  rt.api.updateDynamicVisuals();
  const telRevAbt = r.getInstantTelemetryAt(0.50 * s.L, -1);
  assert(telRevAbt.PinstKw < 0 && Math.abs(telRevAbt.PinstKw) < Math.abs(telRevOut.PinstKw), `Abt friction must reduce regenerative magnitude while staying negative, got ${telRevAbt.PinstKw}`);
  assert.strictEqual(rt.$('simHudP').textContent, `P = ${telRevAbt.PinstKw.toFixed(1)} kW`);

  // Bilingual FA check for regenerative zone badge
  rt.api.applyLanguage('fa');
  assert(rt.$('simHudZone').textContent.includes('بازتولید') || rt.$('simHudZone').textContent.includes('ترمزی'), `FA regenerative zone must localize cleanly, got ${rt.$('simHudZone').textContent}`);
  rt.api.applyLanguage('en');

  // D) Emergency braking while descending (dir = -1, brakeVel = 2.0) -> strongly NEGATIVE power (never positive!)
  rt.api.anim.braking = true;
  rt.api.anim.brakeInitVel = 4.0;
  rt.api.anim.brakeVel = 2.0;
  rt.api.updateDynamicVisuals();
  const telBrakeRev = r.getInstantTelemetryAt(0.50 * s.L, -1, { active: true, vel: 2.0, initVel: 4.0 });
  assert(telBrakeRev.PinstKw < -15, `Emergency braking while heavy Car 1 descends must be strongly negative, got ${telBrakeRev.PinstKw}`);
  assert.strictEqual(rt.$('simHudP').textContent, `P = ${telBrakeRev.PinstKw.toFixed(1)} kW`);
  approx(telBrakeRev.brakeStopDist, 8.0, 1e-9, 'Model brakeStopDist matches v0^2/(2*abEmerg)');
  rt.api.anim.braking = false;

  // E) Symmetric Full (12/12) -> POSITIVE motoring power in BOTH forward (+1) and Reverse (-1)
  const rSym = rt.api.computeFunicular(Object.assign({}, s, { loadMode: 'sym', paxUp: 12, paxDown: 12 }));
  const telSymFwd = rSym.getInstantTelemetryAt(0.25 * s.L, +1);
  const telSymRev = rSym.getInstantTelemetryAt(0.25 * s.L, -1);
  assert(telSymFwd.PinstKw > 0 && telSymRev.PinstKw > 0, `Symmetric full must require positive motoring power in both directions: fwd=${telSymFwd.PinstKw}, rev=${telSymRev.PinstKw}`);
  approx(telSymFwd.PinstKw, telSymRev.PinstKw, 1e-9, 'Closed-loop symmetric power must be equal in both directions');

  // F) Reverse-loaded Custom (0/12, heavy Car 2) -> NEGATIVE forward (heavy Car 2 down), POSITIVE after Reverse (heavy Car 2 up)
  const r012 = rt.api.computeFunicular(Object.assign({}, s, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  const tel012Fwd = r012.getInstantTelemetryAt(0.25 * s.L, +1);
  const tel012Rev = r012.getInstantTelemetryAt(0.25 * s.L, -1);
  assert(tel012Fwd.PinstKw < 0, `Custom 0/12 forward (heavy Car 2 descending) must be negative, got ${tel012Fwd.PinstKw}`);
  assert(tel012Rev.PinstKw > 0, `Custom 0/12 Reverse (heavy Car 2 ascending) must be positive, got ${tel012Rev.PinstKw}`);
  approx(tel012Rev.PinstKw, telFwdOut.PinstKw, 1e-9, 'Closed-loop 0/12 Reverse power must mirror 12/0 Forward power');
  approx(tel012Fwd.PinstKw, telRevOut.PinstKw, 1e-9, 'Closed-loop 0/12 Forward power must mirror 12/0 Reverse power');

  // G) Strict Model/UI separation: no hardcoded Abt constants (0.36/0.64/0.015) or power/stop-distance formulas in UI renderers
  const uiTab1Src = html.slice(html.indexOf('function renderTab1('), html.indexOf('function renderTab2('));
  const uiChartsSrc = html.slice(html.indexOf('function drawCharts('), html.indexOf('function updateSideGeometry('));
  const uiSimSrc = html.slice(html.indexOf('function updateDynamicVisuals('), html.indexOf('function stepAnimation('));
  assert(!/\b(0\.36|0\.64|0\.015)\b/.test(uiTab1Src + uiChartsSrc + uiSimSrc), 'UI renderers (renderTab1, drawCharts, updateDynamicVisuals) must NOT hardcode Abt constants 0.36/0.64/0.015');
  assert(!/\bmEqRot\b|\b2 \* s\.abEmerg\b/.test(uiSimSrc), 'updateDynamicVisuals must NOT recompute shaft power or braking stop distance in UI');
});

// 26. Phase 6: Single-Source Limit Text Parity (CHK-08 & CHK-09), Strict > 5.00 KPI Boundary & Model-Derived 12/12 Counts
check('26. CHK-08 & CHK-09 limit text parity (EN/EN_GB, PASS/WARN/FAIL, FA/EN), strict > 5.00 KPI boundary & model-derived 12/12 counts', () => {
  const rt = createDashboardRuntime();
  const stripHtml = s => String(s).replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');

  // A) No secondary inline limit variables (emgLim / slopeLim) left in dashboard
  assert(!/\bconst emgLim\b/.test(html), 'Separate inline emgLim variable must be removed');
  assert(!/\bconst slopeLim\b/.test(html), 'Separate inline slopeLim variable must be removed');

  // B) CHK-08 parity across EN & EN_GB, PASS / WARN / FAIL, EN & FA
  const chk08Cases = [
    { label: 'aStart FAIL low (EN)',      stdMode: 'EN',    patch: { inAstart: '0.10' },  fieldId: 'inAstart',  subKey: 'aStart',  expStatus: 'fail' },
    { label: 'aStart FAIL low (EN_GB)',   stdMode: 'EN_GB', patch: { inAstart: '0.10' },  fieldId: 'inAstart',  subKey: 'aStart',  expStatus: 'fail' },
    { label: 'aStart PASS high (EN)',     stdMode: 'EN',    patch: { inAstart: '0.65' },  fieldId: 'inAstart',  subKey: 'aStart',  expStatus: 'pass' },
    { label: 'aStart FAIL >0.50 (EN_GB)', stdMode: 'EN_GB', patch: { inAstart: '0.65' },  fieldId: 'inAstart',  subKey: 'aStart',  expStatus: 'fail' },
    { label: 'abServ PASS (EN)',          stdMode: 'EN',    patch: { inAbServ: '0.45' },  fieldId: 'inAbServ',  subKey: 'abServ',  expStatus: 'pass' },
    { label: 'abServ FAIL (EN)',          stdMode: 'EN',    patch: { inAbServ: '0.35' },  fieldId: 'inAbServ',  subKey: 'abServ',  expStatus: 'fail' },
    { label: 'abServ FAIL (EN_GB)',       stdMode: 'EN_GB', patch: { inAbServ: '0.45' },  fieldId: 'inAbServ',  subKey: 'abServ',  expStatus: 'fail' },
    { label: 'abEmerg PASS (EN)',         stdMode: 'EN',    patch: { inAbEmerg: '1.75' }, fieldId: 'inAbEmerg', subKey: 'abEmerg', expStatus: 'pass' },
    { label: 'abEmerg FAIL (EN)',         stdMode: 'EN',    patch: { inAbEmerg: '2.10' }, fieldId: 'inAbEmerg', subKey: 'abEmerg', expStatus: 'fail' },
    { label: 'abEmerg WARN (EN_GB)',      stdMode: 'EN_GB', patch: { inAbEmerg: '1.75' }, fieldId: 'inAbEmerg', subKey: 'abEmerg', expStatus: 'warn' },
    { label: 'abEmerg FAIL (EN_GB)',      stdMode: 'EN_GB', patch: { inAbEmerg: '2.10' }, fieldId: 'inAbEmerg', subKey: 'abEmerg', expStatus: 'fail' }
  ];

  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    for (const tc of chk08Cases) {
      rt.api.applyPreset('urban12');
      rt.$('stdModeSelect').value = tc.stdMode;
      rt.$('stdModeSelect').dispatchEvent('change');
      for (const [k, v] of Object.entries(tc.patch)) {
        rt.$(k).value = v;
        rt.$(k).dispatchEvent('input');
      }
      const val = rt.api.validateAndReadInputs();
      assert.strictEqual(val.valid, true, `CHK-08 ${tc.label}/${lang} must be valid input`);
      const chk08 = rt.api.evaluateValidation(val.s, rt.api.computeFunicular(val.s)).find(c => c.id === 'CHK-08');
      assert.strictEqual(chk08.status, tc.expStatus, `CHK-08 ${tc.label}/${lang} status`);
      assert(chk08.subLimits && chk08.subLimits[tc.subKey], `CHK-08 must expose single-source subLimits.${tc.subKey}`);
      const expectedSubLim = chk08.subLimits[tc.subKey];

      // Tab 04 limit column & Tab 06 dossier desc MUST contain exact single-source sub-limit
      const tab4LimText = stripHtml(chk08.limit);
      const tab6Html = stripHtml(rt.$('dossierChecksBody').innerHTML);
      assert(tab4LimText.includes(expectedSubLim), `CHK-08 Tab 04 limit must include "${expectedSubLim}" (${tc.label}/${lang}), got: "${tab4LimText}"`);
      assert(tab6Html.includes(expectedSubLim), `CHK-08 Tab 06 dossier must include "${expectedSubLim}" (${tc.label}/${lang})`);

      if (tc.stdMode === 'EN_GB' && tc.subKey === 'abEmerg') {
        assert(tab4LimText.includes('1.50') && tab4LimText.includes('2.00'), `CHK-08 EN_GB Tab 04 limit must show both 2.00 and TSG 1.50, got: "${tab4LimText}"`);
      }

      if (tc.expStatus === 'pass') {
        assert.strictEqual(chk08.inlineAlerts.length, 0, `CHK-08 PASS must emit 0 inline alerts (${tc.label}/${lang})`);
      } else {
        const msgEl = rt.$('stdMsg_' + tc.fieldId);
        assert(msgEl && msgEl.innerHTML, `Missing inline alert for ${tc.fieldId} (${tc.label}/${lang})`);
        const visTxt = stripHtml(msgEl.innerHTML);
        assert(visTxt.includes(expectedSubLim), `CHK-08 inline limit mismatch (${tc.label}/${lang}): expected "${expectedSubLim}" inside "${visTxt}"`);
        assert(visTxt.includes(chk08.clause), `CHK-08 inline clause mismatch (${tc.label}/${lang})`);
        assert(!/\b(FAIL|WARN)\b/i.test(visTxt), `Visual FAIL/WARN leaked in CHK-08 (${tc.label}/${lang})`);
      }
    }
  }

  // C) CHK-09 parity across EN & EN_GB, PASS / WARN (Model Limitation > 100%, NEVER standards FAIL), EN & FA + RTL bidi safety
  const chk09Cases = [
    { label: 'slope PASS gentle (EN)',            stdMode: 'EN',    H: '120', expStatus: 'pass' },
    { label: 'slope PASS 70.8% (EN)',             stdMode: 'EN',    H: '260', expStatus: 'pass' },
    { label: 'slope PASS 70.8% (EN_GB)',          stdMode: 'EN_GB', H: '260', expStatus: 'pass' },
    { label: 'slope Model-Limitation WARN (EN)',  stdMode: 'EN',    H: '340', expStatus: 'warn' },
    { label: 'slope Model-Limitation WARN (EN_GB)', stdMode: 'EN_GB', H: '340', expStatus: 'warn' }
  ];

  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    for (const tc of chk09Cases) {
      rt.api.applyPreset('urban12');
      rt.$('stdModeSelect').value = tc.stdMode;
      rt.$('stdModeSelect').dispatchEvent('change');
      rt.$('inH').value = tc.H;
      rt.$('inH').dispatchEvent('input');
      const val = rt.api.validateAndReadInputs();
      assert.strictEqual(val.valid, true, `CHK-09 ${tc.label}/${lang} must be valid input`);
      const chk09 = rt.api.evaluateValidation(val.s, rt.api.computeFunicular(val.s)).find(c => c.id === 'CHK-09');
      assert.strictEqual(chk09.status, tc.expStatus, `CHK-09 ${tc.label}/${lang} status`);
      const tab6Txt = stripHtml(rt.$('dossierChecksBody').innerHTML);
      assert(tab6Txt.includes(chk09.limit), `CHK-09 Tab 06 dossier must include exact limit "${chk09.limit}" (${tc.label}/${lang})`);

      if (tc.expStatus === 'pass') {
        assert.strictEqual(chk09.inlineAlerts.length, 0, `CHK-09 PASS must emit 0 inline alerts (${tc.label}/${lang})`);
      } else {
        const msgEl = rt.$('stdMsg_inH');
        assert(msgEl && msgEl.innerHTML, `Missing inline alert for inH (${tc.label}/${lang})`);
        const visTxt = stripHtml(msgEl.innerHTML);
        assert(visTxt.includes(chk09.limit), `CHK-09 inline limit mismatch (${tc.label}/${lang}): expected "${chk09.limit}" inside "${visTxt}"`);
        assert(visTxt.includes(chk09.clause), `CHK-09 inline clause mismatch (${tc.label}/${lang})`);
        assert((rt.$('qdH').getAttribute('title') || '').includes(chk09.limit), `qdH title must contain exact chk09.limit (${tc.label}/${lang})`);
        assert(!/\b(FAIL|WARN)\b/i.test(visTxt), `Visual FAIL/WARN leaked in CHK-09 (${tc.label}/${lang})`);
        if (lang === 'fa') {
          assert(!/<bdi dir="ltr">[^<]*[\u0600-\u06FF]/.test(msgEl.innerHTML), `Persian text trapped in <bdi dir="ltr"> for CHK-09 FA: ${msgEl.innerHTML}`);
        }
      }
    }
  }

  // D) Strict > 5.00 KPI boundary at exact S_t = 5.00 under EN_GB (must NOT look like PASS!)
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('stdModeSelect').dispatchEvent('change');
  const baseTmax = rt.api.computeFunicular(rt.api.validateAndReadInputs().s).Tmax;
  const exact5Mbl = (5.0 * baseTmax).toFixed(6);
  rt.$('inMBL').value = exact5Mbl;
  rt.$('inMBL').dispatchEvent('input');
  const vEq5 = rt.api.validateAndReadInputs();
  const rEq5 = rt.api.computeFunicular(vEq5.s);
  approx(rEq5.sfCable, 5.0, 1e-6, 'Boundary test S_t must be exactly 5.00');
  const chk03Eq5 = rt.api.evaluateValidation(vEq5.s, rEq5).find(c => c.id === 'CHK-03');
  assert.strictEqual(chk03Eq5.status, 'fail', 'Exact S_t = 5.00 MUST FAIL CHK-03 in EN_GB (GB 19402 §4.2.1 requires > 5.00)');
  const kpiSubEnGb = stripHtml(rt.$('kpiTensionSub').innerHTML);
  assert(kpiSubEnGb.includes('> 5.00'), `EN_GB KPI sub must display strict "> 5.00", got: "${kpiSubEnGb}"`);
  assert(rt.$('kpiTension').innerHTML.includes('var(--fail-fg)') || rt.$('kpiTensionSub').innerHTML.includes('var(--fail-fg)'),
    'Exact S_t = 5.00 FAIL in EN_GB must visually indicate non-compliance in KPI');

  // Switch to FA at exact S_t = 5.00 in EN_GB
  rt.api.applyLanguage('fa');
  const kpiSubFaGb = stripHtml(rt.$('kpiTensionSub').innerHTML);
  assert(kpiSubFaGb.includes('> 5.00') && kpiSubFaGb.includes('حداقل'), `FA EN_GB KPI sub must display strict "> 5.00" with حداقل, got: "${kpiSubFaGb}"`);

  // Switch to BS EN -> KPI sub must display ≥ 4.20 (and static HTML must also display ≥ 4.20)
  rt.api.applyLanguage('en');
  rt.$('stdModeSelect').value = 'EN';
  rt.$('stdModeSelect').dispatchEvent('change');
  const kpiSubEn = stripHtml(rt.$('kpiTensionSub').innerHTML);
  assert(kpiSubEn.includes('≥ 4.20'), `EN KPI sub must display "≥ 4.20", got: "${kpiSubEn}"`);
  const staticKpiSubM = html.match(/id="kpiTensionSub">([\s\S]*?)<\/div>/);
  assert(staticKpiSubM && stripHtml(staticKpiSubM[1]).includes('≥ 4.20'), `Static HTML #kpiTensionSub must display "≥ 4.20", got: ${staticKpiSubM ? staticKpiSubM[1] : 'missing'}`);

  // Also check autoOptimizeT0 infeasible feedback in EN_GB never emits malformed "(< > 5.00)"
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('inMu').value = '0.08';
  rt.$('inMBL').value = '180';
  rt.$('stdModeSelect').dispatchEvent('change');
  rt.api.autoOptimizeT0();
  assert(!rt.$('autoT0Feedback').textContent.includes('< >'), `Malformed "< >" operator in autoT0Feedback: ${rt.$('autoT0Feedback').textContent}`);

  // E) Zero stale 10/10 or 8 CHECKS counts in static HTML; derived from true model check count (11/11)
  assert(!html.includes('PASS [10 / 10]'), 'Stale static PASS [10 / 10] must be removed');
  assert(!html.includes('id="navComplianceCount">10/10<'), 'Stale static navComplianceCount 10/10 must be removed');
  assert(!html.includes('id="csTotalVal">10<'), 'Stale static csTotalVal 10 must be removed');
  assert(!html.includes('id="csPassVal">10<'), 'Stale static csPassVal 10 must be removed');
  assert(!html.includes('8 CHECKS'), 'Stale 8 CHECKS comment must be removed');

  assert(html.includes('PASS [12 / 12]'), 'Static HTML must show PASS [12 / 12]');
  assert(html.includes('id="navComplianceCount">12/12<'), 'Static HTML must show navComplianceCount 12/12');
  assert(html.includes('id="csTotalVal">12<'), 'Static HTML must show csTotalVal 12');
  assert(html.includes('id="csPassVal">12<'), 'Static HTML must show csPassVal 12');

  // Model exposes CHECK_IDS / getActiveCheckCount and renderInvalidUI uses it (no hardcoded 10 : 11)
  assert(Array.isArray(rt.api.CHECK_IDS) && rt.api.CHECK_IDS.length === 12, 'Model must expose 12-item CHECK_IDS');
  assert.strictEqual(rt.api.getActiveCheckCount(false, false), 12, 'Closed + Unsheltered active check count must be 12');
  assert.strictEqual(rt.api.getActiveCheckCount(true, false), 11, 'Open + Unsheltered active check count must be 11');
  assert.strictEqual(rt.api.getActiveCheckCount(false, true), 11, 'Closed + Sheltered active check count must be 11');
  assert.strictEqual(rt.api.getActiveCheckCount(true, true), 10, 'Open + Sheltered active check count must be 10');
  const invFnSrc = html.slice(html.indexOf('function renderInvalidUI('), html.indexOf('function getRopeStdRef('));
  assert(!/\?\s*10\s*:\s*11\b/.test(invFnSrc), 'renderInvalidUI must derive active check count from model, not hardcode 10 : 11');

  // Verify CHECK_IDS aligns 1-to-1 with evaluateValidation output
  const sChk = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const actualIds = eng.evaluateValidation(sChk, eng.computeFunicular(sChk)).map(c => c.id);
  assert.deepStrictEqual(actualIds, rt.api.CHECK_IDS, 'CHECK_IDS must match evaluateValidation IDs 1-to-1');
});

// 27. Phase 7: Single-Source Engineering Constants (DESIGN_STD / ENV_STD / ROPE_STD), Separated UI Constants & Lean Model findOptimalT0
check('27. Single-source engineering constants across UI/charts/I18N/dossier/optimizer + lean findOptimalT0 exact equivalence', () => {
  const rt = createDashboardRuntime();

  // A) Model exposes DESIGN_STD, findOptimalT0 & ready derived fields on computeFunicular output
  assert(rt.api.DESIGN_STD && typeof rt.api.DESIGN_STD === 'object', 'Model must expose DESIGN_STD single-source registry');
  assert.strictEqual(rt.api.DESIGN_STD.IEC_MAX_KW, eng.IEC_MOTORS[eng.IEC_MOTORS.length - 1], 'DESIGN_STD.IEC_MAX_KW must derive from IEC_MOTORS');
  assert.strictEqual(typeof rt.api.findOptimalT0, 'function', 'Model must expose pure findOptimalT0(s)');

  const sEn = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const sGb = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12);
  const rEn = rt.api.computeFunicular(sEn);
  const rGb = rt.api.computeFunicular(sGb);
  assert.strictEqual(rEn.maxIEC, 630, 'r.maxIEC must expose IEC max');
  assert.strictEqual(rEn.TtripClause, 'EN 13796-1 §10.1(a)', 'r.TtripClause EN');
  assert.strictEqual(rGb.TtripClause, 'GB 19402 §8.6.2 & §4.2.4', 'r.TtripClause EN_GB');
  assert(rEn.windClauseFull && rEn.windClauseFull.includes('1.2') && rEn.windClauseFull.includes('1.3'), 'r.windClauseFull exposed from ENV_STD');
  approx(rEn.snowPressureKnM2, 0.20, 1e-12, 'r.snowPressureKnM2 exposed from ENV_STD');

  // Lightweight tensionOnly mode skips profile/RMS yet produces bit-for-bit identical tension/Euler/SF/Ttrip values
  for (const sTest of [sEn, sGb, Object.assign({}, sGb, { iceEnabled: true, snowEnabled: true })]) {
    const full = rt.api.computeFunicular(sTest);
    const light = rt.api.computeFunicular(sTest, { tensionOnly: true });
    assert.strictEqual(light.profile, null, 'tensionOnly mode must skip profile array');
    for (const k of ['Tmax', 'Tmin', 'TminCar', 'TmaxCar', 'sfCable', 'hasSlack', 'hasCarSlack', 'muErfNorm', 'muErfEmerg', 'muZulNorm', 'muZulEmerg', 'Ttrip']) {
      if (typeof full[k] === 'number') approx(light[k], full[k], 1e-12, `tensionOnly.${k}`);
      else assert.strictEqual(light[k], full[k], `tensionOnly.${k}`);
    }
  }

  // B) Zero duplicated engineering constants outside model layer (I18N, UI renderers, charts, dossier, optimizer, config loaders)
  const i18nEndIdx = code.indexOf('/* ==I18N_END== */') > -1 ? code.indexOf('/* ==I18N_END== */') : code.indexOf('let currentLang =');
  const i18nRawBlock = code.slice(code.indexOf('const I18N = {'), i18nEndIdx);
  const i18nLiteralPart = i18nRawBlock.slice(0, i18nRawBlock.indexOf('Object.assign(I18N.fa') > -1 ? i18nRawBlock.indexOf('Object.assign(I18N.fa') : i18nRawBlock.length);
  assert(!/\b630\b/.test(i18nLiteralPart), 'I18N literals must NOT hardcode IEC max 630');
  assert(!/0\.25 kN\/m²|0\.20 kN\/m²|0\.5 m²/.test(i18nLiteralPart), 'I18N literals must NOT hardcode ENV_STD wind/snow numbers');
  assert(!/> 5\.0|≥ 80|≥ 0\.50 m\/s²|≤ 12\.0 m\/s/.test(i18nLiteralPart), 'I18N literals must NOT hardcode stdBasisNote limits');

  const uiRenderSrc = code.slice(code.indexOf('function syncRopeCoreUI('), code.indexOf('function setupCanvas('));
  assert(!/\b630\b/.test(uiRenderSrc), 'UI renderers (syncRopeCoreUI..renderTab6) must NOT hardcode 630');
  assert(!/0\.20 kN\/m²/.test(uiRenderSrc), 'UI renderers must NOT hardcode 0.20 kN/m²');
  assert(!/c_f=1\.2|c_f=1\.3/.test(uiRenderSrc), 'UI renderers (renderTab1/renderTab6) must NOT hardcode windClause c_f=1.2/1.3');
  assert(!/6×36|1960 MPa/.test(uiRenderSrc), 'syncRopeCoreUI must NOT hardcode 6×36 or 1960 MPa');
  assert(!/\b150\b/.test(uiRenderSrc), 'syncPaxMaxFromCap / UI renderers must NOT hardcode cap max 150');

  const chartsSrc = code.slice(code.indexOf('function drawCharts('), code.indexOf('function updateSideGeometry('));
  assert(!/GB 19402 §8\.6\.2|EN 13796-1 §10\.1/.test(chartsSrc), 'drawCharts must consume r.TtripClause instead of duplicating clause selection');
  assert(!/\* 1\.15\b|\* 1\.25\b/.test(chartsSrc), 'drawCharts must use named UI_CHART_DISPLAY headroom constants, not raw 1.15/1.25');
  assert(code.includes('const UI_CHART_DISPLAY ='), 'Display-only chart settings must be explicitly separated into UI_CHART_DISPLAY');

  const optUiSrc = code.slice(code.indexOf('function autoOptimizeT0('), code.indexOf('function setPlayPauseIcon('));
  assert(!/\b(0\.67|0\.80|4\.20|5\.001|1\.15|0\.90)\b/.test(optUiSrc), 'autoOptimizeT0 UI wrapper must NOT duplicate Euler/SF/margin constants');
  assert(!/\b300\b/.test(optUiSrc), 'autoOptimizeT0 UI wrapper must NOT hardcode 300 kN search upper bound');

  const dossierEnvSrc = code.slice(code.indexOf('function buildEnvDossierSummary('), code.indexOf('const EQ = {'));
  assert(!/≥ 2\.00|0\.5 m × 0\.4 kN\/m³|0\.20 kN\/m²/.test(dossierEnvSrc), 'buildEnvDossierSummary must consume ENV_STD instead of hardcoding 2.00 / 0.5 / 0.4 / 0.20');

  const presetLoadSrc = code.slice(code.indexOf('function applyPreset('), code.indexOf('function autoOptimizeT0('))
    + code.slice(code.indexOf('function validateLoadedConfigPayload('), code.indexOf('function setSimView('));
  assert(!/\b(1\.435|1\.60|10\.0|150)\b/.test(presetLoadSrc), 'applyPreset / JSON validator / loader must use DESIGN_STD defaults/bounds instead of hardcoding 1.435/1.60/10.0/150');

  // Verify hydrated I18N runtime values remain intact in both FA and EN
  rt.api.applyLanguage('en');
  assert(rt.$('hintRoofArea').textContent.includes('0.5 m × 0.4 kN/m³ = 0.20 kN/m²'), 'Hydrated EN hintRoofArea preserved');
  rt.api.applyLanguage('fa');
  assert(rt.$('hintRoofArea').textContent.includes('0.5 m × 0.4 kN/m³ = 0.20 kN/m²'), 'Hydrated FA hintRoofArea preserved');
  rt.api.applyLanguage('en');

  // C) Exact mathematical equivalence of fast binary-search findOptimalT0(s) vs full Design-Envelope brute-force 5..300 sweep (F-17)
  const bruteForceT0 = sIn => {
    const D = rt.api.DESIGN_STD;
    const baseDefs = [
      { key: 'asym', up: sIn.cap, dn: 0, sp: 'both' },
      { key: 'asym_down', up: 0, dn: sIn.cap, sp: 'both' },
      { key: 'sym', up: sIn.cap, dn: sIn.cap, sp: 'both' },
      { key: 'sym_empty', up: 0, dn: 0, sp: 'both' }
    ];
    const snowDefs = sIn.snowEnabled ? [
      { key: 'asym_up_snow1', up: sIn.cap, dn: 0, sp: 'car1' },
      { key: 'asym_down_snow2', up: 0, dn: sIn.cap, sp: 'car2' },
      { key: 'sym_full_snow1', up: sIn.cap, dn: sIn.cap, sp: 'car1' },
      { key: 'sym_full_snow2', up: sIn.cap, dn: sIn.cap, sp: 'car2' },
      { key: 'sym_empty_snow1', up: 0, dn: 0, sp: 'car1' },
      { key: 'sym_empty_snow2', up: 0, dn: 0, sp: 'car2' }
    ] : [];
    const defs = baseDefs.concat(snowDefs);
    let foundT0 = null, eulerOnlyT0 = null, eulerOnlySf = null;
    for (let cand = D.T0_OPT.MIN_KN; cand <= D.T0_OPT.MAX_KN; cand += D.T0_OPT.STEP_KN) {
      let etOk = true, sfOk = true, spliceOk = true, minSf = Infinity;
      for (const df of defs) {
        const tr = rt.api.computeFunicular(
          Object.assign({}, sIn, { ropeLoop: 'closed', T0: cand, loadMode: df.key, paxUp: df.up, paxDown: df.dn }),
          { snowPattern: sIn.snowEnabled ? df.sp : 'none' }
        );
        if (tr.sfCable < minSf) minSf = tr.sfCable;
        const cEt = !tr.hasSlack
          && !tr.hasCarSlack
          && tr.TminCar >= tr.Ttrip * D.T0_OPT.TRIP_MARGIN
          && tr.muErfNorm <= tr.muZulNorm * D.T0_OPT.EULER_MARGIN
          && tr.muErfEmerg <= tr.muZulEmerg * D.T0_OPT.EULER_MARGIN;
        if (!cEt) etOk = false;
        const cSf = sIn.stdMode === 'EN_GB'
          ? (tr.sfCable > D.SF_CABLE.GB_STRICT_MIN + 1e-12)
          : (tr.sfCable >= D.SF_CABLE.EN_MIN - 1e-12);
        if (!cSf) sfOk = false;
        if (tr.overSplice) spliceOk = false;
      }
      if (etOk && eulerOnlyT0 === null) { eulerOnlyT0 = cand; eulerOnlySf = minSf; }
      if (etOk && sfOk && spliceOk) { foundT0 = cand; break; }
    }
    return { foundT0, eulerOnlyT0, eulerOnlySf };
  };

  const optSuite = [
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12),
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12),
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { iceEnabled: true }),
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { iceEnabled: true, snowEnabled: true }),
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { mu: 0.16, wrap: 180 }),
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.mountain12, { iceEnabled: true, mu: 0.16, wrap: 180 }),
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10),
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.boundary),
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'custom', paxUp: 0, paxDown: 12, mu: 0.14 }),
    // Infeasible (Euler requires T0 where SF fails)
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { mu: 0.12, wrap: 180, mbl: 240 }),
    // Infeasible (Euler fails even at 300 kN)
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.mountain12, { iceEnabled: true, mu: 0.05, wrap: 180, mbl: 200 })
  ];

  for (let idx = 0; idx < optSuite.length; idx++) {
    const sCase = optSuite[idx];
    const exp = bruteForceT0(sCase);
    const got = rt.api.findOptimalT0(sCase);
    assert.strictEqual(got.foundT0, exp.foundT0, `findOptimalT0 case #${idx}: foundT0 mismatch`);
    assert.strictEqual(got.eulerOnlyT0, exp.eulerOnlyT0, `findOptimalT0 case #${idx}: eulerOnlyT0 mismatch`);
    if (exp.eulerOnlySf !== null) approx(got.eulerOnlySf, exp.eulerOnlySf, 1e-12, `findOptimalT0 case #${idx}: eulerOnlySf`);
    assert(got.evalCount <= 12, `findOptimalT0 case #${idx} must be lightweight (<= 12 evals), got ${got.evalCount}`);
  }

  // D) Live UI autoOptimizeT0() end-to-end: feasible (boundary & Ice ON) + infeasible preserves previous T0
  rt.api.applyLanguage('en');
  rt.api.applyPreset('boundary');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('stdModeSelect').dispatchEvent('change');
  rt.api.autoOptimizeT0();
  const optBoundVal = Number(rt.$('inT0').value);
  assert(optBoundVal >= 5 && optBoundVal <= 300, `boundary EN_GB optimal T0 in range, got ${optBoundVal}`);
  assert(rt.$('autoT0Feedback').textContent.includes(`T₀ = ${optBoundVal} kN`), 'Feedback reports optimal T0');

  // Ice ON feasible optimization
  rt.api.applyPreset('urban12');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('inIceEnabled').checked = true;
  rt.$('inIceEnabled').dispatchEvent('change');
  rt.api.autoOptimizeT0();
  const optIceVal = Number(rt.$('inT0').value);
  assert.strictEqual(optIceVal, bruteForceT0(rt.api.validateAndReadInputs().s).foundT0, 'Live UI Ice ON T0 matches brute force');

  // Infeasible optimization preserves previous T0 untouched
  rt.api.applyPreset('mountain12');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('inMu').value = '0.05';
  rt.$('inWrap').value = '180';
  rt.$('inMBL').value = '200';
  rt.$('inT0').value = '45';
  rt.$('inMu').dispatchEvent('input');
  rt.api.autoOptimizeT0();
  assert.strictEqual(String(rt.$('inT0').value), '45', 'Infeasible autoOptimizeT0 must preserve previous T0=45');
  assert(rt.$('autoT0Feedback').textContent.includes('No feasible T₀ found in 5–300 kN'), 'Infeasible message uses model range bounds');
});

// 28. Phase 8: Check Selection by Stable ID (Resilient to Reordering & Inserted Checks)
check('28. Phase 8: Tab 02 & all views select checks strictly by stable ID (invariant under reordering & extra check insertion)', () => {
  // Static check: zero array-index lookups like checks[0], checks[2] anywhere in script
  assert(!/\bchecks\[\d+\]/.test(code), 'Code must NOT select compliance checks by numeric array index (checks[i])');

  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const s = rt.api.validateAndReadInputs().s;
  const r = rt.api.computeFunicular(s);
  const origChecks = rt.api.evaluateValidation(s, r);

  // Capture reference Table 2-2 HTML with normal order
  rt.api.renderTab2(s, r, origChecks, false);
  const refHtmlEn = rt.$('tab2ChecksBody').innerHTML;

  // Verify exact expected 6-row order: CHK-03, CHK-01, CHK-02, CHK-04, CHK-05, CHK-06
  const expectedNamesEn = ['CHK-03', 'CHK-01', 'CHK-02', 'CHK-04', 'CHK-05', 'CHK-06'].map(
    id => origChecks.find(c => c.id === id).name
  );
  let lastPos = -1;
  for (const nm of expectedNamesEn) {
    const pos = refHtmlEn.indexOf(nm);
    assert(pos > lastPos, `Table 2-2 must display "${nm}" in exact canonical order`);
    lastPos = pos;
  }

  // Mutation A: Prepend an experimental dummy check at index 0 -> must NOT appear in Table 2-2 or shift rows!
  const dummyCheck = {
    id: 'CHK-00',
    status: 'fail',
    name: 'EXPERIMENTAL_DUMMY_CHECK',
    actual: '999',
    limit: '0',
    util: 999,
    desc: 'Experimental check injected at index 0',
    clause: 'TEST §0.0',
    inlineAlerts: []
  };
  rt.api.renderTab2(s, r, [dummyCheck, ...origChecks], false);
  const prependedHtml = rt.$('tab2ChecksBody').innerHTML;
  assert(!prependedHtml.includes('EXPERIMENTAL_DUMMY_CHECK'), 'Inserted dummy check at index 0 must NOT leak into Table 2-2');
  assert.strictEqual(prependedHtml, refHtmlEn, 'Table 2-2 HTML must stay identical when an extra check is prepended');

  // Mutation B: Reverse the entire checks array -> must still render exact same 6 rope checks in exact canonical order!
  rt.api.renderTab2(s, r, origChecks.slice().reverse(), false);
  const reversedHtml = rt.$('tab2ChecksBody').innerHTML;
  assert.strictEqual(reversedHtml, refHtmlEn, 'Table 2-2 HTML must stay identical when checks array order is reversed');

  // Mutation C: Same resilience in Persian (FA)
  rt.api.applyLanguage('fa');
  const origChecksFa = rt.api.evaluateValidation(s, r);
  rt.api.renderTab2(s, r, origChecksFa, true);
  const refHtmlFa = rt.$('tab2ChecksBody').innerHTML;
  rt.api.renderTab2(s, r, [dummyCheck, ...origChecksFa.slice().reverse()], true);
  assert.strictEqual(rt.$('tab2ChecksBody').innerHTML, refHtmlFa, 'FA Table 2-2 HTML must stay identical under prepend + reverse');
});

// 29. Phase 9: User-Driven Auto-Optimize T0, Open Loop + Ice + Snow + EN_GB, Print Dossier, inAlpha Sync & simScrubber
check('29. Phase 9: Full user-driven Auto-Optimize T0, Open Loop + Ice + Snow + EN_GB, triggerPrint, inAlpha sync & simScrubber', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');

  // A) Full user-driven Auto-Optimize T0 flow via #btnAutoT0 & #btnSlackAutoT0 button clicks
  rt.api.applyPreset('urban12');
  rt.$('inT0').value = '0';
  rt.$('inT0').dispatchEvent('input');
  rt.$('btnAutoT0').click();
  assert.strictEqual(Number(rt.$('inT0').value), 9, '#btnAutoT0 click must update inT0 to optimal 9 kN');
  assert.strictEqual(rt.$('presetSelect').value, 'custom', 'Auto-Optimize T0 marks preset custom');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]');
  assert(rt.$('autoT0Feedback').textContent.includes('T₀ = 9 kN'));

  // Click #btnSlackAutoT0 on low-pretension boundary scenario in EN_GB + Ice ON
  rt.api.applyPreset('boundary');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('stdModeSelect').dispatchEvent('change');
  rt.$('inIceEnabled').checked = true;
  rt.$('inIceEnabled').dispatchEvent('change');
  rt.$('inT0').value = '5';
  rt.$('inT0').dispatchEvent('input');
  rt.$('btnSlackAutoT0').click();
  const optIceBound = Number(rt.$('inT0').value);
  assert(optIceBound >= 5 && optIceBound <= 300 && rt.$('autoT0Feedback').textContent.includes(`T₀ = ${optIceBound} kN`),
    `#btnSlackAutoT0 on boundary EN_GB+Ice failed: T0=${optIceBound}, fb=${rt.$('autoT0Feedback').textContent}`);

  // Infeasible user click preserves previous T0 and gives bilingual reason (EN & FA)
  rt.$('inMu').value = '0.05';
  rt.$('inWrap').value = '180';
  rt.$('inMBL').value = '200';
  rt.$('inT0').value = '33';
  rt.$('inMu').dispatchEvent('input');
  rt.$('btnAutoT0').click();
  assert.strictEqual(String(rt.$('inT0').value), '33', 'Infeasible click preserves T0=33');
  assert(rt.$('autoT0Feedback').textContent.includes('kept current T₀ = 33 kN'));
  rt.api.applyLanguage('fa');
  rt.$('btnAutoT0').click();
  assert(rt.$('autoT0Feedback').textContent.includes('T₀ = 33 kN حفظ شد'), rt.$('autoT0Feedback').textContent);
  rt.api.applyLanguage('en');

  // B) Combined Open Loop + Rope Ice + Roof Snow + EN_GB analytical & UI verification
  rt.api.applyPreset('urban12');
  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('inRopeLoop').value = 'open';
  rt.$('inIceEnabled').checked = true;
  rt.$('inSnowEnabled').checked = true;
  rt.$('inRoofArea').value = '12.0';
  rt.$('inRopeLoop').dispatchEvent('change');

  const vComb = rt.api.validateAndReadInputs();
  assert.strictEqual(vComb.valid, true, 'Open Loop + Ice + Snow + EN_GB must be valid input');
  assert.strictEqual(vComb.s.T0, 0);
  assert.strictEqual(vComb.s.Dret, null);
  const rComb = rt.api.computeFunicular(vComb.s);
  const cComb = rt.api.evaluateValidation(vComb.s, rComb);
  const sumComb = rt.api.summarizeChecks(cComb);

  // Analytical checks: roof snow mass = 0.20*1000*12 / 9.81, excluded from Mrest; cf = 1.3 (GB); C1 governs overturning
  const expSnowMass = (0.20 * 1000 * 12.0) / 9.81;
  approx(rComb.mSnow, expSnowMass, 1e-9, 'Open+Ice+Snow mSnow');
  approx(rComb.mFull, 2800 + expSnowMass + 12 * 75, 1e-9, 'Open+Ice+Snow mFull includes snow');
  const sinA = 120 / 450, cosA = Math.sqrt(1 - sinA * sinA);
  approx(rComb.Mrest, 2800 * 9.81 * cosA * (1.435 / 2), 1e-6, 'Mrest excludes roof snow');
  approx(rComb.cf, 1.3, 1e-12, 'EN_GB cf = 1.3');
  assert.strictEqual(rComb.envCombos.active, true);
  assert.strictEqual(rComb.envCombos.governing.wind, 'C1', 'C1 (100% wind) governs overturning');
  assert.strictEqual(cComb.find(c => c.id === 'CHK-02').status, 'na', 'CHK-02 is N/A in Open Loop');
  assert.strictEqual(sumComb.nActive, 11, '11 active checks in Open Loop (unsheltered)');
  assert.strictEqual(rt.$('csTotalVal').textContent, '11');
  assert.strictEqual(rt.$('topReturnAssembly').style.display, 'none');
  assert.strictEqual(rt.$('sideRetSheave').style.display, 'none');
  assert(rt.$('dossierEnvNotesBody').innerHTML.includes('Rope Ice Active') && rt.$('dossierEnvNotesBody').innerHTML.includes('Carriage Roof Snow Active'));
  assert(!/\bNaN\b|\bInfinity\b/.test(rt.$('calcSheetBody').innerHTML + rt.$('validationTableBody').innerHTML + rt.$('tab3ScenarioBody').innerHTML));

  // Save & Reload JSON round-trip of Open Loop + Ice + Snow + EN_GB
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const combJson = rt.getLastBlobText();
  assert(combJson, 'Save JSON must succeed for Open Loop + Ice + Snow + EN_GB');
  rt.api.applyPreset('short10');
  const loadComb = rt.api.applyLoadedConfig(combJson);
  assert.strictEqual(loadComb.ok, true, 'Reload JSON must succeed for Open Loop + Ice + Snow + EN_GB');
  assert.strictEqual(rt.$('inRopeLoop').value, 'open');
  assert.strictEqual(rt.$('stdModeSelect').value, 'EN_GB');
  assert.strictEqual(rt.$('inIceEnabled').checked, true);
  assert.strictEqual(rt.$('inSnowEnabled').checked, true);
  assert.strictEqual(String(rt.$('inRoofArea').value), '12');

  // C) Print path: valid click from Dark Theme switches temporarily to Light, populates Dossier, restores Dark; invalid blocks print
  rt.api.applyPreset('urban12');
  rt.doc.documentElement.setAttribute('data-theme', 'dark');
  rt.resetPrintStats();
  rt.resetAlert();
  rt.$('btnPrint').click();
  const pOk = rt.getPrintStats();
  assert.strictEqual(pOk.count, 1, '#btnPrint must call window.print() once when valid');
  assert.strictEqual(pOk.lastTheme, 'light', 'Theme during window.print() must be light');
  assert.strictEqual(rt.doc.documentElement.getAttribute('data-theme'), 'dark', 'Theme must restore to dark after print');
  assert(rt.$('calcSheetBody').innerHTML.includes('Track Slope Angle'), 'Dossier calculation sheet populated');
  assert(rt.$('dossierChecksBody').innerHTML.includes('CHK-11'), 'Dossier compliance mirror populated');

  // Invalid inputs block #btnPrintDossier and show non-blocking in-app notice (never window.alert)
  rt.$('inV').value = '999';
  rt.$('inV').dispatchEvent('input');
  rt.$('btnPrintDossier').click();
  assert.strictEqual(rt.getPrintStats().count, 1, 'Invalid inputs must block window.print()');
  assert.strictEqual(rt.getLastAlert(), null, 'Invalid print must NOT invoke blocking window.alert()');
  assert(rt.$('globalNoticeMsg').textContent.toLowerCase().includes('invalid') && rt.$('globalNoticeBanner').classList.contains('visible'),
    'Invalid print attempt shows non-blocking in-app global notice');
  rt.doc.documentElement.setAttribute('data-theme', 'light');

  // D) inAlpha -> inH sync & simScrubber live update
  rt.api.applyPreset('urban12');
  rt.$('inAlpha').value = '30.00';
  rt.$('inAlpha').dispatchEvent('input');
  approx(Number(rt.$('inH').value), 225.0, 0.2, 'inAlpha=30 deg on L=450 syncs inH to 225 m');

  rt.api.applyPreset('urban12');
  rt.$('simScrubber').value = '500';
  rt.$('simScrubber').dispatchEvent('input');
  approx(rt.api.anim.progress, 0.5, 1e-12, 'simScrubber=500 sets anim.progress=0.5');
  assert(rt.$('simHudPos').textContent.includes('50.0%'), rt.$('simHudPos').textContent);
});

// 30. Phase 10: Pure Language-Free, HTML-Free Model vs Dedicated View Formatters
check('30. Phase 10: Pure model runs without currentLang/DOM, emits zero HTML/FA text & view formatters hold zero engineering constants', () => {
  // A) Pure model block must execute standalone WITHOUT currentLang, I18N, document, or window!
  const mPureStart = code.indexOf('/* ==PURE_MODEL_START== */');
  const mPureEnd = code.indexOf('/* ==PURE_MODEL_END== */');
  assert(mPureStart > 0 && mPureEnd > mPureStart, 'Pure model boundary markers must exist');
  const pureModelSrc = code.slice(mPureStart, mPureEnd);

  // Pure model source itself must NOT reference currentLang, I18N, document, or window
  assert(!/\b(currentLang|I18N|document|window)\b/.test(pureModelSrc),
    'Pure model layer must NOT reference currentLang, I18N, document, or window');
  // Pure model source must NOT build HTML tags (<bdi>, <span, <strong>)
  assert(!/<(bdi|span|strong|div|tr|td)\b/i.test(pureModelSrc),
    'Pure model layer must NOT construct HTML markup');

  const pureMod = new Function(`
    ${pureModelSrc}
    return {
      G, IEC_MOTORS, CHECK_IDS, TAB2_ROPE_CHECK_IDS, DESIGN_STD, ENV_STD, ROPE_STD, ROPE_CATALOG, PRESETS,
      INPUT_NUMERIC_SPECS, SELECT_OPTION_SPECS,
      getActiveCheckCount, selectChecksById, computeRopeIceLoad, computeStandardRopeProps, classifyRopeProps,
      computeFunicular, findOptimalT0, evaluateChecksModel, summarizeChecks,
      evaluateCustomPaxModel, computeAllLoadScenariosModel, validateInputsModel, validateConfigDataModel
    };
  `)();

  // Execute pure model across normal, WARN, FAIL, EN_GB, Open Loop, Ice & Snow -> ZERO HTML & ZERO Persian text!
  const pureScenarios = [
    Object.assign({ stdMode: 'EN' }, pureMod.PRESETS.urban12),
    Object.assign({ stdMode: 'EN_GB' }, pureMod.PRESETS.urban12, { abEmerg: 1.75, H: 260, iceEnabled: true, snowEnabled: true }),
    Object.assign({ stdMode: 'EN_GB' }, pureMod.PRESETS.boundary, { ropeLoop: 'open', Dbull: 1200, v: 15, abEmerg: 2.2, H: 340, mbl: 180 })
  ];
  for (const sc of pureScenarios) {
    const r = pureMod.computeFunicular(sc);
    const chks = pureMod.evaluateChecksModel(sc, r);
    assert.strictEqual(chks.length, 12, 'Pure evaluateChecksModel returns 12 structured checks');
    const serialized = JSON.stringify(chks);
    assert(!/<[a-z/][^>]*>/i.test(serialized), `Pure model checks must emit zero HTML tags: ${serialized.slice(0, 200)}`);
    assert(!/[\u0600-\u06FF]/.test(serialized), `Pure model checks must emit zero Persian text: ${serialized.slice(0, 200)}`);
    assert(chks.every(c => c.id && c.status && c.clause && c.metrics && Array.isArray(c.alerts)),
      'Every pure check must carry id, status, clause, metrics, and alerts array');
  }

  // Pure custom pax & pure config validation return structured codes only (no localized prose)
  const cpEmpty = pureMod.evaluateCustomPaxModel({ up: '', down: '0' }, 12);
  assert.strictEqual(cpEmpty.valid, false);
  assert.strictEqual(cpEmpty.reasonCode, 'empty');
  assert.strictEqual(cpEmpty.reason, undefined, 'Pure custom pax must not embed localized reason string');

  const cfgBad = pureMod.validateConfigDataModel({ inputs: { Nmotor: 1500, L: 99999 } }, 'EN');
  assert.strictEqual(cfgBad.ok, false);
  assert(Array.isArray(cfgBad.issues) && cfgBad.issues.length >= 2, 'Pure config validator returns structured issues');
  assert(!/[\u0600-\u06FF]/.test(JSON.stringify(cfgBad.issues)), 'Pure config issues must not contain localized FA text');

  // B) View formatters must NOT re-declare engineering constants and must respect explicit lang argument independently of currentLang
  const fmtStart = code.indexOf('/* ==VIEW_FORMATTERS_START== */');
  const fmtEnd = code.indexOf('/* ==VIEW_FORMATTERS_END== */');
  assert(fmtStart > 0 && fmtEnd > fmtStart, 'View formatter boundary markers must exist');
  const fmtSrc = code.slice(fmtStart, fmtEnd);
  assert(!/\b(4\.20|5\.00|20\.0|0\.67|0\.80|0\.05|14\.0|12\.0|0\.15|0\.40|0\.50|1\.50|630|0\.20)\b/.test(fmtSrc),
    'View formatters must NOT hardcode engineering thresholds (must read from model metrics/constants)');

  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  const sTest = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { abEmerg: 1.75, H: 260 });
  const rTest = rt.api.computeFunicular(sTest);
  const pureChks = rt.api.evaluateChecksModel(sTest, rTest);
  const faView = pureChks.map(c => rt.api.formatCheckForView(c, 'fa'));
  const enView = pureChks.map(c => rt.api.formatCheckForView(c, 'en'));
  assert(faView.find(c => c.id === 'CHK-08').name.includes('شتاب'), 'Explicit lang="fa" formats Persian even while currentLang="en"');
  assert(!/[\u0600-\u06FF]/.test(JSON.stringify(enView)), 'Explicit lang="en" emits zero Persian characters');
  assert.strictEqual(faView.find(c => c.id === 'CHK-08').status, enView.find(c => c.id === 'CHK-08').status);
});

// 31. Phase 11: Clean Code, Explicit Units, Uniform Check Shape, State Hygiene, Single Boot Render & Non-Blocking Print
check('31. Phase 11: Clean code, explicit kN/kN·m units, uniform 12-check shape, appState/single boot render, no alert() & flexible DOM inline mount', () => {
  const rt = createDashboardRuntime();

  // 1) Organized appState + single initial boot render (no double startup renderUI)
  assert(rt.api.appState && typeof rt.api.appState === 'object', 'Organized appState object must exist');
  assert.strictEqual(rt.api.appState.renderCount, 1, `Startup must run renderUI exactly once, got ${rt.api.appState.renderCount}`);

  // Firing redundant change on a numeric input must NOT trigger a second renderUI
  const beforeNum = rt.api.appState.renderCount;
  rt.$('inEmptyMass').dispatchEvent('input');
  assert.strictEqual(rt.api.appState.renderCount, beforeNum + 1, 'Numeric input event triggers renderUI once');
  rt.$('inEmptyMass').dispatchEvent('change');
  assert.strictEqual(rt.api.appState.renderCount, beforeNum + 1, 'Numeric change event must NOT fire duplicate renderUI');

  // applyPreset must protect isApplyingPreset with try/finally
  const applyPresetSrc = code.slice(code.indexOf('function applyPreset('), code.indexOf('function autoOptimizeT0('));
  assert(/try\s*\{[\s\S]*finally\s*\{[\s\S]*isApplyingPreset\s*=\s*false/.test(applyPresetSrc),
    'applyPreset must guard isApplyingPreset inside try/finally');

  // 2) Explicit unit-suffixed fields on computeFunicular & ZERO / 1000 unit conversions outside pure model
  const s = Object.assign({ stdMode: 'EN' }, rt.api.PRESETS.urban12, { snowEnabled: true, iceEnabled: true });
  const r = rt.api.computeFunicular(s);
  approx(r.DbullM, s.Dbull / 1000, 1e-12, 'r.DbullM [m]');
  approx(r.FwKn, r.Fw / 1000, 1e-12, 'r.FwKn [kN]');
  approx(r.FwBaseKn, r.FwBase / 1000, 1e-12, 'r.FwBaseKn [kN]');
  approx(r.MrestKnm, r.Mrest / 1000, 1e-12, 'r.MrestKnm [kN·m]');
  approx(r.MotKnm, r.Mot / 1000, 1e-12, 'r.MotKnm [kN·m]');
  approx(r.MstatBullKnm, r.MstatBull / 1000, 1e-12, 'r.MstatBullKnm [kN·m]');
  approx(r.MdynServKnm, r.MdynServ / 1000, 1e-12, 'r.MdynServKnm [kN·m]');
  approx(r.MdynEmergKnm, r.MdynEmerg / 1000, 1e-12, 'r.MdynEmergKnm [kN·m]');
  approx(r.TbrakeServBullKnm, r.TbrakeServBull / 1000, 1e-12, 'r.TbrakeServBullKnm [kN·m]');
  approx(r.TbrakeEmergBullKnm, r.TbrakeEmergBull / 1000, 1e-12, 'r.TbrakeEmergBullKnm [kN·m]');
  approx(r.wSnowKn, r.wSnowN / 1000, 1e-12, 'r.wSnowKn [kN]');
  assert(r.units && r.units.FwKn === 'kN' && r.units.TbrakeEmergBullKnm === 'kN·m' && r.units.DbullM === 'm',
    'computeFunicular must expose structured r.units map');

  const outsidePureModel = code.slice(code.indexOf('/* ==PURE_MODEL_END== */'));
  assert(!/\/\s*1000\b/.test(outsidePureModel),
    'UI & formatters outside pure model must contain ZERO raw / 1000 unit conversions');

  // 3) Uniform object shape across ALL 12 checks (pure model & view-formatted)
  const pureChecks = rt.api.evaluateChecksModel(s, r);
  const viewChecks = rt.api.evaluateValidation(s, r, 'en');
  assert.strictEqual(pureChecks.length, 12);
  assert.strictEqual(viewChecks.length, 12);
  const expectedPureKeys = Object.keys(pureChecks[0]).sort().join(',');
  const expectedViewKeys = Object.keys(viewChecks[0]).sort().join(',');
  for (const pc of pureChecks) {
    assert.strictEqual(Object.keys(pc).sort().join(','), expectedPureKeys, `Uniform pure check shape failed for ${pc.id}`);
    assert(Array.isArray(pc.alerts), `Pure ${pc.id} must have alerts array`);
  }
  for (const vc of viewChecks) {
    assert.strictEqual(Object.keys(vc).sort().join(','), expectedViewKeys, `Uniform view check shape failed for ${vc.id}`);
    assert(Array.isArray(vc.inlineAlerts), `View ${vc.id} must have inlineAlerts array`);
    assert(Object.prototype.hasOwnProperty.call(vc, 'subLimits'), `View ${vc.id} must expose consistent subLimits property`);
  }

  // 4) Zero window.alert() anywhere in dashboard code; print invalid uses in-app notice
  assert(!/\balert\s*\(/.test(code), 'Dashboard must NOT use blocking window.alert()');

  // 5) Shared deduplicated helpers & clean named sentinels + dead code removed
  assert(code.includes('function mountFieldInlineMessages('), 'Shared mountFieldInlineMessages helper must exist');
  assert(code.includes('function syncOpenLoopLocks('), 'Shared syncOpenLoopLocks helper must exist');
  assert(code.includes('function syncRopeSpecsFromModel('), 'Shared syncRopeSpecsFromModel helper must exist');
  assert(code.includes('function integrateRmsSegment('), 'Shared integrateRmsSegment helper must exist');
  assert(code.includes('function computeKinematicProfile('), 'Extracted computeKinematicProfile helper must exist');
  assert(rt.api.DESIGN_STD.SENTINELS && rt.api.DESIGN_STD.SENTINELS.SLACK_MU_ERF === 9.99 && rt.api.DESIGN_STD.SENTINELS.ZERO_TENSION_SF === 99,
    'Named DESIGN_STD.SENTINELS must replace bare 9.99 / 99');
  assert(!code.includes('function readInputs('), 'Dead readInputs() must be removed');
  assert(!code.includes('const rtlFa ='), 'Dead rtlFa helper must be removed');
  assert(!code.includes('pMotFromMech:'), 'Dead EQ.pMotFromMech must be removed');
  assert(!code.includes('appSub:'), 'Dead I18N.*.appSub must be removed');
  assert(!code.includes('brakeStopProgress'), 'Dead anim.brakeStopProgress must be removed');
  assert(!html.includes('.prop-sym-legacy'), 'Dead .prop-sym-legacy CSS must be removed');
  assert(!code.includes('allowableCableMax'), 'Dead allowableCableMax must be removed');
  assert(!code.includes('ICE_DENSITY'), 'Dead ENV_STD.ICE_DENSITY must be removed');
  assert(!code.includes('Full 32-Key Round-Trip'), 'Stale 32-Key comment must be updated');

  const syncAlphaSrc = code.slice(code.indexOf('function syncHFromAlpha('), code.indexOf('function toggleCustomPaxFields('));
  assert(!/\b(0\.01|89\.99|2000)\b/.test(syncAlphaSrc), 'syncHFromAlpha must use DESIGN_STD constants instead of raw 0.01/89.99/2000');

  // 6) Flexible inline message DOM mounting: no hardcoded colspan="4", supports non-<tr> container fallback
  const mountSrc = code.slice(code.indexOf('function mountFieldInlineMessages('), code.indexOf('function renderInlineStdAlerts('));
  assert(!/setAttribute\(['"]colspan['"],\s*['"]4['"]\)/.test(mountSrc),
    'mountFieldInlineMessages must derive colspan dynamically, not hardcode "4"');

  // Verify dynamic colspan on table row & fallback <div> mount when input is outside a <tr>
  assert.strictEqual(typeof rt.api.mountFieldInlineMessages, 'function', 'mountFieldInlineMessages exposed');
  rt.$('inDbull').value = '1000';
  rt.$('inDbull').dispatchEvent('input');
  const rowEl = rt.$('stdMsgRow_inDbull');
  assert(rowEl, 'Table-hosted inline message row created');
  // Mock tr has 1 child td -> dynamic colspan must be '1' (not hardcoded '4')
  assert.strictEqual(rowEl.children[0].getAttribute('colspan'), '1', 'Dynamic colspan must match host <tr> column count');

  // Detach inDbull's parent from <tr> to simulate a non-table flex/div container -> still mounts cleanly without throwing!
  const dbEl = rt.$('inDbull');
  const origParent = dbEl.parentNode;
  const flexHost = rt.doc.createElement('div');
  flexHost.setAttribute('data-inline-host', '1');
  flexHost.appendChild(dbEl);
  rt.api.clearAllInlineStdAlerts();
  rt.api.mountFieldInlineMessages('inDbull', [{ severity: 'fail', html: '<b>test</b>', text: 'test' }], 'fail', () => 'Error: ');
  const divMsg = rt.$('stdMsgRow_inDbull');
  assert(divMsg && divMsg.tagName === 'DIV' && divMsg.classList.contains('std-msg-row'),
    'Non-table host must mount a <div class="std-msg-row"> cleanly');
  assert.strictEqual(dbEl.getAttribute('aria-describedby'), 'stdMsg_inDbull');
  rt.api.clearAllInlineStdAlerts();
  assert.strictEqual(rt.doc.querySelectorAll('.std-msg-row').length, 0, 'clearAllInlineStdAlerts cleans up div fallback too');
  origParent.appendChild(dbEl);
});

// 32. Phase 12: Direct Standalone Loading of Modular src/js/model.js & src/js/validation.js + Parity with Offline Bundle
check('32. Phase 12: Modular src/ files exist, model.js + validation.js run standalone from disk & match offline bundle bit-for-bit', () => {
  const required = [
    'src/template.html', 'src/styles.css', 'src/build_dashboard.py',
    'src/js/model.js', 'src/js/validation.js', 'src/js/i18n.js', 'src/js/formatters.js',
    'src/js/views.js', 'src/js/charts.js', 'src/js/simulator.js', 'src/js/controller.js'
  ];
  for (const rel of required) {
    assert(fs.existsSync(path.join(REPO_ROOT, rel)), `Missing modular source file: ${rel}`);
  }

  const modelSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/js/model.js'), 'utf8');
  const valSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/js/validation.js'), 'utf8');
  assert(!/\b(I18N|document|window)\b/.test(modelSrc), 'src/js/model.js must have zero DOM or I18N references');
  assert(!/\b(I18N|document|window)\b/.test(valSrc), 'src/js/validation.js must have zero DOM or I18N references');
  assert(!/<(bdi|span|strong|div|tr|td)\b/i.test(modelSrc + valSrc), 'model.js + validation.js must contain zero HTML markup');

  // Execute modular src/js/model.js + src/js/validation.js directly from disk (no HTML bundle needed!)
  const diskMod = new Function(`
    ${modelSrc}
    ${valSrc}
    return {
      PRESETS, DESIGN_STD, ENV_STD, ROPE_STD,
      computeFunicular, findOptimalT0, evaluateChecksModel, summarizeChecks,
      computeAllLoadScenariosModel, validateInputsModel, validateConfigDataModel
    };
  `)();

  const cases = [
    Object.assign({ stdMode: 'EN' }, diskMod.PRESETS.urban12),
    Object.assign({ stdMode: 'EN_GB' }, diskMod.PRESETS.mountain12, { iceEnabled: true, snowEnabled: true }),
    Object.assign({ stdMode: 'EN_GB' }, diskMod.PRESETS.short10, { ropeLoop: 'open', iceEnabled: true })
  ];
  for (const sc of cases) {
    const rDisk = diskMod.computeFunicular(sc);
    const rBundle = eng.computeFunicular(sc);
    for (const k of ['Tmax', 'Tmin', 'sfCable', 'muErfNorm', 'muErfEmerg', 'Pmotor', 'Prms', 'Ppeak', 'TbrakeEmergBullKnm', 'Sot']) {
      approx(rDisk[k], rBundle[k], 1e-12, `Standalone model.js vs bundle ${k}`);
    }
    const cDisk = diskMod.evaluateChecksModel(sc, rDisk).map(c => `${c.id}:${c.status}`);
    const cBundle = eng.evaluateChecksModel(sc, rBundle).map(c => `${c.id}:${c.status}`);
    assert.deepStrictEqual(cDisk, cBundle, 'Standalone model.js check statuses must match bundle exactly');
  }

  const badCfg = diskMod.validateConfigDataModel({ inputs: { Nmotor: 1500, wrap: 999 } }, 'EN');
  assert.strictEqual(badCfg.ok, false, 'Standalone validation.js rejects invalid select values');
});

// 33. Full Bidirectional Normal & Emergency Tension/Euler Envelope (BS EN 12930 §7.2.2(a),(b), §8.1, §8.2.1; GB 19402 §3.6.4.1)
check('33. Bidirectional normal service braking, reverse start/cruise, Open-Loop endpoints & gentle-slope emergSym envelope', () => {
  const symMu = (ten, wrapDeg) => {
    const hi = Math.max(ten.T1, ten.T2);
    const lo = Math.min(ten.T1, ten.T2);
    return lo <= 0.05 ? 9.99 : (1 / (wrapDeg * Math.PI / 180)) * Math.log(hi / lo);
  };
  // Independent first-principles tension helper (zero calls to r.getTensionsAt)
  const indepTen33 = (s, x, acc, m1, m2, dir) => {
    const g = 9.81;
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const isClosed = s.ropeLoop === 'closed';
    const fSh = isClosed ? (s.sheaveBearing === 'journal' ? 0.010 : 0.003) : 0;
    const T0N = isClosed ? s.T0 * 1000 : 0;
    const T0_1 = T0N * (1 + dir * fSh);
    const T0_2 = T0N * (1 - dir * fSh);
    const frac = x / s.L;
    const inAbt = frac >= 0.36 - 1e-12 && frac <= 0.64 + 1e-12;
    const frUse = inAbt ? Math.max(s.fr, s.wheelType === 'pneumatic' ? 0.025 : 0.020) : s.fr;
    const l1 = isClosed ? s.L : Math.max(0, s.L - x);
    const l2 = isClosed ? s.L : Math.max(0, x);
    const T1 = (T0_1 + m1 * g * (sinA + dir * frUse * cosA) + s.q * l1 * g * (sinA + dir * s.froller * cosA) + (m1 + s.q * l1) * acc) / 1000;
    const T2 = (T0_2 + m2 * g * (sinA - dir * frUse * cosA) + s.q * l2 * g * (sinA - dir * s.froller * cosA) - (m2 + s.q * l2) * acc) / 1000;
    return { T1, T2 };
  };
  const evalAll13Normal = (s) => {
    const mUp = s.emptyMass + (s.loadMode === 'custom' ? s.paxUp : s.cap) * s.paxMass;
    const mDown = s.emptyMass + (s.loadMode === 'custom' ? s.paxDown : (s.loadMode === 'sym' ? s.cap : 0)) * s.paxMass;
    const g = (x, acc, dir) => indepTen33(s, x, acc, mUp, mDown, dir);
    return [
      g(0, s.aStart, +1), g(s.L, s.aStart, +1),
      g(0, 0, +1), g(s.L * 0.5, 0, +1), g(s.L, 0, +1),
      g(0, -s.abServ, +1), g(s.L, -s.abServ, +1),
      g(0, -s.aStart, -1), g(s.L, -s.aStart, -1),
      g(0, 0, -1), g(s.L, 0, -1),
      g(0, s.abServ, -1), g(s.L, s.abServ, -1)
    ];
  };

  // A) Physically valid (abServ = 1.2 <= abEmerg = 1.2), mu = 0.20 (muZulNorm = 0.134, muZulEmerg = 0.160), T0 = 12
  // Reverse service braking requires mu_erf = 0.1571 > 0.1340 -> CHK-04 MUST FAIL
  const sA = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { mu: 0.20, T0: 12, abServ: 1.2, abEmerg: 1.2 });
  const rA = eng.computeFunicular(sA);
  const cA = eng.evaluateValidation(sA, rA, 'en');
  const normAllA = evalAll13Normal(sA);
  const expMuA = Math.max(...normAllA.map(p => symMu(p, sA.wrap)));
  approx(rA.muErfNorm, expMuA, 1e-12, 'Case A: muErfNorm must capture reverse service braking');
  assert(rA.muErfNorm > rA.muZulNorm, `Case A: ${rA.muErfNorm.toFixed(4)} must exceed 0.1340`);
  assert.strictEqual(cA.find(c => c.id === 'CHK-04').status, 'fail', 'Case A: CHK-04 must FAIL under normal service braking');
  assert.strictEqual(cA.find(c => c.id === 'CHK-05').status, 'pass', 'Case A: CHK-05 passes (0.1571 <= 0.1600)');

  // B1) Physically valid strong service braking (abServ = 1.8 <= abEmerg = 1.8), mu = 0.20 (limit = 0.134), T0 = 12
  const sB = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { mu: 0.20, T0: 12, abServ: 1.8, abEmerg: 1.8 });
  assert.strictEqual(eng.validateConfigDataModel({ inputs: sB }, 'EN').ok, true, 'Case B1: abServ=1.8 <= abEmerg=1.8 is valid');
  const rB = eng.computeFunicular(sB);
  const cB = eng.evaluateValidation(sB, rB, 'en');
  const normAllB = evalAll13Normal(sB);
  const expMuB = Math.max(...normAllB.map(p => symMu(p, sB.wrap)));
  const expTmaxB = Math.max(...normAllB.map(p => Math.max(p.T1, p.T2)));
  const expTminB = Math.min(...normAllB.map(p => Math.min(p.T1, p.T2)));
  approx(rB.muErfNorm, expMuB, 1e-12, 'Case B1: muErfNorm must equal rev_servDec (~0.228)');
  assert(rB.muErfNorm > 0.22 && rB.muErfNorm > rB.muZulNorm, `Case B1: muErfNorm=${rB.muErfNorm.toFixed(4)}`);
  approx(rB.Tmax, expTmaxB, 1e-12, 'Case B1: Tmax must include service braking peak (~31.8 kN)');
  approx(rB.Tmin, expTminB, 1e-12, 'Case B1: Tmin must include service braking trough (~15.5 kN)');
  approx(rB.sfCable, sB.mbl / expTmaxB, 1e-12, 'Case B1: sfCable must reflect true Tmax');
  assert.strictEqual(cB.find(c => c.id === 'CHK-04').status, 'fail', 'Case B1: CHK-04 must FAIL');

  // B2) Unphysical abServ = 1.8 > abEmerg = 1.0 MUST be rejected by input/JSON validator (F-18) AND fail headless CHK-08,
  //     while headless computeFunicular still reports true service-brake peak tensions without under-reporting
  const sBUnphys = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { mu: 0.20, T0: 12, abServ: 1.8, abEmerg: 1.0 });
  const valBUnphys = eng.validateConfigDataModel({ inputs: sBUnphys }, 'EN');
  assert.strictEqual(valBUnphys.ok, false, 'Case B2: unphysical abServ=1.8 > abEmerg=1.0 must be rejected by validator');
  assert(valBUnphys.issues.some(i => i.code === 'brakeDecelOrder'), 'Case B2: must report brakeDecelOrder');
  const rBUnphys = eng.computeFunicular(sBUnphys);
  const cBUnphys = eng.evaluateValidation(sBUnphys, rBUnphys, 'en');
  assert.strictEqual(cBUnphys.find(c => c.id === 'CHK-08').status, 'fail', 'Case B2: headless CHK-08 must FAIL on abServ > abEmerg');
  approx(rBUnphys.Tmax, expTmaxB, 1e-12, 'Case B2: headless computeFunicular still captures true Tmax (~31.8 kN)');
  const govRowB = rBUnphys.tensionRegimes.find(rg => rg.governing);
  assert(govRowB && govRowB.key === 'servBrake', `Case B2: Table 2-1 governing row must be servBrake, got ${govRowB && govRowB.key}`);

  // C) Physically normal (abServ = 0.8 < abEmerg = 1.0) + reverse load Custom 0/12 + high fr/froller
  // Reverse start (dir=-1, acc=-aStart) has +fr/+froller + aStart -> BOTH higher mu_erf (0.1661 > 0.134) AND higher Tmax (33.27 > 29.78 kN)!
  const sC = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    loadMode: 'custom', paxUp: 0, paxDown: 12, aStart: 0.8, abServ: 0.8, abEmerg: 1.0, fr: 0.05, froller: 0.08, T0: 15, mu: 0.20
  });
  const rC = eng.computeFunicular(sC);
  const cC = eng.evaluateValidation(sC, rC, 'en');
  const normAllC = evalAll13Normal(sC);
  approx(rC.muErfNorm, Math.max(...normAllC.map(p => symMu(p, sC.wrap))), 1e-12, 'Case C: muErfNorm catches rev_start (~0.1661)');
  assert(rC.muErfNorm > rC.muZulNorm, 'Case C: rev_start must exceed muZulNorm=0.134');
  assert.strictEqual(cC.find(c => c.id === 'CHK-04').status, 'fail', 'Case C: CHK-04 must FAIL');
  approx(rC.Tmax, Math.max(...normAllC.map(p => Math.max(p.T1, p.T2))), 1e-12, 'Case C: Tmax catches rev_start (~33.27 kN)');
  approx(rC.Tmin, Math.min(...normAllC.map(p => Math.min(p.T1, p.T2))), 1e-12, 'Case C: Tmin catches rev_start (~19.75 kN)');

  // D) Symmetric Full 12/12 under normal service braking (abServ=1.2 <= abEmerg=1.2, T0=10, mu=0.20)
  const sD = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'sym', paxUp: 12, paxDown: 12, mu: 0.20, T0: 10, abServ: 1.2, abEmerg: 1.2 });
  const rD = eng.computeFunicular(sD);
  assert(rD.muErfNorm > rD.muZulNorm, `Case D: sym service brake muErfNorm=${rD.muErfNorm.toFixed(4)} > 0.134`);
  assert.strictEqual(eng.evaluateValidation(sD, rD, 'en').find(c => c.id === 'CHK-04').status, 'fail');

  // E) Open Loop endpoint extremum (x = L in reverse start with Custom 0/12)
  const sE = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    ropeLoop: 'open', loadMode: 'custom', paxUp: 0, paxDown: 12, fr: 0.05, froller: 0.08, mu: 0.20, wrap: 360
  });
  const rE = eng.computeFunicular(sE);
  const revStartEnd = rE.getTensionsAt(sE.L, -sE.aStart, rE.mUp, rE.mDown, sE.fr, -1);
  approx(rE.muErfNorm, symMu(revStartEnd, 360), 1e-12, 'Case E: Open Loop reverse start at x=L governs muErfNorm');
  approx(rE.Tmax, Math.max(revStartEnd.T1, revStartEnd.T2), 1e-12, 'Case E: Open Loop reverse start at x=L governs Tmax');
  assert.strictEqual(eng.evaluateValidation(sE, rE, 'en').find(c => c.id === 'CHK-04').status, 'fail');

  // F) Gentle slope + strong emergency brake (abEmerg > g*(sinA + fr*cosA)): symmetric-full emergency braking governs Tmin & muErfEmerg
  const sF = Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, { T0: 15, abEmerg: 2.0 });
  const rF = eng.computeFunicular(sF);
  const emergSymF = rF.getTensionsAt(0, -sF.abEmerg, rF.mFull, rF.mFull, sF.fr, +1);
  approx(rF.Tmin, Math.min(emergSymF.T1, emergSymF.T2), 1e-12, 'Case F: emergSym governs Tmin on gentle slope');
  approx(rF.muErfEmerg, symMu(emergSymF, sF.wrap), 1e-12, 'Case F: emergSym governs muErfEmerg on gentle slope');

  // G) Auto-Optimize T0 must account for service braking so chosen T0 actually passes CHK-04
  const optA = eng.findOptimalT0(sA);
  assert(optA.foundT0 !== null && optA.foundT0 > sA.T0, `Case G: optimizer must raise T0 above 12 kN, got ${optA.foundT0}`);
  const rOptA = eng.computeFunicular(Object.assign({}, sA, { T0: optA.foundT0 }));
  assert.strictEqual(eng.evaluateValidation(Object.assign({}, sA, { T0: optA.foundT0 }), rOptA, 'en').find(c => c.id === 'CHK-04').status, 'pass',
    'Case G: Auto-optimized T0 must pass CHK-04 including reverse service braking');

  // H) Live UI: Table 2-1 shows servBrake & startRev rows and CHK-04 shows governing normal regime in EN & FA
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inMu').value = '0.20'; rt.$('inMu').dispatchEvent('input');
  rt.$('inT0').value = '12'; rt.$('inT0').dispatchEvent('input');
  rt.$('inAbEmerg').value = '1.8'; rt.$('inAbEmerg').dispatchEvent('input');
  rt.$('inAbServ').value = '1.8'; rt.$('inAbServ').dispatchEvent('input');
  assert(rt.$('overallStatusCode').textContent.startsWith('FAIL'), `UI must FAIL for Case B, got ${rt.$('overallStatusCode').textContent}`);
  assert(rt.$('tensionMatrixBody').innerHTML.includes('Service Brake') && rt.$('tensionMatrixBody').innerHTML.includes('Reverse Start'),
    'Tab 02 Table 2-1 must render Service Brake & Reverse Start rows in EN');
  assert(rt.$('dossierChecksBody').innerHTML.includes('Reverse Service Brake'),
    'Tab 06 CHK-04 must report governing normal regime in EN');
  rt.api.applyLanguage('fa');
  assert(rt.$('tensionMatrixBody').innerHTML.includes('ترمز سرویس') && rt.$('tensionMatrixBody').innerHTML.includes('راه‌اندازی برگشت'),
    'Tab 02 Table 2-1 must render Service Brake & Reverse Start rows in FA');
  assert(rt.$('dossierChecksBody').innerHTML.includes('ترمز سرویس برگشت'),
    'Tab 06 CHK-04 must report governing normal regime in FA');
});

// 34. F-02: Bidirectional Drive Force, Motor Power, Regenerative RMS & Motor Selection (EN 12929-1 §10.1.1 / EN 12930 §9.2.1 / GB 19402 §5.1.1, §5.3.1)
check('34. F-02: Bidirectional drive power chain, mirror symmetry (0/12 vs 12/0), consistent regen RMS & model-driven UI', () => {
  // Independent first-principles evaluator for a single direction (dir = +1 or -1)
  const indepDirDrive = (s, r, dir) => {
    const g = 9.81;
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const m1 = r.mUp;
    const m2 = r.mDown;
    const isClosed = s.ropeLoop === 'closed';
    const qEff = s.q;
    const mEqRot = r.mEqRot;
    const calcElec = pMech => (pMech >= 0 ? (pMech / s.eta) : (pMech * s.eta));
    const tensionPair = (x, acc, frLocal) => {
      const T0N = isClosed ? s.T0 * 1000 : 0;
      const fSh = isClosed ? (s.sheaveBearing === 'journal' ? 0.010 : 0.003) : 0;
      const T0_1 = T0N * (1 + dir * fSh);
      const T0_2 = T0N * (1 - dir * fSh);
      const rl1 = isClosed ? s.L : Math.max(0, s.L - x);
      const rl2 = isClosed ? s.L : Math.max(0, x);
      const T1 = (T0_1 + m1 * g * (sinA + dir * frLocal * cosA) + qEff * rl1 * g * (sinA + dir * s.froller * cosA) + (m1 + qEff * rl1) * acc) / 1000;
      const T2 = (T0_2 + m2 * g * (sinA - dir * frLocal * cosA) + qEff * rl2 * g * (sinA - dir * s.froller * cosA) - (m2 + qEff * rl2) * acc) / 1000;
      return { T1, T2 };
    };
    const startX = dir > 0 ? 0 : s.L;
    const startT = tensionPair(startX, dir * s.aStart, s.fr);
    const FuStart = dir * ((startT.T1 - startT.T2) + (mEqRot * dir * s.aStart) / 1000);
    const Ppeak = Math.max(0, (FuStart * r.vPeak) / s.eta);

    const cruiseT = tensionPair(s.L * 0.5, 0, r.abtLoop.effectiveFr);
    const FuNom = Math.max(0, dir * (cruiseT.T1 - cruiseT.T2));
    const Pmech = FuNom * r.vPeak;
    const Pmotor = (Pmech / s.eta) * s.Ks;

    // Independent piecewise-exact midpoint quadrature calling r.getInstantTelemetryAt directly
    const nSeg = 20;
    const tCruise = r.distCruise > 0 ? r.distCruise / r.vPeak : 0;
    const quadSplit = (dur, cuts, fn) => {
      if (dur <= 0) return 0;
      const pts = [0, ...cuts.filter(c => c > 1e-9 && c < dur - 1e-9), dur].sort((a, b) => a - b);
      let acc = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const sub = pts[k + 1] - pts[k];
        const dt = sub / nSeg;
        for (let i = 0; i < nSeg; i++) {
          const p = fn(pts[k] + (i + 0.5) * dt);
          acc += p * p * dt;
        }
      }
      return acc;
    };
    const s2x = sTr => (dir > 0 ? sTr : (s.L - sTr));
    const abtCutsCruise = tCruise > 0 ? [r.abtLoop.xStart, r.abtLoop.xEnd].filter(xc => xc > r.dAcc && xc < s.L - r.dDec).map(xc => (xc - r.dAcc) / r.vPeak) : [];
    const sumP2 =
      quadSplit(r.tAcc, [], tm => r.getInstantTelemetryAt(s2x(0.5 * s.aStart * tm * tm), dir).PinstKw) +
      quadSplit(tCruise, abtCutsCruise, tm => r.getInstantTelemetryAt(s2x(r.dAcc + r.vPeak * tm), dir).PinstKw) +
      quadSplit(r.tDec, [], tau => {
        const sTr = (s.L - r.dDec) + r.vPeak * tau - 0.5 * s.abServ * tau * tau;
        return r.getInstantTelemetryAt(s2x(sTr), dir).PinstKw;
      });
    const Prms = Math.sqrt(sumP2 / r.tripTime);
    const reqIEC = Math.max(Pmotor, Prms * s.Ks, Ppeak / eng.DESIGN_STD.IEC_PEAK_DIVISOR);
    return { FuStart, Ppeak, FuNom, Pmech, Pmotor, Prms, reqIEC, calcElec };
  };

  // Case A: urban12 Custom 0/12 must mirror urban12 12/0 on ALL drive outputs & select IEC 22 kW (not 7.5 kW!)
  const sFwd = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'custom', paxUp: 12, paxDown: 0 });
  const sRev = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'custom', paxUp: 0, paxDown: 12 });
  const rFwd = eng.computeFunicular(sFwd);
  const rRev = eng.computeFunicular(sRev);

  const expFwdPlus = indepDirDrive(sFwd, rFwd, +1);
  const expRevPlus = indepDirDrive(sRev, rRev, +1);
  const expRevMinus = indepDirDrive(sRev, rRev, -1);

  assert.strictEqual(rRev.motorIEC, 22, `F-02 Case A: Custom 0/12 must select IEC 22 kW (got ${rRev.motorIEC})`);
  approx(rRev.FuStart, expRevMinus.FuStart, 1e-10, 'F-02 Case A: FuStart');
  approx(rRev.FuNom, expRevMinus.FuNom, 1e-10, 'F-02 Case A: FuNom');
  approx(rRev.Pmech, expRevMinus.Pmech, 1e-10, 'F-02 Case A: Pmech');
  approx(rRev.Pmotor, expRevMinus.Pmotor, 1e-10, 'F-02 Case A: Pmotor');
  approx(rRev.Prms, expRevMinus.Prms, 1e-10, 'F-02 Case A: Prms matches telemetry-consistent regen efficiency');
  approx(rRev.Ppeak, expRevMinus.Ppeak, 1e-10, 'F-02 Case A: Ppeak');
  approx(rRev.reqIEC, expRevMinus.reqIEC, 1e-10, 'F-02 Case A: reqIEC');
  approx(rRev.motorTorqueNom, (9550 * expRevMinus.Pmotor) / sRev.Nmotor, 1e-10, 'F-02 Case A: motorTorqueNom');

  // Exact physical mirror symmetry: (0/12) === (12/0) across entire drive chain
  for (const k of ['FuStart', 'FuNom', 'Pmech', 'Pmotor', 'Prms', 'Ppeak', 'reqIEC', 'motorIEC', 'motorTorqueNom']) {
    approx(rRev[k], rFwd[k], 1e-10, `F-02 Mirror symmetry 0/12 vs 12/0: ${k}`);
  }
  assert.strictEqual(rFwd.driveGoverningDir, +1, 'F-02: 12/0 must report governing direction +1');
  assert.strictEqual(rRev.driveGoverningDir, -1, 'F-02: 0/12 must report governing direction -1');
  assert(rRev.driveEnvelope && rRev.driveEnvelope.governingDir === -1, 'F-02: driveEnvelope.governingDir must be -1 for 0/12');
  assert.strictEqual(rRev.driveEnvelope.start.dir, -1, 'F-02: start governing dir must be -1 for 0/12');
  assert.strictEqual(rRev.driveEnvelope.cruise.dir, -1, 'F-02: cruise governing dir must be -1 for 0/12');
  assert.strictEqual(rRev.driveEnvelope.rms.dir, -1, 'F-02: rms governing dir must be -1 for 0/12');

  // Verify regenerative direction (dir=+1 on 0/12) uses Pmech * eta (NOT Pmech / eta) in RMS
  approx(rRev.driveEnvelope.forward.Prms, expRevPlus.Prms, 1e-10, 'F-02: forward regen Prms matches getInstantTelemetryAt');
  approx(rRev.driveEnvelope.reverse.Prms, expRevMinus.Prms, 1e-10, 'F-02: reverse motoring Prms matches getInstantTelemetryAt');
  approx(rFwd.driveEnvelope.forward.Prms, expFwdPlus.Prms, 1e-10, 'F-02: 12/0 forward Prms matches getInstantTelemetryAt');
  assert(rRev.driveEnvelope.forward.Prms < 5.5, `F-02: regen forward Prms with *eta must be ~4.92 kW (not 6.35 kW from /eta), got ${rRev.driveEnvelope.forward.Prms}`);

  // Case B: Steep mountain12 partial reverse asymmetric 2/12 vs 12/2 & full 0/12 vs 12/0
  const sMtnFwd = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { loadMode: 'custom', paxUp: 12, paxDown: 2 });
  const sMtnRev = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { loadMode: 'custom', paxUp: 2, paxDown: 12 });
  const rMtnFwd = eng.computeFunicular(sMtnFwd);
  const rMtnRev = eng.computeFunicular(sMtnRev);
  for (const k of ['FuStart', 'FuNom', 'Pmech', 'Pmotor', 'Prms', 'Ppeak', 'reqIEC', 'motorIEC', 'motorTorqueNom']) {
    approx(rMtnRev[k], rMtnFwd[k], 1e-10, `F-02 mountain12 2/12 vs 12/2 symmetry: ${k}`);
  }
  assert.strictEqual(rMtnFwd.driveGoverningDir, +1);
  assert.strictEqual(rMtnRev.driveGoverningDir, -1);

  const rMtn012 = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  assert.strictEqual(rMtn012.motorIEC, 55, `F-02 mountain12 0/12 must select IEC 55 kW, got ${rMtn012.motorIEC}`);
  assert.strictEqual(rMtn012.driveGoverningDir, -1);

  // Case C: Symmetric load 12/12 -> forward & reverse identical, deterministic tie-break to +1
  const rSym = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'sym', paxUp: 12, paxDown: 12 }));
  approx(rSym.driveEnvelope.forward.reqIEC, rSym.driveEnvelope.reverse.reqIEC, 1e-12, 'F-02 sym fwd == rev');
  assert.strictEqual(rSym.driveGoverningDir, +1, 'F-02 sym tie-break must deterministically select +1');

  // Case D: Ice ON dual combinations with reverse loading 0/12
  const rIceFwd = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { iceEnabled: true, loadMode: 'custom', paxUp: 12, paxDown: 0 }));
  const rIceRev = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { iceEnabled: true, loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  for (const k of ['FuStart', 'FuNom', 'Pmech', 'Pmotor', 'Prms', 'Ppeak', 'reqIEC', 'motorIEC', 'motorTorqueNom']) {
    approx(rIceRev[k], rIceFwd[k], 1e-10, `F-02 Ice ON 0/12 vs 12/0: ${k}`);
  }
  approx(rIceRev.envCombos.combo1.Pmotor, rIceFwd.envCombos.combo1.Pmotor, 1e-10, 'F-02 Ice combo1.Pmotor');
  approx(rIceRev.envCombos.combo2.Pmotor, rIceFwd.envCombos.combo2.Pmotor, 1e-10, 'F-02 Ice combo2.Pmotor');
  assert.strictEqual(rIceRev.driveGoverningDir, -1);

  // Case E: Live UI (KPI, Table 3-1, Table 3-3, Tab 04 CHK-10, Tab 06, Tab 05 SVG) displays model result directly without recomputing
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inLoadMode').value = 'custom';
  rt.$('inPaxUp').value = '0';
  rt.$('inPaxDown').value = '12';
  rt.api.renderUI();

  assert(rt.$('kpiPower').innerHTML.includes('22.0 kW') && rt.$('kpiPower').innerHTML.includes('IEC 22 kW'),
    `F-02 UI KPI must show 22.0 kW -> IEC 22 kW, got: ${rt.$('kpiPower').innerHTML}`);
  assert(rt.$('kpiGearSub').innerHTML.includes('142 N·m'),
    `F-02 UI KPI torque must show 142 N·m (not 0 N·m), got: ${rt.$('kpiGearSub').innerHTML}`);
  assert(rt.$('driveSpecBody').innerHTML.includes('IEC 22 kW') && rt.$('driveSpecBody').innerHTML.includes('21.97 kW'),
    'F-02 Tab 03 Table 3-1 must display bidirectional model drive outputs');
  assert(rt.$('calcSheetBody').innerHTML.includes('IEC 22 kW') && rt.$('calcSheetBody').innerHTML.includes('21.97 kW'),
    'F-02 Tab 06 Calc Sheet must display bidirectional model drive outputs');
  assert(rt.$('validationTableBody').innerHTML.includes('IEC 22 kW'),
    'F-02 Tab 04 CHK-10 must display IEC 22 kW');
  assert.strictEqual(rt.$('svgMotorKw').textContent, '22 kW', 'F-02 Tab 05 SVG motor label must show 22 kW');
  const renderTab3Src = html.slice(html.indexOf('function renderTab3('), html.indexOf('function renderTab4('));
  assert(!/\b(IEC_MOTORS|integrateRmsSegment|getTensionsAt|9550)\b/.test(renderTab3Src),
    'renderTab3 must NOT recompute motor power/torque/IEC in UI');
});

// 35. F-05: Open-Loop Constant-Speed Interval Envelope (Both Directions + Dense Grid Proof + Triangular Profile Handling)
check('35. F-05: Open-Loop max cruise power over full constant-speed interval [dAcc, L-dDec] in both directions & triangular profile', () => {
  // Independent dense-grid verification over the entire constant-speed interval (2001 points per direction)
  const denseMaxCruise = (s, r) => {
    const N = 2000;
    const sStart = r.dAcc;
    const sEnd = r.isTriangular ? r.dAcc : (s.L - r.dDec);
    let bestFu = -Infinity;
    let bestDir = +1;
    let bestX = sStart;
    for (const dir of [+1, -1]) {
      const steps = r.isTriangular ? 0 : N;
      for (let i = 0; i <= steps; i++) {
        const sTr = steps === 0 ? sStart : (sStart + (i / steps) * (sEnd - sStart));
        const x = dir > 0 ? sTr : (s.L - sTr);
        const ten = r.getTensionsAt(x, 0, r.mUp, r.mDown, s.fr, dir);
        const fu = Math.max(0, dir * (ten.T1 - ten.T2));
        if (fu > bestFu + 1e-12) {
          bestFu = fu;
          bestDir = dir;
          bestX = x;
        }
      }
    }
    const Pmech = bestFu * r.vPeak;
    const Pmotor = (Pmech / s.eta) * s.Ks;
    return { FuNom: bestFu, Pmech, Pmotor, dir: bestDir, x: bestX };
  };

  // Case A: mountain12 Open Loop (12/0) — dAcc=72 m, dDec=36 m -> unbalanced rope (828-72=756 m) governs at x=72 m!
  const sMtnOpen = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { ropeLoop: 'open', T0: 0 });
  const rMtnOpen = eng.computeFunicular(sMtnOpen);
  const g = 9.81;
  const sinA = 360 / 900;
  const cosA = Math.sqrt(1 - sinA * sinA);
  const expFuMtn = ((4100 - 3200) * g * sinA
    + (4100 + 3200) * g * 0.010 * cosA
    + 2.82 * (828 - 72) * g * sinA
    + 2.82 * 900 * g * 0.025 * cosA) / 1000;
  const expPmechMtn = expFuMtn * 6.0;
  const expPmotMtn = (expPmechMtn / 0.88) * 1.15;
  const denseMtn = denseMaxCruise(sMtnOpen, rMtnOpen);

  approx(rMtnOpen.FuNom, expFuMtn, 1e-10, 'F-05 Case A: mountain12 Open Loop FuNom at x=dAcc=72m');
  approx(rMtnOpen.FuNom, denseMtn.FuNom, 1e-10, 'F-05 Case A: FuNom matches 2001-pt dense cruise maximum');
  approx(rMtnOpen.Pmech, expPmechMtn, 1e-10, 'F-05 Case A: Pmech');
  approx(rMtnOpen.Pmotor, expPmotMtn, 1e-10, 'F-05 Case A: Pmotor (~102.90 kW, not 37.31 kW)');
  approx(rMtnOpen.motorTorqueNom, (9550 * expPmotMtn) / 1480, 1e-10, 'F-05 Case A: motorTorqueNom');
  assert.strictEqual(rMtnOpen.motorIEC, 110, `F-05 Case A: mountain12 Open Loop must select IEC 110 kW (not 75 kW), got ${rMtnOpen.motorIEC}`);
  assert.strictEqual(rMtnOpen.driveEnvelope.cruise.hasConstantSpeed, true);
  assert.strictEqual(rMtnOpen.driveEnvelope.cruise.regime, 'constantSpeed');
  assert.strictEqual(rMtnOpen.driveEnvelope.cruise.dir, +1);
  approx(rMtnOpen.driveEnvelope.cruise.x, 72.0, 1e-10, 'F-05 Case A: governing cruise x = dAcc = 72 m');
  approx(rMtnOpen.driveEnvelope.cruise.xStart, 72.0, 1e-10, 'F-05 Case A: cruise xStart = 72 m');
  approx(rMtnOpen.driveEnvelope.cruise.xEnd, 864.0, 1e-10, 'F-05 Case A: cruise xEnd = L - dDec = 864 m');

  // Case B: mountain12 Open Loop Reverse Custom 0/12 — governing point at x = L - dAcc = 828 m, exact mirror of 12/0!
  const sMtnOpenRev = Object.assign({}, sMtnOpen, { loadMode: 'custom', paxUp: 0, paxDown: 12 });
  const rMtnOpenRev = eng.computeFunicular(sMtnOpenRev);
  const denseMtnRev = denseMaxCruise(sMtnOpenRev, rMtnOpenRev);
  approx(rMtnOpenRev.FuNom, denseMtnRev.FuNom, 1e-10, 'F-05 Case B: reverse Open Loop matches dense grid max');
  for (const k of ['FuStart', 'FuNom', 'Pmech', 'Pmotor', 'Prms', 'Ppeak', 'reqIEC', 'motorIEC', 'motorTorqueNom']) {
    approx(rMtnOpenRev[k], rMtnOpen[k], 1e-10, `F-05 Case B mirror 0/12 vs 12/0: ${k}`);
  }
  assert.strictEqual(rMtnOpenRev.driveGoverningDir, -1);
  assert.strictEqual(rMtnOpenRev.driveEnvelope.cruise.dir, -1);
  approx(rMtnOpenRev.driveEnvelope.cruise.x, 828.0, 1e-10, 'F-05 Case B: reverse governing cruise x = L - dAcc = 828 m');

  // Case C: urban12 Open Loop (12/0 & 0/12) -> motor upgrades from 22 kW to 30 kW
  const sUrbOpen = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { ropeLoop: 'open', T0: 0 });
  const rUrbOpen = eng.computeFunicular(sUrbOpen);
  const denseUrb = denseMaxCruise(sUrbOpen, rUrbOpen);
  approx(rUrbOpen.FuNom, denseUrb.FuNom, 1e-10, 'F-05 Case C: urban12 Open Loop FuNom matches dense max at x=32 m');
  approx(rUrbOpen.Pmotor, denseUrb.Pmotor, 1e-10, 'F-05 Case C: urban12 Open Loop Pmotor (~27.60 kW)');
  assert.strictEqual(rUrbOpen.motorIEC, 30, `F-05 Case C: urban12 Open Loop must select IEC 30 kW (not 22 kW), got ${rUrbOpen.motorIEC}`);
  const rUrbOpenRev = eng.computeFunicular(Object.assign({}, sUrbOpen, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  approx(rUrbOpenRev.Pmotor, rUrbOpen.Pmotor, 1e-10, 'F-05 Case C: urban12 Open Loop reverse mirror Pmotor');
  assert.strictEqual(rUrbOpenRev.motorIEC, 30);
  approx(rUrbOpenRev.driveEnvelope.cruise.x, 450 - 32, 1e-10, 'F-05 Case C: urban12 Open Loop reverse cruise x = 418 m');

  // Case D: Trapezoidal Open Loop where dAcc > L/2 (cruise interval entirely past midspan: x in [333.33, 400] m)
  const sLateCruise = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    ropeLoop: 'open', T0: 0, L: 450, H: 120, v: 10.0, aStart: 0.15, abServ: 1.00
  });
  const rLateCruise = eng.computeFunicular(sLateCruise);
  const denseLate = denseMaxCruise(sLateCruise, rLateCruise);
  assert.strictEqual(rLateCruise.isTriangular, false);
  assert(rLateCruise.dAcc > sLateCruise.L * 0.5, 'Case D setup: dAcc > L/2');
  approx(rLateCruise.FuNom, denseLate.FuNom, 1e-10, 'F-05 Case D: FuNom matches max on [dAcc, L-dDec] (not midspan)');
  approx(rLateCruise.Pmotor, denseLate.Pmotor, 1e-10, 'F-05 Case D: Pmotor matches max on [dAcc, L-dDec]');
  approx(rLateCruise.driveEnvelope.cruise.x, rLateCruise.dAcc, 1e-10, 'F-05 Case D: cruise.x = dAcc');

  // Case E: Triangular profile (does NOT reach constant speed: isTriangular=true, distCruise=0)
  // E1: dAcc = 40 m < L/2 = 60 m -> unbalanced rope (+40 m) captured at peak-speed point x = dAcc = 40 m!
  const sTriOpen = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    ropeLoop: 'open', T0: 0, L: 120, H: 40, v: 10.0, aStart: 0.50, abServ: 0.25
  });
  const rTriOpen = eng.computeFunicular(sTriOpen);
  const denseTri = denseMaxCruise(sTriOpen, rTriOpen);
  assert.strictEqual(rTriOpen.isTriangular, true, 'F-05 Case E1: must be triangular');
  assert.strictEqual(rTriOpen.distCruise, 0, 'F-05 Case E1: distCruise must be 0');
  assert.strictEqual(rTriOpen.driveEnvelope.cruise.hasConstantSpeed, false, 'F-05 Case E1: explicit hasConstantSpeed=false');
  assert.strictEqual(rTriOpen.driveEnvelope.cruise.regime, 'triangularPeak', 'F-05 Case E1: explicit regime=triangularPeak');
  approx(rTriOpen.driveEnvelope.cruise.x, rTriOpen.dAcc, 1e-10, 'F-05 Case E1: evaluated at peak-speed point x=dAcc=40 m');
  approx(rTriOpen.driveEnvelope.cruise.xStart, rTriOpen.driveEnvelope.cruise.xEnd, 1e-12, 'F-05 Case E1: degenerate zero-length interval');
  approx(rTriOpen.FuNom, denseTri.FuNom, 1e-10, 'F-05 Case E1: FuNom equals steady-state force at peak-speed point x=40 m');
  approx(rTriOpen.Pmech, denseTri.Pmech, 1e-10, 'F-05 Case E1: Pmech uses vPeak');
  approx(rTriOpen.Pmotor, denseTri.Pmotor, 1e-10, 'F-05 Case E1: Pmotor consistent with vPeak');
  const rTriOpenRev = eng.computeFunicular(Object.assign({}, sTriOpen, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  for (const k of ['FuStart', 'FuNom', 'Pmech', 'Pmotor', 'Prms', 'Ppeak', 'reqIEC', 'motorIEC', 'motorTorqueNom']) {
    approx(rTriOpenRev[k], rTriOpen[k], 1e-10, `F-05 Case E1 triangular mirror 0/12 vs 12/0: ${k}`);
  }
  approx(rTriOpenRev.driveEnvelope.cruise.x, 120 - rTriOpen.dAcc, 1e-10, 'F-05 Case E1: reverse triangular peak x = L - dAcc = 80 m');

  // E2: Exact continuity across trapezoidal -> triangular boundary (L = dAccFull + dDecFull ± 0.01 m)
  const Lcrit = (6 * 6) / (2 * 0.50) + (6 * 6) / (2 * 0.25); // 36 + 72 = 108 m
  const rJustTrap = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    ropeLoop: 'open', T0: 0, L: Lcrit + 0.01, H: 36, v: 6.0, aStart: 0.50, abServ: 0.25
  }));
  const rJustTri = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    ropeLoop: 'open', T0: 0, L: Lcrit - 0.01, H: 36, v: 6.0, aStart: 0.50, abServ: 0.25
  }));
  assert.strictEqual(rJustTrap.isTriangular, false);
  assert.strictEqual(rJustTri.isTriangular, true);
  assert(Math.abs(rJustTrap.Pmotor - rJustTri.Pmotor) < 0.02,
    `F-05 Case E2: Pmotor must be continuous across trap/tri boundary (${rJustTrap.Pmotor} vs ${rJustTri.Pmotor})`);
  assert(Math.abs(rJustTrap.reqIEC - rJustTri.reqIEC) < 0.02,
    `F-05 Case E2: reqIEC must be continuous across trap/tri boundary (${rJustTrap.reqIEC} vs ${rJustTri.reqIEC})`);

  // E3: Triangular profile with dAcc > L/2 (aStart=0.25, abServ=0.50 -> dAcc=80 m on L=120 m)
  const rTriLate = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    ropeLoop: 'open', T0: 0, L: 120, H: 40, v: 10.0, aStart: 0.25, abServ: 0.50
  }));
  assert.strictEqual(rTriLate.isTriangular, true);
  assert.strictEqual(rTriLate.driveEnvelope.cruise.hasConstantSpeed, false);
  assert.strictEqual(rTriLate.driveEnvelope.cruise.regime, 'triangularPeak');
  approx(rTriLate.driveEnvelope.cruise.x, 80.0, 1e-10, 'F-05 Case E3: x = dAcc = 80 m');
  assert(rTriLate.FuNom >= 0 && rTriLate.Pmotor >= 0 && rTriLate.reqIEC > 0 && rTriLate.motorIEC !== null);

  // Case F: Live UI renders mountain12 Open Loop IEC 110 kW (102.9 kW) directly from model
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('mountain12');
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  assert(rt.$('kpiPower').innerHTML.includes('102.9 kW') && rt.$('kpiPower').innerHTML.includes('IEC 110 kW'),
    `F-05 UI KPI must show 102.9 kW -> IEC 110 kW, got: ${rt.$('kpiPower').innerHTML}`);
  assert(rt.$('driveSpecBody').innerHTML.includes('102.90 kW') && rt.$('driveSpecBody').innerHTML.includes('IEC 110 kW'),
    'F-05 UI Table 3-1 must show 102.90 kW & IEC 110 kW');
  assert(rt.$('calcSheetBody').innerHTML.includes('102.90 kW') && rt.$('calcSheetBody').innerHTML.includes('IEC 110 kW'),
    'F-05 UI Tab 06 Calc Sheet must show 102.90 kW & IEC 110 kW');
  assert.strictEqual(rt.$('svgMotorKw').textContent, '110 kW', 'F-05 UI Tab 05 SVG must show 110 kW');
});

// 36. F-04: Design Envelope Overall PASS/FAIL, Governing Cases (n/0, 0/n, n/n, 0/0), N/A Aggregation & UI/Print Scope
check('36. F-04: Overall PASS/FAIL, counts, Tab 02/04 & Print Dossier follow 4-case Design Envelope (not active/sym scenario)', () => {
  // Pure model API presence & 4-case coverage check
  assert.strictEqual(typeof eng.computeAllLoadScenariosModel, 'function', 'computeAllLoadScenariosModel must exist in pure model');
  assert.strictEqual(typeof eng.aggregateEnvelopeCheckModel, 'function', 'aggregateEnvelopeCheckModel must exist in pure model');

  // Case A (Audit Repro 1): CHK-10 FAIL in asym (n/0: 720.7 > 630 kW), PASS in sym (n/n: 170.8 kW)
  const sRepro1Sym = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, {
    loadMode: 'sym', cap: 150, paxUp: 150, paxDown: 150, v: 11.0, d: 44, mbl: 1300, q: 6.97,
    Dbull: 3600, Dret: 3600, T0: 60, wrap: 360, mu: 0.30, emptyMass: 12000
  });
  const allR1 = eng.computeAllLoadScenariosModel(sRepro1Sym, { up: '150', down: '150' });
  assert(allR1.designEnvelope, 'computeAllLoadScenariosModel must emit structured designEnvelope');
  assert.deepStrictEqual(allR1.designEnvelope.caseCodes, ['n/0', '0/n', 'n/n', '0/0'], 'Design envelope must cover n/0, 0/n, n/n, 0/0');
  assert.strictEqual(allR1.scenarios.sym.summary.overallState, 'pass', 'Active sym scenario alone passes 12/12');
  assert.strictEqual(allR1.designEnvelope.summary.overallState, 'fail', 'Design envelope must FAIL when n/0 fails CHK-10');
  assert.strictEqual(allR1.designEnvelope.summary.nPass, 11);
  assert.strictEqual(allR1.designEnvelope.summary.nFail, 1);
  assert.strictEqual(allR1.designEnvelope.summary.nActive, 12);
  const r1Chk10 = allR1.designEnvelope.checks.find(c => c.id === 'CHK-10');
  assert.strictEqual(r1Chk10.status, 'fail', 'Envelope CHK-10 must be fail');
  assert.strictEqual(r1Chk10.loadDependent, true, 'CHK-10 must be marked loadDependent=true');
  assert(r1Chk10.governingCase && r1Chk10.governingCase.code === 'n/0' && r1Chk10.governingCase.paxUp === 150 && r1Chk10.governingCase.paxDown === 0,
    `CHK-10 governingCase must be n/0 (150/0), got ${JSON.stringify(r1Chk10.governingCase)}`);

  // Case B (Audit Repro 2): CHK-04 FAIL in asym (n/0: mu_erf=0.1036 > 0.0938), PASS in sym (n/n: 0.0798); Dret=2000 & sheltered isolate CHK-04
  const sRepro2Sym = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    loadMode: 'sym', paxUp: 12, paxDown: 12, L: 600, H: 180, Dret: 2000, stationWindShelter: 'sheltered', T0: 16, mu: 0.14, wrap: 180, abServ: 0.90, abEmerg: 0.90
  });
  const allR2 = eng.computeAllLoadScenariosModel(sRepro2Sym, { up: '12', down: '12' });
  assert.strictEqual(allR2.scenarios.sym.summary.overallState, 'pass', 'Repro 2 sym alone passes');
  assert.strictEqual(allR2.designEnvelope.summary.overallState, 'fail', 'Repro 2 design envelope must FAIL');
  assert.strictEqual(allR2.designEnvelope.summary.nPass, 10);
  assert.strictEqual(allR2.designEnvelope.summary.nFail, 1);
  const r2Chk04 = allR2.designEnvelope.checks.find(c => c.id === 'CHK-04');
  assert.strictEqual(r2Chk04.status, 'fail', 'Repro 2 envelope CHK-04 must FAIL');
  assert(r2Chk04.governingCase && r2Chk04.governingCase.code === 'n/0', `Expected n/0 governing CHK-04, got ${JSON.stringify(r2Chk04.governingCase)}`);

  // Case C: Gentle slope where ACTIVE asym (n/0) PASSES 11/11, but n/n FAILS CHK-04! (Dret=2000 & sheltered isolate CHK-04)
  const sGentleAsym = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    loadMode: 'asym', L: 500, H: 25, cap: 40, paxUp: 40, paxDown: 0, emptyMass: 2800,
    T0: 18, mu: 0.24, wrap: 270, Dbull: 2000, Dret: 2000, stationWindShelter: 'sheltered', abServ: 1.40, abEmerg: 1.40, aStart: 0.25, v: 4.0
  });
  const allGentle = eng.computeAllLoadScenariosModel(sGentleAsym, { up: '40', down: '0' });
  assert.strictEqual(allGentle.scenarios.asym.summary.overallState, 'pass', 'Active asym (n/0) passes 11/11 on gentle slope');
  assert.strictEqual(allGentle.designEnvelope.summary.overallState, 'fail', 'Design envelope must FAIL because n/n fails CHK-04');
  assert.strictEqual(allGentle.designEnvelope.summary.nPass, 10);
  assert.strictEqual(allGentle.designEnvelope.summary.nFail, 1);
  const gChk04 = allGentle.designEnvelope.checks.find(c => c.id === 'CHK-04');
  assert.strictEqual(gChk04.status, 'fail');
  assert(gChk04.governingCase && gChk04.governingCase.code === 'n/n' && gChk04.governingCase.paxUp === 40 && gChk04.governingCase.paxDown === 40,
    `Expected n/n (40/40) governing CHK-04, got ${JSON.stringify(gChk04.governingCase)}`);

  // Case D: Gentle slope emergency braking -> emergSym (n/n) governs CHK-05; full-car car-end tension governs CHK-06 (n/0 ties n/n on full Car 1, strictly below 0/0)
  const sEmergSym = Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, { T0: 15, abEmerg: 2.0 });
  const allEmergSym = eng.computeAllLoadScenariosModel(sEmergSym, { up: '10', down: '0' });
  const esChk05 = allEmergSym.designEnvelope.checks.find(c => c.id === 'CHK-05');
  const esChk06 = allEmergSym.designEnvelope.checks.find(c => c.id === 'CHK-06');
  assert(esChk05.governingCase && esChk05.governingCase.code === 'n/n', `Expected n/n governing CHK-05, got ${JSON.stringify(esChk05.governingCase)}`);
  assert(esChk06.governingCase && esChk06.governingCase.code === 'n/0', `Expected loaded-car n/0 governing CHK-06 (tie-break over n/n), got ${JSON.stringify(esChk06.governingCase)}`);
  assert(allEmergSym.designEnvelope.cases.asym_up.r.TminCar < allEmergSym.designEnvelope.cases.sym_empty.r.TminCar,
    'Gentle-slope strong braking: full car (n/0 & n/n) must have strictly lower car-end tension than empty car (0/0)');

  // Case E: Load-independent checks appear once, loadDependent=false, governingCase=null
  const loadIndepIds = ['CHK-01', 'CHK-02', 'CHK-07', 'CHK-08', 'CHK-09', 'CHK-11', 'CHK-12'];
  const loadDepIds = ['CHK-03', 'CHK-04', 'CHK-05', 'CHK-06', 'CHK-10'];
  assert.strictEqual(allR1.designEnvelope.checks.length, 12, 'Exactly 12 unique checks in design envelope');
  for (const id of loadIndepIds) {
    const matches = allR1.designEnvelope.checks.filter(c => c.id === id);
    assert.strictEqual(matches.length, 1, `${id} must appear exactly once`);
    assert.strictEqual(matches[0].loadDependent, false, `${id} must be loadDependent=false`);
    assert.strictEqual(matches[0].governingCase, null, `${id} must have governingCase=null`);
  }
  for (const id of loadDepIds) {
    const matches = allR1.designEnvelope.checks.filter(c => c.id === id);
    assert.strictEqual(matches.length, 1, `${id} must appear exactly once`);
    assert.strictEqual(matches[0].loadDependent, true, `${id} must be loadDependent=true`);
    assert(matches[0].governingCase && typeof matches[0].governingCase.code === 'string', `${id} must expose governingCase`);
  }

  // Case F: Explicit N/A aggregation rule (Open Loop CHK-02 + synthetic partial-N/A cases)
  const sOpen = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { ropeLoop: 'open', T0: 0 });
  const allOpen = eng.computeAllLoadScenariosModel(sOpen, { up: '12', down: '0' });
  const openChk02 = allOpen.designEnvelope.checks.find(c => c.id === 'CHK-02');
  assert.strictEqual(openChk02.status, 'na');
  assert.strictEqual(openChk02.util, null);
  assert.strictEqual(openChk02.governingCase, null);
  assert.strictEqual(allOpen.designEnvelope.summary.nActive, 11);

  const mkEntry = (id, code, paxUp, paxDown, status, util) => ({
    envCase: { id, code, paxUp, paxDown },
    check: { id: 'CHK-04', status, util, clause: 'test', strict: false, govCombo: null, metrics: {}, alerts: [], loadDependent: true, governingCase: null }
  });
  const aggAllNa = eng.aggregateEnvelopeCheckModel('CHK-04', [
    mkEntry('asym_up', 'n/0', 12, 0, 'na', null),
    mkEntry('asym_down', '0/n', 0, 12, 'na', null),
    mkEntry('sym_full', 'n/n', 12, 12, 'na', null),
    mkEntry('sym_empty', '0/0', 0, 0, 'na', null)
  ], true);
  assert.strictEqual(aggAllNa.status, 'na', 'All-N/A aggregates to na');
  assert.strictEqual(aggAllNa.governingCase, null, 'All-N/A has governingCase=null');

  const aggPartialWarn = eng.aggregateEnvelopeCheckModel('CHK-04', [
    mkEntry('asym_up', 'n/0', 12, 0, 'na', null),
    mkEntry('asym_down', '0/n', 0, 12, 'pass', 40),
    mkEntry('sym_full', 'n/n', 12, 12, 'warn', 95),
    mkEntry('sym_empty', '0/0', 0, 0, 'na', null)
  ], true);
  assert.strictEqual(aggPartialWarn.status, 'warn', 'N/A never overrides warn/pass');
  assert.strictEqual(aggPartialWarn.governingCase.code, 'n/n');

  const aggPartialFail = eng.aggregateEnvelopeCheckModel('CHK-04', [
    mkEntry('asym_up', 'n/0', 12, 0, 'pass', 50),
    mkEntry('asym_down', '0/n', 0, 12, 'fail', 115),
    mkEntry('sym_full', 'n/n', 12, 12, 'na', null),
    mkEntry('sym_empty', '0/0', 0, 0, 'warn', 98)
  ], true);
  assert.strictEqual(aggPartialFail.status, 'fail', 'Fail beats warn, pass, and na');
  assert.strictEqual(aggPartialFail.governingCase.code, '0/n');

  // Case G: Live UI verification for Repro 1 & Repro 2 when Symmetric Full (n/n) is active!
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inL').value = '600'; rt.$('inH').value = '180';
  rt.$('inDret').value = '2000';
  rt.$('inStationWindShelter').value = 'sheltered';
  rt.$('inT0').value = '16'; rt.$('inMu').value = '0.14';
  rt.$('inWrap').value = '180'; rt.$('inAbServ').value = '0.90'; rt.$('inAbEmerg').value = '0.90';
  rt.$('inLoadMode').value = 'sym';
  rt.$('inLoadMode').dispatchEvent('change');

  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 11]', 'Top verdict must FAIL [10 / 11] even when active sym passes');
  assert(rt.$('overallStatusBtn').classList.contains('fail'), 'Top status button must have fail class');
  assert.strictEqual(rt.$('navComplianceCount').textContent, '10/11', 'Tab 04 badge must show 10/11');
  assert.strictEqual(rt.$('csPassVal').textContent, '10', 'Tab 04 PASS count must be 10');
  assert.strictEqual(rt.$('csFailVal').textContent, '1', 'Tab 04 FAIL count must be 1');
  assert(rt.$('validationTableBody').innerHTML.includes('badge-rect fail') && rt.$('validationTableBody').innerHTML.includes('0.103') && rt.$('validationTableBody').innerHTML.includes('n/0'),
    'Tab 04 must report CHK-04 FAIL (0.103) with governing load case n/0');
  assert(rt.$('tab2ChecksBody').innerHTML.includes('badge-rect fail') && rt.$('tab2ChecksBody').innerHTML.includes('0.103'),
    'Tab 02 rope checks must report CHK-04 FAIL (0.103) from design envelope');
  assert(rt.$('dossierChecksBody').innerHTML.includes('badge-rect fail') && rt.$('dossierChecksBody').innerHTML.includes('0.103'),
    'Tab 06 print dossier compliance mirror must report CHK-04 FAIL');
  assert(rt.$('dossierComplianceRef').textContent.includes('10 / 11'), 'Tab 06 compliance ref must report 10 / 11');
  assert(rt.$('printMetaStd').textContent.includes('FAIL [10 / 11]'), `printMetaStd must report FAIL [10 / 11], got: ${rt.$('printMetaStd').textContent}`);
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('FAIL [10 / 11]'), 'Scenario comparison envelope row must show overall Design Envelope FAIL [10 / 11]');

  // Switch to FA -> verify Persian formatting & zero EN leaks in overall verdict
  rt.api.applyLanguage('fa');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 11]');
  assert(rt.$('validationTableBody').innerHTML.includes('chk-gov-tag') && rt.$('validationTableBody').innerHTML.includes('n/0'),
    'FA Tab 04 must display compact governing load case tag n/0');
  assert(rt.$('dossierChecksBody').innerHTML.includes('حالت حاکم') && rt.$('dossierChecksBody').innerHTML.includes('n/0'),
    'FA Tab 06 must display localized governing load case');
  rt.api.applyLanguage('en');
  assert(!/[\u0600-\u06FF]/.test(rt.$('validationTableBody').innerHTML + rt.$('dossierChecksBody').innerHTML + rt.$('tab3ScenarioBody').innerHTML),
    'Zero Persian characters in EN compliance/dossier/scenario views');

  // Strict Model/View separation: views layer must NEVER recompute checks, summaries, or design envelope
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  assert(!/\b(evaluateChecksModel|summarizeChecks|aggregateEnvelopeCheckModel|evaluateDesignEnvelopeModel|CHECK_STATUS_RANK)\b/.test(viewsSrc),
    'src/js/views.js must read structured designEnvelope output from model without recomputing checks or envelope');
});

// 37. F-04: Custom Mode is Strictly What-If (Never Improves or Worsens Design Envelope Verdict, Still Displays Own Case Result)
check('37. F-04: Custom mode is strictly What-If — never changes overall Design Envelope verdict while rendering its own case result', () => {
  // Pure model invariance: designEnvelope must be completely independent of loadMode and customPax (Dret=2000 & sheltered isolate CHK-04)
  const sBaseFail = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    L: 600, H: 180, Dret: 2000, stationWindShelter: 'sheltered', T0: 16, mu: 0.14, wrap: 180, abServ: 0.90, abEmerg: 0.90
  });
  const envAsym = eng.computeAllLoadScenariosModel(Object.assign({}, sBaseFail, { loadMode: 'asym', paxUp: 12, paxDown: 0 }), { up: '12', down: '0' });
  const envCustPass = eng.computeAllLoadScenariosModel(Object.assign({}, sBaseFail, { loadMode: 'custom', paxUp: 6, paxDown: 6 }), { up: '6', down: '6' });
  const envCustZero = eng.computeAllLoadScenariosModel(Object.assign({}, sBaseFail, { loadMode: 'custom', paxUp: 0, paxDown: 0 }), { up: '0', down: '0' });
  const envCustInvalid = eng.computeAllLoadScenariosModel(Object.assign({}, sBaseFail, { loadMode: 'asym', paxUp: 12, paxDown: 0 }), { up: '99', down: '0' });

  assert.strictEqual(envCustPass.scenarios.custom.summary.overallState, 'pass', 'Custom 6/6 alone passes 11/11');
  assert.strictEqual(envCustPass.designEnvelope.summary.overallState, 'fail', 'Custom 6/6 MUST NOT turn FAIL design envelope into PASS');
  assert.deepStrictEqual(envCustPass.designEnvelope.summary, envAsym.designEnvelope.summary, 'designEnvelope.summary invariant to Custom 6/6');
  assert.deepStrictEqual(envCustZero.designEnvelope.summary, envAsym.designEnvelope.summary, 'designEnvelope.summary invariant to Custom 0/0');
  assert.deepStrictEqual(envCustInvalid.designEnvelope.summary, envAsym.designEnvelope.summary, 'designEnvelope.summary invariant to invalid inactive Custom');
  assert.deepStrictEqual(envCustPass.designEnvelope.motor, envAsym.designEnvelope.motor, 'designEnvelope.motor invariant to Custom');

  // Also test a PASS design envelope (urban12 with compliant Dret=2000 & sheltered station) with arbitrary valid/invalid Custom values
  const sBasePass = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { Dret: 2000, stationWindShelter: 'sheltered' });
  const envPassAsym = eng.computeAllLoadScenariosModel(sBasePass, { up: '12', down: '0' });
  const envPassCust = eng.computeAllLoadScenariosModel(Object.assign({}, sBasePass, { loadMode: 'custom', paxUp: 4, paxDown: 9 }), { up: '4', down: '9' });
  const envPassBadCust = eng.computeAllLoadScenariosModel(sBasePass, { up: '', down: '5' });
  assert.strictEqual(envPassAsym.designEnvelope.summary.overallState, 'pass');
  assert.deepStrictEqual(envPassCust.designEnvelope.summary, envPassAsym.designEnvelope.summary, 'PASS design envelope invariant to Custom 4/9');
  assert.deepStrictEqual(envPassBadCust.designEnvelope.summary, envPassAsym.designEnvelope.summary, 'PASS design envelope invariant to empty inactive Custom');

  // Live UI: Repro 1 (CHK-10 FAIL in n/0: 720.7 kW; heavy 12000 kg car passes unsheltered CHK-12 too -> 11/12 FAIL)
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('mountain12');
  rt.$('inCap').value = '150';
  rt.$('inV').value = '11.0';
  rt.$('inRopeD').value = '44';
  rt.$('inMBL').value = '1300';
  rt.$('inRopeQ').value = '6.97';
  rt.$('inDbull').value = '3600';
  rt.$('inDret').value = '3600';
  rt.$('inT0').value = '60';
  rt.$('inWrap').value = '360';
  rt.$('inMu').value = '0.30';
  rt.$('inEmptyMass').value = '12000';
  rt.$('inLoadMode').value = 'custom';
  rt.$('inPaxUp').value = '50';
  rt.$('inPaxDown').value = '50';
  rt.api.renderUI();

  // Overall verdict, Tab 04 & Print Dossier MUST stay FAIL [11 / 12] (CHK-10 FAIL, 771.4 kW governed by n/0)
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [11 / 12]', 'Custom 50/50 must NOT mask CHK-10 FAIL in top verdict');
  assert.strictEqual(rt.$('navComplianceCount').textContent, '11/12', 'Tab 04 badge must stay 11/12');
  assert(rt.$('validationTableBody').innerHTML.includes('771.4 kW') && rt.$('validationTableBody').innerHTML.includes('badge-rect fail'),
    'Tab 04 must report design envelope CHK-10 FAIL (771.4 kW)');
  assert(rt.$('dossierChecksBody').innerHTML.includes('771.4 kW') && rt.$('dossierChecksBody').innerHTML.includes('badge-rect fail'),
    'Tab 06 print dossier must report design envelope CHK-10 FAIL (771.4 kW)');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('Out of IEC Range') && rt.$('tab3ScenarioBody').innerHTML.includes('FAIL [11 / 12]'),
    'Scenario envelope row must report Out of IEC Range & FAIL [11 / 12]');

  // Meanwhile Custom's own What-If result (50/50) IS still computed & displayed cleanly in active detail & Custom column!
  const custSc = rt.api.appState.lastResult.allScenarios.scenarios.custom;
  assert.strictEqual(custSc.valid, true);
  assert.strictEqual(custSc.summary.overallState, 'pass', 'Custom 50/50 case-only status is PASS');
  assert(rt.$('kpiPower').innerHTML.includes(`IEC ${custSc.r.motorIEC} kW`),
    `Active Custom KPI must still show Custom 50/50 motor (IEC ${custSc.r.motorIEC} kW), got: ${rt.$('kpiPower').innerHTML}`);
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (50/50)'), 'Comparison table shows Custom (50/50) header');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes(`IEC ${custSc.r.motorIEC} kW`), 'Comparison table Custom column shows its own IEC motor');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('badge-rect pass') && rt.$('tab3ScenarioBody').innerHTML.includes('12 / 12'),
    'Comparison table Custom column still shows its case-only PASS 12 / 12 separately from Design Envelope FAIL');
});

// 38. F-01: Return Sheave Ratio (CHK-02: D_ret/d >= 80) in Closed Loop & N/A in Open Loop (EN & EN_GB, UI, Audit, Print, Design Envelope)
check('38. F-01: CHK-02 enforces D_ret/d >= 80 (FAIL below, PASS at/above) in EN & EN_GB, N/A in Open Loop, and unifies UI/Audit/Print/Envelope', () => {
  const stripHtml = str => String(str).replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');
  const expectedClause = 'BS EN 12927 Table 6 / GB 19402 4.2.5.1';
  const expectedLimit = '≥ 80.0 (EN & GB)';

  // A) Pure model boundary tests (just below 80, exact 80 incl. fractional d, above 80, plus preset/legacy ratios) in BOTH EN & EN_GB
  for (const stdMode of ['EN', 'EN_GB']) {
    const cases = [
      { label: 'just-below-80 (1919/24=79.96)', d: 24, Dret: 1919, exp: 'fail' },
      { label: 'urban12-default (1600/24=66.67)', d: 24, Dret: 1600, exp: 'fail' },
      { label: 'legacy-warn-zone (1200/24=50.0)', d: 24, Dret: 1200, exp: 'fail' },
      { label: 'below-40 (900/24=37.5)', d: 24, Dret: 900, exp: 'fail' },
      { label: 'exact-80 (1920/24=80.0)', d: 24, Dret: 1920, exp: 'pass' },
      { label: 'exact-80-fractional (1928/24.1=80.0)', d: 24.1, Dret: 1928, exp: 'pass' },
      { label: 'just-above-80 (1921/24=80.04)', d: 24, Dret: 1921, exp: 'pass' },
      { label: 'well-above-80 (2000/24=83.33)', d: 24, Dret: 2000, exp: 'pass' }
    ];
    for (const tc of cases) {
      const sCase = Object.assign({ stdMode }, eng.PRESETS.urban12, { d: tc.d, Dbull: Math.ceil(tc.d * 85), Dret: tc.Dret, ropeLoop: 'closed' });
      const rCase = eng.computeFunicular(sCase);
      const rawChecks = eng.evaluateChecksModel(sCase, rCase);
      const chk02 = rawChecks.find(c => c.id === 'CHK-02');
      assert.strictEqual(chk02.status, tc.exp, `F-01 [${stdMode}] ${tc.label}: expected ${tc.exp}, got ${chk02.status}`);
      assert.strictEqual(chk02.clause, expectedClause, `F-01 [${stdMode}] ${tc.label}: clause mismatch (${chk02.clause})`);
      approx(chk02.util, (80 / (tc.Dret / tc.d)) * 100, 1e-9, `F-01 [${stdMode}] ${tc.label} util`);
      if (tc.exp === 'fail') {
        assert.strictEqual(chk02.alerts.length, 1, `F-01 [${stdMode}] ${tc.label}: must emit 1 fail alert`);
        assert.strictEqual(chk02.alerts[0].severity, 'fail', `F-01 [${stdMode}] ${tc.label}: alert severity must be fail`);
      } else {
        assert.strictEqual(chk02.alerts.length, 0, `F-01 [${stdMode}] ${tc.label}: passing check must emit 0 alerts`);
      }
      // Formatted view parity in EN & FA
      for (const lang of ['en', 'fa']) {
        const fmt = eng.evaluateValidation(sCase, rCase, lang).find(c => c.id === 'CHK-02');
        assert.strictEqual(fmt.status, tc.exp, `F-01 fmt [${stdMode}/${lang}] ${tc.label}`);
        assert.strictEqual(fmt.limit, expectedLimit, `F-01 fmt limit [${stdMode}/${lang}] ${tc.label}: got ${fmt.limit}`);
        assert(!fmt.limit.includes('60.0') && !fmt.limit.includes('40.0'), `F-01 limit must not mention 60/40: ${fmt.limit}`);
      }
    }

    // Open Loop: CHK-02 MUST stay N/A and be excluded from active check count (10 active checks)
    const sOpen = Object.assign({ stdMode }, eng.PRESETS.urban12, { ropeLoop: 'open', Dret: null, T0: 0 });
    const envOpen = eng.computeAllLoadScenariosModel(sOpen, { up: '12', down: '0' }).designEnvelope;
    const chk02Open = envOpen.checks.find(c => c.id === 'CHK-02');
    assert.strictEqual(chk02Open.status, 'na', `F-01 Open Loop [${stdMode}]: CHK-02 must be na`);
    assert.strictEqual(chk02Open.util, null, `F-01 Open Loop [${stdMode}]: CHK-02 util must be null`);
    assert.strictEqual(chk02Open.alerts.length, 0, `F-01 Open Loop [${stdMode}]: CHK-02 must emit 0 alerts`);
    assert.strictEqual(envOpen.summary.nActive, 11, `F-01 Open Loop [${stdMode}]: nActive must be 11 (unsheltered)`);
    assert.strictEqual(envOpen.summary.nPass + envOpen.summary.nWarn + envOpen.summary.nFail, 11);
  }

  // B) Unmodified presets with D_ret/d < 80 MUST honestly FAIL CHK-02 in BOTH EN and EN_GB
  for (const [pKey, expRatio] of [['urban12', 1600 / 24], ['mountain12', 2000 / 28], ['short10', 1200 / 18], ['boundary', 1400 / 26]]) {
    for (const stdMode of ['EN', 'EN_GB']) {
      const sP = Object.assign({ stdMode }, eng.PRESETS[pKey]);
      const envP = eng.computeAllLoadScenariosModel(sP, { up: String(sP.cap), down: '0' }).designEnvelope;
      const c2 = envP.checks.find(c => c.id === 'CHK-02');
      approx(c2.metrics.ratioRet, expRatio, 1e-12, `Preset ${pKey} D_ret/d unchanged`);
      assert.strictEqual(c2.status, 'fail', `Preset ${pKey} [${stdMode}] CHK-02 must FAIL (${expRatio.toFixed(1)} < 80)`);
      assert.strictEqual(envP.summary.overallState, 'fail', `Preset ${pKey} [${stdMode}] Design Envelope overall must FAIL`);
    }
  }

  // C) Full UI, Inline Alert, Tab 02, Tab 04, Tab 06 Print Dossier & Design Envelope consistency (EN/EN_GB & en/fa)
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    for (const stdMode of ['EN', 'EN_GB']) {
      rt.api.applyPreset('urban12');
      rt.$('stdModeSelect').value = stdMode;
      rt.$('stdModeSelect').dispatchEvent('change');

      // Default urban12 (Dret=1600, d=24 -> 66.7 < 80, unsheltered CHK-12 fails too): FAIL [10 / 12] across every layer
      assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]', `F-01 UI [${stdMode}/${lang}] top verdict`);
      assert(rt.$('overallStatusBtn').classList.contains('fail'), `F-01 UI [${stdMode}/${lang}] button fail class`);
      assert.strictEqual(rt.$('navComplianceCount').textContent, '10/12');
      assert.strictEqual(rt.$('csTotalVal').textContent, '12');
      assert.strictEqual(rt.$('csPassVal').textContent, '10');
      assert.strictEqual(rt.$('csFailVal').textContent, '2');
      assert(rt.$('inDret').classList.contains('std-fail'), `F-01 UI [${stdMode}/${lang}] inDret must have std-fail`);
      assert(!rt.$('inDret').classList.contains('std-warn'), `F-01 UI [${stdMode}/${lang}] inDret must NOT have std-warn`);
      assert.strictEqual(rt.$('inDret').getAttribute('aria-invalid'), 'true');
      const inlineTxt = stripHtml(rt.$('stdMsg_inDret').innerHTML);
      assert(inlineTxt.includes(expectedLimit) && inlineTxt.includes(expectedClause), `F-01 inline [${stdMode}/${lang}]: ${inlineTxt}`);
      assert(rt.$('tab2ChecksBody').innerHTML.includes(expectedLimit) && rt.$('tab2ChecksBody').innerHTML.includes('badge-rect fail'), 'Tab 02 parity');
      assert(rt.$('validationTableBody').innerHTML.includes('≥ 80.0') && !rt.$('validationTableBody').innerHTML.includes('(EN &amp; GB)') && rt.$('validationTableBody').innerHTML.includes('badge-rect fail'), 'Tab 04 parity (clean limit without repeated standard name)');
      assert(rt.$('dossierChecksBody').innerHTML.includes('badge-rect fail') && rt.$('dossierComplianceRef').textContent.includes('10 / 12'), 'Tab 06 print dossier parity');
      assert(rt.$('printMetaStd').textContent.includes('FAIL [10 / 12]') && rt.$('dossierMetaBlock').textContent.includes('FAIL [10 / 12]'), 'Print metadata parity');
      assert(rt.$('tab3ScenarioBody').innerHTML.includes('FAIL [10 / 12]'), 'Scenario comparison envelope row parity');

      // Isolate CHK-02 boundary with sheltered station: 1919 -> FAIL [10 / 11]; exact 1920 (80.0) -> PASS [11 / 11]
      rt.$('inStationWindShelter').value = 'sheltered';
      rt.$('inStationWindShelter').dispatchEvent('change');
      rt.$('inDret').value = '1919';
      rt.$('inDret').dispatchEvent('input');
      assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 11]', `F-01 UI [${stdMode}/${lang}] Dret=1919 must FAIL`);
      assert(rt.$('inDret').classList.contains('std-fail'));

      rt.$('inDret').value = '1920';
      rt.$('inDret').dispatchEvent('input');
      assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]', `F-01 UI [${stdMode}/${lang}] Dret=1920 (80.0, sheltered) must PASS`);
      assert(!rt.$('inDret').classList.contains('std-fail') && !rt.$('inDret').classList.contains('std-warn'));
      assert.strictEqual(rt.$('inDret').getAttribute('aria-describedby'), null);
      assert.strictEqual(rt.$('stdMsg_inDret').innerHTML, '');

      // Open Loop switches CHK-02 to N/A and drops active count to 10 (sheltered) / 11 (unsheltered)
      rt.$('inDret').value = '1600';
      rt.$('inDret').dispatchEvent('input');
      assert(rt.$('inDret').classList.contains('std-fail'));
      rt.$('inRopeLoop').value = 'open';
      rt.$('inRopeLoop').dispatchEvent('change');
      assert.strictEqual(rt.$('csTotalVal').textContent, '10', `F-01 Open Loop Sheltered UI [${stdMode}/${lang}] csTotalVal=10`);
      assert(rt.$('overallStatusCode').textContent.includes('/ 10]'), `F-01 Open Loop Sheltered UI [${stdMode}/${lang}] denom 10`);
      assert(!rt.$('inDret').classList.contains('std-fail') && !rt.$('inDret').classList.contains('std-warn'));
      assert(rt.$('validationTableBody').innerHTML.includes('badge-rect na') && rt.$('dossierChecksBody').innerHTML.includes('badge-rect na'));
    }
  }
});

// 39. F-06: Bullwheel Ratio (CHK-01: D_bull/d >= 80) in EN & EN_GB (No Advisor-Sketch WARN Weakening; Unified UI/Audit/Print/Envelope)
check('39. F-06: CHK-01 enforces D_bull/d >= 80 (FAIL below, PASS at/above) in EN & EN_GB without advisor-sketch weakening', () => {
  const stripHtml = str => String(str).replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');
  const expectedClause = 'BS EN 12927 Table 6 / GB 19402 4.2.5.1';
  const expectedLimit = '≥ 80.0 (EN & GB)';

  // A) Pure model boundary tests in BOTH EN & EN_GB
  for (const stdMode of ['EN', 'EN_GB']) {
    const cases = [
      { label: 'just-below-80 (1919/24=79.96)', d: 24, Dbull: 1919, exp: 'fail' },
      { label: 'formerly-sketch-warn (1600/24=66.67)', d: 24, Dbull: 1600, exp: 'fail' },
      { label: 'boundary-preset (1612/26=62.0)', d: 26, Dbull: 1612, exp: 'fail' },
      { label: 'legacy-sketch-floor (1440/24=60.0)', d: 24, Dbull: 1440, exp: 'fail' },
      { label: 'below-60 (1300/24=54.17)', d: 24, Dbull: 1300, exp: 'fail' },
      { label: 'exact-80 (1920/24=80.0)', d: 24, Dbull: 1920, exp: 'pass' },
      { label: 'exact-80-fractional (1928/24.1=80.0)', d: 24.1, Dbull: 1928, exp: 'pass' },
      { label: 'just-above-80 (1921/24=80.04)', d: 24, Dbull: 1921, exp: 'pass' },
      { label: 'urban12-default (2000/24=83.33)', d: 24, Dbull: 2000, exp: 'pass' }
    ];
    for (const tc of cases) {
      const sCase = Object.assign({ stdMode }, eng.PRESETS.urban12, { d: tc.d, Dbull: tc.Dbull, Dret: Math.ceil(tc.d * 85), ropeLoop: 'closed' });
      const rCase = eng.computeFunicular(sCase);
      const rawChecks = eng.evaluateChecksModel(sCase, rCase);
      const chk01 = rawChecks.find(c => c.id === 'CHK-01');
      assert.strictEqual(chk01.status, tc.exp, `F-06 [${stdMode}] ${tc.label}: expected ${tc.exp}, got ${chk01.status}`);
      assert.strictEqual(chk01.clause, expectedClause, `F-06 [${stdMode}] ${tc.label}: clause mismatch`);
      approx(chk01.util, (80 / (tc.Dbull / tc.d)) * 100, 1e-9, `F-06 [${stdMode}] ${tc.label} util`);
      if (tc.exp === 'fail') {
        assert.strictEqual(chk01.alerts.length, 1);
        assert.strictEqual(chk01.alerts[0].severity, 'fail');
      } else {
        assert.strictEqual(chk01.alerts.length, 0);
      }
      for (const lang of ['en', 'fa']) {
        const fmt = eng.evaluateValidation(sCase, rCase, lang).find(c => c.id === 'CHK-01');
        assert.strictEqual(fmt.status, tc.exp, `F-06 fmt [${stdMode}/${lang}] ${tc.label}`);
        assert.strictEqual(fmt.limit, expectedLimit, `F-06 fmt limit [${stdMode}/${lang}] ${tc.label}: got ${fmt.limit}`);
        assert(!fmt.limit.includes('60.0') && !fmt.limit.includes('اسکچ') && !fmt.desc.includes('اسکچ') && !fmt.desc.includes('Advisor min'),
          `F-06 [${stdMode}/${lang}] must not weaken standard with advisor sketch: limit="${fmt.limit}" desc="${fmt.desc}"`);
      }
    }
  }

  // B) Unmodified boundary preset (Dbull=1612, Dret=1400, d=26 -> 62.0 & 53.8) MUST FAIL both CHK-01 and CHK-02 in EN & EN_GB
  for (const stdMode of ['EN', 'EN_GB']) {
    const sB = Object.assign({ stdMode }, eng.PRESETS.boundary);
    const envB = eng.computeAllLoadScenariosModel(sB, { up: '12', down: '0' }).designEnvelope;
    assert.strictEqual(envB.checks.find(c => c.id === 'CHK-01').status, 'fail', `boundary [${stdMode}] CHK-01 must FAIL`);
    assert.strictEqual(envB.checks.find(c => c.id === 'CHK-02').status, 'fail', `boundary [${stdMode}] CHK-02 must FAIL`);
    assert.strictEqual(envB.summary.overallState, 'fail', `boundary [${stdMode}] overall must FAIL`);
    if (stdMode === 'EN') {
      assert.strictEqual(envB.summary.nPass, 8);
      assert.strictEqual(envB.summary.nWarn, 1, 'boundary EN has only CHK-07 warn');
      assert.strictEqual(envB.summary.nFail, 3, 'boundary EN (unsheltered) has CHK-01, CHK-02 & CHK-12 fail');
    } else {
      assert.strictEqual(envB.summary.nPass, 7);
      assert.strictEqual(envB.summary.nWarn, 1, 'boundary EN_GB has CHK-06 warn under car-end GB §4.2.4 1.50 m/s²');
      assert.strictEqual(envB.summary.nFail, 4, 'boundary EN_GB (unsheltered) has CHK-01, CHK-02, CHK-07 & CHK-12 fail');
    }
  }

  // C) Full UI, Inline Alert, Tab 02, Tab 04, Tab 06 Print Dossier & Design Envelope consistency (EN/EN_GB & en/fa)
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    for (const stdMode of ['EN', 'EN_GB']) {
      rt.api.applyPreset('urban12');
      rt.$('stdModeSelect').value = stdMode;
      rt.$('stdModeSelect').dispatchEvent('change');
      rt.$('inDret').value = '1920'; // 80.0 PASS so CHK-01 is isolated
      rt.$('inStationWindShelter').value = 'sheltered'; // isolate CHK-01 from unsheltered CHK-12
      rt.$('inStationWindShelter').dispatchEvent('change');
      assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]', `Setup [${stdMode}/${lang}] must start PASS [11 / 11]`);

      // Trigger CHK-01 FAIL at 79.96 (1919/24) and at 66.7 (1600/24 — formerly WARN in EN)
      for (const dBullVal of ['1919', '1600']) {
        rt.$('inDbull').value = dBullVal;
        rt.$('inDbull').dispatchEvent('input');
        assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 11]', `F-06 UI [${stdMode}/${lang}] Dbull=${dBullVal} must FAIL [10 / 11]`);
        assert(rt.$('overallStatusBtn').classList.contains('fail'));
        assert.strictEqual(rt.$('navComplianceCount').textContent, '10/11');
        assert.strictEqual(rt.$('csFailVal').textContent, '1');
        assert(rt.$('inDbull').classList.contains('std-fail') && !rt.$('inDbull').classList.contains('std-warn'));
        assert.strictEqual(rt.$('inDbull').getAttribute('aria-invalid'), 'true');
        const inlineTxt = stripHtml(rt.$('stdMsg_inDbull').innerHTML);
        assert(inlineTxt.includes(expectedLimit) && inlineTxt.includes(expectedClause), `F-06 inline [${stdMode}/${lang}]: ${inlineTxt}`);
        assert(rt.$('tab2ChecksBody').innerHTML.includes(expectedLimit) && rt.$('tab2ChecksBody').innerHTML.includes('badge-rect fail'));
        assert(rt.$('validationTableBody').innerHTML.includes('≥ 80.0') && !rt.$('validationTableBody').innerHTML.includes('(EN &amp; GB)') && rt.$('validationTableBody').innerHTML.includes('badge-rect fail'));
        assert(rt.$('dossierChecksBody').innerHTML.includes('badge-rect fail') && rt.$('dossierComplianceRef').textContent.includes('10 / 11'));
        assert(rt.$('printMetaStd').textContent.includes('FAIL [10 / 11]') && rt.$('dossierMetaBlock').textContent.includes('FAIL [10 / 11]'));
      }

      // Restore exact 80.0 (1920/24) -> PASS [11 / 11] and alert cleared
      rt.$('inDbull').value = '1920';
      rt.$('inDbull').dispatchEvent('input');
      assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]');
      assert(!rt.$('inDbull').classList.contains('std-fail') && !rt.$('inDbull').classList.contains('std-warn'));
      assert.strictEqual(rt.$('inDbull').getAttribute('aria-describedby'), null);
      assert.strictEqual(rt.$('stdMsg_inDbull').innerHTML, '');
    }
  }

  // D) Views and formatters must NOT hardcode or recompute sheave ratio thresholds (80/60/40)
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  assert(!/\b(ratioBull|ratioRet)\s*[<>]=?\s*\d+/.test(fmtSrc + viewsSrc),
    'Neither formatters.js nor views.js may recompute sheave ratio pass/fail thresholds');
});

// 40. F-03: Car-End (Running Gear) Haul-Rope Tension, EN 13796-1 §10.1(a) Formulation & Sensitivity, GB 19402 §8.6.2 & §4.2.4 (1.5 m/s²)
check('40. F-03: Car-end tension CHK-06 across both cars, both dirs, all regimes, GB 1.5 m/s², EN formulation & sensitivity', () => {
  const G = 9.81;

  // Helper: independent manual free-body car-end haul-rope tension [kN] (incl. EN §7.2.3 return-sheave bearing friction)
  const manualCarTensions = (s, qEff, x, acc, m1, m2, dir) => {
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const isClosed = s.ropeLoop === 'closed';
    const fSh = isClosed ? (s.sheaveBearing === 'journal' ? 0.010 : 0.003) : 0;
    const T0N = isClosed ? s.T0 * 1000 : 0;
    const T0_1 = T0N * (1 + dir * fSh);
    const T0_2 = T0N * (1 - dir * fSh);
    const tail1 = isClosed ? x : 0;
    const tail2 = isClosed ? (s.L - x) : 0;
    const Tcar1 = (T0_1 + m1 * G * (sinA + dir * s.fr * cosA) + qEff * tail1 * G * (sinA + dir * s.froller * cosA) + (m1 + qEff * tail1) * acc) / 1000;
    const Tcar2 = (T0_2 + m2 * G * (sinA - dir * s.fr * cosA) + qEff * tail2 * G * (sinA - dir * s.froller * cosA) - (m2 + qEff * tail2) * acc) / 1000;
    return { Tcar1, Tcar2 };
  };

  // A) Audit Report F-03 Example 1 (EN false PASS with bullwheel Tmin=5.534 kN vs real car-end T_car2(L)=2.482 kN < 5.0 kN)
  const sEx1 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, {
    L: 900, H: 200, d: 32, mbl: 682, q: 3.69, Dbull: 2600, Dret: 2600,
    emptyMass: 3200, T0: 0, ropeLoop: 'closed', abEmerg: 1.50, wrap: 360, mu: 0.30
  });
  const rEx1 = eng.computeFunicular(sEx1);
  assert.strictEqual(typeof rEx1.getCarTensionsAt, 'function', 'Model must expose getCarTensionsAt');
  assert(rEx1.trackBrake && rEx1.trackBrake.governing, 'Model must expose structured r.trackBrake');
  const expEx1Car = manualCarTensions(sEx1, sEx1.q, sEx1.L, sEx1.abEmerg, 3200 + 12 * 75, 3200, -1).Tcar2;
  approx(expEx1Car, 2.482074, 1e-4, 'Manual Ex1 T_car2(L) sanity');
  approx(rEx1.TminCar, expEx1Car, 1e-9, 'Ex1 r.TminCar must equal car-end 2.482 kN (not bullwheel 5.534 kN)');
  assert(rEx1.Tmin > 5.5, 'Ex1 bullwheel Tmin stays ~5.534 kN for Euler/sheave reference');
  approx(rEx1.Ttrip, 5.0, 1e-12, 'Ex1 EN Ttrip = 5.0 kN (0.5*3.69*9.81*200/1000 = 3.62 < 5.0)');
  const chk06Ex1 = eng.evaluateChecksModel(sEx1, rEx1).find(c => c.id === 'CHK-06');
  assert.strictEqual(chk06Ex1.status, 'fail', 'Ex1 CHK-06 must FAIL (2.482 < 5.0 kN)');
  assert.strictEqual(chk06Ex1.metrics.car, 2, 'Ex1 governing car must be Car 2 (empty car at bottom)');
  assert.strictEqual(chk06Ex1.metrics.dir, -1, 'Ex1 governing direction must be Reverse (-1)');
  assert.strictEqual(chk06Ex1.metrics.regime, 'emergRev', 'Ex1 governing regime must be emergRev');
  assert.strictEqual(chk06Ex1.metrics.carPosition, 'lower', 'Ex1 governing car position must be lower station');

  // B) Audit Report F-03 Example 2 (EN_GB false WARN with bullwheel 24.767 kN vs real car-end 18.045 kN < 22.533 kN)
  const sEx2 = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.mountain12, {
    T0: 10, abEmerg: 1.50, Dret: 2400
  });
  const rEx2 = eng.computeFunicular(sEx2);
  const expEx2Car = manualCarTensions(sEx2, sEx2.q, sEx2.L, 1.50, 3200 + 12 * 75, 3200, -1).Tcar2;
  const expEx2MaxCar = manualCarTensions(sEx2, sEx2.q, sEx2.L, 1.50, 3200 + 12 * 75, 3200, -1).Tcar1;
  approx(expEx2Car, 18.074532, 1e-4, 'Manual Ex2 T_car2(L) sanity');
  approx(rEx2.TminCar, expEx2Car, 1e-9, 'Ex2 r.TminCar must equal 18.075 kN');
  approx(rEx2.TmaxCar, expEx2MaxCar, 1e-9, 'Ex2 r.TmaxCar must equal 45.0354 kN');
  approx(rEx2.Ttrip, 0.5 * expEx2MaxCar, 1e-12, 'Ex2 EN_GB Ttrip = 0.5 * TmaxCar (22.5177 kN)');
  const chk06Ex2 = eng.evaluateChecksModel(sEx2, rEx2).find(c => c.id === 'CHK-06');
  assert.strictEqual(chk06Ex2.status, 'fail', 'Ex2 EN_GB CHK-06 must FAIL (18.045 < 22.533 kN)');

  // C) Explicit GB 19402 §4.2.4 check (drive brake 1.50 m/s²) when user sets abEmerg < 1.50 m/s²
  const sGb15 = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.mountain12, {
    T0: 12, abServ: 0.50, abEmerg: 0.80, Dret: 2400
  });
  const rGb15 = eng.computeFunicular(sGb15);
  const expGb15Car = manualCarTensions(sGb15, sGb15.q, sGb15.L, 1.50, 3200 + 12 * 75, 3200, -1).Tcar2;
  const expEmerg08Car = manualCarTensions(sGb15, sGb15.q, sGb15.L, 0.80, 3200 + 12 * 75, 3200, -1).Tcar2;
  assert(expEmerg08Car > rGb15.Ttrip && expGb15Car < rGb15.Ttrip,
    `Setup: abEmerg=0.80 (${expEmerg08Car.toFixed(2)}) > Ttrip (${rGb15.Ttrip.toFixed(2)}) > GB 1.50 (${expGb15Car.toFixed(2)})`);
  approx(rGb15.TminCar, expGb15Car, 1e-9, 'EN_GB must evaluate GB §4.2.4 (1.50 m/s²) even when abEmerg=0.80');
  assert.strictEqual(rGb15.trackBrake.governing.category, 'gb15', 'GB §4.2.4 1.50 m/s² regime must govern');
  assert.strictEqual(rGb15.trackBrake.gb15Check.active, true);
  assert.strictEqual(rGb15.trackBrake.gb15Check.aboveTrip, false);
  const chk06Gb15 = eng.evaluateChecksModel(sGb15, rGb15).find(c => c.id === 'CHK-06');
  assert.strictEqual(chk06Gb15.status, 'fail', 'GB §4.2.4 must FAIL CHK-06 when 1.5 m/s² drops T_car below T_trip');

  // Same inputs in EN mode: GB 1.50 m/s² is NOT mandatory -> emerg 0.80 governs and PASSES (> 5.0 kN)
  const sEn08 = Object.assign({}, sGb15, { stdMode: 'EN' });
  const rEn08 = eng.computeFunicular(sEn08);
  approx(rEn08.TminCar, expEmerg08Car, 1e-9, 'EN mode uses abEmerg=0.80 (not GB 1.50 m/s²)');
  assert.strictEqual(rEn08.trackBrake.governing.category, 'emerg');
  assert.strictEqual(eng.evaluateChecksModel(sEn08, rEn08).find(c => c.id === 'CHK-06').status, 'pass');

  // D) Normal regimes (start, cruise, service brake), both cars, both dirs & Open-Loop TmaxCar < Tmax_bull
  // D1: Physical identity T_bull - T_car = haul rope above car (Closed & Open Loop)
  for (const loopMode of ['closed', 'open']) {
    const sId = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { ropeLoop: loopMode, T0: loopMode === 'closed' ? 30 : 0 });
    const rId = eng.computeFunicular(sId);
    const sinA = sId.H / sId.L, cosA = Math.sqrt(1 - sinA * sinA);
    for (const x of [0, sId.L * 0.5, sId.L]) {
      for (const [dir, acc] of [[+1, 0.25], [+1, 0], [+1, -0.5], [-1, -0.25], [-1, 0], [-1, 0.5]]) {
        const bull = rId.getTensionsAt(x, acc, rId.mUp, rId.mDown, sId.fr, dir);
        const car = rId.getCarTensionsAt(x, acc, rId.mUp, rId.mDown, sId.fr, dir);
        const ropeAbove1 = sId.L - x;
        const ropeAbove2 = x;
        const diff1 = (sId.q * ropeAbove1 * (G * (sinA + dir * sId.froller * cosA) + acc)) / 1000;
        const diff2 = (sId.q * ropeAbove2 * (G * (sinA - dir * sId.froller * cosA) - acc)) / 1000;
        approx(bull.T1 - car.Tcar1, diff1, 1e-12, `${loopMode} T1-Tcar1 identity at x=${x},dir=${dir},acc=${acc}`);
        approx(bull.T2 - car.Tcar2, diff2, 1e-12, `${loopMode} T2-Tcar2 identity at x=${x},dir=${dir},acc=${acc}`);
      }
    }
  }

  // D2: Start regime governs when downhill start (-fr - aStart) drops below uphill braking (+fr - ab)
  const sStartGov = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    aStart: 0.60, abServ: 0.40, abEmerg: 0.40, fr: 0.02
  });
  const rStartGov = eng.computeFunicular(sStartGov);
  const expStartCar = manualCarTensions(sStartGov, sStartGov.q, sStartGov.L, sStartGov.aStart, rStartGov.mUp, rStartGov.mDown, +1).Tcar2;
  approx(rStartGov.TminCar, expStartCar, 1e-9, 'Downhill start must govern TminCar when aStart > ab + 2*fr*g*cosA');
  assert.strictEqual(rStartGov.trackBrake.governing.regime, 'startFwd');
  assert.strictEqual(rStartGov.trackBrake.governing.car, 2);
  assert.strictEqual(rStartGov.trackBrake.governing.dir, +1);

  // D3: Open Loop GB §8.6.2 uses TmaxCar (running gear) < Tmax (bullwheel)
  const sOpenGb = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { ropeLoop: 'open', T0: 0 });
  const rOpenGb = eng.computeFunicular(sOpenGb);
  assert(rOpenGb.TmaxCar < rOpenGb.Tmax - 2.0, `Open Loop TmaxCar (${rOpenGb.TmaxCar}) must be strictly less than bullwheel Tmax (${rOpenGb.Tmax})`);
  approx(rOpenGb.TtripGB, Math.max(5.0, 0.5 * rOpenGb.TmaxCar), 1e-12, 'Open Loop GB TtripGB uses 0.5 * TmaxCar at running gear');

  // E) EN threshold formulation (0.5 * q_eff * g * H) & sensitivity to alternative empty-car formula (0.5 * mEmpty * g * sinA)
  const sLong = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, {
    L: 2000, H: 800, q: 4.00, emptyMass: 3200, T0: 5, abEmerg: 1.00, Dret: 2400
  });
  const rLong = eng.computeFunicular(sLong);
  const expTtripAltRope = 0.5 * 4.00 * G * 800 / 1000; // 15.696 kN
  const expTtripAltCar = 0.5 * 3200 * G * (800 / 2000) / 1000; // 6.2784 kN
  const expLongMinCar = manualCarTensions(sLong, sLong.q, sLong.L, 1.00, 3200 + 12 * 75, 3200, -1).Tcar2; // 14.6445 kN
  approx(rLong.TtripEN, expTtripAltRope, 1e-9, 'Long steep line TtripEN = 0.5*q*g*H = 15.696 kN');
  approx(rLong.TtripENAltCar, expTtripAltCar, 1e-9, 'Alternative empty-car threshold = 0.5*mEmpty*g*sinA = 6.2784 kN');
  approx(rLong.TminCar, expLongMinCar, 1e-9, 'Long steep line TminCar = 14.6445 kN');
  assert.strictEqual(eng.evaluateChecksModel(sLong, rLong).find(c => c.id === 'CHK-06').status, 'fail',
    'Long steep line fails under rope-altitude formulation (14.645 < 15.696 kN)');
  assert.strictEqual(rLong.trackBrake.enSensitivity.altCarStatus, 'pass', 'Alternative empty-car interpretation would PASS (14.645 > 6.278*1.1)');
  assert.strictEqual(rLong.trackBrake.enSensitivity.verdictDiffers, true, 'Sensitivity must flag verdict difference');

  // Ice ON in EN mode: qEff in C2 lifts TtripEN above 5.0 kN
  const sMtnIce = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { iceEnabled: true });
  const rMtnIce = eng.computeFunicular(sMtnIce);
  const expIceTtripC2 = 0.5 * rMtnIce.envCombos.combo2.qEff * G * sMtnIce.H / 1000;
  approx(rMtnIce.TtripEN, expIceTtripC2, 1e-9, 'Iced EN TtripEN uses qEff from governing combo C2');
  assert.strictEqual(rMtnIce.envCombos.governing.minTension, 'C2', 'C2 governs minTension margin under ice');

  // F) Design Envelope (n/0, 0/n, n/n, 0/0): Symmetric view cannot mask empty-car CHK-06 FAIL
  const sSymMask = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.mountain12, {
    loadMode: 'sym', paxUp: 12, paxDown: 12, T0: 10, abEmerg: 1.50, Dret: 2400
  });
  const allSymMask = eng.computeAllLoadScenariosModel(sSymMask, { up: '12', down: '12' });
  const symChk06 = allSymMask.scenarios.sym.checks.find(c => c.id === 'CHK-06');
  const envChk06 = allSymMask.designEnvelope.checks.find(c => c.id === 'CHK-06');
  assert(allSymMask.scenarios.sym.r.TminCar > allSymMask.designEnvelope.cases.asym_up.r.TminCar + 2.0,
    'sym (full cars) has higher car-end tension than empty car in n/0');
  assert.strictEqual(envChk06.status, 'fail', 'Design Envelope CHK-06 must FAIL on empty car even when sym is active');
  assert.strictEqual(envChk06.governingCase.code, 'n/0', 'Design Envelope CHK-06 governingCase must be n/0');
  assert.strictEqual(envChk06.metrics.car, 2);

  // G) findOptimalT0 must satisfy car-end TminCar >= Ttrip * TRIP_MARGIN (never pick T0 that fails CHK-06)
  const sOptCase = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.mountain12, { Dret: 2400, abEmerg: 1.50 });
  const optRes = eng.findOptimalT0(sOptCase);
  assert(optRes.foundT0 !== null, 'Feasible T0 must be found');
  const rOpt = eng.computeFunicular(Object.assign({}, sOptCase, { T0: optRes.foundT0 }));
  assert(rOpt.TminCar >= rOpt.Ttrip * eng.DESIGN_STD.T0_OPT.TRIP_MARGIN - 1e-9,
    `findOptimalT0 T0=${optRes.foundT0} must satisfy car-end TminCar (${rOpt.TminCar}) >= ${eng.DESIGN_STD.T0_OPT.TRIP_MARGIN}*Ttrip (${rOpt.Ttrip})`);
  assert.strictEqual(eng.evaluateChecksModel(Object.assign({}, sOptCase, { T0: optRes.foundT0 }), rOpt).find(c => c.id === 'CHK-06').status, 'pass');

  // H) Bilingual views, Print Dossier disclosure & zero threshold recomputation outside model
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('mountain12');
    rt.$('stdModeSelect').value = 'EN';
    rt.$('stdModeSelect').dispatchEvent('change');
    rt.$('inL').value = '2000';
    rt.$('inH').value = '800';
    rt.$('inRopeQ').value = '4.00';
    rt.$('inT0').value = '5';
    rt.$('inDret').value = '2400';
    rt.$('inT0').dispatchEvent('input');

    const tab4Html = rt.$('validationTableBody').innerHTML;
    const dosChecksHtml = rt.$('dossierChecksBody').innerHTML;
    const dosEnvHtml = rt.$('dossierEnvNotesBody').innerHTML;
    assert(tab4Html.includes('14.7 kN') && tab4Html.includes('15.7 kN'), `Tab 04 [${lang}] must show TminCar=14.7 & Ttrip=15.7`);
    assert(dosChecksHtml.includes('14.7 kN') && dosChecksHtml.includes('15.7 kN'), `Dossier checks [${lang}] must show TminCar & Ttrip`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(tab4Html + dosChecksHtml + dosEnvHtml), 'Zero Persian leak in EN F-03 views/dossier');
      assert(dosChecksHtml.includes('Project design') && dosChecksHtml.includes('6.3 kN'), 'EN Tab 06 CHK-06 must label project design formulation & show alt sensitivity 6.3 kN');
      assert(dosEnvHtml.includes('EN 13796-1') && dosEnvHtml.includes('6.3 kN'), 'EN Dossier Section 4 must disclose EN threshold design formulation & sensitivity');
    } else {
      assert(dosChecksHtml.includes('تصمیم طراحی پروژه') && dosChecksHtml.includes('6.3 kN'), 'FA Tab 06 CHK-06 must label project design formulation & show alt sensitivity 6.3 kN');
      assert(dosEnvHtml.includes('تصمیم طراحی پروژه') && dosEnvHtml.includes('6.3 kN'), 'FA Dossier Section 4 must disclose EN threshold design formulation & sensitivity');
    }
  }

  // Views/formatters/charts must NOT recompute Ttrip formulas or 1.5 m/s² / 1.10 margins
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const chartsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  assert(!/0\.5\s*\*\s*(qEff|mEmpty|Tmax)|Ttrip\s*\*\s*1\.1/.test(fmtSrc + viewsSrc + chartsSrc),
    'Neither formatters.js, views.js nor charts.js may recompute Ttrip formulas or warn margins');
});

// 41. F-08: Spliced-Rope Static Safety Factor Ceiling (<= 20 FAIL in Closed Loop, Excluded in Open Loop), Multi-Groove Scope & GB §3.6.3 Starting Inertia
check('41. F-08: Spliced-rope static S_t,stat <= 20 FAIL (closed loop only), Open Loop exclusion, multi-groove scope & GB §3.6.3 1.2x start inertia', () => {
  const G = 9.81;
  const manualBullTensions = (s, qEff, x, acc, m1, m2, dir) => {
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const isClosed = s.ropeLoop === 'closed';
    const fSh = isClosed ? (s.sheaveBearing === 'journal' ? 0.010 : 0.003) : 0;
    const T0N = isClosed ? s.T0 * 1000 : 0;
    const T0_1 = T0N * (1 + dir * fSh);
    const T0_2 = T0N * (1 - dir * fSh);
    const frac = x / s.L;
    const inAbt = frac >= 0.36 - 1e-12 && frac <= 0.64 + 1e-12;
    const frUse = inAbt ? Math.max(s.fr, s.wheelType === 'pneumatic' ? 0.025 : 0.020) : s.fr;
    const l1 = isClosed ? s.L : Math.max(0, s.L - x);
    const l2 = isClosed ? s.L : Math.max(0, x);
    const T1 = (T0_1 + m1 * G * (sinA + dir * frUse * cosA) + qEff * l1 * G * (sinA + dir * s.froller * cosA) + (m1 + qEff * l1) * acc) / 1000;
    const T2 = (T0_2 + m2 * G * (sinA - dir * frUse * cosA) + qEff * l2 * G * (sinA - dir * s.froller * cosA) - (m2 + qEff * l2) * acc) / 1000;
    return { T1, T2 };
  };

  // A) Audit Report F-08 Repro 1: Closed Loop where S_t,dyn = 18.93 <= 20 PASSES dynamically,
  //    but static S_t,stat = 23.47 > 20 (incl. Abt 2.0% + bearing 0.3%) MUST FAIL per BS EN 12930 §7.5.2(d) & BS EN 12927 Table 5
  for (const stdMode of ['EN', 'EN_GB']) {
    const sSpliceHidden = Object.assign({ stdMode }, eng.PRESETS.short10, {
      d: 28, mbl: 522, q: 2.82, Dbull: 2400, Dret: 2400, T0: 15, abEmerg: 1.80, ropeLoop: 'closed'
    });
    const rHidden = eng.computeFunicular(sSpliceHidden);
    const mFull = sSpliceHidden.emptyMass + sSpliceHidden.cap * sSpliceHidden.paxMass; // 2950 kg
    const mEmpty = sSpliceHidden.emptyMass; // 2200 kg
    const expTmaxStat = manualBullTensions(sSpliceHidden, sSpliceHidden.q, 0.5 * sSpliceHidden.L, 0, mFull, mEmpty, +1).T1; // 22.2384 kN (Abt + bearing)
    const expSfStat = sSpliceHidden.mbl / expTmaxStat; // 23.4729...
    approx(expTmaxStat, 22.2384, 1e-3, 'Manual F-08 Repro 1 Tmax_stat sanity');
    approx(expSfStat, 23.4729, 1e-3, 'Manual F-08 Repro 1 S_t,stat sanity');
    assert.strictEqual(rHidden.isSplicedRope, true, `[${stdMode}] Closed loop must set isSplicedRope=true`);
    approx(rHidden.TmaxStat, expTmaxStat, 1e-9, `[${stdMode}] r.TmaxStat must equal static max tension (acc=0)`);
    approx(rHidden.sfCableStat, expSfStat, 1e-9, `[${stdMode}] r.sfCableStat must equal MBL / TmaxStat`);
    assert(rHidden.sfCable < 20.0, `[${stdMode}] Setup sanity: dynamic S_t (${rHidden.sfCable.toFixed(2)}) < 20`);
    const chk03 = eng.evaluateChecksModel(sSpliceHidden, rHidden).find(c => c.id === 'CHK-03');
    assert.strictEqual(chk03.status, 'fail', `[${stdMode}] Closed-loop S_t,stat=23.83 > 20 MUST FAIL CHK-03 (not PASS/WARN)`);
    assert.strictEqual(chk03.metrics.spliceCeilingApplies, true);
    assert.strictEqual(chk03.metrics.overSplice, true);
    approx(chk03.util, (expSfStat / 20.0) * 100, 1e-9, `[${stdMode}] overSplice util = (S_t,stat / 20) * 100`);

    // Design Envelope in sym/custom must preserve CHK-03 spliced-ceiling FAIL
    const sSym = Object.assign({}, sSpliceHidden, { loadMode: 'sym', paxUp: 10, paxDown: 10 });
    const envSym = eng.computeAllLoadScenariosModel(sSym, { up: '10', down: '10' }).designEnvelope;
    assert.strictEqual(envSym.checks.find(c => c.id === 'CHK-03').status, 'fail', `[${stdMode}] Design Envelope CHK-03 must FAIL in sym`);
    assert.strictEqual(envSym.summary.overallState, 'fail', `[${stdMode}] Design Envelope overallState must be fail`);
  }

  // B) Exact Closed-Loop Boundary: S_t,stat = 20.00 -> PASS; S_t,stat = 20.01 -> FAIL (EN & EN_GB)
  const sBndBase = Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, {
    d: 24, q: 2.07, Dbull: 2000, Dret: 2000, T0: 20, abEmerg: 1.00, ropeLoop: 'closed'
  });
  const rBndBase = eng.computeFunicular(sBndBase);
  const exactTmaxStat = rBndBase.TmaxStat;
  for (const stdMode of ['EN', 'EN_GB']) {
    const sEq20 = Object.assign({}, sBndBase, { stdMode, mbl: 20.0 * exactTmaxStat });
    const rEq20 = eng.computeFunicular(sEq20);
    approx(rEq20.sfCableStat, 20.0, 1e-12, `[${stdMode}] Exact S_t,stat = 20.00`);
    assert.strictEqual(eng.evaluateChecksModel(sEq20, rEq20).find(c => c.id === 'CHK-03').status, 'pass',
      `[${stdMode}] Exact S_t,stat = 20.00 must PASS per EN 12927 Table 5 ("equal or less than 20,00")`);

    const sOver20 = Object.assign({}, sBndBase, { stdMode, mbl: 20.01 * exactTmaxStat });
    const rOver20 = eng.computeFunicular(sOver20);
    approx(rOver20.sfCableStat, 20.01, 1e-9, `[${stdMode}] S_t,stat = 20.01`);
    assert.strictEqual(eng.evaluateChecksModel(sOver20, rOver20).find(c => c.id === 'CHK-03').status, 'fail',
      `[${stdMode}] S_t,stat = 20.01 > 20.00 must FAIL in closed loop`);
  }

  // C) Audit Report F-08 Repro 2: Open Loop (unspliced) with S_t,dyn = 23.74 > 20 & S_t,stat = 30.27 > 20 MUST PASS CHK-03
  for (const stdMode of ['EN', 'EN_GB']) {
    const sOpen = Object.assign({ stdMode }, eng.PRESETS.urban12, { ropeLoop: 'open', T0: 0 });
    const rOpen = eng.computeFunicular(sOpen);
    assert.strictEqual(rOpen.isSplicedRope, false, `[${stdMode}] Open loop must set isSplicedRope=false`);
    assert(rOpen.sfCable > 20.0 && rOpen.sfCableStat > 20.0, `[${stdMode}] Open-loop urban12 has S_t > 20 & S_t,stat > 20`);
    const chk03Open = eng.evaluateChecksModel(sOpen, rOpen).find(c => c.id === 'CHK-03');
    assert.strictEqual(chk03Open.status, 'pass', `[${stdMode}] Open Loop must NOT apply spliced-rope ceiling <= 20 (must PASS)`);
    assert.strictEqual(chk03Open.metrics.spliceCeilingApplies, false);
    assert.strictEqual(chk03Open.metrics.overSplice, false);
    const sfReq = stdMode === 'EN_GB' ? 5.0 : 4.2;
    approx(chk03Open.util, (sfReq / rOpen.sfCable) * 100, 1e-9, `[${stdMode}] Open-loop util based on min SF only`);
    const fmtEn = eng.formatCheckForView(chk03Open, 'en');
    const fmtFa = eng.formatCheckForView(chk03Open, 'fa');
    assert(!fmtEn.limit.includes('20.0') && !fmtFa.limit.includes('20.0'),
      `[${stdMode}] Open-loop CHK-03 limit must not show 20.0 splice ceiling: EN="${fmtEn.limit}", FA="${fmtFa.limit}"`);
  }

  // D) Multi-groove drive sheave MUST NOT be inferred from wrap angle alone; out-of-scope must be explicit across all wrap angles
  for (const wrapDeg of [180, 210, 270, 360, 540]) {
    const sW = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { wrap: wrapDeg });
    const rW = eng.computeFunicular(sW);
    assert(rW.multiGrooveScope && rW.multiGrooveScope.checked === false && rW.multiGrooveScope.inferredFromWrap === false,
      `wrap=${wrapDeg}° must NOT infer multi-groove and must explicitly mark checked=false`);
    assert.strictEqual(rW.multiGrooveScope.enClause, 'BS EN 12930 §7.5.2(h)');
    assert.strictEqual(rW.multiGrooveScope.gbClause, 'GB 19402 §5.7.2');
  }

  // E) GB 19402 §3.6.3 Starting Inertia Factor (1.2x with min a_start = 0.15 m/s²) in EN_GB mode ONLY
  // E1: Exact numerical verification on urban12 (EN vs EN_GB)
  const sEnBase = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const sGbBase = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12);
  const rEnBase = eng.computeFunicular(sEnBase);
  const rGbBase = eng.computeFunicular(sGbBase);
  assert.strictEqual(rEnBase.gbStartInertia.active, false);
  approx(rEnBase.gbStartInertia.factor, 1.0, 1e-12);
  approx(rEnBase.gbStartInertia.aStartInertial, 0.25, 1e-12);
  assert.strictEqual(rGbBase.gbStartInertia.active, true);
  approx(rGbBase.gbStartInertia.factor, 1.2, 1e-12);
  approx(rGbBase.gbStartInertia.aStartInertial, 0.30, 1e-12);

  const expStartGb = manualBullTensions(sGbBase, sGbBase.q, 0, 0.30, 3700, 2800, +1);
  const expFuStartGb = (expStartGb.T1 - expStartGb.T2) + (850 * 0.30) / 1000;
  const expPpeakGb = (expFuStartGb * 4.0) / 0.88;
  const expMuStartGb = (1 / Math.PI) * Math.log(expStartGb.T1 / expStartGb.T2);
  approx(rGbBase.startTen.T1, expStartGb.T1, 1e-9, 'EN_GB urban12 startTen.T1 reflects 1.2x inertia (0.30 m/s²)');
  approx(rGbBase.startTen.T2, expStartGb.T2, 1e-9, 'EN_GB urban12 startTen.T2 reflects 1.2x inertia (0.30 m/s²)');
  approx(rGbBase.FuStart, expFuStartGb, 1e-9, 'EN_GB urban12 FuStart reflects 1.2x linear + rotary inertia');
  approx(rGbBase.Ppeak, expPpeakGb, 1e-9, 'EN_GB urban12 Ppeak reflects 1.2x starting inertia');
  approx(rGbBase.muErfNorm, expMuStartGb, 1e-9, 'EN_GB urban12 muErfNorm (governed by startFwd) increases under 1.2x start inertia');
  assert(rGbBase.muErfNorm > rEnBase.muErfNorm + 0.002, 'EN_GB muErfNorm must exceed EN muErfNorm');
  // Kinematics (tripTime, dAcc) must NOT change due to force factor 1.2x
  approx(rGbBase.tripTime, rEnBase.tripTime, 1e-12, 'GB §3.6.3 force factor must not alter kinematic tripTime');
  approx(rGbBase.dAcc, rEnBase.dAcc, 1e-12, 'GB §3.6.3 force factor must not alter kinematic dAcc');

  // E2: GB §3.6.3 minimum starting acceleration floor (0.15 m/s²) when user enters aStart = 0.10 m/s²
  const sLowA = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { aStart: 0.10 });
  const rLowA = eng.computeFunicular(sLowA);
  approx(rLowA.gbStartInertia.aStartBase, 0.15, 1e-12, 'GB §3.6.3 enforces 0.15 m/s² floor for inertial force');
  approx(rLowA.gbStartInertia.aStartInertial, 0.18, 1e-12, 'GB §3.6.3 aStartInertial = 1.2 * max(0.10, 0.15) = 0.18 m/s²');
  const expLowStart = manualBullTensions(sLowA, sLowA.q, 0, 0.18, 3700, 2800, +1);
  approx(rLowA.startTen.T1, expLowStart.T1, 1e-9, 'Low aStart=0.10 in EN_GB uses 0.18 m/s² inertial tension');

  // E3: GB §3.6.3 effect on CHK-03 (Tmax / S_t) when uphill start governs Tmax
  const sStartTmax = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, {
    aStart: 0.70, abServ: 0.50, abEmerg: 0.80, fr: 0.02, froller: 0.03, mbl: 234, Dbull: 2000, Dret: 2000
  });
  const rStartTmaxEn = eng.computeFunicular(Object.assign({}, sStartTmax, { stdMode: 'EN' }));
  const rStartTmaxGb = eng.computeFunicular(sStartTmax);
  const expTmaxStartGb = manualBullTensions(sStartTmax, sStartTmax.q, 0, 0.70 * 1.2, 3700, 2800, +1).T1;
  approx(rStartTmaxGb.Tmax, expTmaxStartGb, 1e-9, 'GB 1.2x uphill start must govern Tmax when it exceeds downhill braking');
  assert(rStartTmaxGb.Tmax > rStartTmaxEn.Tmax + 0.5, 'GB 1.2x start must strictly raise Tmax above EN');
  assert(rStartTmaxEn.sfCable > 5.0 && rStartTmaxGb.sfCable <= 5.0,
    `Setup sanity: EN S_t (${rStartTmaxEn.sfCable.toFixed(3)}) > 5.0 >= EN_GB S_t (${rStartTmaxGb.sfCable.toFixed(3)})`);
  assert.strictEqual(eng.evaluateChecksModel(sStartTmax, rStartTmaxGb).find(c => c.id === 'CHK-03').status, 'fail',
    'GB §3.6.3 1.2x start inertia must push borderline CHK-03 into FAIL');

  // E4: GB §3.6.3 effect on CHK-04 (Normal Euler Non-Slip): PASS in EN -> FAIL in EN_GB
  const sEulerBorder = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    T0: 15, mu: 0.14, wrap: 180, aStart: 0.45, abServ: 0.50, abEmerg: 0.65, fr: 0.015, Dbull: 2000, Dret: 2000
  });
  const rEuEn = eng.computeFunicular(sEulerBorder);
  const rEuGb = eng.computeFunicular(Object.assign({}, sEulerBorder, { stdMode: 'EN_GB' }));
  const muZulNorm = 0.67 * sEulerBorder.mu; // 0.0938
  assert(rEuEn.muErfNorm <= muZulNorm && rEuGb.muErfNorm > muZulNorm,
    `Setup sanity: EN muErfNorm (${rEuEn.muErfNorm.toFixed(4)}) <= ${muZulNorm.toFixed(4)} < EN_GB muErfNorm (${rEuGb.muErfNorm.toFixed(4)})`);
  assert.strictEqual(eng.evaluateChecksModel(sEulerBorder, rEuEn).find(c => c.id === 'CHK-04').status, 'pass', 'EN CHK-04 passes');
  assert.strictEqual(eng.evaluateChecksModel(Object.assign({}, sEulerBorder, { stdMode: 'EN_GB' }), rEuGb).find(c => c.id === 'CHK-04').status, 'fail',
    'GB §3.6.3 1.2x start inertia must push borderline CHK-04 into FAIL');

  // E5: GB §3.6.3 effect on car-end tensions (TmaxCar / TtripGB / CHK-06) & peak starting power (Ppeak / CHK-10)
  const rStartCarEn = eng.computeFunicular(Object.assign({}, sStartTmax, { stdMode: 'EN' }));
  const rStartCarGb = eng.computeFunicular(sStartTmax);
  assert(rStartCarGb.TmaxCar > rStartCarEn.TmaxCar + 0.5, 'GB 1.2x start inertia increases TmaxCar when uphill start governs');
  approx(rStartCarGb.TtripGB, Math.max(5.0, 0.5 * rStartCarGb.TmaxCar), 1e-12, 'TtripGB reflects elevated TmaxCar under GB §3.6.3');
  assert(rStartCarGb.Ppeak > rStartCarEn.Ppeak * 1.05, 'GB 1.2x start inertia strictly raises Ppeak');

  // F) Bilingual Views, Tab 06 Print Dossier & Zero Hardcoded Thresholds Outside Model
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('short10');
    rt.$('stdModeSelect').value = 'EN';
    rt.$('stdModeSelect').dispatchEvent('change');
    rt.$('inRopeD').value = '28';
    rt.$('inRopeD').dispatchEvent('input');
    rt.$('inDbull').value = '2400';
    rt.$('inDret').value = '2400';
    rt.$('inT0').value = '15';
    rt.$('inAbEmerg').value = '1.80';
    rt.$('inAbEmerg').dispatchEvent('input');

    const tab4Html = rt.$('validationTableBody').innerHTML;
    const dosChecksHtml = rt.$('dossierChecksBody').innerHTML;
    const dosEnvHtml = rt.$('dossierEnvNotesBody').innerHTML;
    assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [9 / 12]', `F-08 [${lang}] S_t,stat=23.47 (+CHK-05 at abEmerg=1.80, +unsheltered CHK-12) must FAIL overall`);
    assert(tab4Html.includes('23.47') && tab4Html.includes('20.0'), `Tab 04 [${lang}] must show S_t,stat=23.47 and 20.0 ceiling`);
    assert(dosChecksHtml.includes('23.47') && dosEnvHtml.includes('7.5.2(h)') && dosEnvHtml.includes('5.7.2'),
      `Dossier [${lang}] must show S_t,stat=23.47 and multi-groove out-of-scope clauses`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(tab4Html + dosChecksHtml + dosEnvHtml), 'Zero Persian leak in EN F-08 views/dossier');
      assert(dosEnvHtml.toLowerCase().includes('multi-groove') && dosEnvHtml.toLowerCase().includes('wrap angle'),
        'EN Dossier Section 4 must explicitly state multi-groove is out of scope and not inferred from wrap angle');
    } else {
      assert(dosEnvHtml.includes('چندشیاره') && dosEnvHtml.includes('زاویه پیچش'),
        'FA Dossier Section 4 must explicitly state multi-groove is out of scope and not inferred from wrap angle');
    }
  }

  // Views/formatters/charts must NOT hardcode 20.0 splice ceiling or 1.2 GB start inertia factor
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const chartsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  assert(!/sfCableStat\s*>\s*20|sfCable\s*>\s*20|aStart\s*\*\s*1\.2/.test(fmtSrc + viewsSrc + chartsSrc),
    'Neither formatters.js, views.js nor charts.js may hardcode S_t <= 20 or GB 1.2x start inertia rules');
});

// 42. F-11 + F-10: GB 19402 §3.1.5 Starting Acceleration Ceiling, Emergency Decel Clause Attribution & Slope Verdict / Real Requirements
check('42. F-11 + F-10: GB §3.1.5 a_start <= 0.50 FAIL, GB §5.5.3 emergency decel attribution, no false slope FAIL, Model Limitation >100%, and real slope/drive requirements', () => {
  // A) F-11: Exact a_start boundaries in EN vs EN_GB (BS EN 12930 §7.2.2(a) & GB 19402 §5.1.1 min 0.15; GB 19402 §3.1.5 max 0.50 in EN_GB only)
  const basePass = Object.assign({}, eng.PRESETS.urban12, { Dbull: 2000, Dret: 2000, abServ: 0.50, abEmerg: 1.00 });
  const evalChk08 = (stdMode, overrides) => {
    const s = Object.assign({ stdMode }, basePass, overrides);
    const r = eng.computeFunicular(s);
    const raw = eng.evaluateChecksModel(s, r).find(c => c.id === 'CHK-08');
    const en = eng.evaluateValidation(s, r, 'en').find(c => c.id === 'CHK-08');
    const fa = eng.evaluateValidation(s, r, 'fa').find(c => c.id === 'CHK-08');
    return { s, r, raw, en, fa };
  };

  // EN_GB exact boundaries for a_start
  const gb014 = evalChk08('EN_GB', { aStart: 0.14 });
  assert.strictEqual(gb014.raw.status, 'fail', 'EN_GB a_start=0.14 < 0.15 must FAIL');
  assert.strictEqual(gb014.raw.metrics.aStartMinOk, false, 'EN_GB a_start=0.14 sets aStartMinOk=false');

  const gb015 = evalChk08('EN_GB', { aStart: 0.15 });
  assert.strictEqual(gb015.raw.status, 'pass', 'EN_GB a_start=0.15 exact lower bound must PASS');
  assert.strictEqual(gb015.raw.metrics.aStartOk, true);

  const gb050 = evalChk08('EN_GB', { aStart: 0.50 });
  assert.strictEqual(gb050.raw.status, 'pass', 'EN_GB a_start=0.50 exact upper bound (GB 19402 §3.1.5) must PASS');
  assert.strictEqual(gb050.raw.metrics.aStartMaxOk, true);

  const gb051 = evalChk08('EN_GB', { aStart: 0.51 });
  assert.strictEqual(gb051.raw.status, 'fail', 'EN_GB a_start=0.51 > 0.50 (GB 19402 §3.1.5) MUST FAIL (never PASS or WARN)');
  assert.strictEqual(gb051.raw.metrics.aStartMaxOk, false);
  assert.strictEqual(gb051.raw.metrics.aStartMax, 0.50);
  assert(gb051.raw.util > 100, `EN_GB a_start=0.51 util must exceed 100%, got ${gb051.raw.util}`);
  assert(gb051.raw.alerts.some(a => a.kind === 'chk08Astart' && a.severity === 'fail'), 'EN_GB a_start=0.51 must emit fail inline alert on inAstart');

  const gb090 = evalChk08('EN_GB', { aStart: 0.90 });
  assert.strictEqual(gb090.raw.status, 'fail', 'EN_GB a_start=0.90 MUST FAIL CHK-08 per GB 19402 §3.1.5');
  approx(gb090.raw.util, 180.0, 1e-9, 'EN_GB a_start=0.90 util = (0.90 / 0.50) * 100 = 180%');
  const envGb090 = eng.computeAllLoadScenariosModel(gb090.s);
  assert.strictEqual(envGb090.designEnvelope.summary.overallState, 'fail', 'EN_GB a_start=0.90 must FAIL overall Design Envelope');

  // EN mode exact boundaries for a_start (no upper ceiling in BS EN 12930 §7.2.2)
  assert.strictEqual(evalChk08('EN', { aStart: 0.14 }).raw.status, 'fail', 'EN a_start=0.14 < 0.15 must FAIL');
  assert.strictEqual(evalChk08('EN', { aStart: 0.15 }).raw.status, 'pass', 'EN a_start=0.15 must PASS');
  assert.strictEqual(evalChk08('EN', { aStart: 0.50 }).raw.status, 'pass', 'EN a_start=0.50 must PASS');
  assert.strictEqual(evalChk08('EN', { aStart: 0.51 }).raw.status, 'pass', 'EN a_start=0.51 has no EN ceiling -> PASS');
  const en090 = evalChk08('EN', { aStart: 0.90 });
  assert.strictEqual(en090.raw.status, 'pass', 'EN a_start=0.90 has no EN ceiling -> PASS');
  assert.strictEqual(en090.raw.metrics.aStartMax, null, 'EN mode has no aStartMax ceiling');

  // Service & emergency braking exact boundaries in EN & EN_GB
  assert.strictEqual(evalChk08('EN', { abServ: 0.39 }).raw.status, 'fail', 'EN abServ=0.39 < 0.40 FAIL');
  assert.strictEqual(evalChk08('EN', { abServ: 0.40 }).raw.status, 'pass', 'EN abServ=0.40 PASS');
  assert.strictEqual(evalChk08('EN_GB', { abServ: 0.49 }).raw.status, 'fail', 'EN_GB abServ=0.49 < 0.50 FAIL');
  assert.strictEqual(evalChk08('EN_GB', { abServ: 0.50 }).raw.status, 'pass', 'EN_GB abServ=0.50 PASS');
  assert.strictEqual(evalChk08('EN_GB', { abEmerg: 1.50 }).raw.status, 'pass', 'EN_GB abEmerg=1.50 exact TSG bound PASS');
  assert.strictEqual(evalChk08('EN_GB', { abEmerg: 1.51 }).raw.status, 'warn', 'EN_GB abEmerg=1.51 > 1.50 TSG WARN');
  assert.strictEqual(evalChk08('EN_GB', { abEmerg: 2.00 }).raw.status, 'warn', 'EN_GB abEmerg=2.00 exact GB bound -> TSG WARN (not FAIL)');
  assert.strictEqual(evalChk08('EN_GB', { abEmerg: 2.01 }).raw.status, 'fail', 'EN_GB abEmerg=2.01 > 2.00 GB §5.5.3 FAIL');
  assert.strictEqual(evalChk08('EN', { abEmerg: 2.00 }).raw.status, 'pass', 'EN abEmerg=2.00 exact bound PASS');
  assert.strictEqual(evalChk08('EN', { abEmerg: 2.01 }).raw.status, 'fail', 'EN abEmerg=2.01 > 2.00 FAIL');

  // B) F-11: Clause attribution for emergency braking ceiling (GB 19402 §5.5.3, NOT BS EN 12930 §7.2.2)
  assert.strictEqual(en090.raw.metrics.clauses.abEmergMax, 'GB 19402 §5.5.3', 'abEmerg ceiling must be attributed to GB 19402 §5.5.3');
  assert(en090.raw.metrics.clauses.abEmergEnNote.includes('13223'), 'EN mode must expose EN 13223 source limitation note');
  assert(en090.en.subLimits.abEmerg.includes('GB §5.5.3'), `EN CHK-08 abEmerg subLimit must attribute ≤ 2.00 to GB §5.5.3, got: ${en090.en.subLimits.abEmerg}`);
  assert(gb050.raw.clause.includes('3.1.5') && gb050.raw.clause.includes('5.5.3'), `EN_GB CHK-08 clause must cite GB 3.1.5 and 5.5.3, got: ${gb050.raw.clause}`);
  assert(en090.raw.clause.includes('5.5.3') && !/7\.2\.2\s*\/?\s*≤\s*2\.0/.test(en090.raw.clause),
    `EN CHK-08 clause must scope EN 12930 §7.2.2 to min and attribute ≤ 2.00 to GB 19402 §5.5.3, got: ${en090.raw.clause}`);

  // C) F-10: Removal of unfounded slope FAIL & explicit Model Limitation above 100% (45°)
  const evalChk09 = (stdMode, overrides) => {
    const s = Object.assign({ stdMode }, basePass, overrides);
    const r = eng.computeFunicular(s);
    const raw = eng.evaluateChecksModel(s, r).find(c => c.id === 'CHK-09');
    const en = eng.evaluateValidation(s, r, 'en').find(c => c.id === 'CHK-09');
    const fa = eng.evaluateValidation(s, r, 'fa').find(c => c.id === 'CHK-09');
    return { s, r, raw, en, fa };
  };

  // Stoosbahn/Gelmerbahn-like steep legal funicular: L=450, H=330 -> grade=107.84%, alpha=47.17°
  for (const mode of ['EN', 'EN_GB']) {
    const steep = evalChk09(mode, { L: 450, H: 330 });
    assert(steep.r.gradePct > 107 && steep.r.gradePct < 108, 'Setup: grade ≈ 107.8%');
    assert.strictEqual(steep.raw.status, 'warn', `F-10 [${mode}] grade=107.8% must be WARN (Model Limitation), NEVER standards FAIL`);
    assert.strictEqual(steep.raw.metrics.exceedsModelDomain, true);
    assert.strictEqual(steep.raw.metrics.verdictKind, 'modelLimitation');
    assert.strictEqual(steep.raw.alerts.length, 1);
    assert.strictEqual(steep.raw.alerts[0].severity, 'warn', `F-10 [${mode}] >100% inline alert must be warn, not fail`);
    assert(steep.en.desc.toLowerCase().includes('model limitation'), `EN desc must explicitly name Model Limitation, got: ${steep.en.desc}`);
    assert(steep.fa.desc.includes('محدودیت مدل'), `FA desc must explicitly name محدودیت مدل, got: ${steep.fa.desc}`);
  }

  // Exact 100.0% (45.0°) boundary vs just above (100.2%)
  const at100 = evalChk09('EN', { L: 1000, H: 1000 / Math.SQRT2 });
  approx(at100.r.gradePct, 100.0, 1e-9);
  assert.strictEqual(at100.raw.metrics.exceedsModelDomain, false, 'Exact 100.0% (45.0°) is within model domain');
  assert.strictEqual(at100.raw.status, 'pass', 'Exact 100.0% (45.0°) must PASS CHK-09');
  const over100 = evalChk09('EN', { L: 1000, H: 707.8 }); // grade ≈ 100.19%
  assert(over100.r.gradePct > 100.0 && over100.r.gradePct < 100.5);
  assert.strictEqual(over100.raw.metrics.exceedsModelDomain, true, '100.2% exceeds 100% model domain');
  assert.strictEqual(over100.raw.status, 'warn', '100.2% triggers Model Limitation WARN (never FAIL)');

  // D) F-10: Real standard requirements at exact boundaries in EN and EN_GB
  // D1: Rigid track bed (BS EN 13107 §11.6.1: > 30%; GB 19402 §7.5.3: > 30% rigid, ballast ONLY if < 30% AND v < 5 m/s)
  const g299 = evalChk09('EN_GB', { L: Math.hypot(1000, 299), H: 299, v: 4.9 });
  assert.strictEqual(g299.raw.metrics.requirements.rigidBedRequired, false, '29.9% does not require rigid bed');
  assert.strictEqual(g299.raw.metrics.requirements.ballastPermittedEn, true);
  assert.strictEqual(g299.raw.metrics.requirements.ballastPermittedGb, true, 'GB §7.5.3: 29.9% < 30% and v=4.9 < 5 m/s permits ballast');

  const g300 = evalChk09('EN_GB', { L: Math.hypot(1000, 300), H: 300, v: 4.0 });
  approx(g300.r.gradePct, 30.0, 1e-9);
  assert.strictEqual(g300.raw.metrics.requirements.rigidBedEn, false, 'EN 13107 §11.6.1: exact 300‰ (30.0%) still permits ballast');
  assert.strictEqual(g300.raw.metrics.requirements.rigidBedGbGrade, false, 'GB §7.5.3: exact 30.0% is not > 30%');
  assert.strictEqual(g300.raw.metrics.requirements.ballastPermittedGb, false, 'GB §7.5.3: ballast requires strictly < 30%');

  const g25v5 = evalChk09('EN_GB', { L: Math.hypot(1000, 250), H: 250, v: 5.0 });
  assert.strictEqual(g25v5.raw.metrics.requirements.ballastPermittedGb, false, 'GB §7.5.3: v=5.0 m/s excludes crushed-stone ballast');
  assert.strictEqual(g25v5.raw.metrics.requirements.gbBallastExcludedBySpeedOrEqual30, true);

  const g301 = evalChk09('EN', { L: Math.hypot(1000, 301), H: 301, v: 4.0 });
  assert.strictEqual(g301.raw.metrics.requirements.rigidBedEn, true, 'EN 13107 §11.6.1: 30.1% > 30% mandates solid track');
  assert.strictEqual(g301.raw.metrics.requirements.rigidBedRequired, true);
  assert.strictEqual(g301.raw.status, 'pass', '30.1% solid track requirement is PASS, not WARN/FAIL');

  // D2: EN 12929-1 §10.1.1 Recovery Drive (L > 500 m)
  assert.strictEqual(evalChk09('EN', { L: 500, H: 100 }).raw.metrics.requirements.enRecoveryMandatory, false, 'L=500 m exact allows conditional omission');
  assert.strictEqual(evalChk09('EN', { L: 501, H: 100 }).raw.metrics.requirements.enRecoveryMandatory, true, 'L=501 m mandates recovery drive per EN 12929-1 §10.1.1');

  // D3: GB 19402 §5.2.1 Auxiliary/Emergency Drive — all 4 calculable triggers at exact boundaries
  // Trigger 1: grade >= 60% (59.9% vs 60.0%)
  const g599Gb = evalChk09('EN_GB', { L: Math.hypot(400, 239.6), H: 239.6, cap: 12 });
  assert.strictEqual(g599Gb.raw.metrics.requirements.gbAuxByGrade, false, '59.9% < 60% does not trigger GB §5.2.1 grade');
  assert.strictEqual(g599Gb.raw.metrics.requirements.gbAuxRequired, false);

  const g600Gb = evalChk09('EN_GB', { L: Math.hypot(400, 240.0), H: 240.0, cap: 12 });
  approx(g600Gb.r.gradePct, 60.0, 1e-9);
  assert.strictEqual(g600Gb.raw.metrics.requirements.gbAuxByGrade, true, 'Exact 60.0% reaches 60% per GB §5.2.1');
  assert.strictEqual(g600Gb.raw.metrics.requirements.gbAuxRequired, true);
  assert.deepStrictEqual(g600Gb.raw.metrics.requirements.gbAuxTriggers, ['grade']);
  assert.strictEqual(g600Gb.raw.metrics.requirements.gbDualPowerRequired, true, 'GB §6.1.1 dual power required with §5.2.1');
  assert.strictEqual(g600Gb.raw.status, 'pass', '60% GB §5.2.1 aux-drive trigger is a requirement, not a slope prohibition/FAIL');

  // Same 60.0% in EN mode: NOT a GB requirement, NOT a WARN or FAIL
  const g600En = evalChk09('EN', { L: Math.hypot(400, 240.0), H: 240.0, cap: 12 });
  assert.strictEqual(g600En.raw.metrics.requirements.gbAuxRequired, false, 'EN mode does not enforce GB §5.2.1');
  assert.strictEqual(g600En.raw.status, 'pass', 'EN mode 60% grade is PASS (no ski-tow 60% rule for funiculars)');

  // Trigger 2: H >= 500 m (499 m vs 500 m, with grade < 60%, L <= 1000, cap < 50)
  const h499Gb = evalChk09('EN_GB', { L: 1000, H: 499, cap: 12 });
  assert.strictEqual(h499Gb.raw.metrics.requirements.gbAuxByH, false);
  assert.strictEqual(h499Gb.raw.metrics.requirements.gbAuxRequired, false);
  const h500Gb = evalChk09('EN_GB', { L: 1000, H: 500, cap: 12 }); // grade = 57.7% < 60%
  assert(h500Gb.r.gradePct < 60, 'Setup: H=500, L=1000 has grade=57.7% < 60%');
  assert.strictEqual(h500Gb.raw.metrics.requirements.gbAuxByH, true, 'Exact H=500 m triggers GB §5.2.1');
  assert.deepStrictEqual(h500Gb.raw.metrics.requirements.gbAuxTriggers, ['H']);
  assert.strictEqual(h500Gb.raw.metrics.requirements.gbAuxRequired, true);

  // Trigger 3: L > 1000 m (1000 m vs 1001 m)
  const l1000Gb = evalChk09('EN_GB', { L: 1000, H: 200, cap: 12 });
  assert.strictEqual(l1000Gb.raw.metrics.requirements.gbAuxByL, false, 'Exact L=1000 m does not exceed 1000 m');
  const l1001Gb = evalChk09('EN_GB', { L: 1001, H: 200, cap: 12 });
  assert.strictEqual(l1001Gb.raw.metrics.requirements.gbAuxByL, true, 'L=1001 m exceeds 1000 m per GB §5.2.1');
  assert.deepStrictEqual(l1001Gb.raw.metrics.requirements.gbAuxTriggers, ['L']);
  assert.strictEqual(l1001Gb.raw.metrics.requirements.gbAuxRequired, true);

  // Trigger 4: effective line passenger load 2*cap >= 100 (cap=49 -> 98 vs cap=50 -> 100)
  const p49Gb = evalChk09('EN_GB', { L: 400, H: 100, cap: 49 });
  assert.strictEqual(p49Gb.raw.metrics.requirements.gbAuxByLinePax, false);
  assert.strictEqual(p49Gb.raw.metrics.requirements.gbAuxRequired, false);
  const p50Gb = evalChk09('EN_GB', { L: 400, H: 100, cap: 50 });
  assert.strictEqual(p50Gb.raw.metrics.linePax, 100);
  assert.strictEqual(p50Gb.raw.metrics.requirements.gbAuxByLinePax, true, '2*cap=100 reaches 100 persons/line per GB §5.2.1');
  assert.deepStrictEqual(p50Gb.raw.metrics.requirements.gbAuxTriggers, ['linePax']);
  assert.strictEqual(p50Gb.raw.metrics.requirements.gbAuxRequired, true);
  assert.strictEqual(p50Gb.raw.metrics.requirements.gbTunnelNotModeled, true);

  // E) Bilingual UI, Tab 04, Tab 06 Print Dossier & Zero Hardcoded Thresholds Outside Model
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    rt.$('stdModeSelect').value = 'EN_GB';
    rt.$('stdModeSelect').dispatchEvent('change');
    rt.$('inDbull').value = '2000';
    rt.$('inDret').value = '2000';
    rt.$('inAstart').value = '0.90';
    rt.$('inAstart').dispatchEvent('input');
    assert(rt.$('inAstart').classList.contains('std-fail'), `F-11 [${lang}] aStart=0.90 in EN_GB must mark inAstart std-fail`);
    assert(rt.$('overallStatusCode').textContent.startsWith('FAIL'), `F-11 [${lang}] aStart=0.90 in EN_GB must FAIL overall`);

    // Now fix aStart=0.25 and test ultra-steep grade=107.8% (L=450, H=330) -> CHK-09 WARN (Model Limitation), NOT FAIL
    rt.$('inAstart').value = '0.25';
    rt.$('inAstart').dispatchEvent('input');
    rt.$('inH').value = '330';
    rt.$('inH').dispatchEvent('input');
    assert(rt.$('inH').classList.contains('std-warn') && !rt.$('inH').classList.contains('std-fail'),
      `F-10 [${lang}] grade=107.8% must tint inH std-warn (Model Limitation), never std-fail`);
    assert.strictEqual(rt.$('inH').getAttribute('aria-invalid'), null, `F-10 [${lang}] Model Limitation warn must not set aria-invalid`);
    const tab4Html = rt.$('validationTableBody').innerHTML;
    const dosChecksHtml = rt.$('dossierChecksBody').innerHTML;
    const dosEnvHtml = rt.$('dossierEnvNotesBody').innerHTML;
    if (lang === 'en') {
      assert(tab4Html.includes('Model Limitation') && dosChecksHtml.includes('Model Limitation'), 'EN Tab 04 & Tab 06 must show Model Limitation');
      assert(dosEnvHtml.includes('EN 13223') && dosEnvHtml.includes('GB 19402 §5.5.3'), 'EN Dossier Section 4 must explain EN 13223 limitation & GB §5.5.3 attribution');
      assert(!/[\u0600-\u06FF]/.test(tab4Html + dosChecksHtml + dosEnvHtml), 'Zero Persian leak in EN F-11/F-10 views/dossier');
    } else {
      assert(tab4Html.includes('محدودیت مدل') && dosChecksHtml.includes('محدودیت مدل'), 'FA Tab 04 & Tab 06 must show محدودیت مدل');
      assert(dosEnvHtml.includes('EN 13223') && dosEnvHtml.includes('GB 19402 §5.5.3'), 'FA Dossier Section 4 must explain EN 13223 limitation & GB §5.5.3 attribution');
    }
  }

  // Strict Model/UI separation: formatters.js, views.js, charts.js, simulator.js must NOT recompute F-11/F-10 thresholds
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const chartsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  const simSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'simulator.js'), 'utf8');
  assert(!/gradePct\s*>\s*m\.absMaxPct|gradePct\s*>\s*m\.normMaxPct|gradePct\s*>\s*m\.rigidBedPct|gradePct\s*[>≥]\s*(30|60|100)|aStart\s*>\s*0\.5/.test(fmtSrc + viewsSrc + chartsSrc + simSrc),
    'UI/formatters/charts/simulator must NOT recompute slope or aStart thresholds outside model.js');
});

// 43. F-09: Brake Model — Capacity vs Applied Torque vs Deceleration, Power-Flow Gearbox Efficiency, Direct-on-Sheave Safety Brake & GB §5.5.2
check('43. F-09: Brake capacity/applied/decel separation, HS power-flow eta direction, direct-on-sheave safety brake & GB §5.5.2', () => {
  const G = 9.81;

  // A) First-principles hand calculation on urban12 (EN)
  const s = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const r = eng.computeFunicular(s);

  const sinA = 120 / 450;
  const R = 2.0 / 2; // 1.0 m
  const mFull = 3700;
  const mEmpty = 2800;
  const mRope = 2 * 2.07 * 450; // 1863 kg
  const mLinWorst = mFull + mEmpty + mRope; // 8363 kg
  const mEqRot = 850 / (R * R); // 850 kg
  const mEffWorst = mLinWorst + mEqRot; // 9213 kg
  const bullPerDecel = mEffWorst * R; // 9213 N*m / (m/s^2)
  const Nbull = (60 * 4.0) / (Math.PI * 2.0);
  const GR = 1480 / Nbull;

  const Mstat = (mFull - mEmpty) * G * sinA * R; // 2354.40 N*m
  const MdynServ = bullPerDecel * 0.50; // 4606.50 N*m
  const MdynEmerg = bullPerDecel * 1.00; // 9213.00 N*m
  const TapplyServ = Mstat + MdynServ; // 6960.90 N*m (NO Sb on Mdyn!)
  const TapplyEmerg = Mstat + MdynEmerg; // 11567.40 N*m (NO Sb on Mdyn!)
  const TholdCap = 1.5 * Mstat; // 3531.60 N*m (Sb design factor ONLY on Mstat)
  const TservHsPowerFlow = (TapplyServ * 0.88) / GR; // 158.0942 N*m (bullwheel -> gearbox -> HS)
  const TservHsNoLoss = TapplyServ / GR; // 179.6525 N*m
  const TemergHsPowerFlow = (TapplyEmerg * 0.88) / GR; // 262.7168 N*m (ref only)
  const TemergHsNoLoss = TapplyEmerg / GR; // 298.5418 N*m

  approx(r.MstatBull, Mstat, 1e-8, 'F-09 MstatBull');
  approx(r.MdynServ, MdynServ, 1e-8, 'F-09 MdynServ');
  approx(r.MdynEmerg, MdynEmerg, 1e-8, 'F-09 MdynEmerg');
  approx(r.TbrakeServBull, TapplyServ, 1e-8, 'F-09 TbrakeServBull must be applied Mstat+Mdyn (NOT Sb*(Mstat+Mdyn))');
  approx(r.TbrakeEmergBull, TapplyEmerg, 1e-8, 'F-09 TbrakeEmergBull must be applied Mstat+Mdyn (NOT Sb*(Mstat+Mdyn))');
  approx(r.TbrakeHoldCapBull, TholdCap, 1e-8, 'F-09 static holding design capacity = Sb * Mstat');
  approx(r.TbrakeServCapBull, Math.max(TapplyServ, TholdCap), 1e-8, 'F-09 service min required capacity');
  approx(r.TbrakeEmergCapBull, Math.max(TapplyEmerg, TholdCap), 1e-8, 'F-09 emergency min required capacity');
  approx(r.etaRev, 0.88, 1e-12, 'F-09 no unreferenced REV_ETA_DROP=0.03 magic offset');

  // Resulting controlled deceleration from applied torque equals exact design deceleration (NOT 1.63 / 2.14 m/s^2)
  assert(r.braking && r.braking.serv && r.braking.emerg, 'Model must expose structured r.braking');
  approx(r.braking.serv.controlled.decelDown, 0.50, 1e-12, 'Service controlled downhill decel == abServ');
  approx(r.braking.emerg.controlled.decelDown, 1.00, 1e-12, 'Emergency controlled downhill decel == abEmerg');
  approx((r.TbrakeEmergBull - Mstat) / bullPerDecel, 1.00, 1e-12, 'Physical consistency: applied emergency torque produces abEmerg');
  approx(r.braking.serv.unregulated.decelUp, (TapplyServ + Mstat) / bullPerDecel, 1e-12, 'Service unregulated uphill decel');
  approx(r.braking.emerg.unregulated.decelUp, (TapplyEmerg + Mstat) / bullPerDecel, 1e-12, 'Emergency unregulated uphill decel (~1.511 m/s^2 <= 2.00)');
  assert(r.braking.emerg.unregulated.decelUp < 2.00, 'urban12 unregulated uphill decel at T_apply is ~1.511 < 2.00');

  // Static holding design factor Sb transparency: design assumption, NOT EN/GB mandate, ONLY on Mstat
  assert.strictEqual(r.braking.staticHold.isStandardMandate, false, 'Sb must NOT be presented as an EN/GB standard mandate');
  assert.strictEqual(r.braking.staticHold.appliedOnlyToStatic, true, 'Sb must apply ONLY to Mstat');
  assert.strictEqual(r.braking.staticHold.designFactorSb, 1.5);

  // B) Increasing Sb (larger static hold capacity) must NOT increase applied braking torque, decel, or stopping distance
  const rSb24 = eng.computeFunicular(Object.assign({}, s, { Sb: 2.4 }));
  approx(rSb24.TbrakeHoldCapBull, 2.4 * Mstat, 1e-8, 'Sb=2.4 scales ONLY static holding capacity');
  approx(rSb24.TbrakeServBull, r.TbrakeServBull, 1e-12, 'Sb=2.4 must NOT alter applied service braking torque');
  approx(rSb24.TbrakeEmergBull, r.TbrakeEmergBull, 1e-12, 'Sb=2.4 must NOT alter applied emergency braking torque');
  approx(rSb24.braking.emerg.controlled.decelDown, 1.00, 1e-12, 'Sb=2.4 must NOT inflate deceleration');
  approx(rSb24.stopDistServ, r.stopDistServ, 1e-12, 'Sb=2.4 must NOT alter service stop distance');
  approx(rSb24.stopDistEmerg, r.stopDistEmerg, 1e-12, 'Sb=2.4 must NOT alter emergency stop distance');

  // Capacity > Applied case (steep high-payload low-abServ): staticHold governs required capacity, while applied torque & decel stay controlled!
  const sHoldGov = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    L: 450, H: 250, emptyMass: 1500, cap: 40, paxUp: 40, paxDown: 0, abServ: 0.25, Sb: 2.2
  });
  const rHoldGov = eng.computeFunicular(sHoldGov);
  assert(rHoldGov.TbrakeHoldCapBull > rHoldGov.TbrakeServBull, 'Setup: Sb*Mstat exceeds Mstat+MdynServ');
  approx(rHoldGov.TbrakeServCapBull, rHoldGov.TbrakeHoldCapBull, 1e-8, 'Required capacity reflects max(applied, Sb*Mstat)');
  assert.strictEqual(rHoldGov.braking.serv.capacity.governingBasis, 'staticHold');
  assert.strictEqual(rHoldGov.braking.serv.capacity.capacityExceedsApplied, true);
  approx(rHoldGov.TbrakeServBull, rHoldGov.MstatBull + rHoldGov.MdynServ, 1e-8, 'Applied torque remains Mstat+Mdyn even when capacity > applied');
  approx(rHoldGov.braking.serv.controlled.decelDown, 0.25, 1e-12, 'Controlled decel remains 0.25 m/s^2 even when capacity > applied');

  // C) Gearbox power-flow efficiency direction for High-Speed Shaft braking torque
  approx(r.TbrakeServHigh, TservHsPowerFlow, 1e-8, 'TbrakeServHigh = T_bull * eta / GR (power flows bullwheel -> gearbox -> HS)');
  approx(r.TbrakeServHighNoLoss, TservHsNoLoss, 1e-8, 'Conservative lossless HS torque = T_bull / GR');
  approx(r.TbrakeEmergHigh, TemergHsPowerFlow, 1e-8, 'Reference TbrakeEmergHigh = T_bull * eta / GR');
  approx(r.TbrakeEmergHighNoLoss, TemergHsNoLoss, 1e-8, 'Reference lossless HS torque = T_bull / GR');
  assert(r.TbrakeServHigh < r.TbrakeServHighNoLoss, 'Gearbox friction assists braking so HS torque with eta<1 is strictly < lossless T_bull/GR');
  assert.strictEqual(r.braking.gearboxPowerFlow.powerFlowDirection, 'bullwheelToHighSpeed');

  // Monotonicity opposite to motoring: lowering eta from 0.95 to 0.70 INCREASES motor power but DECREASES HS braking torque!
  const rEtaHi = eng.computeFunicular(Object.assign({}, s, { eta: 0.95 }));
  const rEtaLo = eng.computeFunicular(Object.assign({}, s, { eta: 0.70 }));
  assert(rEtaLo.Pmotor > rEtaHi.Pmotor, 'Motoring (HS -> LS): lower eta requires MORE motor power');
  assert(rEtaLo.TbrakeServHigh < rEtaHi.TbrakeServHigh, 'Braking (LS -> HS): lower eta transmits LESS torque to HS brake');
  approx(rEtaLo.TbrakeServHigh / rEtaHi.TbrakeServHigh, 0.70 / 0.95, 1e-12, 'Exact linear proportionality of HS brake torque to eta');

  // D) Mandatory safety brake location: direct on drive sheave (bullwheel) per EN 12929-1 §10.2.1 & GB 19402 §5.1.4
  assert.strictEqual(r.braking.location.safetyBrakeDirectOnBullwheel, true);
  assert.strictEqual(r.braking.location.highSpeedShaftSufficientForSafety, false);
  assert.strictEqual(r.braking.location.independentSystemsMin, 2);
  assert.strictEqual(r.braking.location.enClause, 'BS EN 12929-1 §10.2.1');
  assert.strictEqual(r.braking.location.gbClause, 'GB 19402 §5.1.4');
  assert.strictEqual(r.braking.serv.highSpeedShaftAllowed, true);
  assert.strictEqual(r.braking.emerg.highSpeedShaftAllowed, false);

  // E) GB 19402 §5.5.2 (-15% brake force stopping condition) — separate & unmixed with Sb!
  const expServ85 = 0.85 * TapplyServ;
  const expServDecel85 = (expServ85 - Mstat) / bullPerDecel;
  const expEmerg85 = 0.85 * TapplyEmerg;
  const expEmergDecel85 = (expEmerg85 - Mstat) / bullPerDecel;
  approx(r.braking.serv.gbReducedForce.torque85Bull, expServ85, 1e-8, 'GB §5.5.2 85% service torque');
  approx(r.braking.serv.gbReducedForce.decel85, expServDecel85, 1e-10, 'GB §5.5.2 85% service decel');
  approx(r.braking.serv.gbReducedForce.stopDist85, (4.0 * 4.0) / (2 * expServDecel85), 1e-9, 'GB §5.5.2 85% service stopDist');
  assert.strictEqual(r.braking.serv.gbReducedForce.canStop, true);
  approx(r.braking.emerg.gbReducedForce.torque85Bull, expEmerg85, 1e-8, 'GB §5.5.2 85% emergency torque');
  approx(r.braking.emerg.gbReducedForce.decel85, expEmergDecel85, 1e-10, 'GB §5.5.2 85% emergency decel');
  assert.strictEqual(r.braking.emerg.gbReducedForce.canStop, true);
  // Changing Sb MUST NOT affect GB §5.5.2 check
  approx(rSb24.braking.serv.gbReducedForce.decel85, expServDecel85, 1e-12, 'GB §5.5.2 must remain completely independent of Sb');
  approx(rSb24.braking.emerg.gbReducedForce.decel85, expEmergDecel85, 1e-12, 'GB §5.5.2 emergency must remain independent of Sb');

  // Steep high-payload line where abServ=0.50 passes §5.5.1, yet 15% brake force reduction FAILS §5.5.2 (0.85*T_apply < Mstat)!
  const sGb552FailBase = Object.assign({}, eng.PRESETS.urban12, {
    L: 450, H: 300, emptyMass: 1000, cap: 50, paxUp: 50, paxDown: 0, paxMass: 75,
    q: 1.5, Jrot: 0, Dbull: 2000, Dret: 2000, abServ: 0.50, abEmerg: 1.00, aStart: 0.25, Sb: 2.5
  });
  const rGb552En = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, sGb552FailBase));
  const rGb552Strict = eng.computeFunicular(Object.assign({ stdMode: 'EN_GB' }, sGb552FailBase));
  // Hand check: Mstat = 3750*9.81*(2/3)*1 = 24525; MdynServ = (4750+1000+1350)*0.5*1 = 3550; 0.85*(28075) = 23863.75 < 24525
  approx(rGb552Strict.MstatBull, 24525.0, 1e-8, 'GB §5.5.2 fail case Mstat');
  approx(rGb552Strict.MdynServ, 3550.0, 1e-8, 'GB §5.5.2 fail case MdynServ');
  assert.strictEqual(rGb552Strict.braking.serv.gbReducedForce.canStop, false, 'At 85% force (23.86 < 24.53 kN·m), car CANNOT stop');
  assert(rGb552Strict.braking.serv.gbReducedForce.decel85 < 0, 'Negative net decel under 15% loss');
  assert.strictEqual(rGb552Strict.braking.serv.gbReducedForce.stopDist85, Infinity);
  const chk08GbFail = eng.evaluateChecksModel(Object.assign({ stdMode: 'EN_GB' }, sGb552FailBase), rGb552Strict).find(c => c.id === 'CHK-08');
  assert.strictEqual(chk08GbFail.status, 'fail', 'EN_GB CHK-08 MUST FAIL when GB 19402 §5.5.2 15%-reduced-force stop fails (even with Sb=2.5!)');
  assert.strictEqual(chk08GbFail.metrics.gbReducedForce.ok, false);
  const chk08EnPass = eng.evaluateChecksModel(Object.assign({ stdMode: 'EN' }, sGb552FailBase), rGb552En).find(c => c.id === 'CHK-08');
  assert.strictEqual(chk08EnPass.status, 'pass', 'EN mode CHK-08 does not fail on GB §5.5.2 alone');

  // F) Bilingual UI, Table 3-2, KPI, Scenario Table, Tab 06 Print Dossier & Zero Model Recomputation
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    const kpiBrake = rt.$('kpiBrake').textContent;
    const brakeTable = rt.$('brakeSpecBody').innerHTML;
    const calcSheet = rt.$('calcSheetBody').innerHTML;
    const scenBody = rt.$('tab3ScenarioBody').innerHTML;
    const dosEnv = rt.$('dossierEnvNotesBody').innerHTML;

    assert(kpiBrake.includes('11.57 kN·m'), `KPI brake [${lang}] must show applied 11.57 kN·m (not 17.35): got ${kpiBrake}`);
    assert(!brakeTable.includes('17.35 kN·m') && !brakeTable.includes('526.8 N·m'),
      `Table 3-2 [${lang}] must NOT show legacy Sb*(Mstat+Mdyn)=17.35 or inverted HS=526.8`);
    assert(brakeTable.includes('6.96 kN·m') && brakeTable.includes('11.57 kN·m'),
      `Table 3-2 [${lang}] must show applied 6.96 & 11.57 kN·m`);
    assert(brakeTable.includes('3.53 kN·m'), `Table 3-2 [${lang}] must show static holding capacity Sb*Mstat = 3.53 kN·m`);
    assert(brakeTable.includes('158.1 N·m') && brakeTable.includes('179.7 N·m'),
      `Table 3-2 [${lang}] must show power-flow service HS torque 158.1 N·m & lossless 179.7 N·m`);
    assert(brakeTable.includes('10.2.1') && brakeTable.includes('5.1.4'),
      `Table 3-2 [${lang}] must state direct-on-sheave safety brake requirement per EN 12929-1 §10.2.1 & GB 19402 §5.1.4`);
    assert(brakeTable.includes('5.5.2'), `Table 3-2 [${lang}] must report separate GB 19402 §5.5.2 (-15% force) check`);
    assert(!brakeTable.includes('S_b</i></span> = 1.50 (EN 12929-1'), `Table 3-2 [${lang}] must NOT attribute Sb=1.5 to EN 12929-1 §10.2`);
    assert(!scenBody.includes('527 N·m') && !calcSheet.includes('527 N·m') && !calcSheet.includes('17.35 kN·m'),
      `Scenario table & Tab 06 [${lang}] must NOT show inverted HS 527 N·m or inflated 17.35 kN·m`);
    assert(calcSheet.includes('11.57 kN·m') && calcSheet.includes('10.2.1'),
      `Tab 06 calc sheet [${lang}] must match applied torque 11.57 kN·m & direct-on-sheave mandate`);
    assert(dosEnv.includes('10.2.1') && dosEnv.includes('5.1.4') && dosEnv.includes('5.5.2'),
      `Tab 06 Section 4 [${lang}] must document direct-on-sheave mandate, Sb design assumption & GB §5.5.2`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(brakeTable + calcSheet + scenBody + dosEnv), 'Zero Persian leak in EN F-09 views/dossier');
    } else {
      assert(brakeTable.includes('فلکه محرک') && dosEnv.includes('فلکه محرک'), 'FA views & dossier must state direct bullwheel mounting in Persian');
    }
  }

  // Strict Model/UI separation: formatters.js, views.js, charts.js, simulator.js must NOT recompute brake torque / etaRev / GB 5.5.2
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const chartsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  const simSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'simulator.js'), 'utf8');
  assert(!/REV_ETA_DROP|etaRev|MstatBull\s*\+\s*Mdyn|0\.85\s*\*\s*Tbrake|s\.Sb\s*\*/.test(fmtSrc + viewsSrc + chartsSrc + simSrc),
    'UI/formatters/charts/simulator must NOT recompute brake physics outside model.js');
});

// 44. F-07: IWRC Core Restrictions (GB 19402 §4.1.2, EN 12927 Table 3 & Table 4, EN 12385-8 §5.5), Catalog Provenance & Strict JSON Consistency
check('44. F-07: IWRC restrictions (EN/EN_GB, closed/open), catalog provenance transparency, d=30mm formula & strict JSON rejection', () => {
  // Independent expected values directly from primary texts:
  // - GB 19402-2012 §4.1.2: Haul and counter ropes shall be stranded ropes with fibre cores -> IWRC MUST FAIL in EN_GB (both closed & open)
  // - BS EN 12927:2019 §7.1 Table 3 + EN 12385-8:2002 §5.5: Spliced closed-loop haulage rope steel core is non-load-bearing -> IWRC full MBL MUST FAIL in EN closed loop
  // - BS EN 12927:2019 §7.1 Table 3 footnote + §7.4 Table 4: Unspliced open-loop funicular haulage rope may include parallel-laid steel core -> EN open-loop IWRC conditionally usable (WARN, NOT FAIL) with explicit end-fixing & efficiency conditions
  // - BS EN 12385-4:2002 Table 9: d=30 mm is NOT a Table 9 row (jumps 28 -> 32) -> source MUST be 'formula', NOT 'table'
  // - Neither FC (EN 12385-8 preview only, Table 4 & Annex C absent) nor IWRC (EN 12385-4 general lifting ref, not EN 12385-8) may be marked verifiedWithFullStandard=true or "Standard Table"/"Standard Formula"
  const baseClosedValidSheaves = Object.assign({}, eng.PRESETS.urban12, { Dret: 2000, stationWindShelter: 'sheltered' }); // D_bull/d = 83.3 >= 80, D_ret/d = 83.3 >= 80, sheltered isolates CHK-03
  const baseOpenValidSheaves = Object.assign({}, baseClosedValidSheaves, { ropeLoop: 'open', T0: 0, wrap: 360, mu: 0.28, abEmerg: 0.80, emptyMass: 3600 }); // Open-loop friction & car tension clear all EN checks for FC
  const iwrc24 = { ropeCore: 'IWRC', d: 24, mbl: 402, q: 2.36 };
  const fc24 = { ropeCore: 'FC', d: 24, mbl: 384, q: 2.07 };

  const evalCase = (stdMode, base, ropePatch) => {
    const s = Object.assign({ stdMode }, base, ropePatch);
    const r = eng.computeFunicular(s);
    const pureChks = eng.evaluateChecksModel(s, r);
    const enChks = eng.evaluateValidation(s, r, 'en');
    const faChks = eng.evaluateValidation(s, r, 'fa');
    const env = eng.computeAllLoadScenarios(s, { up: String(s.paxUp), down: String(s.paxDown) }, 'en').designEnvelope;
    return {
      s, r,
      chk03: pureChks.find(c => c.id === 'CHK-03'),
      en03: enChks.find(c => c.id === 'CHK-03'),
      fa03: faChks.find(c => c.id === 'CHK-03'),
      env
    };
  };

  // Matrix of all 8 combinations: {EN, EN_GB} x {closed, open} x {FC, IWRC}
  const enClosedFc = evalCase('EN', baseClosedValidSheaves, fc24);
  const enOpenFc = evalCase('EN', baseOpenValidSheaves, fc24);
  const gbClosedFc = evalCase('EN_GB', baseClosedValidSheaves, fc24);
  const gbOpenFc = evalCase('EN_GB', baseOpenValidSheaves, fc24);

  const enClosedIwrc = evalCase('EN', baseClosedValidSheaves, iwrc24);
  const enOpenIwrc = evalCase('EN', baseOpenValidSheaves, iwrc24);
  const gbClosedIwrc = evalCase('EN_GB', baseClosedValidSheaves, iwrc24);
  const gbOpenIwrc = evalCase('EN_GB', baseOpenValidSheaves, iwrc24);

  // 1) FC passes CHK-03 across all 4 valid configurations
  assert.strictEqual(enClosedFc.chk03.status, 'pass', 'EN Closed FC must PASS CHK-03');
  assert.strictEqual(enOpenFc.chk03.status, 'pass', 'EN Open FC must PASS CHK-03');
  assert.strictEqual(gbClosedFc.chk03.status, 'pass', 'EN_GB Closed FC must PASS CHK-03');
  assert.strictEqual(gbOpenFc.chk03.status, 'pass', 'EN_GB Open FC must PASS CHK-03');
  assert.strictEqual(enClosedFc.env.summary.overallState, 'pass', 'EN Closed FC with valid sheaves passes overall');
  assert.strictEqual(gbClosedFc.env.summary.overallState, 'pass', 'EN_GB Closed FC with valid sheaves passes overall');

  // 2) EN_GB + IWRC MUST FAIL in BOTH Closed Loop and Open Loop (GB 19402-2012 §4.1.2 mandates fibre cores)
  assert.strictEqual(gbClosedIwrc.chk03.status, 'fail', 'EN_GB Closed IWRC MUST FAIL CHK-03 per GB 19402 §4.1.2');
  assert.strictEqual(gbClosedIwrc.env.summary.overallState, 'fail', 'EN_GB Closed IWRC overall envelope MUST FAIL');
  assert.strictEqual(gbOpenIwrc.chk03.status, 'fail', 'EN_GB Open IWRC MUST FAIL CHK-03 per GB 19402 §4.1.2');
  assert.strictEqual(gbOpenIwrc.env.summary.overallState, 'fail', 'EN_GB Open IWRC overall envelope MUST FAIL');
  assert(gbClosedIwrc.r.ropeCorePolicy && gbClosedIwrc.r.ropeCorePolicy.reasonCode === 'gb_requires_fc', 'Model exposes gb_requires_fc policy');
  assert(gbOpenIwrc.r.ropeCorePolicy && gbOpenIwrc.r.ropeCorePolicy.reasonCode === 'gb_requires_fc', 'Open-loop EN_GB exposes gb_requires_fc');
  assert(gbClosedIwrc.chk03.clause.includes('4.1.2') && gbOpenIwrc.chk03.clause.includes('4.1.2'), 'EN_GB IWRC CHK-03 must cite GB 19402 §4.1.2');

  // 3) EN + Closed Loop (spliced) + IWRC MUST FAIL (cannot accept full steel-core MBL per EN 12927 Table 3 & EN 12385-8 §5.5)
  assert.strictEqual(enClosedIwrc.chk03.status, 'fail', 'EN Closed (spliced) IWRC MUST FAIL CHK-03');
  assert.strictEqual(enClosedIwrc.env.summary.overallState, 'fail', 'EN Closed IWRC overall envelope MUST FAIL');
  assert(enClosedIwrc.r.ropeCorePolicy && enClosedIwrc.r.ropeCorePolicy.reasonCode === 'en_spliced_iwrc_full_mbl_prohibited');
  assert.strictEqual(enClosedIwrc.r.ropeCorePolicy.steelCoreMblAllowed, false);
  assert(enClosedIwrc.chk03.clause.includes('Table 3') && enClosedIwrc.chk03.clause.includes('12385-8'), 'EN Closed IWRC cites EN 12927 Table 3 & EN 12385-8 §5.5');

  // 4) EN + Open Loop (unspliced) + IWRC is conditionally usable (WARN, NOT FAIL) with explicit end-fixing & basis disclosure
  assert.strictEqual(enOpenIwrc.chk03.status, 'warn', 'EN Open (unspliced) IWRC must be conditional WARN (not FAIL, not unconditional PASS)');
  assert.strictEqual(enOpenIwrc.env.summary.overallState, 'warn', 'EN Open IWRC overall envelope is WARN (usable with conditions)');
  assert(enOpenIwrc.r.ropeCorePolicy && enOpenIwrc.r.ropeCorePolicy.reasonCode === 'en_open_iwrc_conditional');
  assert.strictEqual(enOpenIwrc.r.ropeCorePolicy.permitted, true);
  assert.strictEqual(enOpenIwrc.r.ropeCorePolicy.conditional, true);
  assert.strictEqual(enOpenIwrc.r.ropeCorePolicy.steelCoreMblAllowed, true);
  assert.strictEqual(enOpenIwrc.r.ropeCorePolicy.endFixingRequired, true);
  assert.strictEqual(enOpenIwrc.r.ropeCorePolicy.endFixingEfficiencyApplied, false);
  assert(enOpenIwrc.en03.desc.includes('Table 3') && enOpenIwrc.en03.desc.includes('Table 4'), 'EN Open IWRC CHK-03 states Table 3 basis & Table 4 end fixings');
  assert(enOpenIwrc.fa03.desc.includes('Table 3') && enOpenIwrc.fa03.desc.includes('Table 4'), 'FA Open IWRC CHK-03 states Table 3 basis & Table 4 end fixings');

  // 5) Catalog provenance transparency: neither FC nor IWRC claims verifiedWithFullStandard=true; d=30mm IWRC is formula (not Table 9 row)
  assert(enClosedFc.r.ropeProvenance && enClosedFc.r.ropeProvenance.verifiedWithFullStandard === false, 'FC catalog MUST NOT claim full-standard verification');
  assert.strictEqual(enClosedFc.r.ropeProvenance.verificationStatus, 'unverified_preview_only');
  assert(enOpenIwrc.r.ropeProvenance && enOpenIwrc.r.ropeProvenance.verifiedWithFullStandard === false, 'IWRC catalog MUST NOT claim EN 12385-8 standard verification');
  assert.strictEqual(enOpenIwrc.r.ropeProvenance.verificationStatus, 'general_lifting_ref_only');

  const iwrc30 = eng.computeStandardRopeProps(30, 'IWRC');
  assert(iwrc30 && iwrc30.mbl === 628 && Math.abs(iwrc30.q - 3.68) < 1e-9, 'IWRC 30mm values preserved');
  assert.strictEqual(iwrc30.source, 'formula', 'IWRC d=30mm is NOT in BS EN 12385-4 Table 9 and MUST be classified as formula (not table)');
  assert.strictEqual(iwrc30.inStdTable, false);
  assert.strictEqual(iwrc30.catalogKey, '30');
  const iwrc28 = eng.computeStandardRopeProps(28, 'IWRC');
  assert.strictEqual(iwrc28.source, 'table', 'IWRC d=28mm IS in BS EN 12385-4 Table 9');
  assert.strictEqual(iwrc28.inStdTable, true);

  // 6) Inconsistent JSON MUST be rejected atomically — NEVER silently rewritten/auto-fixed!
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const validSnap = rt.api.buildConfigSnapshot().data;

  // 6a) Top-level ropeCore vs inputs.ropeCore conflict
  const conflictCore = JSON.parse(JSON.stringify(validSnap));
  conflictCore.ropeCore = 'FC';
  conflictCore.inputs.ropeCore = 'IWRC';
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(conflictCore)).ok, false, 'Conflicting root/inputs ropeCore MUST be rejected');

  // 6b) Top-level ropeCatalog vs inputs.ropeCatalog conflict
  const conflictCat = JSON.parse(JSON.stringify(validSnap));
  conflictCat.ropeCatalog = '24';
  conflictCat.inputs.ropeCatalog = '28';
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(conflictCat)).ok, false, 'Conflicting root/inputs ropeCatalog MUST be rejected');

  // 6c) Declared ropeCatalog='24' disagrees with actual d=28 / mbl=522 / q=2.82
  const mismatchCatD = JSON.parse(JSON.stringify(validSnap));
  mismatchCatD.ropeCatalog = '24';
  mismatchCatD.inputs.d = 28;
  mismatchCatD.inputs.mbl = 522;
  mismatchCatD.inputs.q = 2.82;
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(mismatchCatD)).ok, false, 'ropeCatalog=24 with d=28 MUST be rejected (not silently overwritten)');

  // 6d) Declared FC + ropeCatalog='24' with IWRC numbers (402 / 2.36)
  const mismatchCatCore = JSON.parse(JSON.stringify(validSnap));
  mismatchCatCore.ropeCore = 'FC';
  mismatchCatCore.inputs.ropeCore = 'FC';
  mismatchCatCore.ropeCatalog = '24';
  mismatchCatCore.inputs.mbl = 402;
  mismatchCatCore.inputs.q = 2.36;
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(mismatchCatCore)).ok, false, 'FC catalog=24 with IWRC mbl/q MUST be rejected');

  // 6e) Declared FC + ropeCatalog='custom' with EXACT IWRC catalog entry (402 / 2.36)
  const mismatchCoreProps = JSON.parse(JSON.stringify(validSnap));
  mismatchCoreProps.ropeCore = 'FC';
  mismatchCoreProps.inputs.ropeCore = 'FC';
  mismatchCoreProps.ropeCatalog = 'custom';
  mismatchCoreProps.inputs.mbl = 402;
  mismatchCoreProps.inputs.q = 2.36;
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(mismatchCoreProps)).ok, false, 'FC core paired with exact IWRC catalog mbl/q MUST be rejected');

  // 6f) Genuine user custom FC values (d=24, mbl=410, q=2.07, ropeCatalog='custom') MUST still be accepted
  const legitCustom = JSON.parse(JSON.stringify(validSnap));
  legitCustom.ropeCatalog = 'custom';
  legitCustom.inputs.mbl = 410;
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(legitCustom)).ok, true, 'Genuine custom FC mbl=410 with ropeCatalog=custom MUST still load cleanly');

  // 7) UI & Print Dossier must NEVER label provisional/lifting catalogs as "Standard Table"/"Standard Formula" or "منشأ جدول استاندارد"
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.$('stdModeSelect').value = 'EN';
    rt.$('stdModeSelect').dispatchEvent('change');
    rt.api.applyPreset('urban12');
    const dos1Fc = rt.$('dossierDesignBasisWrap').innerHTML;
    const dosEnvFc = rt.$('dossierEnvNotesBody').innerHTML;
    assert(!dos1Fc.includes('Standard Table:') && !dos1Fc.includes('منشأ جدول استاندارد:'), `Tab 06 [${lang}] must NOT claim Standard Table for unverified FC catalog`);
    assert(dosEnvFc.includes('12385-8') && dosEnvFc.includes('12385-4'), `Tab 06 Section 4 [${lang}] must transparently state FC/IWRC catalog provenance`);

    // Switch to IWRC in Closed Loop -> inline alert on inRopeCore & CHK-03 FAIL
    rt.$('inRopeCore').value = 'IWRC';
    rt.$('inRopeCore').dispatchEvent('change');
    assert(rt.$('inRopeCore').classList.contains('std-fail'), `EN Closed IWRC [${lang}] must mark #inRopeCore std-fail`);
    assert(rt.$('stdMsg_inRopeCore') && rt.$('stdMsg_inRopeCore').innerHTML.includes('12385-8'), `EN Closed IWRC [${lang}] inline alert must cite EN 12385-8 §5.5`);

    // Switch to Open Loop in EN -> inline alert becomes std-warn with Table 4 end-fixing condition
    rt.$('inRopeLoop').value = 'open';
    rt.$('inRopeLoop').dispatchEvent('change');
    assert(rt.$('inRopeCore').classList.contains('std-warn') && !rt.$('inRopeCore').classList.contains('std-fail'), `EN Open IWRC [${lang}] must mark #inRopeCore std-warn`);
    assert(rt.$('stdMsg_inRopeCore').innerHTML.includes('Table 4'), `EN Open IWRC [${lang}] inline alert must cite EN 12927 Table 4`);

    // Switch to EN_GB in Open Loop -> inline alert becomes std-fail citing GB 19402 §4.1.2
    rt.$('stdModeSelect').value = 'EN_GB';
    rt.$('stdModeSelect').dispatchEvent('change');
    assert(rt.$('inRopeCore').classList.contains('std-fail'), `EN_GB Open IWRC [${lang}] must mark #inRopeCore std-fail`);
    assert(rt.$('stdMsg_inRopeCore').innerHTML.includes('4.1.2'), `EN_GB Open IWRC [${lang}] inline alert must cite GB 19402 §4.1.2`);

    // Verify no visual FAIL/WARN leaked in inline alert visible text
    const visCoreMsg = rt.$('stdMsg_inRopeCore').innerHTML.replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '');
    assert(!/\b(FAIL|WARN)\b/i.test(visCoreMsg), `Inline alert visible text [${lang}] must not leak FAIL/WARN: ${visCoreMsg}`);
  }

  // 8) Additional edge cases: EN Open IWRC with low S_t < 4.20 FAILS (fail dominates warn); IWRC d=30mm UI displays formula provenance
  const lowSfOpenIwrc = evalCase('EN', baseOpenValidSheaves, { ropeCore: 'IWRC', d: 24, mbl: 60, q: 2.36 });
  assert(lowSfOpenIwrc.r.sfCable < 4.20, 'Test precondition: S_t must be < 4.20');
  assert.strictEqual(lowSfOpenIwrc.chk03.status, 'fail', 'EN Open IWRC with S_t < 4.20 MUST FAIL (tensile FAIL dominates core WARN)');
  const customMblClosedIwrc = evalCase('EN', baseClosedValidSheaves, { ropeCore: 'IWRC', d: 24, mbl: 350, q: 2.36 });
  assert.strictEqual(customMblClosedIwrc.chk03.status, 'fail', 'EN Closed IWRC with unverified custom MBL still FAILS CHK-03');

  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inRopeCore').value = 'IWRC';
  rt.$('inRopeCore').dispatchEvent('change');
  rt.$('inRopeCatalog').value = '30';
  rt.$('inRopeCatalog').dispatchEvent('change');
  assert.strictEqual(Number(rt.$('inRopeD').value), 30);
  assert.strictEqual(Number(rt.$('inMBL').value), 628);
  approx(Number(rt.$('inRopeQ').value), 3.68, 1e-9);
  assert.strictEqual(rt.api.computeFunicular(rt.api.validateAndReadInputs().s).ropeSource, 'formula', 'UI IWRC 30mm must classify as formula');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('not a Table 9 row'), 'Tab 06 must disclose IWRC d=30mm is not a Table 9 row');

  // Strict Model/UI separation: views.js, charts.js, simulator.js must NOT duplicate rope core policy or K/W constants
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const chartsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  const simSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'simulator.js'), 'utf8');
  assert(!/gb_requires_fc|en_spliced_iwrc_full_mbl_prohibited|en_open_iwrc_conditional/.test(viewsSrc + chartsSrc + simSrc),
    'views/charts/simulator must NOT branch on rope core eligibility rules outside model/formatters');
});

// 45. F-12: Out-of-Service Overturning Stability (CHK-12) & Explicit Station Wind-Shelter Status (EN 13796-1 §6.2.3/§9.1, GB 19402 §3.6.6.1/Table 2/§8.2.5 Table 7)
check('45. F-12: Out-of-service overturning (CHK-12), explicit station shelter status, operating wind/ice separation & legacy JSON default warning', () => {
  // 1) Model constants & explicit preset defaults (no hidden sheltered assumption)
  assert.strictEqual(eng.ENV_STD.WIND_Q_OOS_EN, 1.20, 'EN 13796-1 §6.2.3(a) out-of-service wind pressure = 1.20 kN/m²');
  assert.strictEqual(eng.ENV_STD.WIND_Q_OOS_GB, 0.80, 'GB 19402 §3.6.6.1 out-of-service wind pressure = 0.80 kN/m²');
  assert.strictEqual(eng.ENV_STD.OT_SF_OOS_MIN, 1.4, 'EN 13796-1 §9.1 & GB 19402 Table 7 out-of-service S_ot min = 1.4');
  assert.strictEqual(eng.ENV_STD.STATION_SHELTER_DEFAULT, 'unsheltered', 'Conservative default must be unsheltered');
  assert(eng.CHECK_IDS.includes('CHK-12'), 'CHECK_IDS must include separate CHK-12 for out-of-service overturning');
  for (const [pKey, pVal] of Object.entries(eng.PRESETS)) {
    assert.strictEqual(pVal.stationWindShelter, 'unsheltered', `Preset ${pKey} must explicitly default to unsheltered (never secretly sheltered to pass)`);
  }

  // 2) Independent hand calculations across all 4 unsheltered presets in both EN and EN_GB
  for (const [pKey, pVal] of Object.entries(eng.PRESETS)) {
    const sinA = pVal.H / pVal.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const expMrest = pVal.emptyMass * 9.81 * cosA * (pVal.trackGauge / 2);
    const expFwOosEn = 1.20 * 1000 * 1.2 * pVal.windArea;
    const expMotOosEn = expFwOosEn * pVal.windHeight;
    const expSotOosEn = expMrest / expMotOosEn;
    const expFwOosGb = 0.80 * 1000 * 1.3 * pVal.windArea;
    const expMotOosGb = expFwOosGb * pVal.windHeight;
    const expSotOosGb = expMrest / expMotOosGb;

    for (const stdMode of ['EN', 'EN_GB']) {
      const s = Object.assign({ stdMode }, pVal);
      const r = eng.computeFunicular(s);
      const chks = eng.evaluateChecksModel(s, r);
      const c11 = chks.find(c => c.id === 'CHK-11');
      const c12 = chks.find(c => c.id === 'CHK-12');
      assert(r.outOfServiceOverturning, `${pKey} [${stdMode}] must expose structured outOfServiceOverturning`);
      approx(r.outOfServiceOverturning.en.Fw, expFwOosEn, 1e-6, `${pKey} [${stdMode}] Fw_oos_EN`);
      approx(r.outOfServiceOverturning.en.Mot, expMotOosEn, 1e-6, `${pKey} [${stdMode}] Mot_oos_EN`);
      approx(r.outOfServiceOverturning.en.Sot, expSotOosEn, 1e-9, `${pKey} [${stdMode}] Sot_oos_EN`);
      approx(r.outOfServiceOverturning.gb.Fw, expFwOosGb, 1e-6, `${pKey} [${stdMode}] Fw_oos_GB`);
      approx(r.outOfServiceOverturning.gb.Mot, expMotOosGb, 1e-6, `${pKey} [${stdMode}] Mot_oos_GB`);
      approx(r.outOfServiceOverturning.gb.Sot, expSotOosGb, 1e-9, `${pKey} [${stdMode}] Sot_oos_GB`);
      approx(r.outOfServiceOverturning.Sot, expSotOosEn, 1e-9, `${pKey} [${stdMode}] governing Sot_oos (EN 1.44 > GB 1.04)`);
      assert.strictEqual(r.outOfServiceOverturning.governingStd, 'EN', `${pKey} [${stdMode}] EN governs over GB (1.20*1.2 > 0.80*1.3)`);
      assert.strictEqual(c11.status, 'pass', `${pKey} [${stdMode}] operating CHK-11 stays PASS`);
      assert.strictEqual(c12.status, 'fail', `${pKey} [${stdMode}] unsheltered CHK-12 MUST FAIL (< 1.40)`);
      assert.strictEqual(c12.govCombo, null, `${pKey} [${stdMode}] CHK-12 never carries operating wind/ice govCombo`);
    }
  }

  // 3) Passing unsheltered heavy/wide-gauge carriage (both EN & EN_GB PASS [12 / 12])
  const sHeavyPass = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    Dret: 2000, emptyMass: 6000, trackGauge: 2.00, windArea: 8.0, windHeight: 1.40, stationWindShelter: 'unsheltered'
  });
  const sinHeavy = 120 / 450, cosHeavy = Math.sqrt(1 - sinHeavy * sinHeavy);
  const expMrestHeavy = 6000 * 9.81 * cosHeavy * 1.00;
  const expSotOosHeavyEn = expMrestHeavy / (1.20 * 1000 * 1.2 * 8.0 * 1.40); // ~3.5174
  const expSotOosHeavyGb = expMrestHeavy / (0.80 * 1000 * 1.3 * 8.0 * 1.40); // ~4.8702
  for (const stdMode of ['EN', 'EN_GB']) {
    const sc = Object.assign({}, sHeavyPass, { stdMode });
    const rH = eng.computeFunicular(sc);
    approx(rH.outOfServiceOverturning.en.Sot, expSotOosHeavyEn, 1e-9, `Heavy pass [${stdMode}] EN Sot_oos`);
    approx(rH.outOfServiceOverturning.gb.Sot, expSotOosHeavyGb, 1e-9, `Heavy pass [${stdMode}] GB Sot_oos`);
    const chksH = eng.evaluateChecksModel(sc, rH);
    assert.strictEqual(chksH.find(c => c.id === 'CHK-11').status, 'pass');
    assert.strictEqual(chksH.find(c => c.id === 'CHK-12').status, 'pass');
    const envH = eng.computeAllLoadScenarios(sc, { up: '12', down: '0' }, 'en').designEnvelope;
    assert.strictEqual(envH.summary.overallState, 'pass', `Heavy unsheltered [${stdMode}] passes all 12 checks`);
    assert.strictEqual(envH.summary.nActive, 12);
    assert.strictEqual(envH.summary.nPass, 12);
  }

  // 4) Intermediate boundary case: GB passes (1.71 >= 1.40) while EN fails (1.24 < 1.40) -> EN_GB Strict MUST STILL FAIL (never weakens EN, never invents 1.20*1.3)
  const sInter = Object.assign({}, eng.PRESETS.urban12, { Dret: 2000, emptyMass: 4200, stationWindShelter: 'unsheltered' });
  const rInterEn = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, sInter));
  const rInterGb = eng.computeFunicular(Object.assign({ stdMode: 'EN_GB' }, sInter));
  assert(rInterGb.outOfServiceOverturning.en.Sot < 1.4 && rInterGb.outOfServiceOverturning.gb.Sot >= 1.4,
    'Precondition: EN fails (~1.24) while GB passes (~1.71)');
  assert.strictEqual(rInterGb.outOfServiceOverturning.en.pass, false);
  assert.strictEqual(rInterGb.outOfServiceOverturning.gb.pass, true);
  assert.strictEqual(eng.evaluateChecksModel(Object.assign({ stdMode: 'EN' }, sInter), rInterEn).find(c => c.id === 'CHK-12').status, 'fail');
  assert.strictEqual(eng.evaluateChecksModel(Object.assign({ stdMode: 'EN_GB' }, sInter), rInterGb).find(c => c.id === 'CHK-12').status, 'fail',
    'EN_GB Strict MUST NOT weaken EN out-of-service check');

  // 5) Sheltered station: CHK-12 becomes N/A with explicit basis; operating wind CHK-11 stays active & unaffected
  const sSheltered = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { Dret: 2000, stationWindShelter: 'sheltered' });
  const rSh = eng.computeFunicular(sSheltered);
  const cSh = eng.evaluateChecksModel(sSheltered, rSh);
  const c12Sh = cSh.find(c => c.id === 'CHK-12');
  assert.strictEqual(c12Sh.status, 'na', 'Sheltered station makes CHK-12 N/A');
  assert.strictEqual(c12Sh.util, null, 'Sheltered CHK-12 util is null');
  assert.strictEqual(c12Sh.metrics.sheltered, true);
  assert.strictEqual(c12Sh.metrics.exemptionReasonCode, 'station_wind_sheltered');
  assert.strictEqual(eng.summarizeChecks(cSh).nActive, 11, 'Closed + Sheltered has 11 active checks');
  assert.strictEqual(eng.summarizeChecks(cSh).overallState, 'pass', 'urban12 Dret=2000 + Sheltered passes 11/11');
  // Sheltered MUST NOT exempt operating wind failure (windQ=0.80 -> CHK-11 FAIL, CHK-12 N/A)
  const sShHighOp = Object.assign({}, sSheltered, { windQ: 0.80 });
  const cShHighOp = eng.evaluateChecksModel(sShHighOp, eng.computeFunicular(sShHighOp));
  assert.strictEqual(cShHighOp.find(c => c.id === 'CHK-11').status, 'fail', 'Sheltered station NEVER exempts operating wind CHK-11');
  assert.strictEqual(cShHighOp.find(c => c.id === 'CHK-12').status, 'na', 'Sheltered CHK-12 stays N/A');

  // 6) Strict isolation: operating windQ, operating ice combos (C1/C2) & roof snow MUST NOT enter or alter out-of-service overturning
  const sIsoBase = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { stationWindShelter: 'unsheltered', iceEnabled: false, snowEnabled: false, windQ: 0.25 });
  const sIsoHighW = Object.assign({}, sIsoBase, { windQ: 0.40 });
  const sIsoIce = Object.assign({}, sIsoBase, { iceEnabled: true });
  const sIsoSnow = Object.assign({}, sIsoBase, { snowEnabled: true, roofArea: 15.0 });
  const rIsoBase = eng.computeFunicular(sIsoBase);
  const rIsoHighW = eng.computeFunicular(sIsoHighW);
  const rIsoIce = eng.computeFunicular(sIsoIce);
  const rIsoSnow = eng.computeFunicular(sIsoSnow);
  for (const [lbl, rr] of [['windQ=0.40', rIsoHighW], ['iceEnabled=true', rIsoIce], ['snowEnabled=true', rIsoSnow]]) {
    approx(rr.outOfServiceOverturning.en.Sot, rIsoBase.outOfServiceOverturning.en.Sot, 1e-12, `Out-of-service EN Sot invariant under ${lbl}`);
    approx(rr.outOfServiceOverturning.gb.Sot, rIsoBase.outOfServiceOverturning.gb.Sot, 1e-12, `Out-of-service GB Sot invariant under ${lbl}`);
    approx(rr.outOfServiceOverturning.Fw, rIsoBase.outOfServiceOverturning.Fw, 1e-12, `Out-of-service Fw invariant under ${lbl}`);
    assert.strictEqual(rr.outOfServiceOverturning.usesOperatingIceCombos, false);
    assert.strictEqual(rr.outOfServiceOverturning.usesOperatingWindQ, false);
  }
  const chksIsoIce = eng.evaluateChecksModel(sIsoIce, rIsoIce);
  assert(chksIsoIce.find(c => c.id === 'CHK-11').govCombo && chksIsoIce.find(c => c.id === 'CHK-11').govCombo.id === 'C1',
    'Operating CHK-11 still uses C1 operating wind/ice combo');
  assert.strictEqual(chksIsoIce.find(c => c.id === 'CHK-12').govCombo, null,
    'Out-of-service CHK-12 MUST NEVER receive operating C1/C2 wind/ice combo');

  // 7) Legacy JSON without stationWindShelter: conservative default 'unsheltered' + clear warning + NEVER silently preserves old PASS
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '2000';
  rt.$('inDret').dispatchEvent('input');
  rt.$('inStationWindShelter').value = 'sheltered';
  rt.$('inStationWindShelter').dispatchEvent('change');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]', 'Precondition: currently sheltered PASS [11 / 11]');

  const snapSheltered = rt.api.buildConfigSnapshot().data;
  assert.strictEqual(snapSheltered.inputs.stationWindShelter, 'sheltered', 'Saved JSON includes stationWindShelter');

  // Strip stationWindShelter to simulate legacy JSON (even while DOM was sheltered -> must NOT stay sheltered!)
  const legacyPayload = JSON.parse(JSON.stringify(snapSheltered));
  delete legacyPayload.inputs.stationWindShelter;
  const legacyRes = rt.api.applyLoadedConfig(JSON.stringify(legacyPayload));
  assert.strictEqual(legacyRes.ok, true, 'Legacy JSON without stationWindShelter loads cleanly with default');
  assert(Array.isArray(legacyRes.warnings) && legacyRes.warnings.some(w => w.code === 'legacyMissingStationShelter'),
    'Legacy JSON load MUST emit legacyMissingStationShelter warning');
  assert.strictEqual(rt.$('inStationWindShelter').value, 'unsheltered', 'Legacy JSON defaults to conservative unsheltered');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [11 / 12]', 'Legacy JSON MUST NOT silently preserve old PASS (CHK-12 FAILS)');
  assert(rt.$('globalNoticeBanner').classList.contains('warn'), 'Legacy JSON notice must have warn severity (not green pass)');
  assert(rt.$('globalNoticeMsg').textContent.includes('stationWindShelter') && rt.$('globalNoticeMsg').textContent.includes('unsheltered'),
    `Legacy JSON notice must clearly explain default: ${rt.$('globalNoticeMsg').textContent}`);

  // Invalid stationWindShelter value in JSON is rejected atomically
  const badShelter = JSON.parse(JSON.stringify(snapSheltered));
  badShelter.inputs.stationWindShelter = 'partial_roof';
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(badShelter)).ok, false, 'Invalid stationWindShelter must be rejected');

  // Explicit sheltered JSON round-trips cleanly with zero legacy warnings
  const reloadSheltered = rt.api.applyLoadedConfig(JSON.stringify(snapSheltered));
  assert.strictEqual(reloadSheltered.ok, true);
  assert.strictEqual((reloadSheltered.warnings || []).length, 0, 'Modern JSON with stationWindShelter emits zero legacy warnings');
  assert.strictEqual(rt.$('inStationWindShelter').value, 'sheltered');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]');

  // 8) Bilingual EN & FA UI, Tab 04, Tab 06 Dossier & Model/UI separation
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    const t4Unshel = rt.$('validationTableBody').innerHTML;
    const dosEnvUnshel = rt.$('dossierEnvNotesBody').innerHTML;
    const calcSheetUnshel = rt.$('calcSheetBody').innerHTML;
    assert(t4Unshel.includes('CHK-12') && t4Unshel.includes('0.82') && t4Unshel.includes('1.40'), `Tab 04 [${lang}] unsheltered must show CHK-12 0.82 vs 1.40`);
    assert(dosEnvUnshel.includes('1.20') && dosEnvUnshel.includes('1.40') && dosEnvUnshel.includes('9.1'), `Tab 06 Sec 4 [${lang}] unsheltered must report out-of-service wind`);
    assert(calcSheetUnshel.includes('0.82'), `Tab 06 Calc Sheet [${lang}] must report out-of-service S_ot`);

    rt.$('inStationWindShelter').value = 'sheltered';
    rt.$('inStationWindShelter').dispatchEvent('change');
    const t4Shel = rt.$('validationTableBody').innerHTML;
    const dosEnvShel = rt.$('dossierEnvNotesBody').innerHTML;
    assert(t4Shel.includes('CHK-12') && t4Shel.includes('9.1') && t4Shel.includes(lang === 'fa' ? 'پناهگاه باد' : 'Wind-sheltered'),
      `Tab 04 [${lang}] sheltered must show reference 9.1 and concise shelter exemption reason`);
    assert(dosEnvShel.includes('9.1') && dosEnvShel.includes('Table 7'), `Tab 06 Sec 4 [${lang}] sheltered must explain omission basis`);

    // Legacy JSON warning in FA too
    if (lang === 'fa') {
      rt.api.applyLoadedConfig(JSON.stringify(legacyPayload));
      assert(rt.$('globalNoticeMsg').textContent.includes('پناهگاه') && rt.$('globalNoticeMsg').textContent.includes('CHK-12'),
        `FA legacy JSON notice must explain shelter default clearly: ${rt.$('globalNoticeMsg').textContent}`);
    } else {
      assert(!/[\u0600-\u06FF]/.test(t4Unshel + dosEnvUnshel + calcSheetUnshel + t4Shel + dosEnvShel), 'Zero Persian leak in EN F-12 views');
    }
  }

  // Strict Model/UI separation: views.js, formatters.js, charts.js, simulator.js must NOT hardcode 1.20 / 0.80 / 1.4 out-of-service math
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const chartsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  const simSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'simulator.js'), 'utf8');
  assert(!/WIND_Q_OOS|1\.20\s*\*\s*1000|0\.80\s*\*\s*1000|Mrest\s*\/\s*MotOos/.test(fmtSrc + viewsSrc + chartsSrc + simSrc),
    'UI/formatters/charts/simulator must NOT recompute out-of-service overturning outside model.js');
});

// 46. F-13: Strict JSON Round-Trip Matrix, Harmless projectNote, Step Parity, Inactive Fields, Conflict Rejection & Atomic Rollback
check('46. F-13: JSON round-trip matrix, projectNote/Lugano load, step parity, inactive-field sanitize/reset, conflicts & atomic rollback', () => {
  const modelSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'model.js'), 'utf8');
  const valSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'validation.js'), 'utf8');
  const pureMod = new Function(`
    ${modelSrc}
    ${valSrc}
    return {
      DESIGN_STD, ENV_STD, ROPE_STD, ROPE_CATALOG, PRESETS,
      INPUT_NUMERIC_SPECS, SELECT_OPTION_SPECS,
      validateInputsModel, validateConfigDataModel
    };
  `)();

  // 1) Single-source step/min/max parity between INPUT_NUMERIC_SPECS (validation.js) and template.html
  const htmlNumSpecs = {};
  for (const m of html.matchAll(/<input[^>]*type="number"[^>]*>/g)) {
    const tag = m[0];
    const id = (tag.match(/\bid="([^"]+)"/) || [])[1];
    htmlNumSpecs[id] = {
      min: Number((tag.match(/\bmin="([^"]+)"/) || [])[1]),
      max: Number((tag.match(/\bmax="([^"]+)"/) || [])[1]),
      step: Number((tag.match(/\bstep="([^"]+)"/) || [])[1])
    };
  }
  for (const sp of pureMod.INPUT_NUMERIC_SPECS) {
    const hs = htmlNumSpecs[sp.id];
    assert(hs, `Missing HTML input for ${sp.id}`);
    assert(Number.isFinite(sp.step) && sp.step > 0, `INPUT_NUMERIC_SPECS.${sp.key} must declare positive finite step`);
    assert.strictEqual(sp.min, hs.min, `min mismatch between validation.js and template.html for ${sp.id}`);
    assert.strictEqual(sp.max, hs.max, `max mismatch between validation.js and template.html for ${sp.id}`);
    assert.strictEqual(sp.step, hs.step, `step mismatch between validation.js and template.html for ${sp.id}`);
  }

  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');

  const captureFullUiState = () => ({
    L: String(rt.$('inL').value),
    H: String(rt.$('inH').value),
    v: String(rt.$('inV').value),
    cap: String(rt.$('inCap').value),
    loadMode: String(rt.$('inLoadMode').value),
    paxUp: String(rt.$('inPaxUp').value),
    paxDown: String(rt.$('inPaxDown').value),
    ropeCore: String(rt.$('inRopeCore').value),
    ropeCatalog: String(rt.$('inRopeCatalog').value),
    ropeLoop: String(rt.$('inRopeLoop').value),
    d: String(rt.$('inRopeD').value),
    mbl: String(rt.$('inMBL').value),
    q: String(rt.$('inRopeQ').value),
    Dret: String(rt.$('inDret').value),
    T0: String(rt.$('inT0').value),
    mu: String(rt.$('inMu').value),
    trackGauge: String(rt.$('inTrackGauge').value),
    windHeight: String(rt.$('inWindHeight').value),
    roofArea: String(rt.$('inRoofArea').value),
    shelter: String(rt.$('inStationWindShelter').value),
    stdMode: String(rt.$('stdModeSelect').value),
    ice: rt.$('inIceEnabled').checked,
    snow: rt.$('inSnowEnabled').checked,
    customStateUp: rt.api.customPaxState.up,
    customStateDown: rt.api.customPaxState.down,
    projectNote: rt.api.appState ? rt.api.appState.projectNote : undefined,
    kpiPower: rt.$('kpiPower').innerHTML,
    overall: rt.$('overallStatusCode').textContent,
    hasInvalid: rt.doc.body.classList.contains('has-invalid-inputs')
  });

  // 2) Full Save -> Load round-trip matrix across Closed/Open loop, Ice ON/OFF, Snow ON/OFF, Custom active/inactive & EN/EN_GB
  const rtMatrix = [
    { label: 'Closed + EN + IceOFF/SnowOFF + asym', stdMode: 'EN', ropeLoop: 'closed', ice: false, snow: false, loadMode: 'asym', paxUp: '9', paxDown: '3', shelter: 'unsheltered' },
    { label: 'Open + EN + IceON/SnowOFF + asym', stdMode: 'EN', ropeLoop: 'open', ice: true, snow: false, loadMode: 'asym', paxUp: '6', paxDown: '2', shelter: 'sheltered' },
    { label: 'Closed + EN_GB + IceON/SnowON + custom', stdMode: 'EN_GB', ropeLoop: 'closed', ice: true, snow: true, loadMode: 'custom', paxUp: '7', paxDown: '4', shelter: 'unsheltered' },
    { label: 'Open + EN_GB + IceOFF/SnowON + sym', stdMode: 'EN_GB', ropeLoop: 'open', ice: false, snow: true, loadMode: 'sym', paxUp: '5', paxDown: '5', shelter: 'sheltered' },
    { label: 'Open + EN + IceON/SnowON + custom(0/12)', stdMode: 'EN', ropeLoop: 'open', ice: true, snow: true, loadMode: 'custom', paxUp: '0', paxDown: '12', shelter: 'unsheltered' }
  ];
  for (const tc of rtMatrix) {
    rt.api.applyLanguage('en');
    rt.api.applyPreset('urban12');
    rt.$('stdModeSelect').value = tc.stdMode;
    rt.$('inRopeLoop').value = tc.ropeLoop;
    rt.$('inIceEnabled').checked = tc.ice;
    rt.$('inSnowEnabled').checked = tc.snow;
    if (tc.snow) rt.$('inRoofArea').value = '14.5';
    rt.$('inLoadMode').value = tc.loadMode;
    rt.$('inPaxUp').value = tc.paxUp;
    rt.$('inPaxDown').value = tc.paxDown;
    rt.$('inStationWindShelter').value = tc.shelter;
    rt.api.renderUI();
    const beforeVal = rt.api.validateAndReadInputs();
    assert.strictEqual(beforeVal.valid, true, `Matrix precondition valid (${tc.label})`);
    const beforeOut = rt.api.computeFunicular(beforeVal.s);
    const beforeOverall = rt.$('overallStatusCode').textContent;

    const snap = rt.api.buildConfigSnapshot();
    assert.strictEqual(snap.ok, true, `Save JSON must succeed (${tc.label})`);
    const rawJson = JSON.stringify(snap.data);

    // Scramble DOM with a completely different preset & settings before reloading
    rt.api.applyPreset('mountain12');
    rt.$('stdModeSelect').value = tc.stdMode === 'EN' ? 'EN_GB' : 'EN';
    rt.$('inIceEnabled').checked = !tc.ice;
    rt.$('inSnowEnabled').checked = !tc.snow;
    rt.$('inStationWindShelter').value = tc.shelter === 'sheltered' ? 'unsheltered' : 'sheltered';
    rt.api.renderUI();

    const loadRes = rt.api.applyLoadedConfig(rawJson);
    assert.strictEqual(loadRes.ok, true, `Reload must succeed without edits (${tc.label}): ${loadRes.error || ''}`);
    assert.strictEqual((loadRes.warnings || []).length, 0, `Software-saved JSON emits zero legacy warnings (${tc.label})`);
    assert(rt.$('globalNoticeBanner').classList.contains('pass'), `Green success notice shown after valid load (${tc.label})`);
    const afterVal = rt.api.validateAndReadInputs();
    assert.strictEqual(afterVal.valid, true, `Reloaded state valid (${tc.label})`);
    const afterOut = rt.api.computeFunicular(afterVal.s);
    assert.strictEqual(rt.$('overallStatusCode').textContent, beforeOverall, `Overall verdict preserved (${tc.label})`);
    approx(afterOut.Tmax, beforeOut.Tmax, 1e-12, `Round-trip Tmax (${tc.label})`);
    approx(afterOut.TminCar, beforeOut.TminCar, 1e-12, `Round-trip TminCar (${tc.label})`);
    approx(afterOut.Pmotor, beforeOut.Pmotor, 1e-12, `Round-trip Pmotor (${tc.label})`);
  }

  // 3) Harmless metadata field `projectNote` (including real Lugano_100FUL_Config.json when present in workspace)
  //    MUST be accepted & preserved across save/load, cleared on preset reset, non-string rejected, unknown calculation keys STILL rejected
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const noteSnap = rt.api.buildConfigSnapshot().data;
  noteSnap.projectNote = 'Reference alpine funicular — project metadata note';
  const noteLoadRes = rt.api.applyLoadedConfig(JSON.stringify(noteSnap));
  assert.strictEqual(noteLoadRes.ok, true, `Harmless root projectNote must be accepted, got: ${noteLoadRes.error || ''}`);
  assert.strictEqual(rt.api.appState.projectNote, noteSnap.projectNote, 'Loaded projectNote must be preserved in appState');
  const reSavedNote = rt.api.buildConfigSnapshot();
  assert.strictEqual(reSavedNote.ok, true);
  assert.strictEqual(reSavedNote.data.projectNote, noteSnap.projectNote, 'Re-saved JSON must preserve projectNote');
  // Non-string projectNote rejected atomically
  const badNotePayload = JSON.parse(JSON.stringify(noteSnap));
  badNotePayload.projectNote = { nested: 123 };
  const beforeBadNote = captureFullUiState();
  const badNoteRes = rt.api.applyLoadedConfig(JSON.stringify(badNotePayload));
  assert.strictEqual(badNoteRes.ok, false, 'Non-string projectNote must be rejected');
  assert(rt.$('globalNoticeMsg').textContent.includes('projectNote'), 'Error must name projectNote');
  assert.deepStrictEqual(captureFullUiState(), beforeBadNote, 'Rejected non-string projectNote must not mutate state');
  // Unknown calculation-affecting field STILL rejected atomically (never silently ignored)
  const unknownCalc = JSON.parse(JSON.stringify(noteSnap));
  unknownCalc.inputs.extraWindFactor = 1.5;
  const unknownCalcRes = rt.api.applyLoadedConfig(JSON.stringify(unknownCalc));
  assert.strictEqual(unknownCalcRes.ok, false, 'Unknown calculation-affecting field inside inputs MUST be rejected');
  assert(rt.$('globalNoticeMsg').textContent.includes('extraWindFactor'));
  // Loading JSON without projectNote or applying preset clears stale projectNote
  const noNotePayload = JSON.parse(JSON.stringify(noteSnap));
  delete noNotePayload.projectNote;
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(noNotePayload)).ok, true);
  assert.strictEqual(rt.api.appState.projectNote, null, 'Loading JSON without projectNote clears stale projectNote');
  assert.strictEqual(rt.api.buildConfigSnapshot().data.projectNote, undefined, 'Re-saved JSON omits cleared projectNote');

  // Real workspace case-study file: case_studies/lugano_100ful/Lugano_100FUL_Config.json
  const luganoPath = path.join(REPO_ROOT, 'case_studies', 'lugano_100ful', 'Lugano_100FUL_Config.json');
  if (fs.existsSync(luganoPath)) {
    const luganoRaw = fs.readFileSync(luganoPath, 'utf8');
    const luganoParsed = JSON.parse(luganoRaw);
    const luganoRes = rt.api.applyLoadedConfig(luganoRaw);
    assert.strictEqual(luganoRes.ok, true, `Lugano_100FUL_Config.json MUST load cleanly, got: ${luganoRes.error || ''}`);
    assert.strictEqual((luganoRes.warnings || []).length, 0,
      `Synced Lugano JSON must load cleanly with zero legacy warnings, got: ${JSON.stringify(luganoRes.warnings)}`);
    approx(Number(rt.$('inL').value), 203.8, 1e-6);
    approx(Number(rt.$('inTrackGauge').value), 1.058, 1e-6);
    assert.strictEqual(Number(rt.$('inCap').value), 100);
    assert.strictEqual(rt.$('inRopeLoop').value, 'open');
    assert.strictEqual(rt.api.appState.projectNote, luganoParsed.projectNote, 'Lugano projectNote preserved');
    assert.strictEqual(rt.doc.body.classList.contains('has-invalid-inputs'), false, 'Lugano loads in valid UI state');
    const luganoReSave = rt.api.buildConfigSnapshot();
    assert.strictEqual(luganoReSave.ok, true);
    assert.strictEqual(luganoReSave.data.projectNote, luganoParsed.projectNote);
    const luganoReLoad = rt.api.applyLoadedConfig(JSON.stringify(luganoReSave.data));
    assert.strictEqual(luganoReLoad.ok, true);
    assert.strictEqual((luganoReLoad.warnings || []).length, 0, 'Re-saved Lugano JSON includes stationWindShelter & reloads cleanly with zero warnings');
  }

  // 4) Step-incompatible JSON values MUST be rejected atomically BEFORE DOM mutation (NEVER apply then show green success!)
  const stepBadCases = [
    { label: 'trackGauge=1.0585 (step 0.001)', key: 'trackGauge', val: 1.0585, token: 'b_g' },
    { label: 'L=450.555 (step 0.01)', key: 'L', val: 450.555, token: '(L)' },
    { label: 'mu=0.225 (step 0.01)', key: 'mu', val: 0.225, token: 'μ' },
    { label: 'windHeight=1.625 (step 0.01)', key: 'windHeight', val: 1.625, token: 'h_w' },
    { label: 'Sb=1.525 (step 0.01)', key: 'Sb', val: 1.525, token: 'S_b' }
  ];
  for (const sc of stepBadCases) {
    rt.api.applyLanguage('en');
    rt.api.applyPreset('urban12');
    const baseValid = rt.api.buildConfigSnapshot().data;
    const before = captureFullUiState();
    const badStepPayload = JSON.parse(JSON.stringify(baseValid));
    badStepPayload.inputs[sc.key] = sc.val;
    const pureRes = pureMod.validateConfigDataModel(badStepPayload, 'EN');
    assert.strictEqual(pureRes.ok, false, `Pure validator must reject step mismatch ${sc.label}`);
    assert(pureRes.issues.some(i => i.code === 'stepMismatch' && i.fieldKey === sc.key),
      `Pure validator must report stepMismatch on ${sc.key}, got: ${JSON.stringify(pureRes.issues)}`);
    const res = rt.api.applyLoadedConfig(JSON.stringify(badStepPayload));
    assert.strictEqual(res.ok, false, `applyLoadedConfig must reject ${sc.label}`);
    assert(!rt.$('globalNoticeBanner').classList.contains('pass'), `MUST NOT show green success banner on ${sc.label}`);
    assert(rt.$('globalNoticeBanner').classList.contains('fail'), `Must show fail notice on ${sc.label}`);
    assert(rt.$('globalNoticeMsg').textContent.includes(sc.token), `Error notice must identify ${sc.token}: ${rt.$('globalNoticeMsg').textContent}`);
    assert.deepStrictEqual(captureFullUiState(), before, `Previous healthy state MUST remain untouched on ${sc.label}`);
  }

  // 5) Disabled / inactive fields MUST NOT make software-saved JSON unloadable AND MUST NOT silently retain stale DOM values on load!
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  // Put invalid values into disabled/inactive fields: inDret=200 (then Open Loop), inT0=-5 (Open Loop), inRoofArea=0.5 (Snow OFF), inPaxUp=200 & inPaxDown=-3 (asym)
  rt.$('inDret').value = '200';
  rt.$('inT0').value = '-5';
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  rt.$('inSnowEnabled').checked = false;
  rt.$('inRoofArea').value = '0.5';
  rt.$('inLoadMode').value = 'asym';
  rt.$('inPaxUp').value = '200';
  rt.$('inPaxDown').value = '-3';
  rt.api.renderUI();
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'Form is valid because invalid fields are inactive/disabled');
  const dirtyInactiveSnap = rt.api.buildConfigSnapshot();
  assert.strictEqual(dirtyInactiveSnap.ok, true, 'Save JSON must succeed when only inactive/disabled fields are dirty');
  assert.strictEqual(dirtyInactiveSnap.data.inputs.Dret, null, 'Invalid disabled Dret sanitized to null in Open Loop JSON');
  assert.strictEqual(dirtyInactiveSnap.data.inputs.T0, null, 'Invalid disabled T0 sanitized to null in Open Loop JSON');
  assert.strictEqual(dirtyInactiveSnap.data.inputs.roofArea, 10, 'Invalid disabled roofArea sanitized to default 10 when Snow OFF');
  assert.strictEqual(dirtyInactiveSnap.data.inputs.customPaxUp, '', 'Invalid inactive customPaxUp sanitized to ""');
  assert.strictEqual(dirtyInactiveSnap.data.inputs.customPaxDown, '', 'Invalid inactive customPaxDown sanitized to ""');

  // Switch to mountain12 (Dret=2000, T0=45, roofArea=12, inPaxUp=12, inPaxDown=0) then reload dirtyInactiveSnap
  rt.api.applyPreset('mountain12');
  rt.$('inDret').value = '2400';
  rt.$('inT0').value = '55';
  rt.$('inRoofArea').value = '22';
  rt.$('inPaxUp').value = '11';
  rt.$('inPaxDown').value = '9';
  rt.api.renderUI();
  const reloadDirtyRes = rt.api.applyLoadedConfig(JSON.stringify(dirtyInactiveSnap.data));
  assert.strictEqual(reloadDirtyRes.ok, true, `Software-saved JSON with dirty inactive fields MUST reload cleanly, got: ${reloadDirtyRes.error || ''}`);
  assert.strictEqual(rt.$('inRopeLoop').value, 'open');
  assert.notStrictEqual(String(rt.$('inDret').value), '2400', 'Open-loop Dret=null must reset DOM (not retain stale 2400)');
  assert.strictEqual(Number(rt.$('inDret').value), 2000, 'Open-loop Dret=null resets DOM cleanly to Dbull (2000)');
  assert.strictEqual(Number(rt.$('inT0').value), 0, 'Open-loop T0=null resets DOM cleanly to 0 (not stale 55)');
  assert.strictEqual(Number(rt.$('inRoofArea').value), 10, 'Snow-OFF roofArea resets DOM to 10 (not stale 22)');
  assert.strictEqual(String(rt.$('inPaxUp').value), '', 'Empty customPaxUp applied cleanly (not stale 11)');
  assert.strictEqual(String(rt.$('inPaxDown').value), '', 'Empty customPaxDown applied cleanly (not stale 9)');

  // Also test omitting customPaxUp/customPaxDown in a non-custom JSON: MUST reset DOM cleanly (never leak stale DOM from prior session!)
  rt.api.applyPreset('mountain12');
  rt.$('inPaxUp').value = '7';
  rt.$('inPaxDown').value = '3';
  rt.api.renderUI();
  const noCustomKeysPayload = { inputs: Object.assign({}, eng.PRESETS.urban12, { loadMode: 'asym', cap: 12, paxUp: 12, paxDown: 0 }) };
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(noCustomKeysPayload)).ok, true);
  assert.strictEqual(String(rt.$('inPaxUp').value), '12', 'Omitted customPaxUp in asym JSON resets to cap (12), not stale 7');
  assert.strictEqual(String(rt.$('inPaxDown').value), '0', 'Omitted customPaxDown in asym JSON resets to 0, not stale 3');

  // 6) Conflicts MUST be detected & rejected atomically BEFORE applying ANY field, reporting field names in EN & FA
  const conflictCases = [
    {
      label: 'asym loadMode with paxUp=3, paxDown=7',
      mutate: p => { p.inputs.loadMode = 'asym'; p.inputs.paxUp = 3; p.inputs.paxDown = 7; },
      tokenEn: 'paxUp', tokenFa: 'paxUp'
    },
    {
      label: 'sym loadMode with paxUp=12, paxDown=0',
      mutate: p => { p.inputs.loadMode = 'sym'; p.inputs.paxUp = 12; p.inputs.paxDown = 0; },
      tokenEn: 'paxDown', tokenFa: 'paxDown'
    },
    {
      label: 'custom loadMode with customPaxUp=8 vs paxUp=12',
      mutate: p => { p.inputs.loadMode = 'custom'; p.customPaxUp = 8; p.inputs.customPaxUp = 8; p.customPaxDown = 4; p.inputs.customPaxDown = 4; p.inputs.paxUp = 12; p.inputs.paxDown = 4; },
      tokenEn: 'paxUp', tokenFa: 'paxUp'
    },
    {
      label: 'root customPaxUp=8 vs inputs.customPaxUp=3',
      mutate: p => { p.customPaxUp = 8; p.inputs.customPaxUp = 3; },
      tokenEn: 'customPaxUp', tokenFa: 'customPaxUp'
    },
    {
      label: 'root customPaxDown=2 vs inputs.customPaxDown=5',
      mutate: p => { p.customPaxDown = 2; p.inputs.customPaxDown = 5; },
      tokenEn: 'customPaxDown', tokenFa: 'customPaxDown'
    },
    {
      label: 'asym loadMode with customPaxUp=15 > cap=12',
      mutate: p => { p.inputs.loadMode = 'asym'; p.customPaxUp = 15; p.inputs.customPaxUp = 15; },
      tokenEn: 'customPaxUp', tokenFa: 'customPaxUp'
    },
    {
      label: 'sym loadMode with customPaxDown=14 > cap=12',
      mutate: p => { p.inputs.loadMode = 'sym'; p.inputs.paxUp = 12; p.inputs.paxDown = 12; p.customPaxDown = 14; p.inputs.customPaxDown = 14; },
      tokenEn: 'customPaxDown', tokenFa: 'customPaxDown'
    },
    {
      label: 'ropeCatalog=14 with d=24',
      mutate: p => { p.ropeCatalog = '14'; },
      tokenEn: 'ropeCatalog=14', tokenFa: 'ropeCatalog=14'
    },
    {
      label: 'root ropeCore=FC vs inputs.ropeCore=IWRC',
      mutate: p => { p.ropeCore = 'FC'; p.inputs.ropeCore = 'IWRC'; },
      tokenEn: 'ropeCore', tokenFa: 'ropeCore'
    }
  ];
  for (const lang of ['en', 'fa']) {
    for (const cc of conflictCases) {
      rt.api.applyLanguage(lang);
      rt.api.applyPreset('urban12');
      const baseValid = rt.api.buildConfigSnapshot().data;
      const before = captureFullUiState();
      const bad = JSON.parse(JSON.stringify(baseValid));
      bad.inputs.L = 777; // Canary mutation — must NEVER leak into DOM on rejection!
      cc.mutate(bad);
      const res = rt.api.applyLoadedConfig(JSON.stringify(bad));
      assert.strictEqual(res.ok, false, `[${lang}] Conflict MUST be rejected: ${cc.label}`);
      const msg = rt.$('globalNoticeMsg').textContent;
      const tok = lang === 'fa' ? cc.tokenFa : cc.tokenEn;
      assert(msg.includes(tok), `[${lang}] Conflict notice must name "${tok}" for ${cc.label}, got: "${msg}"`);
      assert(!rt.$('globalNoticeBanner').classList.contains('pass'), `[${lang}] No green success on conflict: ${cc.label}`);
      assert.deepStrictEqual(captureFullUiState(), before, `[${lang}] Atomic reject preserves full prior state (canary L=777 absent): ${cc.label}`);
    }
  }

  // 7) Defense-in-depth post-write transactional rollback: if native browser checkValidity() fails after writing DOM,
  //    applyLoadedConfig MUST roll back the entire DOM/appState/customPaxState/projectNote snapshot cleanly & never show green pass!
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const notePrior = rt.api.buildConfigSnapshot().data;
  notePrior.projectNote = 'Prior healthy project';
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(notePrior)).ok, true);
  const beforeRollback = captureFullUiState();
  const nextPayload = JSON.parse(JSON.stringify(notePrior));
  nextPayload.inputs.L = 880;
  nextPayload.inputs.ropeLoop = 'open';
  nextPayload.inputs.iceEnabled = true;
  nextPayload.inputs.trackGauge = 1.500;
  nextPayload.projectNote = 'Should roll back';
  const origCheckVal = rt.$('inTrackGauge').checkValidity;
  rt.$('inTrackGauge').checkValidity = () => Number(rt.$('inTrackGauge').value) !== 1.500;
  let rollbackRes;
  try {
    rollbackRes = rt.api.applyLoadedConfig(JSON.stringify(nextPayload));
  } finally {
    if (origCheckVal === undefined) delete rt.$('inTrackGauge').checkValidity;
    else rt.$('inTrackGauge').checkValidity = origCheckVal;
  }
  assert.strictEqual(rollbackRes.ok, false, 'Post-write native HTML5 validity failure MUST return ok=false');
  assert(!rt.$('globalNoticeBanner').classList.contains('pass'), 'Post-write rollback MUST NOT display green loadJsonOk notice');
  assert(rt.$('globalNoticeBanner').classList.contains('fail'), 'Post-write rollback must display fail notice');
  assert.deepStrictEqual(captureFullUiState(), beforeRollback, 'Post-write rollback MUST restore exact prior healthy DOM, checkboxes, projectNote & KPIs');
});

// 47. F-14 + F-16: Separate Normal vs Emergency Slack (EN 12930 §8.1(a) vs §8.1(b)) & Complete Governing Regimes Table 2-1
check('47. F-14 + F-16: Separate normal/emergency slack, truthful CHK-04/CHK-05 verdicts, complete Table 2-1 governing badges & T_hi/T_lo ratio header', () => {
  // Independent first-principles tension & Euler helper (zero reliance on model internals; incl. EN §7.2.3 Abt & bearing)
  const indepTen = (s, qEff, x, acc, m1, m2, dir) => {
    const g = 9.81;
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const isClosed = s.ropeLoop === 'closed';
    const fSh = isClosed ? (s.sheaveBearing === 'journal' ? 0.010 : 0.003) : 0;
    const T0N = isClosed ? s.T0 * 1000 : 0;
    const T0_1 = T0N * (1 + dir * fSh);
    const T0_2 = T0N * (1 - dir * fSh);
    const frac = x / s.L;
    const inAbt = frac >= 0.36 - 1e-12 && frac <= 0.64 + 1e-12;
    const frUse = inAbt ? Math.max(s.fr, s.wheelType === 'pneumatic' ? 0.025 : 0.020) : s.fr;
    const L1 = isClosed ? s.L : Math.max(0, s.L - x);
    const L2 = isClosed ? s.L : Math.max(0, x);
    const T1 = (T0_1 + m1 * g * (sinA + dir * frUse * cosA) + qEff * L1 * g * (sinA + dir * s.froller * cosA) + (m1 + qEff * L1) * acc) / 1000;
    const T2 = (T0_2 + m2 * g * (sinA - dir * frUse * cosA) + qEff * L2 * g * (sinA - dir * s.froller * cosA) - (m2 + qEff * L2) * acc) / 1000;
    return { T1, T2, hi: Math.max(T1, T2), lo: Math.min(T1, T2) };
  };
  const indepMu = (pair, wrapDeg) => {
    if (pair.lo <= 0.05) return 9.99;
    const ratio = pair.hi / pair.lo;
    return ratio > 1 ? (1 / (wrapDeg * Math.PI / 180)) * Math.log(ratio) : 0;
  };
  const evalIndepNormal = (s, qEff) => {
    const m1 = s.emptyMass + s.paxUp * s.paxMass;
    const m2 = s.emptyMass + s.paxDown * s.paxMass;
    const aS = s.stdMode === 'EN_GB' ? 1.2 * Math.max(s.aStart, 0.15) : s.aStart;
    const pairs = [
      indepTen(s, qEff, 0, aS, m1, m2, +1),
      indepTen(s, qEff, s.L, aS, m1, m2, +1),
      indepTen(s, qEff, 0, 0, m1, m2, +1),
      indepTen(s, qEff, s.L * 0.5, 0, m1, m2, +1),
      indepTen(s, qEff, s.L, 0, m1, m2, +1),
      indepTen(s, qEff, 0, -s.abServ, m1, m2, +1),
      indepTen(s, qEff, s.L, -s.abServ, m1, m2, +1),
      indepTen(s, qEff, 0, -aS, m1, m2, -1),
      indepTen(s, qEff, s.L, -aS, m1, m2, -1),
      indepTen(s, qEff, 0, 0, m1, m2, -1),
      indepTen(s, qEff, s.L, 0, m1, m2, -1),
      indepTen(s, qEff, 0, s.abServ, m1, m2, -1),
      indepTen(s, qEff, s.L, s.abServ, m1, m2, -1)
    ];
    const TminNorm = Math.min(...pairs.map(p => p.lo));
    const hasSlackNorm = TminNorm <= 0.05;
    const muErfNorm = hasSlackNorm ? 9.99 : Math.max(...pairs.map(p => indepMu(p, s.wrap)));
    return { TminNorm, hasSlackNorm, muErfNorm };
  };
  const evalIndepEmerg = (s, qEff) => {
    const mEmpty = s.emptyMass;
    const mFull = s.emptyMass + Math.max(s.cap, s.paxUp, s.paxDown) * s.paxMass;
    const pairs = [
      indepTen(s, qEff, 0, s.abEmerg, mFull, mEmpty, -1),
      indepTen(s, qEff, s.L, s.abEmerg, mFull, mEmpty, -1),
      indepTen(s, qEff, 0, -s.abEmerg, mEmpty, mFull, +1),
      indepTen(s, qEff, s.L, -s.abEmerg, mEmpty, mFull, +1),
      indepTen(s, qEff, 0, -s.abEmerg, mFull, mFull, +1),
      indepTen(s, qEff, s.L, -s.abEmerg, mFull, mFull, +1),
      indepTen(s, qEff, 0, -s.abEmerg, mFull, mEmpty, +1),
      indepTen(s, qEff, s.L, -s.abEmerg, mFull, mEmpty, +1)
    ];
    const TminEmerg = Math.min(...pairs.map(p => p.lo));
    const hasSlackEmerg = TminEmerg <= 0.05;
    const muErfEmerg = hasSlackEmerg ? 9.99 : Math.max(...pairs.map(p => indepMu(p, s.wrap)));
    return { TminEmerg, hasSlackEmerg, muErfEmerg };
  };

  // --- A) F-14 Audit Numerical Reproduction (EN 12930 §8.1(a) vs §8.1(b)) ---
  // urban12 with L=500, H=25, T0=3, abServ=0.5, abEmerg=2.0, mu=0.35, wrap=360:
  // Normal regimes have NO slack (Tmin_norm = 3.394 kN > 0.05, mu_erf,norm = 0.1179 <= 0.2345 -> CHK-04 MUST PASS!).
  // Emergency regimes DO have slack (Tmin_emg = -3.531 kN <= 0.05 -> CHK-05 MUST FAIL!).
  const sF14 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    L: 500, H: 25, T0: 3, abServ: 0.5, abEmerg: 2.0, mu: 0.35, wrap: 360
  });
  const expNorm14 = evalIndepNormal(sF14, sF14.q);
  const expEmg14 = evalIndepEmerg(sF14, sF14.q);
  assert(expNorm14.TminNorm > 3.38 && expNorm14.TminNorm < 3.40, `Independent Tmin_norm sanity: ${expNorm14.TminNorm}`);
  assert(expNorm14.muErfNorm > 0.117 && expNorm14.muErfNorm < 0.120, `Independent mu_erf,norm sanity: ${expNorm14.muErfNorm}`);
  assert(expEmg14.TminEmerg < -3.50 && expEmg14.hasSlackEmerg, `Independent Tmin_emg sanity: ${expEmg14.TminEmerg}`);

  const rF14 = eng.computeFunicular(sF14);
  const cF14 = eng.evaluateChecksModel(sF14, rF14);
  const chk04_14 = cF14.find(c => c.id === 'CHK-04');
  const chk05_14 = cF14.find(c => c.id === 'CHK-05');
  assert.strictEqual(rF14.hasSlackNorm, false, 'F-14: hasSlackNorm MUST be false when all 13 normal states have T > 0.05 kN');
  assert.strictEqual(rF14.hasSlackEmerg, true, 'F-14: hasSlackEmerg MUST be true when emergency braking goes slack');
  assert.strictEqual(rF14.hasSlack, true, 'F-14: global hasSlack stays true when emergency slack exists');
  approx(rF14.TminNorm, expNorm14.TminNorm, 1e-9, 'F-14: TminNorm matches independent normal minimum (3.394 kN)');
  approx(rF14.TminEmerg, expEmg14.TminEmerg, 1e-9, 'F-14: TminEmerg matches independent emergency minimum (-3.531 kN)');
  approx(rF14.muErfNorm, expNorm14.muErfNorm, 1e-9, 'F-14: muErfNorm MUST equal true normal Euler (0.1179), NOT sentinel 9.99');
  approx(rF14.muErfEmerg, 9.99, 1e-9, 'F-14: muErfEmerg MUST be slack sentinel 9.99');
  assert.strictEqual(chk04_14.status, 'pass', 'F-14: CHK-04 MUST PASS (0.1179 <= 0.2345); emergency slack must NOT contaminate CHK-04');
  assert.strictEqual(chk04_14.metrics.hasSlack, false, 'F-14: CHK-04 metrics.hasSlack MUST be false');
  assert.strictEqual(chk04_14.metrics.hasSlackNorm, false, 'F-14: CHK-04 metrics.hasSlackNorm MUST be false');
  assert(Number.isFinite(chk04_14.util) && chk04_14.util < 60, `F-14: CHK-04 util must be finite (~50.3%), got ${chk04_14.util}`);
  assert.strictEqual(chk05_14.status, 'fail', 'F-14: CHK-05 MUST FAIL due to emergency slack');
  assert.strictEqual(chk05_14.metrics.hasSlack, true, 'F-14: CHK-05 metrics.hasSlack MUST be true');
  assert.strictEqual(chk05_14.metrics.hasSlackEmerg, true, 'F-14: CHK-05 metrics.hasSlackEmerg MUST be true');
  assert.strictEqual(chk05_14.util, Infinity, 'F-14: CHK-05 util must be Infinity on emergency slack');

  // Design Envelope check for F-14: CHK-04 MUST PASS across the 4-case envelope, while CHK-05 FAILS
  const envF14 = eng.evaluateDesignEnvelopeModel(sF14);
  assert.strictEqual(envF14.hasSlackNorm, false, 'F-14 Design Envelope: hasSlackNorm must be false');
  assert.strictEqual(envF14.hasSlackEmerg, true, 'F-14 Design Envelope: hasSlackEmerg must be true');
  assert.strictEqual(envF14.hasSlack, true, 'F-14 Design Envelope: global hasSlack must be true');
  assert.strictEqual(envF14.checks.find(c => c.id === 'CHK-04').status, 'pass', 'F-14 Design Envelope: CHK-04 MUST PASS');
  assert.strictEqual(envF14.checks.find(c => c.id === 'CHK-05').status, 'fail', 'F-14 Design Envelope: CHK-05 MUST FAIL');

  // --- B) F-14 Complementary Cases: Both Slack, Normal-Only Slack, and Ice Curtain Dual-Combo Isolation ---
  // B1: Both normal & emergency slack (T0=0, L=500, H=25, abServ=1.5, abEmerg=1.5)
  const sBothSlack = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 500, H: 25, T0: 0, abServ: 1.5, abEmerg: 1.5, mu: 0.35, wrap: 360 });
  const rBothSlack = eng.computeFunicular(sBothSlack);
  assert.strictEqual(rBothSlack.hasSlackNorm, true, 'Both-slack: hasSlackNorm=true');
  assert.strictEqual(rBothSlack.hasSlackEmerg, true, 'Both-slack: hasSlackEmerg=true');
  assert.strictEqual(eng.evaluateChecksModel(sBothSlack, rBothSlack).find(c => c.id === 'CHK-04').status, 'fail');
  assert.strictEqual(eng.evaluateChecksModel(sBothSlack, rBothSlack).find(c => c.id === 'CHK-05').status, 'fail');

  // B2a: Physically valid normal-only slack (aStart=1.0 > abEmerg=0.6 >= abServ=0.5, T0=1.0, L=500, H=25):
  //      normal starting goes slack while emergency braking stays taut -> CHK-04 FAIL (SLACK), CHK-05 uses real non-slack muErfEmerg!
  const sNormOnlyValid = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 500, H: 25, T0: 1.0, aStart: 1.0, abServ: 0.5, abEmerg: 0.6, mu: 0.35, wrap: 360 });
  assert.strictEqual(eng.validateConfigDataModel({ inputs: sNormOnlyValid }, 'EN').ok, true, 'Physically valid normal-only slack case must pass input validation');
  const expEmgNormValid = evalIndepEmerg(sNormOnlyValid, sNormOnlyValid.q);
  const rNormOnlyValid = eng.computeFunicular(sNormOnlyValid);
  assert.strictEqual(rNormOnlyValid.hasSlackNorm, true, 'Valid normal-only slack: hasSlackNorm=true');
  assert.strictEqual(rNormOnlyValid.hasSlackEmerg, false, 'Valid normal-only slack: hasSlackEmerg=false');
  approx(rNormOnlyValid.muErfEmerg, expEmgNormValid.muErfEmerg, 1e-9, 'Valid normal-only slack must NOT contaminate muErfEmerg');
  assert.strictEqual(eng.evaluateChecksModel(sNormOnlyValid, rNormOnlyValid).find(c => c.id === 'CHK-04').status, 'fail');
  assert.strictEqual(eng.evaluateChecksModel(sNormOnlyValid, rNormOnlyValid).find(c => c.id === 'CHK-05').status, 'pass');

  // B2b: Headless model stress test (abServ=2.0 > abEmerg=0.5 — blocked upstream by F-18 validator) confirms slack isolation even under abnormal direct calls
  const sNormOnly = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 500, H: 25, T0: 3, abServ: 2.0, abEmerg: 0.5, mu: 0.35, wrap: 360 });
  assert.strictEqual(eng.validateConfigDataModel({ inputs: sNormOnly }, 'EN').ok, false, 'Headless stress case abServ>abEmerg is blocked by validator');
  const expEmgNormOnly = evalIndepEmerg(sNormOnly, sNormOnly.q);
  const rNormOnly = eng.computeFunicular(sNormOnly);
  assert.strictEqual(rNormOnly.hasSlackNorm, true, 'Normal-only slack: hasSlackNorm=true');
  assert.strictEqual(rNormOnly.hasSlackEmerg, false, 'Normal-only slack: hasSlackEmerg=false');
  approx(rNormOnly.muErfEmerg, expEmgNormOnly.muErfEmerg, 1e-9, 'Normal-only slack must NOT contaminate muErfEmerg');
  assert.strictEqual(eng.evaluateChecksModel(sNormOnly, rNormOnly).find(c => c.id === 'CHK-04').status, 'fail');
  assert.strictEqual(eng.evaluateChecksModel(sNormOnly, rNormOnly).find(c => c.id === 'CHK-05').status, 'pass');

  // B3: Ice Curtain ON with emergency-only slack -> C1/C2 normal Euler must remain uncontaminated!
  const sF14Ice = Object.assign({}, sF14, { iceEnabled: true });
  const rF14Ice = eng.computeFunicular(sF14Ice);
  assert.strictEqual(rF14Ice.hasSlackNorm, false, 'F-14 + Ice: hasSlackNorm must stay false');
  assert.strictEqual(rF14Ice.hasSlackEmerg, true, 'F-14 + Ice: hasSlackEmerg must be true');
  assert(rF14Ice.muErfNorm < 0.20, `F-14 + Ice: muErfNorm must be finite & uncontaminated, got ${rF14Ice.muErfNorm}`);
  assert.strictEqual(eng.evaluateChecksModel(sF14Ice, rF14Ice).find(c => c.id === 'CHK-04').status, 'pass', 'F-14 + Ice: CHK-04 must PASS');
  assert.strictEqual(eng.evaluateChecksModel(sF14Ice, rF14Ice).find(c => c.id === 'CHK-05').status, 'fail', 'F-14 + Ice: CHK-05 must FAIL');

  // --- C) F-16 Audit Numerical Reproduction: Gentle 5% Slope Hidden Governing Regimes ---
  // urban12 with L=500, H=25, T0=15, abEmerg=1.5:
  //   Tmax      = 23.8090 kN (emergDown)
  //   Tmin      = 10.8360 kN (emergAsc)
  //   muErfNorm = 0.06902    (start)
  //   muErfEmerg= 0.25057    (emergSym -> FAIL > 0.176!)
  const sF16 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 500, H: 25, T0: 15, abEmerg: 1.5 });
  const rF16 = eng.computeFunicular(sF16);
  const expEmg16Down = indepTen(sF16, sF16.q, 0, sF16.abEmerg, 3700, 2800, -1);
  const expEmg16Sym = indepTen(sF16, sF16.q, 0, -sF16.abEmerg, 3700, 3700, +1);
  const expEmg16Asc = indepTen(sF16, sF16.q, 0, -sF16.abEmerg, 3700, 2800, +1);
  const expStart16 = indepTen(sF16, sF16.q, 0, sF16.aStart, 3700, 2800, +1);

  approx(rF16.Tmax, expEmg16Down.hi, 1e-9, 'F-16: Tmax = 23.809 kN (emergDown)');
  approx(rF16.Tmin, expEmg16Asc.lo, 1e-9, 'F-16: Tmin = 10.836 kN (emergAsc)');
  approx(rF16.muErfNorm, indepMu(expStart16, sF16.wrap), 1e-9, 'F-16: muErfNorm = 0.0690 (start)');
  approx(rF16.muErfEmerg, indepMu(expEmg16Sym, sF16.wrap), 1e-9, 'F-16: muErfEmerg = 0.2506 (emergSym)');
  assert.strictEqual(rF16.govEmergKey, 'emergSym', 'F-16: govEmergKey MUST be emergSym');

  // Table 2-1 (r.tensionRegimes) MUST expose ALL 4 distinct governing rows with separate governing flags!
  const govTmaxRow = rF16.tensionRegimes.find(rg => rg.governsTmax);
  const govTminRow = rF16.tensionRegimes.find(rg => rg.governsTmin);
  const govNormRow = rF16.tensionRegimes.find(rg => rg.governsMuErfNorm);
  const govEmgRow = rF16.tensionRegimes.find(rg => rg.governsMuErfEmerg);
  assert(govTmaxRow && govTminRow && govNormRow && govEmgRow, 'F-16: tensionRegimes must explicitly flag governsTmax, governsTmin, governsMuErfNorm & governsMuErfEmerg');
  assert.strictEqual(govTmaxRow.key, 'emergDown', `F-16: governsTmax row must be emergDown, got ${govTmaxRow.key}`);
  assert.strictEqual(govTminRow.key, 'emergSym', `F-16: governsTmin row must be emergSym (exact tie 10.836 kN with emergAsc, which is also listed), got ${govTminRow.key}`);
  const emergAscRow16 = rF16.tensionRegimes.find(rg => rg.key === 'emergAsc');
  assert(emergAscRow16, 'F-16: emergAsc row must also be present in tensionRegimes');
  approx(emergAscRow16.tLo, rF16.Tmin, 1e-12, 'F-16: emergAsc row tLo ties exact Tmin = 10.836 kN');
  assert.strictEqual(govNormRow.key, 'start', `F-16: governsMuErfNorm row must be start, got ${govNormRow.key}`);
  assert.strictEqual(govEmgRow.key, 'emergSym', `F-16: governsMuErfEmerg row must be emergSym, got ${govEmgRow.key}`);
  approx(govTmaxRow.tHi, rF16.Tmax, 1e-12, 'F-16: governsTmax row tHi === r.Tmax');
  approx(govTminRow.tLo, rF16.Tmin, 1e-12, 'F-16: governsTmin row tLo === r.Tmin');
  approx(govNormRow.muErf, rF16.muErfNorm, 1e-12, 'F-16: governsMuErfNorm row muErf === r.muErfNorm');
  approx(govEmgRow.muErf, rF16.muErfEmerg, 1e-12, 'F-16: governsMuErfEmerg row muErf === r.muErfEmerg');
  assert(govTmaxRow.governingRoles.includes('Tmax') && !govTmaxRow.governingRoles.includes('muErfEmerg'),
    'F-16: emergDown governs Tmax ONLY, NOT muErfEmerg');
  assert(govEmgRow.governingRoles.includes('muErfEmerg') && govEmgRow.governingRoles.includes('Tmin') && !govEmgRow.governingRoles.includes('Tmax'),
    'F-16: emergSym governs muErfEmerg & Tmin (NOT Tmax)');
  assert(govNormRow.governingRoles.includes('muErfNorm'), 'F-16: start governs muErfNorm');

  // --- D) F-16 Invariant Across Diverse Configurations (Open Loop, Reverse 0/12, EN_GB Sym, All 4 Presets) ---
  const invariantCases = [
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12),
    Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12, { loadMode: 'sym', paxUp: 12, paxDown: 12, aStart: 0.70, abEmerg: 0.80, fr: 0.02, froller: 0.03 }),
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { ropeLoop: 'open', loadMode: 'custom', paxUp: 0, paxDown: 12 }),
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, { T0: 15, abEmerg: 2.0 }),
    Object.assign({ stdMode: 'EN' }, eng.PRESETS.boundary),
    sF14,
    sF16
  ];
  for (const sc of invariantCases) {
    const r = eng.computeFunicular(sc);
    const rTmax = r.tensionRegimes.find(rg => rg.governsTmax);
    const rTmin = r.tensionRegimes.find(rg => rg.governsTmin);
    const rNorm = r.tensionRegimes.find(rg => rg.governsMuErfNorm);
    const rEmg = r.tensionRegimes.find(rg => rg.governsMuErfEmerg);
    assert(rTmax && rTmin && rNorm && rEmg, 'Every scenario must expose all 4 governing rows in tensionRegimes');
    approx(rTmax.tHi, r.Tmax, 1e-12, 'Invariant: governsTmax row tHi === r.Tmax');
    approx(rTmin.tLo, r.Tmin, 1e-12, 'Invariant: governsTmin row tLo === r.Tmin');
    approx(rNorm.muErf, r.muErfNorm, 1e-12, 'Invariant: governsMuErfNorm row muErf === r.muErfNorm');
    approx(rEmg.muErf, r.muErfEmerg, 1e-12, 'Invariant: governsMuErfEmerg row muErf === r.muErfEmerg');
    assert.strictEqual(rNorm.isSlack, r.hasSlackNorm, 'Invariant: governsMuErfNorm row slack matches hasSlackNorm');
    assert.strictEqual(rEmg.isSlack, r.hasSlackEmerg, 'Invariant: governsMuErfEmerg row slack matches hasSlackEmerg');
  }

  // --- E) Bilingual UI, Table 2-1 Ratio Header (T_hi/T_lo), Separate Governing Badges & Dossier Verification ---
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    const ratioThEl = rt.doc.querySelectorAll('[data-i18n-html]').find(el => el.getAttribute('data-i18n-html') === 'thRatio');
    assert(ratioThEl, `[${lang}] thRatio header cell must exist`);
    const ratioThHtml = ratioThEl.innerHTML;
    assert(!ratioThHtml.includes('<i>T</i><sub>1</sub>/<i>T</i><sub>2</sub>'),
      `[${lang}] thRatio must NOT misleadingly say T1/T2: "${ratioThHtml}"`);
    assert(ratioThHtml.includes('<i>T</i><sub>hi</sub>/<i>T</i><sub>lo</sub>'),
      `[${lang}] thRatio must explicitly show T_hi/T_lo: "${ratioThHtml}"`);

    // E1: F-16 gentle slope in live UI
    rt.api.applyPreset('urban12');
    rt.$('inL').value = '500'; rt.$('inH').value = '25'; rt.$('inT0').value = '15'; rt.$('inAbEmerg').value = '1.5';
    rt.$('inAbEmerg').dispatchEvent('input');
    const t2Html = rt.$('tensionMatrixBody').innerHTML;
    assert(t2Html.includes('0.249'), `[${lang}] Table 2-1 must display failing mu_erf,emg = 0.249 (emergSym)`);
    assert(t2Html.includes('10.88'), `[${lang}] Table 2-1 must display governing T_min = 10.88 (emergAsc)`);
    assert(t2Html.includes('23.76'), `[${lang}] Table 2-1 must display governing T_max = 23.76 (emergDown)`);
    assert(t2Html.includes('0.071'), `[${lang}] Table 2-1 must display governing mu_erf,norm = 0.071 (start)`);
    // Separate per-criterion badges (never one generic badge)
    assert(t2Html.includes('T_max') || t2Html.includes('<i>T</i><sub>max</sub>'), `[${lang}] Table 2-1 must badge T_max separately`);
    assert(t2Html.includes('T_min') || t2Html.includes('<i>T</i><sub>min</sub>'), `[${lang}] Table 2-1 must badge T_min separately`);
    assert(t2Html.includes('erf,norm'), `[${lang}] Table 2-1 must badge mu_erf,norm separately`);
    assert(t2Html.includes('erf,emg'), `[${lang}] Table 2-1 must badge mu_erf,emg separately`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(t2Html), 'Zero Persian leak in EN Table 2-1');
    }

    // E2: F-14 emergency-only slack in live UI (CHK-04 PASS with 0.118, CHK-05 FAIL with SLACK, slack banner & dossier distinguish normal vs emergency)
    rt.api.applyPreset('urban12');
    rt.$('inL').value = '500'; rt.$('inH').value = '25'; rt.$('inT0').value = '3';
    rt.$('inAbServ').value = '0.5'; rt.$('inAbEmerg').value = '2.0';
    rt.$('inMu').value = '0.35'; rt.$('inWrap').value = '360';
    rt.$('inWrap').dispatchEvent('change');
    const t4Html14 = rt.$('validationTableBody').innerHTML;
    const calcHtml14 = rt.$('calcSheetBody').innerHTML;
    const slackBannerHtml14 = rt.$('slackAlertText').innerHTML;
    const sbSlackHtml14 = rt.$('sbSlackInfo').innerHTML;
    assert(t4Html14.includes('0.119'), `[${lang}] Tab 04 CHK-04 must show true mu_erf = 0.119 (not SLACK)`);
    assert(calcHtml14.includes('0.119'), `[${lang}] Tab 06 Dossier must show true normal mu_erf = 0.119`);
    assert(!calcHtml14.includes('9.990'), `[${lang}] Tab 06 Dossier must render SLACK instead of raw sentinel 9.990`);
    assert(rt.$('slackAlertBanner').classList.contains('visible'), `[${lang}] Slack alert banner remains visible for emergency slack`);
    assert(slackBannerHtml14.includes('3.39') && slackBannerHtml14.includes('-3.52'),
      `[${lang}] Slack alert banner must report normal (3.39) and emergency (-3.52) minimum tensions separately`);
    assert(sbSlackHtml14.includes('3.39') && sbSlackHtml14.includes('-3.52'),
      `[${lang}] Statusbar slack info must report normal vs emergency slack separately`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(t4Html14 + calcHtml14 + slackBannerHtml14 + sbSlackHtml14), 'Zero Persian leak in EN F-14 views/dossier');
    }
  }
});

// 48. F-15: Abt Passing Loop Horizontal-Bend Friction, Explicit Wheel Type & Separate Return-Sheave Bearing Friction
// Primary Standard Basis:
//   - BS EN 12930:2015 §7.2.3 (pp. 14-15):
//       steel wheels straight = 1.0% (0.010), horizontal bends / Abt = 2.0% (0.020);
//       pneumatic tyres straight = 1.5% (0.015), horizontal bends / Abt = 2.5% (0.025);
//       sheaves with roller bearings = 0.3% (0.003), sheaves with journal bearings = 1.0% (0.010).
//   - BS EN 12930:2015 §7.1.2(d) & GB 19402-2012 §3.6.5 & §4.2.3:
//       friction resistance on deflection/return sheaves over which the rope moves in both directions (separate from wheel friction & drivetrain eta).
check('48. F-15: Explicit wheel type (EN 12930 §7.2.3), consistent Abt loop friction & boundaries, separate sheave bearing friction, legacy JSON & bilingual UI', () => {
  const g = 9.81;
  // Independent first-principles tension helper with explicit Abt & return-sheave bearing physics
  const indepTensionF15 = (s, x, acc, m1, m2, dir, opts) => {
    const o = opts || {};
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const isClosed = s.ropeLoop === 'closed';
    const wt = s.wheelType === 'pneumatic' ? 'pneumatic' : 'steel';
    const bendMin = wt === 'pneumatic' ? 0.025 : 0.020;
    const frac = x / s.L;
    const inAbt = frac >= 0.36 - 1e-12 && frac <= 0.64 + 1e-12;
    const frUse = o.frOverride !== undefined ? o.frOverride : (inAbt ? Math.max(s.fr, bendMin) : s.fr);
    const fSh = isClosed ? (s.sheaveBearing === 'journal' ? 0.010 : 0.003) : 0;
    const T0N = isClosed ? s.T0 * 1000 : 0;
    const T0_1 = T0N * (1 + dir * fSh);
    const T0_2 = T0N * (1 - dir * fSh);
    const L1 = isClosed ? s.L : Math.max(0, s.L - x);
    const L2 = isClosed ? s.L : Math.max(0, x);
    const T1 = (T0_1 + m1 * g * (sinA + dir * frUse * cosA) + s.q * L1 * g * (sinA + dir * s.froller * cosA) + (m1 + s.q * L1) * acc) / 1000;
    const T2 = (T0_2 + m2 * g * (sinA - dir * frUse * cosA) + s.q * L2 * g * (sinA - dir * s.froller * cosA) - (m2 + s.q * L2) * acc) / 1000;
    return { T1, T2, inAbt, frUse, fSh };
  };
  const indepMu = (t, wrapDeg) => {
    const hi = Math.max(t.T1, t.T2);
    const lo = Math.min(t.T1, t.T2);
    return lo <= 0.05 ? 9.99 : (1 / (wrapDeg * Math.PI / 180)) * Math.log(hi / lo);
  };

  // --- A) Explicit EN 12930 §7.2.3 wheel-type & sheave-bearing single-source constants ---
  assert(eng.DESIGN_STD.WHEEL_FRICTION && eng.DESIGN_STD.WHEEL_FRICTION.TYPES, 'DESIGN_STD.WHEEL_FRICTION must be defined in pure model');
  assert.strictEqual(eng.DESIGN_STD.WHEEL_FRICTION.TYPES.steel.straight, 0.010);
  assert.strictEqual(eng.DESIGN_STD.WHEEL_FRICTION.TYPES.steel.bend, 0.020);
  assert.strictEqual(eng.DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.straight, 0.015);
  assert.strictEqual(eng.DESIGN_STD.WHEEL_FRICTION.TYPES.pneumatic.bend, 0.025);
  assert(eng.DESIGN_STD.SHEAVE_BEARING && eng.DESIGN_STD.SHEAVE_BEARING.TYPES, 'DESIGN_STD.SHEAVE_BEARING must be defined in pure model');
  assert.strictEqual(eng.DESIGN_STD.SHEAVE_BEARING.TYPES.roller.coeff, 0.003);
  assert.strictEqual(eng.DESIGN_STD.SHEAVE_BEARING.TYPES.journal.coeff, 0.010);

  // Steel wheels (urban12): Abt minFr MUST be 0.020 (NOT hardcoded 0.015!)
  const sSteel = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { wheelType: 'steel', fr: 0.010, sheaveBearing: 'roller' });
  const rSteel = eng.computeFunicular(sSteel);
  assert.strictEqual(rSteel.wheelType, 'steel');
  assert.strictEqual(rSteel.abtLoop.minFr, 0.020, 'Steel wheels horizontal bend minFr must be 0.020 per EN 12930 §7.2.3');
  assert.strictEqual(rSteel.abtLoop.effectiveFr, 0.020);
  approx(rSteel.abtLoop.xStart, 0.36 * sSteel.L, 1e-9, 'Abt entry xStart = 0.36 L = 162 m');
  approx(rSteel.abtLoop.xEnd, 0.64 * sSteel.L, 1e-9, 'Abt exit xEnd = 0.64 L = 288 m');

  // Pneumatic tyres: straight 0.015, horizontal bend 0.025
  const sPneum = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { wheelType: 'pneumatic', fr: 0.015, sheaveBearing: 'roller' });
  const rPneum = eng.computeFunicular(sPneum);
  assert.strictEqual(rPneum.wheelType, 'pneumatic');
  assert.strictEqual(rPneum.abtLoop.minFr, 0.025, 'Pneumatic tyres horizontal bend minFr must be 0.025 per EN 12930 §7.2.3');
  assert.strictEqual(rPneum.abtLoop.effectiveFr, 0.025);

  // Manual high fr = 0.030 > 0.025 must NEVER be lowered by abtMinFr
  const rHighFr = eng.computeFunicular(Object.assign({}, sPneum, { fr: 0.030 }));
  assert.strictEqual(rHighFr.abtLoop.effectiveFr, 0.030, 'effectiveFr = max(s.fr, abtMinFr)');

  // --- B) Consistent Abt Application Across Cruise (FuNom/Pmotor), Static (TmaxStat), Telemetry & Sharp Entry/Exit Boundaries ---
  // urban12 Closed Loop: dAcc = 32 m < 162 m, L - dDec = 434 m > 288 m -> cruise passes through Abt, start & servBrake do NOT!
  assert.strictEqual(rSteel.abtZoneOverlap.accEntersAbt, false, 'urban12: acceleration [0, 32 m] does NOT enter Abt [162, 288 m]');
  assert.strictEqual(rSteel.abtZoneOverlap.cruiseOverlapsAbt, true, 'urban12: cruise [32, 434 m] overlaps Abt [162, 288 m]');
  assert.strictEqual(rSteel.abtZoneOverlap.decEntersAbt, false, 'urban12: service braking [434, 450 m] does NOT enter Abt [162, 288 m]');

  const expUrbanStartOut = indepTensionF15(sSteel, 0, sSteel.aStart, 3700, 2800, +1);
  const expUrbanFuStart = (expUrbanStartOut.T1 - expUrbanStartOut.T2) + (rSteel.mEqRot * sSteel.aStart) / 1000;
  approx(rSteel.FuStart, expUrbanFuStart, 1e-10, 'urban12 FuStart MUST NOT apply artificial Abt friction when dAcc=32 m < 162 m');

  const expUrbanCruiseAbt = indepTensionF15(sSteel, 0.5 * sSteel.L, 0, 3700, 2800, +1);
  const expUrbanFuNom = expUrbanCruiseAbt.T1 - expUrbanCruiseAbt.T2;
  approx(rSteel.FuNom, expUrbanFuNom, 1e-10, 'urban12 FuNom MUST reflect Abt bend friction fr=0.020 + return sheave bearing 0.003');
  approx(rSteel.Pmotor, (expUrbanFuNom * sSteel.v / sSteel.eta) * sSteel.Ks, 1e-10, 'urban12 Pmotor reflects Abt cruise');
  assert.strictEqual(rSteel.motorIEC, 22, `urban12 Closed Loop with EN §7.2.3 Abt 2.0% + bearing 0.3% requires 21.97 kW -> IEC 22 kW (got ${rSteel.motorIEC})`);
  approx(rSteel.TmaxStat, expUrbanCruiseAbt.T1, 1e-10, 'urban12 TmaxStat (acc=0) MUST include Abt bend friction');

  // Exact telemetry entry/exit boundary check: 161.99 m (outside) -> 162.00 m (inside) -> 288.00 m (inside) -> 288.01 m (outside)
  const telBeforeEntry = rSteel.getInstantTelemetryAt(161.99, +1);
  const telAtEntry = rSteel.getInstantTelemetryAt(162.00, +1);
  const telAtExit = rSteel.getInstantTelemetryAt(288.00, +1);
  const telAfterExit = rSteel.getInstantTelemetryAt(288.01, +1);
  assert.strictEqual(telBeforeEntry.inAbt, false);
  assert.strictEqual(telBeforeEntry.frLocal, 0.010);
  assert.strictEqual(telAtEntry.inAbt, true);
  assert.strictEqual(telAtEntry.frLocal, 0.020);
  assert.strictEqual(telAtExit.inAbt, true);
  assert.strictEqual(telAtExit.frLocal, 0.020);
  assert.strictEqual(telAfterExit.inAbt, false);
  assert.strictEqual(telAfterExit.frLocal, 0.010);
  const expAbtJumpFu = (3700 + 2800) * g * (0.020 - 0.010) * Math.sqrt(1 - (120 / 450) ** 2) / 1000;
  approx(telAtEntry.FuKn - telBeforeEntry.FuKn, expAbtJumpFu, 1e-9, 'Exact Fu jump at Abt entry boundary x=0.36L');
  approx(telAtExit.FuKn - telAfterExit.FuKn, expAbtJumpFu, 1e-9, 'Exact Fu drop at Abt exit boundary x=0.64L');

  // --- C) Acceleration Inside Abt Boundary Test (No Artificial Effect Below Boundary; Exact Effect At/Above Boundary) ---
  // boundary preset: L=600, v=13, aStart=0.25 -> dAcc=338 m >= 216 m (0.36L) -> acceleration DOES enter Abt!
  const sBnd = Object.assign({ stdMode: 'EN' }, eng.PRESETS.boundary, { wheelType: 'steel', sheaveBearing: 'roller' });
  const rBnd = eng.computeFunicular(sBnd);
  assert.strictEqual(rBnd.abtZoneOverlap.accEntersAbt, true, 'boundary: dAcc=338 m >= 216 m -> accEntersAbt MUST be true');
  const expBndStartAbt = indepTensionF15(sBnd, 216, sBnd.aStart, 3900, 3000, +1);
  const expBndFuStart = (expBndStartAbt.T1 - expBndStartAbt.T2) + (rBnd.mEqRot * sBnd.aStart) / 1000;
  approx(rBnd.FuStart, expBndFuStart, 1e-10, 'boundary FuStart MUST capture Abt friction when acceleration enters Abt');
  approx(rBnd.muErfNorm, indepMu(expBndStartAbt, sBnd.wrap), 1e-10, 'boundary muErfNorm MUST capture Abt start tension');
  assert.strictEqual(rBnd.driveEnvelope.start.inAbt, true, 'boundary driveEnvelope.start.inAbt must be true');

  // Razor-sharp boundary test around dAcc = 0.36 * L (L = 500 m -> Abt starts at 180 m, aStart = 0.25 -> v_crit = sqrt(2*0.25*180) = sqrt(90) = 9.48683 m/s)
  const sJustBelowAcc = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 500, H: 100, v: 9.4, aStart: 0.25, abServ: 0.40, wheelType: 'steel', sheaveBearing: 'roller' });
  const sJustAboveAcc = Object.assign({}, sJustBelowAcc, { v: 9.6 }); // dAcc = 184.32 m > 180 m!
  const rJustBelowAcc = eng.computeFunicular(sJustBelowAcc);
  const rJustAboveAcc = eng.computeFunicular(sJustAboveAcc);
  assert.strictEqual(rJustBelowAcc.abtZoneOverlap.accEntersAbt, false, 'dAcc=176.72 m < 180 m: accEntersAbt MUST be false');
  assert.strictEqual(rJustAboveAcc.abtZoneOverlap.accEntersAbt, true, 'dAcc=184.32 m > 180 m: accEntersAbt MUST be true');
  const expBelowFuStart = (indepTensionF15(sJustBelowAcc, 0, 0.25, 3700, 2800, +1).T1 - indepTensionF15(sJustBelowAcc, 0, 0.25, 3700, 2800, +1).T2) + (rJustBelowAcc.mEqRot * 0.25) / 1000;
  const expAboveFuStart = (indepTensionF15(sJustAboveAcc, 180, 0.25, 3700, 2800, +1).T1 - indepTensionF15(sJustAboveAcc, 180, 0.25, 3700, 2800, +1).T2) + (rJustAboveAcc.mEqRot * 0.25) / 1000;
  approx(rJustBelowAcc.FuStart, expBelowFuStart, 1e-10, 'Just below Abt entry: FuStart uses straight fr=0.010 only');
  approx(rJustAboveAcc.FuStart, expAboveFuStart, 1e-10, 'Just above Abt entry: FuStart captures Abt fr=0.020');
  assert(rJustAboveAcc.muErfNorm > rJustBelowAcc.muErfNorm + 0.004, 'muErfNorm jumps cleanly once acceleration enters Abt');

  // --- D) Service Braking Boundary Test & Emergency Braking Inside Abt ---
  // Service braking inside Abt: L = 160 m, v = 6.0, aStart = 0.60 (dAcc=30 < 57.6), abServ = 0.30 (dDec=60 >= 57.6 -> L-dDec=100 <= 102.4!)
  const sDecInAbt = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 160, H: 40, v: 6.0, aStart: 0.60, abServ: 0.30, abEmerg: 0.80, wheelType: 'steel', sheaveBearing: 'roller' });
  const rDecInAbt = eng.computeFunicular(sDecInAbt);
  assert.strictEqual(rDecInAbt.abtZoneOverlap.accEntersAbt, false);
  assert.strictEqual(rDecInAbt.abtZoneOverlap.decEntersAbt, true, 'dDec=60 m >= 57.6 m -> decEntersAbt MUST be true');

  // Emergency braking inside Abt: steep slope + low abEmerg=0.35 -> T1 > T2 in emergAsc, so higher fr in Abt INCREASES T1/T2!
  const sEmgAbt = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    L: 450, H: 225, cap: 40, paxUp: 40, paxDown: 0, emptyMass: 2800, T0: 30, abEmerg: 0.35, wheelType: 'pneumatic', fr: 0.015, sheaveBearing: 'roller'
  });
  const rEmgAbt = eng.computeFunicular(sEmgAbt);
  const expEmgAscOut = indepTensionF15(sEmgAbt, 0, -0.35, 5800, 2800, +1);
  const expEmgAscIn = indepTensionF15(sEmgAbt, 162, -0.35, 5800, 2800, +1);
  assert(indepMu(expEmgAscIn, sEmgAbt.wrap) > indepMu(expEmgAscOut, sEmgAbt.wrap), 'Setup sanity: emergAsc inside Abt has higher mu_erf than outside');
  assert(rEmgAbt.muErfEmerg >= indepMu(expEmgAscIn, sEmgAbt.wrap) - 1e-12, 'Emergency envelope MUST include Abt loop positions');

  // --- E) Piecewise-Exact RMS Power Verification Against High-Resolution 20,000-Step Time-Domain Quadrature ---
  for (const [label, sc] of [
    ['urban12 steel', sSteel],
    ['urban12 pneumatic', sPneum],
    ['boundary acc-in-Abt', sBnd],
    ['urban12 custom 0/12 reverse', Object.assign({}, sSteel, { loadMode: 'custom', paxUp: 0, paxDown: 12 })]
  ]) {
    const r = eng.computeFunicular(sc);
    const N = 20000;
    const dt = r.tripTime / N;
    const evalDirHighRes = dir => {
      let sumP2 = 0;
      for (let i = 0; i < N; i++) {
        const tm = (i + 0.5) * dt;
        let sTr;
        if (tm < r.tAcc) sTr = 0.5 * sc.aStart * tm * tm;
        else if (tm < r.tripTime - r.tDec) sTr = r.dAcc + r.vPeak * (tm - r.tAcc);
        else {
          const tau = tm - (r.tripTime - r.tDec);
          sTr = (sc.L - r.dDec) + r.vPeak * tau - 0.5 * sc.abServ * tau * tau;
        }
        const x = dir > 0 ? sTr : (sc.L - sTr);
        const tel = r.getInstantTelemetryAt(x, dir);
        sumP2 += tel.PinstKw * tel.PinstKw * dt;
      }
      return Math.sqrt(sumP2 / r.tripTime);
    };
    const hrFwd = evalDirHighRes(+1);
    const hrRev = evalDirHighRes(-1);
    approx(r.driveEnvelope.forward.Prms, hrFwd, 0.01, `Piecewise-exact forward Prms matches 20k-step quadrature (${label})`);
    approx(r.driveEnvelope.reverse.Prms, hrRev, 0.01, `Piecewise-exact reverse Prms matches 20k-step quadrature (${label})`);
  }

  // Exact bidirectional mirror symmetry preserved with Abt + sheave bearing friction
  const rSteelRev = eng.computeFunicular(Object.assign({}, sSteel, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  for (const k of ['FuStart', 'FuNom', 'Pmech', 'Pmotor', 'Prms', 'Ppeak', 'reqIEC', 'motorIEC', 'motorTorqueNom']) {
    approx(rSteelRev[k], rSteel[k], 1e-10, `F-15 preserves F-02 mirror symmetry 0/12 vs 12/0: ${k}`);
  }

  // --- F) Return-Sheave Bearing Friction (Separate from Wheel Friction, Zero Double-Counting, Zero in Open Loop) ---
  const sJournal = Object.assign({}, sSteel, { sheaveBearing: 'journal' });
  const rJournal = eng.computeFunicular(sJournal);
  assert.strictEqual(rSteel.sheaveBearing.type, 'roller');
  assert.strictEqual(rSteel.sheaveBearing.coeff, 0.003);
  assert.strictEqual(rSteel.sheaveBearing.appliedToReturnSheave, true);
  assert.strictEqual(rSteel.sheaveBearing.doubleCounted, false);
  approx(rSteel.sheaveBearing.returnSheaveFrictionKn, 2 * sSteel.T0 * 0.003, 1e-12, 'Roller bearing friction = 0.3% of 2*T0');
  approx(rJournal.sheaveBearing.returnSheaveFrictionKn, 2 * sJournal.T0 * 0.010, 1e-12, 'Journal bearing friction = 1.0% of 2*T0');
  // Delta between journal (1.0%) and roller (0.3%) in Closed Loop = 2 * T0 * (0.010 - 0.003) = 0.42 kN on FuStart & FuNom!
  approx(rJournal.FuStart - rSteel.FuStart, 2 * sSteel.T0 * (0.010 - 0.003), 1e-10, 'Journal vs roller bearing exact delta on FuStart');
  approx(rJournal.FuNom - rSteel.FuNom, 2 * sSteel.T0 * (0.010 - 0.003), 1e-10, 'Journal vs roller bearing exact delta on FuNom');
  // Static brake holding torque MstatBull (dir=0, unfavourable-load neglect of friction) MUST be unaffected by sheave bearing friction
  approx(rJournal.MstatBull, rSteel.MstatBull, 1e-12, 'Static holding torque MstatBull neglects favourable friction (no bearing distortion)');
  // Open Loop: NO return sheave -> roller and journal MUST produce bit-for-bit identical results!
  const sOpenRoll = Object.assign({}, sSteel, { ropeLoop: 'open', T0: 0, sheaveBearing: 'roller' });
  const sOpenJour = Object.assign({}, sSteel, { ropeLoop: 'open', T0: 0, sheaveBearing: 'journal' });
  const rOpenRoll = eng.computeFunicular(sOpenRoll);
  const rOpenJour = eng.computeFunicular(sOpenJour);
  assert.strictEqual(rOpenRoll.sheaveBearing.appliedToReturnSheave, false);
  assert.strictEqual(rOpenRoll.sheaveBearing.returnSheaveFrictionKn, 0);
  for (const k of ['FuStart', 'FuNom', 'Pmotor', 'Prms', 'Tmax', 'Tmin', 'muErfNorm', 'muErfEmerg']) {
    approx(rOpenRoll[k], rOpenJour[k], 1e-12, `Open Loop has no return sheave: ${k} identical for roller vs journal`);
  }

  // --- G) Legacy JSON Compatibility, Round-Trip & Strict Rejection ---
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  // Switch to pneumatic + journal -> save JSON -> reload -> verify exact round-trip with 0 warnings
  rt.$('inWheelType').value = 'pneumatic';
  rt.$('inWheelType').dispatchEvent('change');
  assert.strictEqual(rt.$('inFr').value, '0.015', 'Selecting pneumatic wheelType auto-syncs inFr to EN 12930 §7.2.3 straight 0.015');
  rt.$('inSheaveBearing').value = 'journal';
  rt.$('inSheaveBearing').dispatchEvent('change');
  const snapF15 = rt.api.buildConfigSnapshot();
  assert.strictEqual(snapF15.ok, true);
  assert.strictEqual(snapF15.data.inputs.wheelType, 'pneumatic');
  assert.strictEqual(snapF15.data.inputs.sheaveBearing, 'journal');
  rt.api.applyPreset('mountain12');
  const relF15 = rt.api.applyLoadedConfig(JSON.stringify(snapF15.data));
  assert.strictEqual(relF15.ok, true);
  assert.strictEqual(relF15.warnings.length, 0, 'Modern JSON with wheelType & sheaveBearing loads with 0 warnings');
  assert.strictEqual(rt.$('inWheelType').value, 'pneumatic');
  assert.strictEqual(String(rt.$('inFr').value), '0.015');
  assert.strictEqual(rt.$('inSheaveBearing').value, 'journal');

  // Legacy JSON missing wheelType & sheaveBearing (with custom fr=0.012): loads with explicit warnings, defaults steel/roller, preserves fr=0.012!
  const legacySnap = JSON.parse(JSON.stringify(snapF15.data));
  delete legacySnap.inputs.wheelType;
  delete legacySnap.inputs.sheaveBearing;
  legacySnap.inputs.fr = 0.012;
  const legacyLoad = rt.api.applyLoadedConfig(JSON.stringify(legacySnap));
  assert.strictEqual(legacyLoad.ok, true, 'Legacy JSON missing wheelType & sheaveBearing must load cleanly');
  assert(legacyLoad.warnings.some(w => w.code === 'legacyMissingWheelType'), 'Must emit legacyMissingWheelType warning');
  assert(legacyLoad.warnings.some(w => w.code === 'legacyMissingSheaveBearing'), 'Must emit legacyMissingSheaveBearing warning');
  assert.strictEqual(rt.$('inWheelType').value, 'steel', 'Legacy default wheelType = steel');
  assert.strictEqual(rt.$('inSheaveBearing').value, 'roller', 'Legacy default sheaveBearing = roller');
  assert.strictEqual(String(rt.$('inFr').value), '0.012', 'Legacy JSON explicit fr=0.012 must be preserved untouched');

  // Invalid wheelType / sheaveBearing rejected atomically
  const badWheel = JSON.parse(JSON.stringify(snapF15.data));
  badWheel.inputs.wheelType = 'rubber_track';
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(badWheel)).ok, false, 'Invalid wheelType must be rejected');
  const badBear = JSON.parse(JSON.stringify(snapF15.data));
  badBear.inputs.sheaveBearing = 'magnetic';
  assert.strictEqual(rt.api.applyLoadedConfig(JSON.stringify(badBear)).ok, false, 'Invalid sheaveBearing must be rejected');

  // --- H) Bilingual UI (EN & FA), Dossier Disclosure & Model/UI Separation ---
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    const hintAbt = rt.$('hintWheelAbt') ? rt.$('hintWheelAbt').innerHTML : '';
    const dosCol2 = rt.$('dossierDesignBasisWrap').innerHTML;
    const dosEnv = rt.$('dossierEnvNotesBody').innerHTML;
    assert(hintAbt.includes('0.020'), `[${lang}] hintWheelAbt must show Abt bend fr=0.020 for steel wheels: "${hintAbt}"`);
    assert(dosCol2.includes('0.020') && dosCol2.includes('0.003'), `[${lang}] Dossier input summary must show Abt bend 0.020 & bearing 0.003`);
    assert(dosEnv.includes('7.2.3') && dosEnv.includes('0.020') && dosEnv.includes('0.003'), `[${lang}] Dossier notes must disclose EN 12930 §7.2.3 wheel/Abt & sheave bearing friction`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(hintAbt + dosCol2 + dosEnv), 'Zero Persian leak in EN F-15 UI/Dossier');
    }
  }
  const viewsSrc15 = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const fmtSrc15 = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const chartsSrc15 = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'charts.js'), 'utf8');
  assert(!/\b(0\.020|0\.025|0\.003|0\.36|0\.64)\b/.test(viewsSrc15 + fmtSrc15 + chartsSrc15),
    'UI/formatters/charts must NOT hardcode EN §7.2.3 wheel/Abt/sheave-bearing numeric coefficients');
});

// 49. F-17: Power Chain Peak Profile, Consistent Drivetrain Operating Point & Torque, Ks/1.6 Design Assumptions, Design-Envelope T0 Optimizer & One-Sided Roof Snow
// Primary Standard Basis:
//   - BS EN 12930:2015 §9.1–9.4 (drive power at rim/shaft, cycle RMS §9.2.1, peak limits §9.2.2 -> EN 13223/13243 absent from refs)
//   - BS EN 12930:2015 §7.5.1 & §8.1 (most unfavourable loads & load positions; spliced-rope static ceiling S_t,stat <= 20 §7.5.2(d))
//   - GB 19402-2012 §3.6.3 (1.2x starting inertia), §3.6.8.3 (0.5 m * 0.4 kN/m³ = 0.20 kN/m² car roof snow), §5.3.1–5.3.5
//   - Ks & Ppeak/1.6 are NOT EN/GB standard mandates -> explicitly labeled as design assumptions with visible IEC frame effect.
check('49. F-17: Profile peak power, consistent drivetrain torque/operating point, Ks/1.6 design assumptions, Design-Envelope T0 optimizer & one-sided roof snow', () => {
  const g = 9.81;

  // --- A) Actual Profile Peak Power (Ppeak) in Both Directions (never FuStart(v=0) * vPeak) ---
  // A1: Audit F-17 Reproduction — mountain12 Open Loop (L=900, H=360, v=6, aStart=0.25 -> dAcc=72 m)
  const sMtnOpen = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, { ropeLoop: 'open', T0: 0 });
  const rMtnOpen = eng.computeFunicular(sMtnOpen);
  const sinM = 360 / 900;
  const cosM = Math.sqrt(1 - sinM * sinM);
  const mEqM = 1350 / (1.2 * 1.2);
  // Independent hand calculation at x = dAcc = 72 m (end of acceleration, v = 6.0 m/s, ropeLen1 = 828 m, ropeLen2 = 72 m):
  const T1_72 = (4100 * g * (sinM + 0.010 * cosM) + 2.82 * 828 * g * (sinM + 0.025 * cosM) + (4100 + 2.82 * 828) * 0.25) / 1000;
  const T2_72 = (3200 * g * (sinM - 0.010 * cosM) + 2.82 * 72 * g * (sinM - 0.025 * cosM) - (3200 + 2.82 * 72) * 0.25) / 1000;
  const expFuAcc72 = (T1_72 - T2_72) + (mEqM * 0.25) / 1000;
  const expPpeakMtnOpen = (expFuAcc72 * 6.0) / 0.88; // ~107.8443 kW (NOT 118.7142 kW!)
  approx(rMtnOpen.Ppeak, expPpeakMtnOpen, 1e-6, 'F-17 A1: mountain12 Open Loop Ppeak must equal true profile peak at x=72m (~107.84 kW, not 118.71 kW)');
  assert(rMtnOpen.Ppeak < 108.0, `F-17 A1: Ppeak must NOT multiply FuStart(x=0) by vPeak (got ${rMtnOpen.Ppeak})`);
  const maxProfileP = Math.max(...rMtnOpen.profile.map(p => p.P));
  approx(rMtnOpen.Ppeak, maxProfileP, 0.02, 'F-17 A1: Table Ppeak matches Chart P(x) peak');
  assert(rMtnOpen.driveEnvelope.peakPower, 'F-17 A1: driveEnvelope.peakPower metadata must be exposed');
  assert.strictEqual(rMtnOpen.driveEnvelope.peakPower.dir, +1);
  assert.strictEqual(rMtnOpen.driveEnvelope.peakPower.zone, 'acc');
  approx(rMtnOpen.driveEnvelope.peakPower.x, 72.0, 1e-9, 'F-17 A1: peakPower occurs at x = dAcc = 72 m');
  approx(rMtnOpen.driveEnvelope.peakPower.v, 6.0, 1e-9, 'F-17 A1: peakPower speed = 6.0 m/s');

  // A2: Exact bidirectional mirror symmetry for mountain12 Open Loop Custom 0/12
  const rMtnOpenRev = eng.computeFunicular(Object.assign({}, sMtnOpen, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  approx(rMtnOpenRev.Ppeak, rMtnOpen.Ppeak, 1e-9, 'F-17 A2: 0/12 reverse Ppeak mirrors 12/0');
  assert.strictEqual(rMtnOpenRev.driveEnvelope.peakPower.dir, -1);
  approx(rMtnOpenRev.driveEnvelope.peakPower.x, 900 - 72, 1e-9, 'F-17 A2: reverse peakPower occurs at x = L - dAcc = 828 m');

  // A3: Analytical interior acceleration peak s* = F0 / (3k) < dAcc in heavy-rope Open Loop
  const sIntPeak = Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12, {
    ropeLoop: 'open', T0: 0, L: 800, H: 400, v: 10.0, aStart: 0.15, abServ: 0.50, q: 12.0, mbl: 1800, cap: 6, paxUp: 6, paxDown: 0
  });
  const rIntPeak = eng.computeFunicular(sIntPeak);
  // Dense 4000-point scan of true telemetry along [0, L] in both directions
  let denseMaxP = 0;
  for (const dir of [+1, -1]) {
    for (let i = 1; i < 4000; i++) {
      const x = (i / 4000) * sIntPeak.L;
      const tel = rIntPeak.getInstantTelemetryAt(x, dir);
      if (tel.PinstKw > denseMaxP) denseMaxP = tel.PinstKw;
    }
  }
  assert(rIntPeak.driveEnvelope.peakPower.x < rIntPeak.dAcc - 1.0, 'F-17 A3: interior stationary peak occurs strictly inside (0, dAcc)');
  assert(rIntPeak.driveEnvelope.peakPower.v < rIntPeak.vPeak - 0.1, 'F-17 A3: interior peak speed is strictly below vPeak');
  approx(rIntPeak.Ppeak, denseMaxP, 0.05, 'F-17 A3: analytical interior Ppeak matches 4000-pt telemetry scan');
  const profMaxInt = Math.max(...rIntPeak.profile.map(p => p.P));
  approx(rIntPeak.Ppeak, profMaxInt, 0.05, 'F-17 A3: plotted profile captures interior analytical peak');

  // A4: Cruise-inside-Abt peak exceeding end-of-acceleration peak (low aStart + pneumatic Abt jump)
  const sCruisePeak = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, {
    L: 450, H: 120, v: 4.0, aStart: 0.15, abServ: 0.50, wheelType: 'pneumatic', fr: 0.005, Jrot: 0, emptyMass: 8000, cap: 12, paxUp: 12, paxDown: 0
  });
  const rCruisePeak = eng.computeFunicular(sCruisePeak);
  assert.strictEqual(rCruisePeak.abtZoneOverlap.accEntersAbt, false, 'F-17 A4 setup: dAcc=53.3m < 162m');
  assert.strictEqual(rCruisePeak.driveEnvelope.peakPower.zone, 'cruise', 'F-17 A4: cruise inside Abt must govern Ppeak when larger than acceleration peak');
  assert.strictEqual(rCruisePeak.driveEnvelope.peakPower.inAbt, true, 'F-17 A4: cruise peak occurs inside Abt');
  approx(rCruisePeak.Ppeak, rCruisePeak.Pmech / sCruisePeak.eta, 1e-9, 'F-17 A4: Ppeak equals unfactored cruise shaft power inside Abt');

  // A5: Preserve F-08 (EN_GB 1.2x starting inertia) & F-02 regenerative RMS efficiency sign
  const rMtnOpenGb = eng.computeFunicular(Object.assign({}, sMtnOpen, { stdMode: 'EN_GB' }));
  assert(rMtnOpenGb.Ppeak > rMtnOpen.Ppeak + 1.0, 'F-17 A5: EN_GB 1.2x starting inertia preserved in profile Ppeak');
  const rRegen = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { loadMode: 'custom', paxUp: 0, paxDown: 12 }));
  // Verify forward regenerative RMS uses Pmech * eta (not Pmech / eta) by matching 10000-pt telemetry integration
  let sumP2Reg = 0;
  const Nreg = 10000;
  const dtReg = rRegen.tripTime / Nreg;
  for (let i = 0; i < Nreg; i++) {
    const tm = (i + 0.5) * dtReg;
    const sTr = tm < rRegen.tAcc
      ? 0.5 * 0.25 * tm * tm
      : (tm < rRegen.tripTime - rRegen.tDec ? rRegen.dAcc + rRegen.vPeak * (tm - rRegen.tAcc) : (450 - rRegen.dDec) + rRegen.vPeak * (tm - (rRegen.tripTime - rRegen.tDec)) - 0.5 * 0.50 * Math.pow(tm - (rRegen.tripTime - rRegen.tDec), 2));
    const tel = rRegen.getInstantTelemetryAt(sTr, +1);
    sumP2Reg += tel.PinstKw * tel.PinstKw * dtReg;
  }
  approx(rRegen.driveEnvelope.forward.Prms, Math.sqrt(sumP2Reg / rRegen.tripTime), 0.01, 'F-17 A5: forward regenerative Prms matches Pmech*eta telemetry');

  // --- B) Consistent Drivetrain Operating Point & Motor Torque (Triangular & Interior-Peak Profiles) ---
  // B1: Triangular profile (L=120, H=40, v=10, aStart=0.50, abServ=0.25 -> vPeak = 6.324555 m/s < 10 m/s)
  const sTri = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 120, H: 40, v: 10.0, aStart: 0.50, abServ: 0.25 });
  const rTri = eng.computeFunicular(sTri);
  const expVpeakTri = Math.sqrt((2 * 120 * 0.50 * 0.25) / (0.50 + 0.25));
  const expNbullTri = (60 * expVpeakTri) / (Math.PI * 2.0);
  const expGRTri = 1480 / expNbullTri;
  assert.strictEqual(rTri.isTriangular, true);
  approx(rTri.Nbull, expNbullTri, 1e-9, 'F-17 B1: Triangular Nbull must match actual operating peak speed vPeak (not unreachable s.v=10)');
  approx(rTri.GR, expGRTri, 1e-9, 'F-17 B1: Triangular GR must match Nbull(vPeak) and Nmotor');
  assert(rTri.driveTorque, 'F-17 B1: driveTorque structured record must be exposed');
  assert.strictEqual(rTri.driveTorque.referencedToTriangularPeak, true);
  approx(rTri.driveTorque.operatingLineSpeedMs, expVpeakTri, 1e-9, 'F-17 B1: operatingLineSpeedMs === vPeak');
  approx(rTri.driveTorque.operatingBullRpm, expNbullTri, 1e-9, 'F-17 B1: operatingBullRpm === Nbull');
  approx(rTri.driveTorque.operatingMotorRpm, 1480, 1e-9, 'F-17 B1: operatingMotorRpm === Nmotor');
  // Mechanical consistency identity: motorTorqueNom agrees with bullwheel torque reflected through GR & eta!
  const bullTorqueWithKs = (rTri.FuNom * 1000 * (2.0 / 2) * sTri.Ks) / (rTri.GR * sTri.eta);
  const factorRatio = eng.DESIGN_STD.TORQUE_KW_RPM_FACTOR / (30000 / Math.PI);
  approx(rTri.motorTorqueNom, bullTorqueWithKs * factorRatio, 1e-6, 'F-17 B1: motorTorqueNom consistent with T_bull*Ks/(GR*eta) in triangular profile');
  approx(rTri.driveTorque.iecRatedNm, (9550 * rTri.motorIEC) / sTri.Nmotor, 1e-9, 'F-17 B1: IEC rated torque');
  assert(rTri.driveTorque.iecRatedNm >= rTri.motorTorqueNom - 1e-9, 'F-17 B1: Selected IEC rated torque >= required nominal design torque');

  // B2: Interior-peak torque evaluated at the actual motor speed N_mot,peak = N_mot * (v_peak_pt / vPeak)
  const expPeakSpeedRpm = sIntPeak.Nmotor * (rIntPeak.driveEnvelope.peakPower.v / rIntPeak.vPeak);
  approx(rIntPeak.driveTorque.peakProfileSpeedRpm, expPeakSpeedRpm, 1e-9, 'F-17 B2: peak torque speed corresponds to peak power point');
  approx(rIntPeak.driveTorque.peakProfileNm, (9550 * rIntPeak.Ppeak) / expPeakSpeedRpm, 1e-6, 'F-17 B2: peak torque = 9550*Ppeak / N_mot,peak');

  // --- C) Explicit Design-Assumption Metadata & Visible IEC Impact for Ks and Ppeak/1.6 ---
  const rUrb = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12));
  assert(rUrb.motorSelection, 'F-17 C: r.motorSelection structured record must be exposed');
  assert.strictEqual(rUrb.motorSelection.assumptions.Ks.isStandardMandate, false, 'F-17 C: Ks must be flagged as non-mandate design assumption');
  assert.strictEqual(rUrb.motorSelection.assumptions.peakDivisor.isStandardMandate, false, 'F-17 C: Ppeak/1.6 must be flagged as non-mandate design assumption');
  assert.strictEqual(rUrb.motorSelection.assumptions.iecCatalogRef.inProjectRefs, false, 'F-17 C: IEC 60034-1 absence from project refs disclosed');
  // mountain12: PshaftNom = 42.65 kW -> rawIEC = 45 kW; with Ks=1.15 -> Pmotor = 49.05 kW -> IEC 55 kW (Ks upgrades frame!)
  const rMtn = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.mountain12));
  assert.strictEqual(rMtn.motorSelection.rawIecMotor, 45, 'F-17 C: mountain12 unfactored IEC = 45 kW');
  assert.strictEqual(rMtn.motorSelection.ksOnlyIecMotor, 55, 'F-17 C: mountain12 with Ks=1.15 IEC = 55 kW');
  assert.strictEqual(rMtn.motorSelection.motorIEC, 55);
  assert.strictEqual(rMtn.motorSelection.ksUpgradedIec, true, 'F-17 C: mountain12 Ks upgrade must be explicitly flagged');
  assert.strictEqual(rMtn.motorSelection.peakDivisorUpgradedIec, false);
  assert.strictEqual(rMtn.motorSelection.assumptionsUpgradedIec, true);
  // High aStart=0.80 on urban12: Ppeak/1.6 exceeds Pmotor -> peakDivisorUpgradedIec === true!
  const rHighAcc = eng.computeFunicular(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { aStart: 0.80, Ks: 1.0 }));
  assert.strictEqual(rHighAcc.motorSelection.governingCriterion, 'Ppeak', 'F-17 C: high aStart governed by Ppeak/1.6');
  assert.strictEqual(rHighAcc.motorSelection.peakDivisorUpgradedIec, true, 'F-17 C: Ppeak/1.6 frame upgrade explicitly flagged');
  assert(rHighAcc.motorSelection.motorIEC > rHighAcc.motorSelection.ksOnlyIecMotor, 'F-17 C: Ppeak/1.6 upgraded IEC motor');

  // --- D) Design-Envelope findOptimalT0 & Honest Remaining-Check Disclosure ---
  // D1: Audit F-17 Reproduction — L=600, H=180, mu=0.14, abServ=abEmerg=0.90 in asym vs sym vs custom
  const sOptBase = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 600, H: 180, mu: 0.14, abServ: 0.90, abEmerg: 0.90 });
  const optAsym = eng.findOptimalT0(Object.assign({}, sOptBase, { loadMode: 'asym', paxUp: 12, paxDown: 0 }));
  const optSym = eng.findOptimalT0(Object.assign({}, sOptBase, { loadMode: 'sym', paxUp: 12, paxDown: 12 }));
  const optCust = eng.findOptimalT0(Object.assign({}, sOptBase, { loadMode: 'custom', paxUp: 3, paxDown: 3 }));
  assert.strictEqual(optSym.foundT0, optAsym.foundT0, `F-17 D1: sym T0 (${optSym.foundT0}) MUST equal full Design Envelope T0 (${optAsym.foundT0}), never 17 kN`);
  assert.strictEqual(optCust.foundT0, optAsym.foundT0, 'F-17 D1: custom T0 MUST equal full Design Envelope T0');
  assert(optAsym.foundT0 >= 23, `F-17 D1: Design Envelope T0 must be >= 23 kN (got ${optAsym.foundT0})`);
  assert.strictEqual(optSym.scope, 'designEnvelope', 'F-17 D1: optimizer scope must be designEnvelope');
  // Verify every Design Envelope case passes CHK-04, CHK-05, CHK-06 at foundT0
  const envAtOptD1 = eng.evaluateDesignEnvelopeModel(Object.assign({}, sOptBase, { T0: optSym.foundT0 }));
  for (const cid of ['CHK-04', 'CHK-05', 'CHK-06']) {
    assert.strictEqual(envAtOptD1.checks.find(c => c.id === cid).status, 'pass', `F-17 D1: ${cid} must PASS across Design Envelope at T0=${optSym.foundT0}`);
  }

  // D2: Audit F-17 Reproduction — short10 oversized rope d=32 (MBL=682, q=3.69)
  const sShort32 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.short10, { ropeCatalog: '32', d: 32, mbl: 682, q: 3.69 });
  const optShort32 = eng.findOptimalT0(sShort32);
  assert(optShort32.foundT0 !== null && optShort32.foundT0 >= 25, `F-17 D2: short10 d=32 must raise T0 to clear S_t,stat<=20 (not 8 kN), got ${optShort32.foundT0}`);
  assert.strictEqual(optShort32.spliceAdjusted, true, 'F-17 D2: spliceAdjusted flag must be true');
  assert.strictEqual(optShort32.overSplice, false, 'F-17 D2: S_t,stat <= 20 must hold at returned T0');
  const envShort32 = eng.evaluateDesignEnvelopeModel(Object.assign({}, sShort32, { T0: optShort32.foundT0 }));
  assert.strictEqual(envShort32.checks.find(c => c.id === 'CHK-03').status, 'pass', 'F-17 D2: CHK-03 must PASS at splice-adjusted T0');
  assert.strictEqual(optShort32.allChecksPass, false, 'F-17 D2: allChecksPass MUST be false because CHK-01, CHK-02 & CHK-12 still FAIL');
  const remFailIds32 = optShort32.remainingFailedChecks.map(c => c.id);
  assert(remFailIds32.includes('CHK-01') && remFailIds32.includes('CHK-02') && remFailIds32.includes('CHK-12'),
    `F-17 D2: remainingFailedChecks must list CHK-01, CHK-02, CHK-12, got ${JSON.stringify(remFailIds32)}`);

  // D3: Unresolvable splice ceiling (MBL=7000 -> even at T0=300 kN, S_t,stat > 20)
  const optHugeMbl = eng.findOptimalT0(Object.assign({}, sShort32, { mbl: 7000 }));
  assert.strictEqual(optHugeMbl.foundT0, null, 'F-17 D3: unresolvable S_t,stat > 20 at MAX_KN must return foundT0 = null');
  assert.strictEqual(optHugeMbl.infeasibleReason, 'spliceExceededAtMax', 'F-17 D3: explicit spliceExceededAtMax reason');

  // D4: Closed-loop IWRC core -> T0 clears Euler/Trip/SF/Splice, yet CHK-03 still fails & is reported honestly
  const optIwrc = eng.findOptimalT0(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { ropeCore: 'IWRC', mbl: 402, q: 2.36 }));
  assert(optIwrc.foundT0 !== null);
  assert.strictEqual(optIwrc.allChecksPass, false);
  assert(optIwrc.remainingFailedChecks.some(c => c.id === 'CHK-03'), 'F-17 D4: remainingFailedChecks must explicitly include CHK-03 for prohibited closed-loop IWRC');

  // D5: Fully compliant line -> allChecksPass === true
  const optClean = eng.findOptimalT0(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { Dret: 1920, stationWindShelter: 'sheltered' }));
  assert(optClean.foundT0 !== null);
  assert.strictEqual(optClean.allChecksPass, true, 'F-17 D5: fully compliant sheltered line with Dret=1920 must report allChecksPass = true');
  assert.strictEqual(optClean.remainingFailedChecks.length, 0);

  // --- E) One-Sided Roof Snow Across Both Directions/Cars When snowEnabled === true ---
  // E1: Audit F-17 Reproduction — urban12, snowEnabled=true, roofArea=20 m² (mSnow = 407.7472 kg)
  const sSnow20 = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { snowEnabled: true, roofArea: 20.0 });
  const rSnow20 = eng.computeFunicular(sSnow20);
  const expMSnow20 = (0.20 * 1000 * 20.0) / g; // 407.7471967 kg
  const expMstatSnow20 = (900 + expMSnow20) * g * (120 / 450) * 1.0; // 3421.0667 N*m (+45.3% vs 2354.40!)
  approx(rSnow20.MstatBull, expMstatSnow20, 1e-6, 'F-17 E1: one-sided snow increases MstatBull by +45.3% (3421.07 N*m)');
  // Independent one-sided snow emergDown (4107.75 / 2800 kg, Abt fr=0.020, bearing=0.003)
  const sinU = 120 / 450, cosU = Math.sqrt(1 - sinU * sinU);
  const T1_emgSnow = (30000 * (1 - 0.003) + (3700 + expMSnow20) * g * (sinU - 0.020 * cosU) + 2.07 * 450 * g * (sinU - 0.025 * cosU) + (3700 + expMSnow20 + 2.07 * 450) * 1.0) / 1000;
  const T2_emgSnow = (30000 * (1 + 0.003) + 2800 * g * (sinU + 0.020 * cosU) + 2.07 * 450 * g * (sinU + 0.025 * cosU) - (2800 + 2.07 * 450) * 1.0) / 1000;
  const T1_emgSnowOut = (30000 * (1 - 0.003) + (3700 + expMSnow20) * g * (sinU - 0.010 * cosU) + 2.07 * 450 * g * (sinU - 0.025 * cosU) + (3700 + expMSnow20 + 2.07 * 450) * 1.0) / 1000;
  const T2_emgSnowOut = (30000 * (1 + 0.003) + 2800 * g * (sinU + 0.010 * cosU) + 2.07 * 450 * g * (sinU + 0.025 * cosU) - (2800 + 2.07 * 450) * 1.0) / 1000;
  const muEmgSnowOut = (1 / Math.PI) * Math.log(T1_emgSnowOut / T2_emgSnowOut);
  const muEmgSnowIn = (1 / Math.PI) * Math.log(T1_emgSnow / T2_emgSnow);
  const expMuEmgSnow20 = Math.max(muEmgSnowOut, muEmgSnowIn);
  approx(rSnow20.muErfEmerg, expMuEmgSnow20, 1e-6, 'F-17 E1: one-sided snow raises muErfEmerg (~0.083+, +7.5% over symmetric snow)');

  // E2: Design Envelope checks one-sided snow on BOTH cars/directions!
  const envSnow20 = eng.evaluateDesignEnvelopeModel(sSnow20);
  assert.strictEqual(envSnow20.snowAsymmetricChecked, true, 'F-17 E2: Design Envelope must flag snowAsymmetricChecked = true');
  assert(envSnow20.cases.asym_up_snow1 && envSnow20.cases.asym_down_snow2, 'F-17 E2: Envelope must include both asym_up_snow1 & asym_down_snow2');
  // Mirror symmetry between n+snow/0 and 0/n+snow
  approx(envSnow20.cases.asym_up_snow1.r.Pmotor, envSnow20.cases.asym_down_snow2.r.Pmotor, 1e-9, 'F-17 E2: mirror symmetry between Car 1 and Car 2 one-sided snow');
  approx(envSnow20.cases.asym_up_snow1.r.muErfNorm, envSnow20.cases.asym_down_snow2.r.muErfNorm, 1e-9, 'F-17 E2: mirror symmetry of normal Euler under one-sided snow');
  // One-sided snow motor demand strictly exceeds symmetric-snow motor demand!
  assert(envSnow20.motor.reqIEC > rSnow20.reqIEC + 5.0,
    `F-17 E2: Design Envelope motor (${envSnow20.motor.reqIEC.toFixed(2)} kW) must capture one-sided snow imbalance over symmetric (${rSnow20.reqIEC.toFixed(2)} kW)`);
  assert.strictEqual(envSnow20.motor.governingCase.id, 'asym_up_snow1', 'F-17 E2: one-sided snow governs Design Envelope motor');

  // E3: Gentle slope (5%) with snow ON still captures both-sided emergSym when inertia dominates!
  const sGentleSnow = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { L: 500, H: 25, T0: 15, abEmerg: 1.5, snowEnabled: true, roofArea: 20.0 });
  const rGentleSnow = eng.computeFunicular(sGentleSnow);
  assert.strictEqual(rGentleSnow.govEmergKey, 'emergSym', 'F-17 E3: gentle slope keeps both-sided snow emergSym when total inertia governs');

  // E4: snowEnabled = false keeps exact 4 standard envelope cases
  const envNoSnow = eng.evaluateDesignEnvelopeModel(Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { snowEnabled: false }));
  assert.strictEqual(envNoSnow.snowAsymmetricChecked, false);
  assert.deepStrictEqual(envNoSnow.caseCodes, ['n/0', '0/n', 'n/n', '0/0']);

  // --- F) Bilingual UI (EN & FA), Honest Optimizer Feedback, Dossier & Zero UI Recomputation ---
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');

    // F1: Ks labeled as design assumption & Table 3-1 shows design-assumption breakdown
    const t3DriveHtml = rt.$('driveSpecBody').innerHTML;
    const dosEnvHtml = rt.$('dossierEnvNotesBody').innerHTML;
    if (lang === 'en') {
      assert(t3DriveHtml.includes('design assumption') || t3DriveHtml.includes('Design assumption'), 'EN Table 3-1 must label Ks / 1.6 as design assumption');
      assert(dosEnvHtml.includes('1.6') && dosEnvHtml.includes('K_s'), 'EN Dossier must disclose Ks & /1.6 design assumptions');
      assert(!/[\u0600-\u06FF]/.test(t3DriveHtml + dosEnvHtml), 'Zero Persian leak in EN F-17 views');
    } else {
      assert(t3DriveHtml.includes('فرض طراحی'), 'FA Table 3-1 must label Ks / 1.6 as فرض طراحی');
      assert(dosEnvHtml.includes('1.6') && dosEnvHtml.includes('K_s') && dosEnvHtml.includes('فرض طراحی'), 'FA Dossier must disclose Ks & /1.6 design assumptions');
    }

    // F2: Optimizer in sym mode on audit case L=600, H=180, mu=0.14, abServ=abEmerg=0.90 -> finds >= 23 kN (not 17)
    rt.$('inL').value = '600'; rt.$('inH').value = '180'; rt.$('inMu').value = '0.14';
    rt.$('inAbServ').value = '0.90'; rt.$('inAbEmerg').value = '0.90';
    rt.$('inLoadMode').value = 'sym';
    rt.$('inLoadMode').dispatchEvent('change');
    rt.api.autoOptimizeT0();
    assert(Number(rt.$('inT0').value) >= 23, `[${lang}] UI autoOptimizeT0 in sym mode must optimize for full Design Envelope (>=23 kN), got ${rt.$('inT0').value}`);

    // F3: Optimizer on short10 d=32 -> amber 'warn' (NOT green 'pass') & explicitly lists remaining failed checks (CHK-01, CHK-02, CHK-12)
    rt.api.applyPreset('short10');
    rt.$('inRopeCatalog').value = '32';
    rt.$('inRopeCatalog').dispatchEvent('change');
    rt.api.autoOptimizeT0();
    assert(Number(rt.$('inT0').value) >= 25, `[${lang}] UI short10 d=32 T0 must clear S_t,stat<=20, got ${rt.$('inT0').value}`);
    const fbEl = rt.$('autoT0Feedback');
    assert(fbEl.className.includes('warn') && !fbEl.className.includes('pass'),
      `[${lang}] autoT0Feedback MUST use warn (not green pass) when other checks still FAIL: "${fbEl.className}"`);
    assert(fbEl.textContent.includes('CHK-01') && fbEl.textContent.includes('CHK-02') && fbEl.textContent.includes('CHK-12'),
      `[${lang}] autoT0Feedback must explicitly name remaining failed checks: "${fbEl.textContent}"`);

    // F4: Optimizer on fully compliant sheltered urban12 (Dret=1920) -> green 'pass'
    rt.api.applyPreset('urban12');
    rt.$('inDret').value = '1920';
    rt.$('inStationWindShelter').value = 'sheltered';
    rt.$('inStationWindShelter').dispatchEvent('change');
    rt.api.autoOptimizeT0();
    assert(rt.$('autoT0Feedback').className.includes('pass'), `[${lang}] Fully compliant line must emit pass feedback`);
  }
});

// 50. F-18: Physical Input Consistency (abServ<=abEmerg, fr/froller EN §7.2.3/GB §3.6.5 minima, Jrot=0 basis) & Visible Custom Reconciliation on Preset Switch
check('50. F-18: abServ<=abEmerg guard, fr/froller EN/GB minima, Jrot=0 basis/limitation, visible Preset Custom reconciliation & separate JSON/manual-cap paths', () => {
  // Helper: build a clean fully-passing baseline (urban12 + Dret=2000 + sheltered -> PASS [11 / 11])
  const makeCleanPass = (overrides = {}) => Object.assign(
    { stdMode: 'EN' },
    eng.PRESETS.urban12,
    { Dret: 2000, stationWindShelter: 'sheltered' },
    overrides
  );

  // Confirm baseline passes 11/11 before F-18 mutations
  const sClean = makeCleanPass();
  const rClean = eng.computeFunicular(sClean);
  const cClean = eng.evaluateChecksModel(sClean, rClean);
  assert.strictEqual(eng.summarizeChecks(cClean).overallState, 'pass', 'F-18 baseline sheltered urban12 (Dret=2000) must PASS');
  assert.strictEqual(eng.summarizeChecks(cClean).nPass, 11, 'F-18 baseline sheltered urban12 must pass 11/11');

  // --- A) Service vs. Emergency Braking Deceleration Ordering (abServ <= abEmerg) ---
  // A1: Audit reproduction abServ = 1.50 > abEmerg = 0.40 must be rejected as INVALID in validation AND FAIL in headless CHK-08!
  const cfgBadBrake = { inputs: makeCleanPass({ abServ: 1.50, abEmerg: 0.40 }) };
  const valCfgBadBrake = eng.validateConfigDataModel(cfgBadBrake, 'EN');
  assert.strictEqual(valCfgBadBrake.ok, false, 'F-18 A1: JSON validator must reject abServ=1.50 > abEmerg=0.40');
  assert(valCfgBadBrake.issues.some(i => i.code === 'brakeDecelOrder'), `F-18 A1: expected brakeDecelOrder issue, got ${JSON.stringify(valCfgBadBrake.issues)}`);

  // Headless defense-in-depth: evaluateChecksModel must NEVER pass abServ > abEmerg
  const sBadBrake = makeCleanPass({ abServ: 1.50, abEmerg: 0.40 });
  const cBadBrake = eng.evaluateChecksModel(sBadBrake, eng.computeFunicular(sBadBrake));
  assert.strictEqual(cBadBrake.find(c => c.id === 'CHK-08').status, 'fail', 'F-18 A1: headless CHK-08 must FAIL when abServ > abEmerg');
  assert.strictEqual(eng.summarizeChecks(cBadBrake).overallState, 'fail', 'F-18 A1: overall verdict must NEVER PASS when abServ > abEmerg');

  // A2: Equal deceleration abServ === abEmerg (0.90 === 0.90) is physically valid & PASSES
  const cfgEqBrake = { inputs: makeCleanPass({ abServ: 0.90, abEmerg: 0.90 }) };
  assert.strictEqual(eng.validateConfigDataModel(cfgEqBrake, 'EN').ok, true, 'F-18 A2: abServ === abEmerg must remain valid');
  const sEqBrake = makeCleanPass({ abServ: 0.90, abEmerg: 0.90 });
  assert.strictEqual(eng.evaluateChecksModel(sEqBrake, eng.computeFunicular(sEqBrake)).find(c => c.id === 'CHK-08').status, 'pass', 'F-18 A2: abServ === abEmerg PASSES CHK-08');

  // --- B) Friction & Rolling Resistance Minimums (EN 12930 §7.2.3 & GB 19402 §3.6.5) ---
  // B1: Groove friction mu = 0 already rejected by validation (min = 0.05)
  const cfgZeroMu = { inputs: makeCleanPass({ mu: 0 }) };
  assert.strictEqual(eng.validateConfigDataModel(cfgZeroMu, 'EN').ok, false, 'F-18 B1: mu=0 must be rejected');

  // B2: fr = 0 (steel wheels, min 0.010) & fr = 0.005 -> NEVER PASS (CHK-04 FAIL + structured physicalConsistency)
  const sZeroFr = makeCleanPass({ fr: 0 });
  const rZeroFr = eng.computeFunicular(sZeroFr);
  const cZeroFr = eng.evaluateChecksModel(sZeroFr, rZeroFr);
  assert(rZeroFr.physicalConsistency && rZeroFr.physicalConsistency.fr.isZero === true && rZeroFr.physicalConsistency.fr.belowStdMin === true,
    'F-18 B2: pure model must expose physicalConsistency.fr flags');
  assert.strictEqual(cZeroFr.find(c => c.id === 'CHK-04').status, 'fail', 'F-18 B2: fr=0 must FAIL CHK-04 (never silent PASS)');
  assert.strictEqual(eng.summarizeChecks(cZeroFr).overallState, 'fail', 'F-18 B2: fr=0 overall verdict must be FAIL');
  assert(cZeroFr.find(c => c.id === 'CHK-04').alerts.some(a => a.targetId === 'inFr' && a.severity === 'fail'), 'F-18 B2: inline fail alert targeting inFr');

  const sLowFrSteel = makeCleanPass({ wheelType: 'steel', fr: 0.005 });
  assert.strictEqual(eng.evaluateChecksModel(sLowFrSteel, eng.computeFunicular(sLowFrSteel)).find(c => c.id === 'CHK-04').status, 'fail',
    'F-18 B2: steel wheels fr=0.005 < 0.010 must FAIL CHK-04');

  // B3: Pneumatic tyres require fr >= 0.015 per EN 12930 §7.2.3
  const sLowFrPneum = makeCleanPass({ wheelType: 'pneumatic', fr: 0.010 });
  assert.strictEqual(eng.evaluateChecksModel(sLowFrPneum, eng.computeFunicular(sLowFrPneum)).find(c => c.id === 'CHK-04').status, 'fail',
    'F-18 B3: pneumatic tyres fr=0.010 < 0.015 must FAIL CHK-04');
  const sOkFrPneum = makeCleanPass({ wheelType: 'pneumatic', fr: 0.015 });
  assert.strictEqual(eng.evaluateChecksModel(sOkFrPneum, eng.computeFunicular(sOkFrPneum)).find(c => c.id === 'CHK-04').status, 'pass',
    'F-18 B3: pneumatic tyres fr=0.015 >= 0.015 PASSES CHK-04');

  // B4: froller = 0 & froller = 0.010 < 0.020 (plastic-lined min per EN 12930 §7.2.3 & GB §3.6.5) -> FAIL
  const sZeroFrol = makeCleanPass({ froller: 0 });
  const rZeroFrol = eng.computeFunicular(sZeroFrol);
  const cZeroFrol = eng.evaluateChecksModel(sZeroFrol, rZeroFrol);
  assert(rZeroFrol.physicalConsistency && rZeroFrol.physicalConsistency.froller.isZero === true && rZeroFrol.physicalConsistency.froller.belowStdMin === true,
    'F-18 B4: pure model must expose physicalConsistency.froller flags');
  assert.strictEqual(cZeroFrol.find(c => c.id === 'CHK-04').status, 'fail', 'F-18 B4: froller=0 must FAIL CHK-04');
  assert(cZeroFrol.find(c => c.id === 'CHK-04').alerts.some(a => a.targetId === 'inFroller' && a.severity === 'fail'), 'F-18 B4: inline fail alert targeting inFroller');

  const sLowFrol = makeCleanPass({ froller: 0.010 });
  assert.strictEqual(eng.evaluateChecksModel(sLowFrol, eng.computeFunicular(sLowFrol)).find(c => c.id === 'CHK-04').status, 'fail',
    'F-18 B4: froller=0.010 < 0.020 must FAIL CHK-04');
  const sOkFrol = makeCleanPass({ froller: 0.020 });
  assert.strictEqual(eng.evaluateChecksModel(sOkFrol, eng.computeFunicular(sOkFrol)).find(c => c.id === 'CHK-04').status, 'pass',
    'F-18 B4: froller=0.020 >= 0.020 PASSES CHK-04');

  // B5: Combined zero friction/inertia artificially under-estimates Pmotor, Prms, Ppeak & brake torque vs standard baseline and MUST NOT PASS
  const sAllZero = makeCleanPass({ fr: 0, froller: 0, Jrot: 0 });
  const rAllZero = eng.computeFunicular(sAllZero);
  const cAllZero = eng.evaluateChecksModel(sAllZero, rAllZero);
  assert(rAllZero.Pmotor < rClean.Pmotor - 2.0 && rAllZero.Prms < rClean.Prms - 3.0 && rAllZero.Ppeak < rClean.Ppeak - 5.0 && rAllZero.TbrakeEmergBullKnm < rClean.TbrakeEmergBullKnm - 0.8,
    `F-18 B5: all-zero case artificially drops power/brake (Pmotor ${rAllZero.Pmotor.toFixed(2)} vs ${rClean.Pmotor.toFixed(2)}, Prms ${rAllZero.Prms.toFixed(2)} vs ${rClean.Prms.toFixed(2)}, Ppeak ${rAllZero.Ppeak.toFixed(2)} vs ${rClean.Ppeak.toFixed(2)}, Brake ${rAllZero.TbrakeEmergBullKnm.toFixed(2)} vs ${rClean.TbrakeEmergBullKnm.toFixed(2)})`);
  assert.strictEqual(cAllZero.find(c => c.id === 'CHK-04').status, 'fail', 'F-18 B5: all-zero CHK-04 must FAIL');
  assert.strictEqual(cAllZero.find(c => c.id === 'CHK-10').status, 'warn', 'F-18 B5: all-zero unacknowledged Jrot=0 CHK-10 must WARN');
  assert.strictEqual(eng.summarizeChecks(cAllZero).overallState, 'fail', 'F-18 B5: all-zero case MUST NOT PASS');

  // --- C) Zero Rotary Inertia (Jrot = 0) & Explicit Accounted-Elsewhere Basis ---
  // C1: Jrot = 0 without explicit declaration -> CHK-10 WARN (Model Limitation), overall WARN (NEVER clean PASS!)
  const sJrot0 = makeCleanPass({ Jrot: 0, jrotAccountedElsewhere: false });
  const rJrot0 = eng.computeFunicular(sJrot0);
  const cJrot0 = eng.evaluateChecksModel(sJrot0, rJrot0);
  assert(rJrot0.physicalConsistency && rJrot0.physicalConsistency.jrot.unacknowledgedZero === true, 'F-18 C1: unacknowledged Jrot=0 flagged in model');
  assert.strictEqual(cJrot0.find(c => c.id === 'CHK-10').status, 'warn', 'F-18 C1: unacknowledged Jrot=0 must WARN in CHK-10 (Model Limitation)');
  assert.strictEqual(eng.summarizeChecks(cJrot0).overallState, 'warn', 'F-18 C1: unacknowledged Jrot=0 overall verdict must be WARN (never PASS)');
  assert(cJrot0.find(c => c.id === 'CHK-10').alerts.some(a => a.targetId === 'inJrot' && a.severity === 'warn'), 'F-18 C1: inline warn alert targeting inJrot');

  // C2: Jrot = 0 WITH explicit user declaration (jrotAccountedElsewhere = true) -> CHK-10 PASS with explicit assumption disclosure
  const sJrot0Decl = makeCleanPass({ Jrot: 0, jrotAccountedElsewhere: true });
  const rJrot0Decl = eng.computeFunicular(sJrot0Decl);
  const cJrot0Decl = eng.evaluateChecksModel(sJrot0Decl, rJrot0Decl);
  assert.strictEqual(rJrot0Decl.physicalConsistency.jrot.accountedElsewhere, true, 'F-18 C2: accountedElsewhere=true exposed in model');
  assert.strictEqual(cJrot0Decl.find(c => c.id === 'CHK-10').status, 'pass', 'F-18 C2: declared Jrot=0 accepted as PASS in CHK-10');
  assert.strictEqual(eng.summarizeChecks(cJrot0Decl).overallState, 'pass', 'F-18 C2: overall PASS allowed when user explicitly declares inertia accounted elsewhere');
  const fmtChk10En = eng.formatCheckForView(cJrot0Decl.find(c => c.id === 'CHK-10'), 'en');
  const fmtChk10Fa = eng.formatCheckForView(cJrot0Decl.find(c => c.id === 'CHK-10'), 'fa');
  assert(fmtChk10En.desc.includes('J_rot = 0') && fmtChk10En.desc.toLowerCase().includes('elsewhere'), `F-18 C2 EN desc must disclose assumption: ${fmtChk10En.desc}`);
  assert(fmtChk10Fa.desc.includes('J_rot = 0') && fmtChk10Fa.desc.includes('جای دیگری'), `F-18 C2 FA desc must disclose assumption: ${fmtChk10Fa.desc}`);

  // C3: Pure reconcileCustomPaxForPresetModel unit checks
  assert.strictEqual(typeof eng.reconcileCustomPaxForPresetModel, 'function', 'F-18 C3: reconcileCustomPaxForPresetModel must exist in pure model');
  const recClamp = eng.reconcileCustomPaxForPresetModel({ up: '12', down: '0' }, 10, { up: 10, down: 0 });
  assert.strictEqual(recClamp.adjusted, true);
  assert.strictEqual(recClamp.nextUp, 10);
  assert.strictEqual(recClamp.nextDown, 0);
  assert.strictEqual(recClamp.reason, 'clampedToCap');
  const recKeep = eng.reconcileCustomPaxForPresetModel({ up: '8', down: '4' }, 10, { up: 10, down: 0 });
  assert.strictEqual(recKeep.adjusted, false);
  assert.strictEqual(recKeep.nextUp, 8);
  assert.strictEqual(recKeep.nextDown, 4);

  // --- D) Live UI & Separate Tests for Preset Change, Manual Capacity Change, and JSON ---
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');

  // D1: UI abServ > abEmerg -> hard input block, inline error on edited field, clears KPIs & blocks Save JSON
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '2000';
  rt.$('inStationWindShelter').value = 'sheltered';
  rt.$('inStationWindShelter').dispatchEvent('change');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]', 'UI clean sheltered urban12 passes 11/11');

  rt.$('inAbServ').value = '1.50';
  rt.$('inAbServ').dispatchEvent('input');
  rt.$('inAbEmerg').value = '0.40';
  rt.$('inAbEmerg').dispatchEvent('input');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, false, 'F-18 D1: UI must mark abServ=1.50 > abEmerg=0.40 invalid');
  assert(rt.$('inAbServ').classList.contains('input-invalid') && rt.$('inAbEmerg').classList.contains('input-invalid'), 'F-18 D1: both brake inputs highlighted');
  assert.strictEqual(rt.$('kpiPower').textContent, '—', 'F-18 D1: stale KPIs cleared');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [0 / 11]', 'F-18 D1: overall status shows INVALID FAIL');
  assert(rt.$('stdMsg_inAbEmerg') !== null, 'F-18 D1: inline error mounted under last-edited inAbEmerg');

  // D2: UI fr=0, froller=0, Jrot=0 (unacknowledged vs declared) + bilingual EN/FA + Tab 06 Dossier
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '2000';
  rt.$('inStationWindShelter').value = 'sheltered';
  rt.$('inStationWindShelter').dispatchEvent('change');
  rt.$('inFr').value = '0';
  rt.$('inFr').dispatchEvent('input');
  assert(rt.$('overallStatusCode').textContent.startsWith('FAIL'), `F-18 D2: fr=0 must FAIL in UI, got ${rt.$('overallStatusCode').textContent}`);
  assert(rt.$('inFr').classList.contains('std-fail'), 'F-18 D2: inFr must carry std-fail class');
  assert(rt.$('dossierEnvNotesBody').innerHTML.includes('7.2.3'), 'F-18 D2: Tab 06 dossier must disclose EN 12930 §7.2.3 friction non-compliance');

  rt.$('inFr').value = '0.010';
  rt.$('inFr').dispatchEvent('input');
  rt.$('inFroller').value = '0';
  rt.$('inFroller').dispatchEvent('input');
  assert(rt.$('overallStatusCode').textContent.startsWith('FAIL'), `F-18 D2: froller=0 must FAIL in UI, got ${rt.$('overallStatusCode').textContent}`);
  assert(rt.$('inFroller').classList.contains('std-fail'), 'F-18 D2: inFroller must carry std-fail class');

  rt.$('inFroller').value = '0.025';
  rt.$('inFroller').dispatchEvent('input');
  rt.$('inJrot').value = '0';
  rt.$('inJrot').dispatchEvent('input');
  assert(rt.$('overallStatusCode').textContent.startsWith('WARN'), `F-18 D2: unacknowledged Jrot=0 must WARN (not PASS), got ${rt.$('overallStatusCode').textContent}`);
  assert(rt.$('inJrot').classList.contains('std-warn'), 'F-18 D2: inJrot must carry std-warn class');
  assert(rt.$('inJrotAccountedElsewhere') && !rt.$('inJrotAccountedElsewhere').disabled, 'F-18 D2: Jrot=0 enables accounted-elsewhere checkbox');

  rt.$('inJrotAccountedElsewhere').checked = true;
  rt.$('inJrotAccountedElsewhere').dispatchEvent('change');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]', 'F-18 D2: checking accounted-elsewhere allows PASS [11 / 11]');
  assert(rt.$('dossierEnvNotesBody').innerHTML.includes('J_rot = 0'), 'F-18 D2: Tab 06 dossier still explicitly discloses Jrot=0 assumption');

  // D3: Preset switch urban12 (12/0) -> short10 (cap=10) reconciles Custom to 10/0 with VISIBLE notice (NOT silent!)
  rt.api.applyPreset('urban12');
  assert.strictEqual(String(rt.$('inPaxUp').value), '12');
  rt.$('presetSelect').value = 'short10';
  rt.$('presetSelect').dispatchEvent('change');
  assert.strictEqual(String(rt.$('inPaxUp').value), '10', 'F-18 D3: preset switch to short10 must reconcile stale Custom paxUp 12 -> 10');
  assert.strictEqual(String(rt.$('inPaxDown').value), '0', 'F-18 D3: Custom paxDown 0 stays 0');
  assert(rt.$('tab3ScenarioHead').innerHTML.includes('Custom (10/0)'), 'F-18 D3: Table 3-3 shows reconciled valid Custom (10/0)');
  assert(!rt.$('tab3ScenarioBody').innerHTML.includes('Invalid for current capacity'), 'F-18 D3: Custom column must NOT be broken after Preset switch');
  assert(rt.$('globalNoticeBanner').classList.contains('visible') && rt.$('globalNoticeBanner').classList.contains('warn'),
    'F-18 D3: Preset Custom clamp MUST show visible warn global notice (no silent edit)');
  assert(rt.$('globalNoticeMsg').textContent.includes('12/0') && rt.$('globalNoticeMsg').textContent.includes('10/0'),
    `F-18 D3: notice must report 12/0 -> 10/0: "${rt.$('globalNoticeMsg').textContent}"`);
  assert(rt.$('hintCustomPaxAdjust') && !rt.$('customPaxAdjustRow').classList.contains('hidden'),
    'F-18 D3: Tab 01 inline Custom adjustment hint must be visible');

  // Bilingual switch preserves visible Preset clamp notice in FA
  rt.api.applyLanguage('fa');
  assert(rt.$('globalNoticeMsg').textContent.includes('12/0') && rt.$('globalNoticeMsg').textContent.includes('10/0') && /[\u0600-\u06FF]/.test(rt.$('globalNoticeMsg').textContent),
    `F-18 D3 FA notice must be translated: "${rt.$('globalNoticeMsg').textContent}"`);
  rt.api.applyLanguage('en');

  // Switching to Custom mode right after preset switch succeeds cleanly (no stale INVALID!)
  rt.$('inLoadMode').value = 'custom';
  rt.$('inLoadMode').dispatchEvent('change');
  assert.strictEqual(rt.api.validateAndReadInputs().valid, true, 'F-18 D3: switching to Custom after short10 preset switch must be valid');

  // Preset switch when Custom is ALREADY within new cap (8/4 -> short10 cap=10) preserves 8/4 with NO clamp notice
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('presetSelect').value = 'short10';
  rt.$('presetSelect').dispatchEvent('change');
  assert.strictEqual(String(rt.$('inPaxUp').value), '8', 'F-18 D3: valid Custom 8/4 preserved across short10 switch');
  assert.strictEqual(String(rt.$('inPaxDown').value), '4');
  assert(!rt.$('globalNoticeBanner').classList.contains('visible'), 'F-18 D3: no clamp notice when Custom already fits');

  // D4: Manual capacity reduction (inCap) stays SEPARATE from Preset switch (never silently mutates user Custom!)
  rt.api.applyPreset('urban12');
  rt.$('inPaxUp').value = '8'; rt.$('inPaxUp').dispatchEvent('input');
  rt.$('inPaxDown').value = '4'; rt.$('inPaxDown').dispatchEvent('input');
  rt.$('inCap').value = '6'; rt.$('inCap').dispatchEvent('input');
  assert.strictEqual(String(rt.$('inPaxUp').value), '8', 'F-18 D4: manual inCap edit must NOT silently overwrite Custom paxUp=8');
  assert(rt.$('tab3ScenarioBody').innerHTML.includes('Invalid for current capacity'), 'F-18 D4: manual inCap shows invalid Custom column');

  // D5: JSON separate behavior — rejects abServ>abEmerg, rejects jrotElsewhere conflict, round-trips Jrot=0+declared, warns on legacy Jrot=0
  rt.api.applyPreset('urban12');
  rt.$('inDret').value = '2000';
  rt.$('inStationWindShelter').value = 'sheltered';
  rt.$('inStationWindShelter').dispatchEvent('change');
  rt.$('inJrot').value = '0';
  rt.$('inJrot').dispatchEvent('input');
  rt.$('inJrotAccountedElsewhere').checked = true;
  rt.$('inJrotAccountedElsewhere').dispatchEvent('change');
  rt.resetBlobText();
  rt.$('btnSaveJson').click();
  const jrotDeclJson = rt.getLastBlobText();
  assert(jrotDeclJson && JSON.parse(jrotDeclJson).inputs.jrotAccountedElsewhere === true, 'F-18 D5: JSON must persist jrotAccountedElsewhere=true');

  // Reject bad brake order atomically (preserves current valid state)
  const badBrakeJson = JSON.stringify({ inputs: makeCleanPass({ abServ: 1.50, abEmerg: 0.40 }) });
  assert.strictEqual(rt.api.applyLoadedConfig(badBrakeJson).ok, false, 'F-18 D5: JSON rejects abServ>abEmerg');
  assert.strictEqual(String(rt.$('inJrot').value), '0', 'F-18 D5: failed JSON load preserves prior form state atomically');

  // Reject jrotAccountedElsewhere=true when Jrot > 0
  const conflictJrotJson = JSON.stringify({ inputs: makeCleanPass({ Jrot: 850, jrotAccountedElsewhere: true }) });
  assert.strictEqual(rt.api.applyLoadedConfig(conflictJrotJson).ok, false, 'F-18 D5: JSON rejects Jrot>0 + jrotAccountedElsewhere=true conflict');

  // Round-trip Jrot=0 + jrotAccountedElsewhere=true
  rt.api.applyPreset('short10');
  const loadDecl = rt.api.applyLoadedConfig(jrotDeclJson);
  assert.strictEqual(loadDecl.ok, true, 'F-18 D5: reload Jrot=0+declared JSON succeeds');
  assert.strictEqual(rt.$('inJrotAccountedElsewhere').checked, true, 'F-18 D5: checkbox restored to true');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'PASS [11 / 11]', 'F-18 D5: reloaded declared Jrot=0 passes 11/11');

  // Legacy JSON with Jrot=0 and omitted jrotAccountedElsewhere -> loads with warning, defaults false, WARN (NOT silent PASS!)
  const legacyJrot0Obj = JSON.parse(jrotDeclJson);
  delete legacyJrot0Obj.inputs.jrotAccountedElsewhere;
  const loadLegacyJ0 = rt.api.applyLoadedConfig(JSON.stringify(legacyJrot0Obj));
  assert.strictEqual(loadLegacyJ0.ok, true, 'F-18 D5: legacy JSON with Jrot=0 loads');
  assert(loadLegacyJ0.warnings && loadLegacyJ0.warnings.some(w => w.code === 'legacyMissingJrotBasis'), 'F-18 D5: legacy Jrot=0 emits warning');
  assert.strictEqual(rt.$('inJrotAccountedElsewhere').checked, false, 'F-18 D5: legacy Jrot=0 defaults accountedElsewhere=false');
  assert(rt.$('overallStatusCode').textContent.startsWith('WARN'), `F-18 D5: legacy Jrot=0 must WARN (never silent PASS), got ${rt.$('overallStatusCode').textContent}`);
});

// 51. F-19 + F-23 + F-24: Audit basis truth, no unfounded Compliant claims, software version (EN 12930 §6.3),
//     Open-Loop T0/Dret parity, catalog provenance, dynamic MathML (snow & v_peak), realistic input steps,
//     inAlpha<->inH sync without divergence, and Lugano case-study sync
check('51. F-19 + F-23 + F-24: Audit basis, no unfounded Compliant claims, version, Open-Loop T0, catalog labels, MathML, steps, alpha/H sync & Lugano', () => {
  const modelSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'model.js'), 'utf8');
  const valSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'validation.js'), 'utf8');
  const i18nSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'i18n.js'), 'utf8');
  const pureMod = new Function(`
    ${modelSrc}
    ${valSrc}
    ${i18nSrc}
    return {
      DESIGN_STD, ENV_STD, ROPE_STD, ROPE_CATALOG, PRESETS, I18N,
      SOFTWARE_META: (typeof SOFTWARE_META !== 'undefined' ? SOFTWARE_META : undefined),
      computeSyncedHFromAlpha: (typeof computeSyncedHFromAlpha !== 'undefined' ? computeSyncedHFromAlpha : undefined),
      computeSyncedAlphaFromLH: (typeof computeSyncedAlphaFromLH !== 'undefined' ? computeSyncedAlphaFromLH : undefined),
      INPUT_NUMERIC_SPECS, INPUT_NUMERIC_SPEC_BY_KEY, SELECT_OPTION_SPECS,
      validateInputsModel, validateConfigDataModel
    };
  `)();
  const rt = createDashboardRuntime();
  const tplSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'template.html'), 'utf8');

  // --- A) F-19: Audit basis note & elimination of unfounded "Compliant" / "انطباق کامل" claims ---
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    const basis = pureMod.I18N[lang].stdBasisNote;
    const sub = pureMod.I18N[lang].printSub;
    assert(!basis.includes('112'), `F-19 [${lang}]: stdBasisNote must NOT claim 112 clauses: ${basis.slice(0, 140)}`);
    assert(basis.includes(String(eng.CHECK_IDS.length)), `F-19 [${lang}]: stdBasisNote must state ${eng.CHECK_IDS.length} selected checks`);
    assert(basis.includes('EN 1908') && (lang === 'en' ? /zero|not\s+implemented|not\s+covered/i.test(basis) : /هیچ|پیاده/.test(basis)),
      `F-19 [${lang}]: stdBasisNote must explicitly state EN 1908 is NOT implemented`);
    assert(lang === 'en' ? /not\s+proof\s+of\s+full\s+compliance/i.test(basis) : /اثبات\s+انطباق\s+کامل.*نیست/.test(basis),
      `F-19 [${lang}]: stdBasisNote must disclaim full compliance`);
    assert(sub.includes('BS EN 13107'), `F-23 [${lang}]: printSub must include BS EN 13107: ${sub}`);
    assert(!/In accordance with|مطابق با استانداردهای/.test(sub), `F-19 [${lang}]: printSub must not overclaim full compliance: ${sub}`);
    assert(!/\bCompliant\b/.test(pureMod.I18N[lang].overallPass) && !pureMod.I18N[lang].overallPass.includes('انطباق کامل'),
      `F-19 [${lang}]: overallPass must not claim Compliant/انطباق کامل: ${pureMod.I18N[lang].overallPass}`);
    assert(!/\bCompliant\b/.test(pureMod.I18N[lang].csPass) && !pureMod.I18N[lang].csPass.includes('انطباق کامل'),
      `F-19 [${lang}]: csPass must not claim Compliant/انطباق کامل: ${pureMod.I18N[lang].csPass}`);
  }
  const tplWithoutDisclaimers = tplSrc
    .replace(/Non-Compliant/g, '')
    .replace(/اثبات انطباق کامل[^<]*نیست/g, '');
  assert(!/\bCompliant\b/.test(tplWithoutDisclaimers) && !tplWithoutDisclaimers.includes('انطباق کامل'),
    'F-19: static template.html must not contain unfounded Compliant or انطباق کامل claims');
  assert(!i18nSrc.includes('112 بند') && !i18nSrc.includes('112 clauses'),
    'F-19: i18n.js must not contain 112-clause claim');

  // --- B) F-23: Software version (BS EN 12930:2015 §6.3) in pure model, Print Header & Tab 06 ---
  assert(pureMod.SOFTWARE_META && typeof pureMod.SOFTWARE_META.version === 'string' && /^\d+\.\d+\.\d+$/.test(pureMod.SOFTWARE_META.version),
    'F-23: pure model must export semantic SOFTWARE_META.version');
  assert(pureMod.SOFTWARE_META.releaseTag && pureMod.SOFTWARE_META.releaseTag.includes(pureMod.SOFTWARE_META.version),
    'F-23: SOFTWARE_META.releaseTag must include version');
  assert(pureMod.SOFTWARE_META.stdClause && pureMod.SOFTWARE_META.stdClause.includes('12930') && pureMod.SOFTWARE_META.stdClause.includes('6.3'),
    'F-23: SOFTWARE_META.stdClause must cite BS EN 12930 §6.3');
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    assert(rt.$('printMetaVer') && rt.$('printMetaVer').textContent.includes(pureMod.SOFTWARE_META.releaseTag),
      `F-23 [${lang}]: #printMetaVer must show program version ${pureMod.SOFTWARE_META.releaseTag}`);
    assert(rt.$('dossierMetaBlock').textContent.includes(pureMod.SOFTWARE_META.releaseTag),
      `F-23 [${lang}]: #dossierMetaBlock must show program version ${pureMod.SOFTWARE_META.releaseTag}`);
  }

  // --- C) F-23: Open-Loop Dret & T0 parity in Tab 06 (never print T0 = 0 kN in Open Loop) ---
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    rt.$('inRopeLoop').value = 'open';
    rt.$('inRopeLoop').dispatchEvent('change');
    const col1 = rt.$('dossierDesignBasisWrap').innerHTML;
    const col2 = col1;
    if (lang === 'en') {
      assert(col1.includes('N/A (Open Loop)') && !col1.includes('= 0 kN'), `F-23 [en]: Open-Loop T0 in Tab 06 must be N/A (Open Loop), got: ${col1}`);
      assert(col2.includes('N/A (Open Loop)'), `F-23 [en]: Open-Loop Dret in Tab 06 must be N/A (Open Loop), got: ${col2}`);
    } else {
      assert(col1.includes('ندارد (حلقه باز)') && !col1.includes('= 0 kN'), `F-23 [fa]: Open-Loop T0 in Tab 06 must be ندارد (حلقه باز), got: ${col1}`);
      assert(col2.includes('ندارد (حلقه باز)'), `F-23 [fa]: Open-Loop Dret in Tab 06 must be ندارد (حلقه باز), got: ${col2}`);
    }
  }

  // --- D) Clean Tab 02 catalog options (d | MBL | q only) while Tab 06 retains full provenance (IWRC 30mm formula vs Table 9, FC provisional) ---
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const fcOpts = Array.from(rt.$('inRopeCatalog').options).filter(o => o.value !== 'custom');
  assert(fcOpts.length >= 10 && fcOpts.every(o => /^d = \d+ mm \| MBL = \d+ kN \| q = \d+\.\d{2} kg\/m$/.test(o.textContent)),
    `Tab 02 FC catalog options must show clean d | MBL | q only without [Prov. Ref]: ${fcOpts[0] && fcOpts[0].textContent}`);
  rt.$('inRopeCore').value = 'IWRC';
  rt.$('inRopeCore').dispatchEvent('change');
  const iwOpt28 = Array.from(rt.$('inRopeCatalog').options).find(o => o.value === '28');
  const iwOpt30 = Array.from(rt.$('inRopeCatalog').options).find(o => o.value === '30');
  assert(iwOpt28 && iwOpt28.textContent === 'd = 28 mm | MBL = 547 kN | q = 3.21 kg/m',
    `Tab 02 IWRC d=28mm option must be clean without [T9 Ref]: ${iwOpt28 && iwOpt28.textContent}`);
  assert(iwOpt30 && iwOpt30.textContent === 'd = 30 mm | MBL = 628 kN | q = 3.68 kg/m',
    `Tab 02 IWRC d=30mm option must be clean without [Formula]: ${iwOpt30 && iwOpt30.textContent}`);
  rt.$('inRopeCatalog').value = '30';
  rt.$('inRopeCatalog').dispatchEvent('change');
  assert(rt.$('dossierDesignBasisWrap').innerHTML.includes('not a Table 9 row'),
    'Tab 06 Report must still disclose IWRC d=30mm formula provenance');

  // --- E) F-23: Conditional Snow (+ m_snow) & Triangular (v_peak) in Tab 06 MathML + concise Tab 01/03 indicators ---
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  assert(!rt.$('tab1SummaryBody').innerHTML.includes('<math'), 'Tab 01 summary must NOT render MathML formulas');
  assert(!rt.$('tab1SummaryBody').innerHTML.includes('+ Snow'), 'Tab 01 m_full must omit + Snow when Snow OFF');
  assert(!rt.$('calcSheetBody').innerHTML.includes('<mtext>snow</mtext>'), 'F-23: Tab 06 m_full MathML must omit m_snow when Snow OFF');
  rt.$('inSnowEnabled').checked = true;
  rt.$('inSnowEnabled').dispatchEvent('change');
  assert(rt.$('tab1SummaryBody').innerHTML.includes('+ Snow'), 'F-23: Tab 01 m_full must include + Snow when Snow ON');
  assert(rt.$('calcSheetBody').innerHTML.includes('<mtext>snow</mtext>'), 'F-23: Tab 06 m_full MathML must include + m_snow when Snow ON');
  rt.$('inSnowEnabled').checked = false;
  rt.$('inSnowEnabled').dispatchEvent('change');

  // Triangular kinematic profile: L=60, H=15, v=8.0, aStart=0.25, abServ=0.50 -> v_peak = sqrt(2*60*0.25*0.50/0.75) = 4.4721 m/s < 8.0
  rt.api.applyPreset('urban12');
  rt.$('inL').value = '60'; rt.$('inL').dispatchEvent('input');
  rt.$('inH').value = '15'; rt.$('inH').dispatchEvent('input');
  rt.$('inV').value = '8.0'; rt.$('inV').dispatchEvent('input');
  const triRes = rt.api.appState.lastResult.r;
  assert.strictEqual(triRes.isTriangular, true, 'Precondition: L=60, v=8.0 must be triangular');
  approx(triRes.vPeak, Math.sqrt(20), 1e-6, 'Independent hand calc: v_peak = sqrt(20) = 4.4721 m/s');
  const tab1HtmlTri = rt.$('tab1SummaryBody').innerHTML;
  const driveHtmlTri = rt.$('driveSpecBody').innerHTML;
  const brakeHtmlTri = rt.$('brakeSpecBody').innerHTML;
  const calcHtmlTri = rt.$('calcSheetBody').innerHTML;
  assert(!tab1HtmlTri.includes('<math') && !driveHtmlTri.includes('<math') && !brakeHtmlTri.includes('<math'),
    'Main tabs 01 & 03 must NOT render MathML formulas');
  assert(tab1HtmlTri.includes('<i>v</i><sub>peak</sub>') && tab1HtmlTri.includes('&lt; <span class="sym"><i>v</i></span>'),
    'Tab 01 must show v_peak < v label in triangular profile');
  assert(driveHtmlTri.includes('<i>v</i><sub>peak</sub>') && driveHtmlTri.includes('&lt; <span class="sym"><i>v</i></span>'),
    'Tab 03 drive table must show v_peak < v label in triangular profile');
  assert(brakeHtmlTri.includes('<i>v</i><sub>peak</sub>') && brakeHtmlTri.includes('&lt; <span class="sym"><i>v</i></span>'),
    'Tab 03 brake table must show v_peak < v label in triangular profile');
  assert(calcHtmlTri.includes('<msub><mi>v</mi><mtext>peak</mtext></msub>'), 'F-23: Tab 06 calcSheet MathML must show v_peak in triangular profile');
  // Trapezoidal profile (urban12 default) hides v_peak < v on main tabs and shows plain v in Report
  rt.api.applyPreset('urban12');
  assert(!rt.$('tab1SummaryBody').innerHTML.includes('<i>v</i><sub>peak</sub>'), 'Trapezoidal Tab 01 must NOT show v_peak');
  assert(!rt.$('driveSpecBody').innerHTML.includes('<i>v</i><sub>peak</sub>'), 'Trapezoidal Tab 03 drive table must NOT show v_peak');
  assert(!rt.$('brakeSpecBody').innerHTML.includes('<i>v</i><sub>peak</sub>'), 'Trapezoidal Tab 03 brake table must NOT show v_peak');
  assert(!rt.$('calcSheetBody').innerHTML.includes('<msub><mi>v</mi><mtext>peak</mtext></msub>'), 'F-23: Trapezoidal Tab 06 calcSheet MathML must show v (not v_peak)');

  // --- F) F-24: Realistic input steps (L=203.80, H=50.30, trackGauge=1.058), range preservation & template parity ---
  const specByKey = pureMod.INPUT_NUMERIC_SPEC_BY_KEY;
  assert(specByKey.L.step <= 0.1 && specByKey.L.min === 20 && specByKey.L.max === 3000, `F-24: L step must allow 203.80 with range [20,3000], got ${JSON.stringify(specByKey.L)}`);
  assert(specByKey.H.step <= 0.01 && specByKey.H.min === 1 && specByKey.H.max === 2000, `F-24: H step must be <=0.01 with range [1,2000], got ${JSON.stringify(specByKey.H)}`);
  assert.strictEqual(specByKey.trackGauge.step, 0.001, `F-24: trackGauge step must be 0.001 m (1 mm), got ${specByKey.trackGauge.step}`);
  assert(specByKey.windHeight.step <= 0.01, `F-24: windHeight step must be <=0.01, got ${specByKey.windHeight.step}`);

  // Verify 100% parity between INPUT_NUMERIC_SPECS and src/template.html <input> min/max/step (including Quick Dock mirrors)
  const checkDomAttrParity = (id, sp) => {
    const m = tplSrc.match(new RegExp(`<input[^>]*\\bid="${id}"[^>]*>`));
    assert(m, `F-24: template.html missing input #${id}`);
    const tag = m[0];
    const grab = attr => {
      const am = tag.match(new RegExp(`\\b${attr}="([^"]+)"`));
      return am ? Number(am[1]) : NaN;
    };
    assert.strictEqual(grab('min'), sp.min, `F-24: #${id} min mismatch in template.html`);
    assert.strictEqual(grab('max'), sp.max, `F-24: #${id} max mismatch in template.html`);
    assert.strictEqual(grab('step'), sp.step, `F-24: #${id} step mismatch in template.html`);
  };
  for (const sp of pureMod.INPUT_NUMERIC_SPECS) checkDomAttrParity(sp.id, sp);
  checkDomAttrParity('qdL', specByKey.L);
  checkDomAttrParity('qdH', specByKey.H);
  checkDomAttrParity('qdV', specByKey.v);
  checkDomAttrParity('qdT0', specByKey.T0);

  // Direct entry of real Lugano TST values without rounding, while range & sub-step guards remain enforced
  rt.api.applyPreset('urban12');
  const snapReal = rt.api.buildConfigSnapshot().data;
  snapReal.inputs.L = 203.80;
  snapReal.inputs.H = 50.30;
  snapReal.inputs.trackGauge = 1.058;
  snapReal.inputs.windHeight = 1.65;
  const vReal = pureMod.validateConfigDataModel(snapReal, 'EN');
  assert.strictEqual(vReal.ok, true, `F-24: Real Lugano TST values (L=203.80, H=50.30, bg=1.058) MUST be accepted directly: ${JSON.stringify(vReal.issues)}`);
  // Out-of-range still rejected
  const snapBadRangeL = JSON.parse(JSON.stringify(snapReal)); snapBadRangeL.inputs.L = 19.99;
  assert.strictEqual(pureMod.validateConfigDataModel(snapBadRangeL, 'EN').ok, false, 'F-24: L=19.99 < 20 must still fail range check');
  const snapBadRangeBg = JSON.parse(JSON.stringify(snapReal)); snapBadRangeBg.inputs.trackGauge = 0.599;
  assert.strictEqual(pureMod.validateConfigDataModel(snapBadRangeBg, 'EN').ok, false, 'F-24: trackGauge=0.599 < 0.60 must still fail range check');
  const snapBadSubStep = JSON.parse(JSON.stringify(snapReal)); snapBadSubStep.inputs.trackGauge = 1.0585;
  assert.strictEqual(pureMod.validateConfigDataModel(snapBadSubStep, 'EN').ok, false, 'F-24: trackGauge=1.0585 must fail 0.001 step alignment');

  // --- G) F-24: inAlpha <-> inH synchronization without silent divergence ---
  assert(typeof pureMod.computeSyncedHFromAlpha === 'function', 'F-24: pure model must export computeSyncedHFromAlpha(L, alphaDeg)');
  const sync20 = pureMod.computeSyncedHFromAlpha(20, 15.00);
  // Hand calc: 20 * sin(15 deg) = 5.1763809... -> rounded to H step 0.01 = 5.18 m -> asin(5.18/20)*180/pi = 15.010817 deg
  approx(sync20.H, 5.18, 1e-9, 'F-24: 20*sin(15°) rounded to 0.01 m step = 5.18 m');
  approx(sync20.alphaActualDeg, Math.asin(5.18 / 20) * 180 / Math.PI, 1e-9, 'F-24: exact effective angle from H=5.18, L=20');
  assert.strictEqual(sync20.alphaRoundedDeg, 15.01, 'F-24: reconciled display angle = 15.01°');

  // UI: editing inAlpha on L=20 shows reconciled computed angle & aligns inAlpha on change/blur with zero divergence
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inL').value = '20'; rt.$('inL').dispatchEvent('input');
  rt.$('inAlpha').value = '15.00'; rt.$('inAlpha').dispatchEvent('input');
  assert.strictEqual(Number(rt.$('inH').value), 5.18, 'F-24: UI inAlpha=15.00 on L=20 syncs inH=5.18');
  assert(rt.$('hintGrade').innerHTML.includes('15.01°'), `F-24: while typing, #hintGrade must show exact effective angle 15.01°: ${rt.$('hintGrade').innerHTML}`);
  rt.$('inAlpha').dispatchEvent('blur');
  assert.strictEqual(rt.$('inAlpha').value, '15.01', 'F-24: on blur, inAlpha reconciles to 15.01° matching computed Table 1-1 angle');
  assert(rt.$('datGeomVal').textContent.includes('15.01°') && rt.$('tab1SummaryBody').innerHTML.includes('15.01°'),
    'F-24: Datum Strip and Table 1-1 match reconciled inAlpha=15.01°');

  // Out-of-range H from inAlpha (L=20, alpha=1.00 -> H=0.35 < 1.0) MUST NOT leave stale H silently!
  rt.$('inAlpha').value = '1.00'; rt.$('inAlpha').dispatchEvent('input');
  approx(Number(rt.$('inH').value), 0.35, 1e-9, 'F-24: L=20, alpha=1.00 writes H=0.35 instead of keeping stale H=5.18');
  assert.strictEqual(rt.doc.body.classList.contains('has-invalid-inputs'), true, 'F-24: H=0.35 < 1.0 triggers invalid-input guard cleanly');

  // Non-integer L/H (203.80 / 50.30) must NOT be silently rounded to 204 / 50 in Datum Strip or Tab 01 SVG
  rt.api.applyPreset('urban12');
  rt.$('inL').value = '203.80'; rt.$('inL').dispatchEvent('input');
  rt.$('inH').value = '50.30'; rt.$('inH').dispatchEvent('input');
  assert(rt.$('datGeomVal').textContent.includes('203.80') && rt.$('datGeomVal').textContent.includes('50.30'),
    `F-24: Datum Strip must preserve real decimal L=203.80 / H=50.30, got: ${rt.$('datGeomVal').textContent}`);
  assert(rt.$('t1GeomRef').textContent.includes('203.80') && rt.$('t1GeomRef').textContent.includes('50.30'),
    `F-24: Tab 01 header must preserve L=203.80 / H=50.30, got: ${rt.$('t1GeomRef').textContent}`);

  // --- H) F-19: Lugano case-study config & report sync (root workspace only; skipped cleanly in standalone site/ repo) ---
  const luganoDir = path.join(REPO_ROOT, 'case_studies', 'lugano_100ful');
  const luganoCfgPath = path.join(luganoDir, 'Lugano_100FUL_Config.json');
  const luganoMdPath = path.join(luganoDir, 'Lugano_100FUL_Validation_Report_FA.md');
  const luganoDocxScript = path.join(REPO_ROOT, 'scripts', 'build_lugano_validation_docx.py');
  if (fs.existsSync(luganoCfgPath)) {
    const lugRaw = fs.readFileSync(luganoCfgPath, 'utf8');
    const lugObj = JSON.parse(lugRaw);
    const lugRes = rt.api.applyLoadedConfig(lugRaw);
    assert.strictEqual(lugRes.ok, true, `F-19: Lugano_100FUL_Config.json must load cleanly: ${lugRes.error || ''}`);
    assert.strictEqual((lugRes.warnings || []).length, 0, `F-19: Synced Lugano_100FUL_Config.json must load with 0 legacy warnings, got: ${JSON.stringify(lugRes.warnings)}`);
    approx(Number(rt.$('inL').value), 203.8, 1e-6, 'F-19/F-24: Lugano config uses real TST length L=203.80 m');
    approx(Number(rt.$('inH').value), 50.3, 1e-6, 'F-19/F-24: Lugano config uses real TST rise H=50.30 m');
    approx(Number(rt.$('inTrackGauge').value), 1.058, 1e-6, 'F-19/F-24: Lugano config uses real TST trackGauge=1.058 m (no rounding to 1.000)');
    assert.strictEqual(lugObj.inputs.ropeLoop, 'open');

    if (fs.existsSync(luganoMdPath)) {
      const md = fs.readFileSync(luganoMdPath, 'utf8');
      assert(!md.includes('§6.2.1'), 'F-19: Lugano MD must fix wrong EN 12930 §6.2.1 passenger mass reference');
      assert(md.includes('§7.2.1(b)') || md.includes('7.2.1(b)'), 'F-19: Lugano MD must cite correct EN 12930 §7.2.1(b)');
      assert(!md.includes('تطابق دقیق ۱۰۰٪') && !md.includes('پایداری مطلق انتخاب موتور'),
        'F-19: Lugano MD must not claim 100% exact proof of 90 kW motor match');
      assert(md.includes('101.44') && md.includes('110 kW') && md.includes('88.21'),
        'F-19: Lugano MD must reflect current model outputs (unfactored 88.21->90 kW vs Ks=1.15 101.44->110 kW)');
    }
    if (fs.existsSync(luganoDocxScript)) {
      const py = fs.readFileSync(luganoDocxScript, 'utf8');
      assert(!py.includes('§6.2.1'), 'F-19: Lugano DOCX generator must fix wrong EN 12930 §6.2.1 reference');
      assert(py.includes('§7.2.1(b)') || py.includes('7.2.1(b)'), 'F-19: Lugano DOCX generator must cite EN 12930 §7.2.1(b)');
      assert(py.includes('1.058 m'), 'F-19: Lugano DOCX generator must use real 1.058 m track gauge');
    }
  }
});

// 52. F-20: Real v(x) Simulator Motion, Brake-Locked Reverse, Scrubber Brake Reset, Reverse Charts & Print Completeness
check('52. F-20: Real v(x) simulator kinematics, brake-locked Reverse, scrubber brake reset, reverse charts & print completeness', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  const s = rt.api.validateAndReadInputs().s;
  const r = rt.api.computeFunicular(s);

  // --- A) Pure model analytical kinematic stepping & reverse profile ---
  assert.strictEqual(typeof r.stepKinematics, 'function', 'F-20: computeFunicular must expose r.stepKinematics(x, dir, dt)');
  assert.strictEqual(typeof r.stepEmergencyBrake, 'function', 'F-20: computeFunicular must expose r.stepEmergencyBrake(x, dir, brakeVel, dt)');
  assert(Array.isArray(r.profileRev) && r.profileRev.length === r.profile.length,
    'F-20: computeFunicular must expose r.profileRev for dir=-1 matching r.profile grid');

  // Hand calculation on urban12: L=450, v=4.0, aStart=0.25, abServ=0.50 -> dAcc=32 m, dDec=16 m
  // 1) Starting from rest at x=0, dt=0.04 s -> x1 = 0.5 * 0.25 * 0.04^2 = 0.0002 m (never stuck at v=0)
  const st0 = r.stepKinematics(0, +1, 0.04);
  approx(st0.x, 0.5 * 0.25 * 0.04 * 0.04, 1e-12, 'F-20: launch from rest x=0 over dt=0.04s');
  assert(st0.x > 0 && st0.dir === 1 && !st0.turnedAround, 'F-20: car launches smoothly from x=0');

  // 2) Mid-ramp at x=8 m (v=2.0 m/s, t0=8.0 s), dt=0.04 s -> x1 = 0.5*0.25*(8.04)^2 = 8.0802 m (dx=0.0802 m)
  const stRamp = r.stepKinematics(8, +1, 0.04);
  const expRampDx = 0.5 * 0.25 * (8.04 * 8.04) - 8;
  approx(stRamp.dxSigned, expRampDx, 1e-9, 'F-20: ramp displacement matches analytical v(x) integral');

  // 3) Mid-cruise at x=200 m (v=4.0 m/s), dt=0.04 s -> dx = 4.0 * 0.04 = 0.16 m
  const stCruise = r.stepKinematics(200, +1, 0.04);
  approx(stCruise.dxSigned, 4.0 * 0.04, 1e-9, 'F-20: cruise displacement matches exact v*dt = 0.16 m');
  assert(stRamp.dxSigned < stCruise.dxSigned * 0.55,
    `F-20: ramp dx (${stRamp.dxSigned}) must be ~half of cruise dx (${stCruise.dxSigned}), not constant rate`);

  // 4) Decel zone at x=442 m (8 m from end, tRem=sqrt(16/0.5)=5.656854 s), dt=0.04 s
  const tRem0 = Math.sqrt((2 * 8) / 0.5);
  const expDecelDx = (450 - 0.5 * 0.5 * Math.pow(tRem0 - 0.04, 2)) - 442;
  const stDecel = r.stepKinematics(442, +1, 0.04);
  approx(stDecel.dxSigned, expDecelDx, 1e-9, 'F-20: decel displacement matches analytical decel profile');
  assert(stDecel.dxSigned < stCruise.dxSigned, 'F-20: decel displacement must be slower than cruise');

  // 5) Arrival turnaround at x=450 -> flips dir to -1
  const stArrive = r.stepKinematics(449.9999, +1, 0.5);
  approx(stArrive.x, 450, 1e-9, 'F-20: arrival clamps to L=450');
  assert.strictEqual(stArrive.dir, -1, 'F-20: arrival flips direction to -1');
  assert.strictEqual(stArrive.turnedAround, true);

  // 6) stepAnimation() uses real v(x) from model (NOT constant rate!) & physically exact sheave rotation
  rt.api.anim.playing = true;
  rt.api.anim.braking = false;
  rt.api.anim.dir = 1;
  rt.api.anim.speedMult = 1;
  rt.api.anim.bullAngle = 0;
  rt.api.anim.progress = 8 / s.L;
  rt.api.anim.lastTs = 1000;
  rt.api.stepAnimation(1040); // dt = 0.04 s
  const simRampDx = rt.api.anim.progress * s.L - 8;
  approx(simRampDx, expRampDx, 1e-9, 'F-20: stepAnimation at x=8m must advance by analytical ramp dx, not constant rate');
  const expRampRot = (expRampDx / (Math.PI * r.DbullM)) * 360;
  approx(rt.api.anim.bullAngle, expRampRot, 1e-6, 'F-20: bullwheel rotation must match physical rope travel');

  rt.api.anim.progress = 200 / s.L;
  rt.api.anim.lastTs = 2000;
  rt.api.stepAnimation(2040); // dt = 0.04 s
  const simCruiseDx = rt.api.anim.progress * s.L - 200;
  approx(simCruiseDx, 0.16, 1e-9, 'F-20: stepAnimation at cruise x=200m must advance by exact v*dt = 0.16 m');

  // --- B) Emergency brake locks Reverse (no mid-stop direction flip) ---
  rt.api.anim.playing = true;
  rt.api.anim.braking = false;
  rt.api.anim.dir = 1;
  rt.api.anim.progress = 0.5;
  rt.$('btnEmergBrake').click();
  assert.strictEqual(rt.api.anim.braking, true, 'F-20: Emergency brake engages');
  assert.strictEqual(rt.$('btnReverse').disabled, true, 'F-20: #btnReverse MUST be disabled during emergency braking');
  approx(rt.api.anim.brakeVel, 4.0, 1e-9, 'F-20: initial brake velocity = 4.0 m/s');

  // Attempt Reverse click mid-braking -> dir MUST remain +1 and car continues forward to stop
  const progBeforeRev = rt.api.anim.progress;
  rt.$('btnReverse').click();
  assert.strictEqual(rt.api.anim.dir, 1, 'F-20: clicking #btnReverse during emergency brake MUST NOT flip anim.dir');
  rt.api.anim.lastTs = 3000;
  rt.api.stepAnimation(3040); // dt = 0.04 s
  assert(rt.api.anim.progress > progBeforeRev, 'F-20: braking motion must continue forward (+1), never slide backwards');

  // Re-rendering UI or switching language while braking MUST keep #btnReverse locked
  rt.api.applyLanguage('fa');
  assert.strictEqual(rt.$('btnReverse').disabled, true, 'F-20: language switch during braking must keep #btnReverse locked');
  rt.api.applyLanguage('en');

  // Exact braking distance over full stop: sum of dx over 4.0s at abEmerg=1.0 m/s² == v0^2/(2*abEmerg) = 8.0 m
  const stBrakeFull = r.stepEmergencyBrake(225, +1, 4.0, 5.0);
  approx(stBrakeFull.x, 233.0, 1e-9, 'F-20: exact emergency stop distance = 8.0 m (225 -> 233 m)');
  approx(stBrakeFull.brakeVel, 0, 1e-12, 'F-20: velocity reaches 0 at full stop');
  assert.strictEqual(stBrakeFull.stopped, true);

  // --- C) Dragging Scrubber during Emergency Brake resets brake state & syncs HUD ---
  assert.strictEqual(rt.api.anim.braking, true);
  rt.$('simScrubber').value = '250';
  rt.$('simScrubber').dispatchEvent('input');
  assert.strictEqual(rt.api.anim.braking, false, 'F-20: dragging #simScrubber during brake MUST reset anim.braking=false');
  assert.strictEqual(rt.api.anim.brakeVel, 0, 'F-20: scrubber reset clears brakeVel');
  assert.strictEqual(rt.api.anim.brakeInitVel, 0, 'F-20: scrubber reset clears brakeInitVel');
  assert.strictEqual(rt.$('btnReverse').disabled, false, 'F-20: scrubber reset unlocks #btnReverse');
  assert.strictEqual(rt.$('topBrakeOverlay').classList.contains('hidden'), true, 'F-20: scrubber reset hides brake overlay');
  assert.strictEqual(rt.$('simHudVel').textContent, 'v = 4.00 m/s', `F-20: HUD velocity must match profile v(0.25L)=4.00 m/s, got ${rt.$('simHudVel').textContent}`);
  assert.strictEqual(rt.$('simHudZone').textContent, 'CRUISE', `F-20: HUD zone must clear EMERG BRAKE/STOPPED, got ${rt.$('simHudZone').textContent}`);

  // --- D) Reverse profile & charts consistency with HUD ---
  const p25Fwd = r.profile.find(p => Math.abs(p.frac - 0.25) < 0.02);
  const p25Rev = r.profileRev.find(p => Math.abs(p.frac - 0.25) < 0.02);
  assert(p25Fwd && p25Rev, 'F-20: both profile and profileRev must cover x≈0.25L');
  assert(p25Fwd.P > 15, `F-20: Forward profile power at 0.25L must be > 15 kW, got ${p25Fwd.P}`);
  assert(p25Rev.P < -3, `F-20: Reverse profile power at 0.25L must be negative (regen), got ${p25Rev.P}`);
  const telRevExact = r.getInstantTelemetryAt(p25Rev.x, -1);
  approx(p25Rev.T1, telRevExact.T1, 1e-9, 'F-20: profileRev.T1 matches getInstantTelemetryAt(x, -1)');
  approx(p25Rev.T2, telRevExact.T2, 1e-9, 'F-20: profileRev.T2 matches getInstantTelemetryAt(x, -1)');
  approx(p25Rev.P, telRevExact.PinstKw, 1e-9, 'F-20: profileRev.P matches getInstantTelemetryAt(x, -1)');

  // Clicking Reverse updates chart cursor tags, active direction, and redraws charts in dir=-1
  rt.clearCanvasLogs();
  rt.$('btnReverse').click();
  assert.strictEqual(rt.api.anim.dir, -1);
  assert(rt.$('chartCursorTag1').textContent.includes('Rev') && rt.$('chartCursorTag2').textContent.includes('Rev'),
    `F-20: chartCursorTag must reflect Reverse direction: ${rt.$('chartCursorTag1').textContent}`);
  assert.strictEqual(rt.$('tensionChart').dataset.renderedDir, '-1', 'F-20: tensionChart must render dir=-1 on Reverse');
  assert.strictEqual(rt.$('powerChart').dataset.renderedDir, '-1', 'F-20: powerChart must render dir=-1 on Reverse');
  assert(rt.canvasLogs.tensionChart.some(t => t.includes('Rev')), 'F-20: tensionChart canvas must label active Reverse direction');
  assert(rt.canvasLogs.powerChart.some(t => t.includes('Rev')), 'F-20: powerChart canvas must label active Reverse direction');

  // FA localization for Reverse direction tags
  rt.clearCanvasLogs();
  rt.api.applyLanguage('fa');
  assert(rt.$('chartCursorTag1').textContent.includes('برگشت'), `F-20: FA chartCursorTag must show برگشت: ${rt.$('chartCursorTag1').textContent}`);
  assert(rt.canvasLogs.tensionChart.some(t => t.includes('برگشت')), 'F-20: FA tensionChart must show برگشت');
  assert(rt.canvasLogs.powerChart.some(t => t.includes('برگشت')), 'F-20: FA powerChart must show برگشت');
  rt.api.applyLanguage('en');
  rt.$('btnReverse').click(); // back to +1

  // --- E) Print CSS, forced fresh light-theme chart draw, clean banners/buttons, metadata & continuous sections 1..8 ---
  const printBlockIdx = html.indexOf('@media print');
  assert(printBlockIdx > 0, 'F-20: @media print CSS block must exist');
  const printCss = html.slice(printBlockIdx, html.indexOf('</style>', printBlockIdx));
  const hideRuleM = printCss.match(/([^{}]+)\{\s*display\s*:\s*none\s*!important\s*;\s*\}/i);
  assert(hideRuleM, 'F-20: @media print hide-rule block must exist');
  const hideSelectors = hideRuleM[1];
  assert(!hideSelectors.includes('#tab2ChartBox'), 'F-20: @media print MUST NOT hide #tab2ChartBox');
  assert(!hideSelectors.includes('#tab3ChartBox'), 'F-20: @media print MUST NOT hide #tab3ChartBox');
  assert(hideSelectors.includes('.slack-bar') && hideSelectors.includes('.notice-bar') && hideSelectors.includes('#btnErrReset') && hideSelectors.includes('#btnSlackAutoT0'),
    `F-20: @media print must hide interactive screen alert banners & buttons (.slack-bar, .notice-bar, #btnErrReset, #btnSlackAutoT0), got: ${hideSelectors}`);

  // Continuous section headings 1..8 in print (Sections 1-4 from Tab 06, print-only Sections 5-8 on Tabs 2, 3, 4, 5)
  for (const secKey of ['printSec5', 'printSec6', 'printSec7', 'printSec8']) {
    assert(html.includes(`data-i18n="${secKey}"`), `F-20: template must include print-only section heading ${secKey}`);
  }

  // Forced print chart draw even when canvases have 0 bounding rect (hidden Tab 02/03) & Dark Theme active
  const origRect1 = rt.$('tensionChart').getBoundingClientRect;
  const origRect2 = rt.$('powerChart').getBoundingClientRect;
  rt.$('tensionChart').getBoundingClientRect = () => ({ width: 0, height: 0 });
  rt.$('powerChart').getBoundingClientRect = () => ({ width: 0, height: 0 });
  rt.doc.documentElement.setAttribute('data-theme', 'dark');
  rt.clearCanvasLogs();
  rt.$('btnPrint').click();
  assert.strictEqual(rt.$('tensionChart').dataset.renderedTheme, 'print-light',
    'F-20: Print from hidden tab in Dark Theme MUST force fresh print-light render of tensionChart');
  assert.strictEqual(rt.$('powerChart').dataset.renderedTheme, 'print-light',
    'F-20: Print from hidden tab in Dark Theme MUST force fresh print-light render of powerChart');
  assert(rt.canvasLogs.tensionChart.length > 5 && rt.canvasLogs.powerChart.length > 5,
    'F-20: Forced print draw must actually paint both hidden canvases');
  rt.$('tensionChart').getBoundingClientRect = origRect1;
  rt.$('powerChart').getBoundingClientRect = origRect2;
  rt.doc.documentElement.setAttribute('data-theme', 'light');

  // Invalid state refreshes #printMetaDate cleanly in current language (no stale metadata)
  rt.$('printMetaDate').textContent = 'STALE_DATE';
  rt.$('inV').value = '999';
  rt.$('inV').dispatchEvent('input');
  assert(!rt.$('printMetaDate').textContent.includes('STALE_DATE') && rt.$('printMetaDate').textContent.includes('DATE:'),
    `F-20: renderInvalidUI must refresh #printMetaDate in EN, got: ${rt.$('printMetaDate').textContent}`);
  rt.api.applyLanguage('fa');
  assert(rt.$('printMetaDate').textContent.includes('تاریخ:'),
    `F-20: renderInvalidUI must localize #printMetaDate in FA, got: ${rt.$('printMetaDate').textContent}`);
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
});

// 53. F-21: Independent First-Principles Baseline Verification, Full F-Code Traceability & Zero Locked-Error Tests
check('53. F-21: Independent first-principles verification of all 11 baseline cases, full F-01..F-24 traceability & zero stale/locked-error tests', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  const e2eSrc = fs.readFileSync(path.join(__dirname, 'test_browser_e2e.js'), 'utf8');
  const baselinePath = path.join(__dirname, 'baseline_presets.json');
  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));

  // 1) Zero stale/locked-error assertions or misattributed comments remaining in test_dashboard_standards.js
  const forbiddenPatterns = [
    { label: 'Audit §4.2 unphysical abServ>abEmerg labeled valid', re: /Valid input with abServ = 1\.8 > abEmerg = 1\.0/ },
    { label: 'Old bullwheel 0.5*rGB.Tmax check in Suite 3', re: /approx\(rGB\.Ttrip,\s*0\.5 \* rGB\.Tmax\b/ },
    { label: 'Unverified EN 12385-8 Table 4 FC claim in Suite 1', re: /per EN 12385-8 Table 4\)/ },
    { label: 'Misattributed EN 12930 §7.2.3 static brake hold comment', re: /Frictionless Static Hold Brake Torque \(EN 12930 §7\.2\.3\)/ },
    { label: 'Stale Open-Loop denom 9 title', re: /denom 9/ },
    { label: 'Stale 32-key JSON title', re: /32-key/ },
    { label: 'Stale uniform 11-check shape title', re: /uniform 11-check shape/ },
    { label: 'Stale model-derived 11/11 counts title', re: /model-derived 11\/11 counts/ }
  ];
  // Exclude this assertion block itself when scanning selfSrc
  const selfBeforeF21 = selfSrc.slice(0, selfSrc.indexOf('// 53. F-21:'));
  for (const fp of forbiddenPatterns) {
    assert(!fp.re.test(selfBeforeF21), `F-21: stale/locked-error pattern still present in test_dashboard_standards.js: ${fp.label}`);
  }

  // 2) Explicit regression coverage for EVERY finding F-01..F-24 in unit tests, and all browser-facing findings in E2E
  for (let n = 1; n <= 24; n++) {
    const fCode = `F-${String(n).padStart(2, '0')}`;
    const reUnit = new RegExp(`\\b${fCode}\\b`);
    assert(reUnit.test(selfSrc), `F-21: missing regression test reference for ${fCode} in test_dashboard_standards.js`);
  }
  const e2eRequiredCodes = [
    'F-01', 'F-02', 'F-03', 'F-04', 'F-05', 'F-06', 'F-07', 'F-08', 'F-09', 'F-10',
    'F-11', 'F-12', 'F-13', 'F-14', 'F-15', 'F-16', 'F-17', 'F-18', 'F-19', 'F-20',
    'F-21', 'F-23', 'F-24'
  ];
  for (const fCode of e2eRequiredCodes) {
    assert(new RegExp(`\\b${fCode}\\b`).test(e2eSrc), `F-21: missing real-browser E2E coverage for ${fCode} in test_browser_e2e.js`);
  }

  // 3) Final Stage-15 baseline traceability metadata in tests/baseline_presets.json
  assert(baseline.meta && baseline.meta.stage15Review && typeof baseline.meta.stage15Review === 'object',
    'F-21: baseline_presets.json must contain structured meta.stage15Review traceability block');
  const rev = baseline.meta.stage15Review;
  assert.strictEqual(rev.finding, 'F-21');
  assert.strictEqual(rev.casesCount, 11);
  assert.strictEqual(rev.presetDimensionsUntouched, true);
  assert(Array.isArray(rev.baselineChangingFindings) && rev.baselineChangingFindings.length >= 13,
    'F-21: stage15Review must list all F-codes that legitimately updated baseline values');
  for (const fc of ['F-01', 'F-02', 'F-03', 'F-04', 'F-05', 'F-06', 'F-08', 'F-09', 'F-10', 'F-11', 'F-12', 'F-15', 'F-17']) {
    assert(rev.baselineChangingFindings.some(item => item.code === fc && typeof item.reason === 'string' && item.reason.length > 10),
      `F-21: stage15Review.baselineChangingFindings missing explicit entry for ${fc}`);
  }

  // 4) Independent first-principles physics verification of ALL 11 baseline cases (zero calls to model helpers)
  const G_CONST = 9.81;
  const indepCaseCheck = (name, s, bCase) => {
    const sinA = s.H / s.L;
    const cosA = Math.sqrt(1 - sinA * sinA);
    const alphaDeg = Math.asin(sinA) * 180 / Math.PI;
    const gradePct = (sinA / cosA) * 100;
    const horizL = s.L * cosA;
    const isClosed = s.ropeLoop === 'closed';
    const isGB = s.stdMode === 'EN_GB';
    const R = s.Dbull / 2000;

    // Geometry
    approx(bCase.outputs.alphaDeg, alphaDeg, 1e-12, `${name} indep alphaDeg`);
    approx(bCase.outputs.gradePct, gradePct, 1e-12, `${name} indep gradePct`);
    approx(bCase.outputs.horizL, horizL, 1e-12, `${name} indep horizL`);

    // Environmental loads: wind (EN §6.5.4 / EN 13796-1 §6.2.3 / GB Table 2), ice (EN §6.5.5.3), snow (GB §3.6.8.3)
    const cf = isGB ? 1.3 : 1.2;
    const Fw = s.windQ * 1000 * cf * s.windArea;
    const Mrest = s.emptyMass * G_CONST * cosA * (s.trackGauge / 2);
    const Mot = Fw * s.windHeight;
    const Sot = Mrest / Mot;
    approx(bCase.outputs.cf, cf, 1e-12, `${name} indep cf`);
    approx(bCase.outputs.Fw, Fw, 1e-9, `${name} indep Fw`);
    approx(bCase.outputs.Mrest, Mrest, 1e-8, `${name} indep Mrest`);
    approx(bCase.outputs.Mot, Mot, 1e-8, `${name} indep Mot`);
    approx(bCase.outputs.Sot, Sot, 1e-12, `${name} indep Sot`);

    // Out-of-service overturning (CHK-12: EN 13796-1 §6.2.3(a)/§9.1 q=1.20 cf=1.2; GB §3.6.6.1/Table 7 q=0.80 cf=1.3)
    const SotOosEn = Mrest / (1.20 * 1000 * 1.2 * s.windArea * s.windHeight);
    const SotOosGb = Mrest / (0.80 * 1000 * 1.3 * s.windArea * s.windHeight);
    const chk12 = bCase.checks.find(c => c.id === 'CHK-12');
    assert.strictEqual(chk12.status, Math.min(SotOosEn, isGB ? SotOosGb : SotOosEn) >= 1.4 ? 'pass' : 'fail',
      `${name} indep CHK-12 status`);

    // Rope ice (EN 12930 §6.5.5.3) & roof snow (GB 19402 §3.6.8.3)
    const dClamped = Math.min(100, Math.max(10, s.d));
    const wIceNm = s.iceEnabled ? (11.1 + ((dClamped - 10) / 90) * (57.8 - 11.1)) : 0;
    const qIce = wIceNm / G_CONST;
    const mSnow = s.snowEnabled ? ((0.20 * 1000 * s.roofArea) / G_CONST) : 0;
    approx(bCase.outputs.wIceNm, wIceNm, 1e-12, `${name} indep wIceNm`);
    approx(bCase.outputs.qIceKgM, qIce, 1e-12, `${name} indep qIceKgM`);
    approx(bCase.outputs.mSnow, mSnow, 1e-12, `${name} indep mSnow`);

    // Masses & rotary equivalent mass
    const mFull = s.emptyMass + s.cap * s.paxMass + mSnow;
    const mEmptySnow = s.emptyMass + mSnow;
    const qGov = s.q + qIce;
    const mRopeTot = (isClosed ? 2 : 1) * qGov * s.L;
    const mLin = mFull + mEmptySnow + mRopeTot;
    const mEqRot = s.Jrot / (R * R);
    approx(bCase.outputs.mFull, mFull, 1e-9, `${name} indep mFull`);
    approx(bCase.outputs.mLinActive, mLin, 1e-9, `${name} indep mLinActive`);
    approx(bCase.outputs.mEqRot, mEqRot, 1e-9, `${name} indep mEqRot`);

    // Sheave ratios (EN 12927 Table 6 / GB 19402 §4.2.5.1: >= 80.0 FAIL below)
    const ratioBull = s.Dbull / s.d;
    approx(bCase.outputs.ratioBull, ratioBull, 1e-12, `${name} indep ratioBull`);
    assert.strictEqual(bCase.checks.find(c => c.id === 'CHK-01').status, ratioBull >= 80 - 1e-9 ? 'pass' : 'fail', `${name} indep CHK-01`);
    if (isClosed) {
      const ratioRet = s.Dret / s.d;
      approx(bCase.outputs.ratioRet, ratioRet, 1e-12, `${name} indep ratioRet`);
      assert.strictEqual(bCase.checks.find(c => c.id === 'CHK-02').status, ratioRet >= 80 - 1e-9 ? 'pass' : 'fail', `${name} indep CHK-02`);
    } else {
      assert.strictEqual(bCase.checks.find(c => c.id === 'CHK-02').status, 'na', `${name} indep CHK-02 na in Open Loop`);
    }

    // Braking torques (F-09 applied Mstat+Mdyn, power-flow HS T_bull*eta/GR; F-17 max over both-sided & one-sided snow)
    const ropeStaticUnbal = isClosed ? 0 : (qGov * s.L * G_CONST * sinA);
    const brakeBoth = {
      Mstat: (s.cap * s.paxMass * G_CONST * sinA + ropeStaticUnbal) * R,
      mLin: mFull + mEmptySnow + mRopeTot
    };
    const brakeOneSided = {
      Mstat: ((s.cap * s.paxMass + mSnow) * G_CONST * sinA + ropeStaticUnbal) * R,
      mLin: mFull + s.emptyMass + mRopeTot
    };
    const pickBrake = (ab) => {
      const tBoth = brakeBoth.Mstat + (brakeBoth.mLin + mEqRot) * ab * R;
      const tOne = brakeOneSided.Mstat + (brakeOneSided.mLin + mEqRot) * ab * R;
      return (s.snowEnabled && tOne >= tBoth)
        ? { Mstat: brakeOneSided.Mstat, Mdyn: (brakeOneSided.mLin + mEqRot) * ab * R, Tbull: tOne }
        : { Mstat: brakeBoth.Mstat, Mdyn: (brakeBoth.mLin + mEqRot) * ab * R, Tbull: tBoth };
    };
    const bServ = pickBrake(s.abServ);
    const bEmerg = pickBrake(s.abEmerg);
    const Mstat = Math.max(brakeBoth.Mstat, s.snowEnabled ? brakeOneSided.Mstat : 0);
    const Nbull = (60 * bCase.outputs.vPeak) / (Math.PI * 2 * R);
    const GR = s.Nmotor / Nbull;
    approx(bCase.outputs.Nbull, Nbull, 1e-10, `${name} indep Nbull`);
    approx(bCase.outputs.GR, GR, 1e-10, `${name} indep GR`);
    approx(bCase.outputs.MstatBull, Mstat, 1e-7, `${name} indep MstatBull`);
    approx(bCase.outputs.MdynServ, bServ.Mdyn, 1e-7, `${name} indep MdynServ`);
    approx(bCase.outputs.MdynEmerg, bEmerg.Mdyn, 1e-7, `${name} indep MdynEmerg`);
    approx(bCase.outputs.TbrakeServBull, bServ.Tbull, 1e-7, `${name} indep TbrakeServBull`);
    approx(bCase.outputs.TbrakeEmergBull, bEmerg.Tbull, 1e-7, `${name} indep TbrakeEmergBull`);
    approx(bCase.outputs.TbrakeServHigh, (bServ.Tbull * s.eta) / GR, 1e-7, `${name} indep TbrakeServHigh`);
    approx(bCase.outputs.TbrakeEmergHigh, (bEmerg.Tbull * s.eta) / GR, 1e-7, `${name} indep TbrakeEmergHigh`);

    // Speed & acceleration check expectations (EN 12929-1 §9.2.1 / GB §3.4.1)
    const expChk07 = isGB ? (s.v <= 12 ? 'pass' : 'fail') : (s.v <= 12 ? 'pass' : (s.v <= 14 ? 'warn' : 'fail'));
    assert.strictEqual(bCase.checks.find(c => c.id === 'CHK-07').status, expChk07, `${name} indep CHK-07`);

    // Cross-check baseline vs current model
    const r = eng.computeFunicular(s);
    approx(r.Tmax, bCase.outputs.Tmax, 1e-12, `${name} model==baseline Tmax`);
    approx(r.Tmin, bCase.outputs.Tmin, 1e-12, `${name} model==baseline Tmin`);
    approx(r.Pmotor, bCase.outputs.Pmotor, 1e-12, `${name} model==baseline Pmotor`);
    approx(r.Ppeak, bCase.outputs.Ppeak, 1e-12, `${name} model==baseline Ppeak`);
  };

  for (const [name, bCase] of Object.entries(baseline.cases)) {
    const s = Object.assign({}, eng.PRESETS[bCase.presetKey], bCase.overrides);
    indepCaseCheck(name, s, bCase);
  }
});

// 54. F-22: Build/Test Prerequisites, Honest Cross-Environment Reproducibility & Software-Only site/README.md
check('54. F-22: Build/test prerequisites, fontTools pinning & canonical sync check, honest reproducibility & accurate READMEs', () => {
  const buildSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'build_dashboard.py'), 'utf8');
  const auditSrc = fs.readFileSync(path.join(REPO_ROOT, 'tests', 'audit_dashboard.py'), 'utf8');
  const isWorkspace = fs.existsSync(path.join(REPO_ROOT, 'deliverables', 'Funicular_Engineering_Dashboard.html'));

  // 1) src/build_dashboard.py provides actionable fontTools installation guidance & documents pinned build toolchain
  assert(/except\s+(?:ImportError|ModuleNotFoundError)/.test(buildSrc) && buildSrc.includes('fonttools==4.63.0'),
    'F-22: src/build_dashboard.py must catch missing fontTools with actionable pip install fonttools==4.63.0 guidance');

  // 2) tests/audit_dashboard.py supports canonical (non-WOFF) source/build sync & --ignore-font-bytes flag
  assert(auditSrc.includes('--ignore-font-bytes') && auditSrc.includes('Canonical Source == Target'),
    'F-22: tests/audit_dashboard.py must verify canonical (non-WOFF) source/target parity and expose --ignore-font-bytes');

  // 3) Software README (site/README.md in workspace mode; README.md in standalone GitHub repo mode)
  const siteReadmePath = isWorkspace
    ? path.join(REPO_ROOT, 'site', 'README.md')
    : path.join(REPO_ROOT, 'README.md');
  assert(fs.existsSync(siteReadmePath), `F-22: missing software README at ${siteReadmePath}`);
  const siteReadme = fs.readFileSync(siteReadmePath, 'utf8');

  // Must document Python, pinned fontTools==4.63.0, Node >= 22, Chrome/Edge + CHROME_PATH, all 4 commands, and cross-env WOFF reproducibility
  for (const tok of [
    'Python', '3.10', 'fontTools', '4.63.0', 'Node', '22', 'CHROME_PATH',
    'python src/build_dashboard.py', 'python tests/audit_dashboard.py',
    '--ignore-font-bytes', 'node tests/test_dashboard_standards.js', 'node tests/test_browser_e2e.js',
    'WOFF'
  ]) {
    assert(siteReadme.includes(tok), `F-22: software README missing required prerequisite/command/reproducibility token: "${tok}"`);
  }
  // Must NOT overclaim full compliance or contain stale test counts or non-software workspace paths
  assert(!/مطابق استانداردهای/.test(siteReadme), 'F-22: site/README.md must not overclaim full standards compliance');
  assert(!/\b(20|33)\s*(مجموعه|suite)/i.test(siteReadme) && !/(۲۰|۳۳)\s*مجموعه/.test(siteReadme),
    'F-22: site/README.md must not contain stale test suite counts (20/33)');
  for (const forbidden of ['lugano', 'case_studies/', 'references/', 'deliverables/', 'archive/', 'docs/', 'scripts/']) {
    assert(!siteReadme.toLowerCase().includes(forbidden),
      `F-22: site/README.md must cover software & tests ONLY — found forbidden workspace reference: "${forbidden}"`);
  }

  // 4) Root workspace README.md (when in workspace mode)
  if (isWorkspace) {
    const rootReadme = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
    for (const tok of [
      'Python', 'fontTools', '4.63.0', 'Node', '22', 'CHROME_PATH',
      'python src/build_dashboard.py --sync-site', 'python tests/audit_dashboard.py',
      '--ignore-font-bytes', 'node tests/test_dashboard_standards.js', 'node tests/test_browser_e2e.js'
    ]) {
      assert(rootReadme.includes(tok), `F-22: root README.md missing required prerequisite/command token: "${tok}"`);
    }
    assert(!/`20`\s*مجموعه تست|۲۰\s*مجموعه تست/.test(rootReadme),
      'F-22: root README.md must remove stale 20-suite test count');
  }
});

// 55. Design Basis (D4): Explicit CHECK_BASIS_INPUTS Completeness & Soundness Sensitivity Guard Across Full Matrix
check('55. Design Basis (D4): CHECK_BASIS_INPUTS completeness & soundness guard across full state matrix', () => {
  // Constants must be frozen explicit declarations (never generated from sensitivity tests)
  assert(Object.isFrozen(eng.INPUT_UNITS), 'INPUT_UNITS must be frozen');
  assert(Object.isFrozen(eng.INPUT_GROUPS), 'INPUT_GROUPS must be frozen');
  assert(Object.isFrozen(eng.STANDARD_REFS), 'STANDARD_REFS must be frozen');
  assert(Object.isFrozen(eng.CHECK_BASIS_INPUTS), 'CHECK_BASIS_INPUTS must be frozen');
  assert.strictEqual(eng.INPUT_GROUPS.length, 5, 'INPUT_GROUPS must define exactly 5 ordered groups');
  assert.deepStrictEqual(
    eng.INPUT_GROUPS.map(g => g.key),
    ['geometry_fleet', 'rope_sheaves', 'drive_brakes', 'resistances_env', 'criteria_scenario']
  );

  const matrix = [];
  const addState = (name, presetKey, overrides) => {
    matrix.push({ name, s: Object.assign({ stdMode: 'EN' }, eng.PRESETS[presetKey], overrides || {}) });
  };
  for (const pk of Object.keys(eng.PRESETS)) {
    addState(`${pk}_EN_closed`, pk, { stdMode: 'EN', ropeLoop: 'closed' });
    addState(`${pk}_ENGB_closed`, pk, { stdMode: 'EN_GB', ropeLoop: 'closed' });
    addState(`${pk}_EN_open`, pk, { stdMode: 'EN', ropeLoop: 'open', Dret: null, T0: 0 });
  }
  addState('urban_EN_IWRC_closed', 'urban12', { stdMode: 'EN', ropeCore: 'IWRC', mbl: 402, q: 2.36 });
  addState('urban_EN_IWRC_open', 'urban12', { stdMode: 'EN', ropeCore: 'IWRC', mbl: 402, q: 2.36, ropeLoop: 'open', Dret: null, T0: 0 });
  addState('urban_ENGB_IWRC_open', 'urban12', { stdMode: 'EN_GB', ropeCore: 'IWRC', mbl: 402, q: 2.36, ropeLoop: 'open', Dret: null, T0: 0 });
  addState('urban_ice_on', 'urban12', { stdMode: 'EN', iceEnabled: true });
  addState('urban_snow_on', 'urban12', { stdMode: 'EN', snowEnabled: true });
  addState('urban_ice_snow_ENGB', 'urban12', { stdMode: 'EN_GB', iceEnabled: true, snowEnabled: true });
  addState('urban_sheltered', 'urban12', { stdMode: 'EN', stationWindShelter: 'sheltered' });
  addState('urban_pneumatic_journal', 'urban12', { stdMode: 'EN', wheelType: 'pneumatic', fr: 0.015, sheaveBearing: 'journal' });
  addState('urban_jrot_zero', 'urban12', { stdMode: 'EN', Jrot: 0, jrotAccountedElsewhere: false });
  addState('urban_jrot_zero_ack', 'urban12', { stdMode: 'EN', Jrot: 0, jrotAccountedElsewhere: true });
  addState('urban_sym', 'urban12', { stdMode: 'EN', loadMode: 'sym', paxUp: 12, paxDown: 12 });
  addState('urban_custom', 'urban12', { stdMode: 'EN', loadMode: 'custom', paxUp: 5, paxDown: 3 });
  addState('short_triangular', 'short10', { stdMode: 'EN', L: 60, H: 15, v: 8.0 });
  addState('boundary_serv_high', 'boundary', { stdMode: 'EN', abServ: 1.0, abEmerg: 1.2, v: 13.0 });
  addState('urban_abt_v_closed_ENGB', 'urban12', { stdMode: 'EN_GB', aStart: 0.50, abServ: 0.50, abEmerg: 0.50, v: 12.72 });
  addState('urban_abt_v_open_ENGB', 'urban12', { stdMode: 'EN_GB', ropeLoop: 'open', Dret: null, T0: 0, aStart: 0.50, abServ: 0.50, abEmerg: 0.50, v: 12.72 });

  const roundDeep = val => {
    if (typeof val === 'number') return Number.isFinite(val) ? Number(val.toFixed(7)) : String(val);
    if (Array.isArray(val)) return val.map(roundDeep);
    if (val && typeof val === 'object') {
      const out = {};
      Object.keys(val).sort().forEach(k => { out[k] = roundDeep(val[k]); });
      return out;
    }
    return val;
  };
  const checkSig = chk => JSON.stringify(roundDeep({ status: chk.status, util: chk.util, metrics: chk.metrics }));
  const evalMap = s => {
    const map = {};
    eng.computeAllLoadScenariosModel(s).designEnvelope.checks.forEach(c => { map[c.id] = c; });
    return map;
  };

  const observed = new Set();
  const missing = [];
  for (const { name, s } of matrix) {
    const baseMap = evalMap(s);
    const activeByChk = {};
    eng.CHECK_IDS.forEach(cid => {
      activeByChk[cid] = new Set(eng.getActiveBasisInputsForCheck(cid, s).map(x => x.key));
    });
    const comparePert = (key, sPert) => {
      const pMap = evalMap(sPert);
      for (const cid of eng.CHECK_IDS) {
        const cb = baseMap[cid];
        const cp = pMap[cid];
        if (cb.status === 'na' && cp.status === 'na') continue;
        if (checkSig(cb) !== checkSig(cp)) {
          observed.add(`${cid}::${key}`);
          if (!activeByChk[cid].has(key)) missing.push(`${name}:${cid}::${key}`);
        }
      }
    };

    for (const sp of eng.INPUT_NUMERIC_SPECS) {
      const cur = s[sp.key];
      if (cur === null || cur === undefined || !Number.isFinite(cur)) continue;
      const cands = [Number((cur + sp.step).toFixed(6)), Number((cur - sp.step).toFixed(6))]
        .filter(v => v >= sp.min - 1e-12 && v <= sp.max + 1e-12);
      const chosen = cands.find(v => !(sp.key === 'H' && v >= s.L) && !(sp.key === 'L' && v <= s.H) && !(sp.key === 'abServ' && v > s.abEmerg) && !(sp.key === 'abEmerg' && v < s.abServ));
      if (chosen !== undefined) comparePert(sp.key, Object.assign({}, s, { [sp.key]: chosen }));
    }
    for (const key of ['paxUp', 'paxDown']) {
      const cur = s[key];
      const cand = cur < s.cap ? cur + 1 : Math.max(0, cur - 1);
      if (cand !== cur) comparePert(key, Object.assign({}, s, { [key]: cand }));
    }
    for (const [key, sp] of Object.entries(eng.SELECT_OPTION_SPECS)) {
      for (const opt of sp.values) {
        if (opt === s[key]) continue;
        const sPert = Object.assign({}, s, { [key]: opt });
        if (key === 'ropeLoop' && opt === 'closed') {
          if (!Number.isFinite(sPert.Dret)) sPert.Dret = 1600;
          if (!Number.isFinite(sPert.T0)) sPert.T0 = 30;
        }
        if (key === 'ropeLoop' && opt === 'open') { sPert.Dret = null; sPert.T0 = 0; }
        comparePert(key, sPert);
      }
    }
    for (const key of ['iceEnabled', 'snowEnabled', 'jrotAccountedElsewhere']) {
      comparePert(key, Object.assign({}, s, { [key]: !s[key] }));
    }
  }

  assert.strictEqual(missing.length, 0, `D4 completeness failed — perturbed pairs missing from active CHECK_BASIS_INPUTS: ${missing.slice(0, 10).join(', ')}`);
  const deadPairs = [];
  for (const cid of eng.CHECK_IDS) {
    for (const entry of eng.CHECK_BASIS_INPUTS[cid]) {
      if (!observed.has(`${cid}::${entry.key}`) && !entry.reason) {
        deadPairs.push(`${cid}::${entry.key}`);
      }
    }
  }
  assert.strictEqual(deadPairs.length, 0, `D4 soundness failed — listed pairs had zero observed effect and no explicit reason: ${deadPairs.join(', ')}`);
});

// 56. Design Basis (D5): Dynamic Input Source Classification (catalog -> user, design_assumption, standard_reference -> user)
check('56. Design Basis (D5): Dynamic source classification from actual model state & provenance', () => {
  const flatInputs = basis => {
    const map = {};
    basis.groups.forEach(g => g.inputs.forEach(i => { map[i.key] = i; }));
    return map;
  };
  const makeBasis = (overrides) => {
    const s = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, overrides || {});
    const all = eng.computeAllLoadScenariosModel(s);
    const r = all.scenarios[all.activeKey].r;
    return eng.buildDesignBasisModel(s, r, all, { valid: true, issues: [], invalidIds: [] }, { presetKey: 'urban12', isCustom: false });
  };

  // Default urban12: mbl & q match catalog -> 'catalog' with verificationStatus & sourceDocStatus
  const b0 = flatInputs(makeBasis());
  assert.strictEqual(b0.mbl.source, 'catalog');
  assert.strictEqual(b0.q.source, 'catalog');
  assert.strictEqual(b0.mbl.sourceDetail.verificationStatus, eng.ROPE_STD.FC.verificationStatus);
  assert.strictEqual(b0.mbl.sourceDetail.sourceDocStatus, eng.ROPE_STD.FC.sourceDocStatus);

  // Edit mbl away from catalog -> switches to 'user'
  const bEditMbl = flatInputs(makeBasis({ mbl: 410 }));
  assert.strictEqual(bEditMbl.mbl.source, 'user', 'Edited MBL must switch from catalog to user');
  assert.strictEqual(bEditMbl.q.source, 'user', 'Rope pair switches to user when MBL edited away from catalog');

  // Design assumptions: Ks, Sb, eta
  assert.strictEqual(b0.Ks.source, 'design_assumption');
  assert.strictEqual(b0.Sb.source, 'design_assumption');
  assert.strictEqual(b0.eta.source, 'design_assumption');

  // Standard references: paxMass=75/80, windQ=0.25, fr=0.010 (steel), froller=0.020/0.030 -> switch to user when edited
  assert.strictEqual(b0.paxMass.source, 'standard_reference');
  assert.strictEqual(b0.windQ.source, 'standard_reference');
  assert.strictEqual(b0.fr.source, 'standard_reference');
  assert.strictEqual(b0.froller.source, 'user', 'urban12 froller=0.025 (between 0.020 & 0.030) must be user');

  const bRefEdited = flatInputs(makeBasis({ windQ: 0.40, fr: 0.012, froller: 0.020 }));
  assert.strictEqual(bRefEdited.windQ.source, 'user', 'Edited windQ=0.40 must switch from standard_reference to user');
  assert.strictEqual(bRefEdited.fr.source, 'user', 'Edited fr=0.012 must switch from standard_reference to user');
  assert.strictEqual(bRefEdited.froller.source, 'standard_reference', 'froller=0.020 matches EN plastic-lined ref -> standard_reference');

  // Direct preset values (L, H, v, cap, emptyMass) stay 'user'
  for (const uk of ['L', 'H', 'v', 'cap', 'emptyMass']) {
    assert.strictEqual(b0[uk].source, 'user', `Preset value ${uk} must classify as user`);
  }
});

// 57. Design Basis Input Statuses (not_used, out_of_range with r=null D6, zero pass/PASS/قبول)
check('57. Design Basis statuses: not_used conditionals, D6 out_of_range with r=null & zero pass/PASS/قبول', () => {
  const flatInputs = basis => {
    const map = {};
    basis.groups.forEach(g => g.inputs.forEach(i => { map[i.key] = i; }));
    return map;
  };
  const ALLOWED_STATUSES = new Set(['in_range', 'note', 'out_of_range', 'not_used']);

  // Open Loop + Snow OFF + Jrot>0 + non-custom loadMode -> conditional not_used rows
  const sOpen = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { ropeLoop: 'open', Dret: null, T0: 0, snowEnabled: false, loadMode: 'asym' });
  const allOpen = eng.computeAllLoadScenariosModel(sOpen);
  const bOpen = eng.buildDesignBasisModel(sOpen, allOpen.scenarios.asym.r, allOpen, { valid: true, issues: [], invalidIds: [] });
  const mOpen = flatInputs(bOpen);
  assert.strictEqual(bOpen.calcStatus, 'ok');
  assert.strictEqual(mOpen.Dret.status, 'not_used');
  assert.strictEqual(mOpen.T0.status, 'not_used');
  assert.strictEqual(mOpen.sheaveBearing.status, 'not_used');
  assert.strictEqual(mOpen.roofArea.status, 'not_used');
  assert.strictEqual(mOpen.jrotAccountedElsewhere.status, 'not_used');
  assert.strictEqual(mOpen.paxUp.status, 'not_used');
  assert.strictEqual(mOpen.paxDown.status, 'not_used');
  assert.strictEqual(bOpen.checks.find(c => c.id === 'CHK-02').naReasonCode, 'open_loop_no_return_sheave');

  // Sheltered station -> CHK-12 naReasonCode
  const sShel = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { stationWindShelter: 'sheltered' });
  const allShel = eng.computeAllLoadScenariosModel(sShel);
  const bShel = eng.buildDesignBasisModel(sShel, allShel.scenarios.asym.r, allShel, { valid: true, issues: [], invalidIds: [] });
  assert.strictEqual(bShel.checks.find(c => c.id === 'CHK-12').naReasonCode, 'station_wind_sheltered');

  // D6 Blocked state with r = null and allScenarios = null
  const sBad = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12, { v: 25 });
  const valBad = {
    valid: false,
    invalidIds: ['inV', 'qdV'],
    issues: [{ code: 'outOfRange', fieldId: 'inV', fieldKey: 'v', min: 0.5, max: 16 }],
    rawValues: { v: '25', L: '450' }
  };
  const bBad = eng.buildDesignBasisModel(sBad, null, null, valBad, { presetKey: 'custom', isCustom: true });
  const mBad = flatInputs(bBad);
  assert.strictEqual(bBad.calcStatus, 'blocked');
  assert.strictEqual(bBad.header.summary, null, 'D6 blocked header must have null summary (no overall verdict)');
  assert.strictEqual(bBad.header.envelope, null, 'D6 blocked header must have null envelope');
  assert.strictEqual(mBad.v.status, 'out_of_range');
  assert.strictEqual(mBad.v.rawDisplay, '25');
  assert.strictEqual(mBad.v.unit, 'm/s');
  assert.strictEqual(mBad.L.status, 'in_range');

  // Every status across valid & invalid models must be in ALLOWED_STATUSES and NEVER pass/PASS/قبول
  for (const basis of [bOpen, bShel, bBad]) {
    basis.groups.forEach(g => g.inputs.forEach(i => {
      assert(ALLOWED_STATUSES.has(i.status), `Unexpected input status: ${i.status}`);
      assert(!/pass|قبول/i.test(i.status), `Input status must NEVER contain pass/قبول: ${i.status}`);
    }));
  }
  for (const lang of ['fa', 'en']) {
    for (const st of ['in_range', 'note', 'out_of_range', 'not_used']) {
      const lbl = eng.I18N[lang]['dbSt_' + st];
      assert(lbl && !/\bpass\b|قبول/i.test(lbl), `Localized input status label [${lang}/${st}] must never use pass/PASS/قبول: "${lbl}"`);
    }
  }
});

// 58. Purity of buildDesignBasisModel: language-agnostic, zero DOM, zero mutation (deep-freeze)
check('58. Purity of buildDesignBasisModel: identical FA/EN output, zero DOM access & zero input mutation', () => {
  const deepFreeze = obj => {
    if (!obj || typeof obj !== 'object' || Object.isFrozen(obj)) return obj;
    Object.freeze(obj);
    Object.keys(obj).forEach(k => deepFreeze(obj[k]));
    return obj;
  };
  const s = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const all = eng.computeAllLoadScenariosModel(s);
  const r = all.scenarios.asym.r;
  const valRes = { valid: true, issues: [], invalidIds: [], rawValues: { L: '450' } };
  deepFreeze(s);
  deepFreeze(r);
  deepFreeze(all);
  deepFreeze(valRes);

  const b1 = eng.buildDesignBasisModel(s, r, all, valRes, { presetKey: 'urban12', isCustom: false });
  const b2 = eng.buildDesignBasisModel(s, r, all, valRes, { presetKey: 'urban12', isCustom: false });
  assert.strictEqual(JSON.stringify(b1), JSON.stringify(b2), 'buildDesignBasisModel must be deterministic & language-independent');

  // Verify formatted views differ only by language while sharing the exact same basis model
  const vEn = eng.formatDesignBasisForView(b1, 'en');
  const vFa = eng.formatDesignBasisForView(b1, 'fa');
  assert.strictEqual(vEn.groups.length, 5);
  assert.strictEqual(vFa.groups.length, 5);
  assert.strictEqual(vEn.checks.length, 12);
  assert.strictEqual(vFa.checks.length, 12);
});

// 59. Concise 6-Tab Labels, Selected Checks Scope Disclaimer & STANDARD_REFS Exact Parity
check('59. Concise 6-tab labels (FA/EN), header scope disclaimer & STANDARD_REFS parity', () => {
  const expectedTabs = [
    ['navTab1', 'ورودی‌ها', 'Inputs'],
    ['navTab2', 'کابل و فلکه‌ها', 'Rope & Sheaves'],
    ['navTab3', 'خروجی‌ها', 'Outputs'],
    ['navTab4', 'بررسی‌ها', 'Checks'],
    ['navTab5', 'شماتیک', 'Schematic'],
    ['navTab6', 'گزارش', 'Report']
  ];
  for (const [key, faVal, enVal] of expectedTabs) {
    assert.strictEqual(eng.I18N.fa[key], faVal, `I18N.fa.${key}`);
    assert.strictEqual(eng.I18N.en[key], enVal, `I18N.en.${key}`);
  }
  assert(eng.I18N.fa.dbScopeSelectedChecks.includes('بررسی‌های محاسباتی منتخب') && eng.I18N.fa.dbScopeSelectedChecks.includes('اثبات انطباق کامل'));
  assert(/Selected computational checks/i.test(eng.I18N.en.dbScopeSelectedChecks) && /not proof of full compliance/i.test(eng.I18N.en.dbScopeSelectedChecks));

  const rt = createDashboardRuntime();
  rt.api.applyLanguage('fa');
  rt.api.applyPreset('urban12');
  assert(rt.$('t4StdBadge').textContent.includes('اروپایی'), 'Tab 04 compact bar must show localized standard mode');
  assert(rt.$('t4ScenarioVal').textContent.length > 0, 'Tab 04 compact bar must show scenario label');
  assert(rt.$('dossierMetaBlock').textContent.includes('v3.0.0') && rt.$('dossierMetaBlock').textContent.includes('اروپایی'), 'Tab 06 compact meta bar must show version & localized standard mode');
  assert.strictEqual(rt.$('overallStatusCode').textContent, 'FAIL [10 / 12]', 'urban12 EN baseline verdict must stay FAIL [10 / 12]');

  // Every check in Tab 04 has >= 1 .basis-ref[data-ref-id] separate from .basis-input-chip
  const t4Html = rt.$('validationTableBody').innerHTML;
  const refMatches = t4Html.match(/class="basis-ref" data-ref-id="[^"]+"/g) || [];
  assert(refMatches.length >= 12, `Expected >= 12 .basis-ref[data-ref-id] spans in Tab 04, got ${refMatches.length}`);

  rt.api.applyLanguage('en');
  assert(rt.$('dossierMetaBlock').textContent.includes('v3.0.0') && rt.$('dossierMetaBlock').textContent.includes('Urban 12-Pax'), 'Tab 06 compact meta bar must show version & scenario in EN');
  assert(!/[\u0600-\u06FF]/.test(rt.$('dossierMetaBlock').innerHTML + rt.$('dossierDesignBasisWrap').innerHTML + rt.$('validationTableBody').innerHTML), 'Zero Persian leak in EN Report & Checks');
});

// 60. Static Architecture Guard: New Design Basis Formatter & Renderer Hold Zero Hardcoded Limits or Standard Clauses
check('60. Static guard: formatDesignBasisForView & Design Basis renderers hold zero hardcoded limits or standard clauses', () => {
  const fmtSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'formatters.js'), 'utf8');
  const viewsSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'views.js'), 'utf8');
  const mDbFmt = fmtSrc.match(/\/\* ==DESIGN_BASIS_FORMATTER_START== \*\/([\s\S]*?)\/\* ==DESIGN_BASIS_FORMATTER_END== \*\//);
  const mDbRen = viewsSrc.match(/\/\* ==DESIGN_BASIS_RENDERER_START== \*\/([\s\S]*?)\/\* ==DESIGN_BASIS_RENDERER_END== \*\//);
  assert(mDbFmt && mDbRen, 'Missing DESIGN_BASIS formatter/renderer guard markers');
  const combined = mDbFmt[1] + '\n' + mDbRen[1];
  const forbiddenLimits = /\b(4\.20|5\.00|20\.0|0\.67|0\.80|0\.05|14\.0|12\.0|0\.15|0\.40|0\.50|1\.50|630|0\.20|0\.25|1\.40|2\.00|0\.020|0\.025|0\.003)\b/;
  const forbiddenClauses = /\b(BS\s*EN|EN\s*12\d{3}|EN\s*13\d{3}|EN\s*1908|GB\s*19402|IEC\s*60034|TSG\s*S7005)\b|§\d|Table\s+\d/;
  assert(!forbiddenLimits.test(combined), `New Design Basis formatter/renderer must NOT hardcode numeric limits: ${combined.match(forbiddenLimits)}`);
  assert(!forbiddenClauses.test(combined), `New Design Basis formatter/renderer must NOT hardcode standard clauses: ${combined.match(forbiddenClauses)}`);
});

// 61. Standard Reference Summary Card & Print Appendix (Stage 1-1): Byte-for-Byte Clause Snapshot Parity Across All Presets & 27 Branches
check('61. Standard Refs (Stage 1-1): clauseParts join matches pre-change clause snapshot byte-for-byte across all presets & branches', () => {
  const CLAUSE_SNAPSHOT = {
    preset_urban12_EN: {
      'CHK-01': 'BS EN 12927 Table 6 / GB 19402 4.2.5.1',
      'CHK-02': 'BS EN 12927 Table 6 / GB 19402 4.2.5.1',
      'CHK-03': 'BS EN 12927 Table 5 / BS EN 12930 §7.5.2(a),(d) / GB 4.2.1',
      'CHK-04': 'BS EN 12930 8.1 & 8.2.1 / GB 19402 5.3.4',
      'CHK-05': 'BS EN 12930 8.2.1 / GB 19402 3.6.4.1',
      'CHK-06': 'BS EN 13796-1 §10.1(a) / BS EN 12930 §7.5.2(e)',
      'CHK-07': 'BS EN 12929-1 9.2.1 / GB 19402 3.4.1',
      'CHK-08': 'BS EN 12930 §7.2.2(a),(b)(1) [min] / GB 19402 §5.5.3 [≤ 2.00 cap]',
      'CHK-09': 'BS EN 13107 §11.6.1 / BS EN 12929-1 §10.1.1',
      'CHK-10': 'IEC 60034-1 / BS EN 12930 9.1',
      'CHK-11': 'BS EN 13796-1 §9.1 / GB 19402 §8.2.5 Table 7',
      'CHK-12': 'BS EN 13796-1 §6.2.3(a) & §9.1'
    },
    preset_urban12_ENGB: {
      'CHK-01': 'BS EN 12927 Table 6 / GB 19402 4.2.5.1',
      'CHK-02': 'BS EN 12927 Table 6 / GB 19402 4.2.5.1',
      'CHK-03': 'BS EN 12927 Table 5 / BS EN 12930 §7.5.2(a),(d) / GB 19402 §4.2.1 & §3.6.3',
      'CHK-04': 'BS EN 12930 8.1 & 8.2.1 / GB 19402 5.3.4 & 3.6.3',
      'CHK-05': 'BS EN 12930 8.2.1 / GB 19402 3.6.4.1',
      'CHK-06': 'GB 19402 §8.6.2 & §4.2.4 / BS EN 13796-1 §10.1(a)',
      'CHK-07': 'BS EN 12929-1 9.2.1 / GB 19402 3.4.1',
      'CHK-08': 'GB 19402 §3.1.5, §5.1.1, §5.5.1–5.5.3 / TSG S7005 §2.5 & §3.2.5',
      'CHK-09': 'BS EN 13107 §11.6.1 / BS EN 12929-1 §10.1.1 / GB 19402 §7.5.3 & §5.2.1',
      'CHK-10': 'IEC 60034-1 / BS EN 12930 9.1',
      'CHK-11': 'BS EN 13796-1 §9.1 / GB 19402 §8.2.5 Table 7',
      'CHK-12': 'BS EN 13796-1 §6.2.3(a) & §9.1 / GB 19402 §3.6.6.1, Table 2 & §8.2.5 Table 7'
    },
    branch_EN_open_FC: {
      'CHK-03': 'BS EN 12927 Table 5 / BS EN 12930 §7.5.2(a) / GB 4.2.1'
    },
    branch_ENGB_open_FC: {
      'CHK-03': 'BS EN 12927 Table 5 / BS EN 12930 §7.5.2(a) / GB 19402 §4.2.1 & §3.6.3'
    },
    branch_EN_closed_IWRC: {
      'CHK-03': 'BS EN 12927 Table 3 & Table 5 / EN 12385-8 §5.5 / BS EN 12930 §7.5.2(a),(d)'
    },
    branch_EN_open_IWRC: {
      'CHK-03': 'BS EN 12927 Table 3, Table 4 & Table 5 / BS EN 12930 §7.5.2(a)'
    },
    branch_ENGB_closed_IWRC: {
      'CHK-03': 'GB 19402 §4.1.2, §4.2.1 & §3.6.3 / BS EN 12927 Table 3 & Table 5 / EN 12385-8 §5.5'
    },
    branch_ENGB_open_IWRC: {
      'CHK-03': 'GB 19402 §4.1.2, §4.2.1 & §3.6.3 / BS EN 12927 Table 3 & Table 5'
    },
    branch_EN_fricFail_jrot0_sheltered: {
      'CHK-04': 'BS EN 12930 §7.2.3, §8.1 & §8.2.1 / GB 19402 §3.6.5 & §5.3.4',
      'CHK-10': 'IEC 60034-1 / BS EN 12930 §9.1 & §9.4',
      'CHK-12': 'BS EN 13796-1 §6.2.3(a) & §9.1'
    },
    branch_ENGB_fricFail_jrot0_sheltered: {
      'CHK-04': 'BS EN 12930 §7.2.3, §8.1 & §8.2.1 / GB 19402 §3.6.5, §5.3.4 & §3.6.3',
      'CHK-10': 'IEC 60034-1 / BS EN 12930 §9.1 & §9.4 / GB 19402 §5.3.2',
      'CHK-12': 'BS EN 13796-1 §6.2.3(a) & §9.1 / GB 19402 §3.6.6.1, Table 2 & §8.2.5 Table 7'
    }
  };

  const scenarios = [
    ['preset_urban12_EN', 'urban12', { stdMode: 'EN' }],
    ['preset_urban12_ENGB', 'urban12', { stdMode: 'EN_GB' }],
    ['preset_mountain12_EN', 'mountain12', { stdMode: 'EN' }],
    ['preset_mountain12_ENGB', 'mountain12', { stdMode: 'EN_GB' }],
    ['preset_short10_EN', 'short10', { stdMode: 'EN' }],
    ['preset_short10_ENGB', 'short10', { stdMode: 'EN_GB' }],
    ['preset_boundary_EN', 'boundary', { stdMode: 'EN' }],
    ['preset_boundary_ENGB', 'boundary', { stdMode: 'EN_GB' }],
    ['branch_EN_open_FC', 'urban12', { stdMode: 'EN', ropeLoop: 'open', Dret: null, T0: 0 }],
    ['branch_ENGB_open_FC', 'urban12', { stdMode: 'EN_GB', ropeLoop: 'open', Dret: null, T0: 0 }],
    ['branch_EN_closed_IWRC', 'urban12', { stdMode: 'EN', ropeCore: 'IWRC', mbl: 402, q: 2.36 }],
    ['branch_EN_open_IWRC', 'urban12', { stdMode: 'EN', ropeCore: 'IWRC', mbl: 402, q: 2.36, ropeLoop: 'open', Dret: null, T0: 0 }],
    ['branch_ENGB_closed_IWRC', 'urban12', { stdMode: 'EN_GB', ropeCore: 'IWRC', mbl: 402, q: 2.36 }],
    ['branch_ENGB_open_IWRC', 'urban12', { stdMode: 'EN_GB', ropeCore: 'IWRC', mbl: 402, q: 2.36, ropeLoop: 'open', Dret: null, T0: 0 }],
    ['branch_EN_fricFail_jrot0_sheltered', 'urban12', { stdMode: 'EN', fr: 0.005, Jrot: 0, stationWindShelter: 'sheltered' }],
    ['branch_ENGB_fricFail_jrot0_sheltered', 'urban12', { stdMode: 'EN_GB', fr: 0.005, Jrot: 0, stationWindShelter: 'sheltered' }]
  ];

  for (const [name, pk, ov] of scenarios) {
    const s = Object.assign({ stdMode: 'EN' }, eng.PRESETS[pk], ov);
    const env = eng.computeAllLoadScenariosModel(s).designEnvelope;
    const baseSnap = s.stdMode === 'EN_GB' ? CLAUSE_SNAPSHOT.preset_urban12_ENGB : CLAUSE_SNAPSHOT.preset_urban12_EN;
    const expectedMap = Object.assign({}, baseSnap, CLAUSE_SNAPSHOT[name] || {});
    for (const chk of env.checks) {
      assert(Array.isArray(chk.clauseParts) && chk.clauseParts.length > 0, `${name}/${chk.id}: missing clauseParts`);
      assert(Array.isArray(chk.refIds) && chk.refIds.length > 0, `${name}/${chk.id}: missing refIds`);
      const joined = eng.composeClauseFromParts(chk.clauseParts);
      assert.strictEqual(joined, chk.clause, `${name}/${chk.id}: clauseParts join must equal chk.clause`);
      assert.strictEqual(chk.clause, expectedMap[chk.id], `${name}/${chk.id}: clause drifted from Stage 1-1 snapshot`);
    }
  }
});

// 62. STANDARD_REFS Structural Integrity, Coverage, Clause-Number Alignment & Model Constant References
check('62. STANDARD_REFS integrity: 77 atomic refs (45 check + 32 ui), full branch coverage, clause-number match, model-constant values & outsideProjectRefs zero limits', () => {
  const refs = eng.STANDARD_REFS;
  const allIds = Object.keys(refs);
  assert.strictEqual(allIds.length, 77, `Expected 77 atomic STANDARD_REFS entries, got ${allIds.length}`);
  assert(Object.isFrozen(refs), 'STANDARD_REFS must be frozen');

  // Decision 3: 3 separate EN 12930 §7.5.2 check entries + 7.5.2(h) ui entry
  for (const k of ['EN12930_7_5_2_A', 'EN12930_7_5_2_AD', 'EN12930_7_5_2_E', 'EN12930_7_5_2_H']) {
    assert(refs[k], `Missing distinct refId ${k}`);
  }
  // EN12385_8_5_5 is approved (with preview limitation note); exact 5 outsideProjectRefs entries have zero limits
  assert.strictEqual(refs.EN12385_8_5_5.summaryStatus, 'approved');
  assert.strictEqual(refs.EN12385_8_5_5.inProjectRefs, true);
  const outsideIds = allIds.filter(id => refs[id].summaryStatus === 'outsideProjectRefs').sort();
  assert.deepStrictEqual(outsideIds, ['EN12385_8_T4', 'EN13223', 'EN13243', 'EN1908', 'IEC_60034_1'], `Unexpected outsideProjectRefs set: ${outsideIds}`);
  for (const oid of outsideIds) {
    assert.strictEqual(refs[oid].inProjectRefs, false, `${oid} inProjectRefs must be false`);
    assert.strictEqual(refs[oid].limits.length, 0, `${oid} must have empty limits[]`);
  }

  // Verify every record schema & range memberRefIds validity
  const usedIds = new Set();
  const seenRecordIds = new Set();
  for (const id of allIds) {
    const rec = refs[id];
    assert(Object.isFrozen(rec), `STANDARD_REFS.${id} must be frozen`);
    assert.strictEqual(rec.id, id, `Mismatched rec.id for ${id}`);
    assert(!seenRecordIds.has(rec.id), `Duplicate refId ${rec.id}`);
    seenRecordIds.add(rec.id);
    assert(rec.kind === 'clause' || rec.kind === 'range', `Invalid kind on ${id}`);
    assert(rec.catalogScope === 'check' || rec.catalogScope === 'ui', `Invalid catalogScope on ${id}`);
    assert(typeof rec.edition === 'string' && rec.edition.length > 0, `Missing edition on ${id}`);
    assert(typeof rec.inProjectRefs === 'boolean', `inProjectRefs must be boolean on ${id}`);
    assert(['approved', 'pending', 'outsideProjectRefs'].includes(rec.summaryStatus), `Invalid summaryStatus on ${id}`);
    assert(Array.isArray(rec.limits) && Object.isFrozen(rec.limits), `limits must be frozen array on ${id}`);
    if (rec.kind === 'range') {
      assert(Array.isArray(rec.memberRefIds) && rec.memberRefIds.length >= 2, `Range ${id} needs >=2 memberRefIds`);
      for (const mId of rec.memberRefIds) {
        assert(refs[mId], `Range ${id} memberRefId ${mId} missing from STANDARD_REFS`);
        assert.strictEqual(refs[mId].kind, 'clause', `Range ${id} member ${mId} must be kind='clause'`);
      }
    }
  }

  // Sweep all 27 branch combinations to confirm every refId exists, clause number appears in part.text, and every check-scope STANDARD_REFS entry is used
  const branchArgs = [
    ['CHK-01', false, {}], ['CHK-01', true, {}],
    ['CHK-02', false, {}], ['CHK-02', true, {}],
    ['CHK-03', true, { core: 'IWRC', isSplicedRope: true }],
    ['CHK-03', true, { core: 'IWRC', isSplicedRope: false }],
    ['CHK-03', false, { core: 'IWRC', isSplicedRope: true }],
    ['CHK-03', false, { core: 'IWRC', isSplicedRope: false }],
    ['CHK-03', true, { core: 'FC', isSplicedRope: true }],
    ['CHK-03', false, { core: 'FC', isSplicedRope: true }],
    ['CHK-03', true, { core: 'FC', isSplicedRope: false }],
    ['CHK-03', false, { core: 'FC', isSplicedRope: false }],
    ['CHK-04', true, { frictionFailed: true }],
    ['CHK-04', false, { frictionFailed: true }],
    ['CHK-04', true, { frictionFailed: false }],
    ['CHK-04', false, { frictionFailed: false }],
    ['CHK-05', false, {}], ['CHK-05', true, {}],
    ['CHK-06', true, {}], ['CHK-06', false, {}],
    ['CHK-07', false, {}], ['CHK-07', true, {}],
    ['CHK-08', true, {}], ['CHK-08', false, {}],
    ['CHK-09', true, {}], ['CHK-09', false, {}],
    ['CHK-10', true, { jrotIsZero: true }],
    ['CHK-10', false, { jrotIsZero: true }],
    ['CHK-10', false, { jrotIsZero: false }],
    ['CHK-11', false, {}], ['CHK-11', true, {}],
    ['CHK-12', true, {}], ['CHK-12', false, {}]
  ];
  for (const [cid, strict, opts] of branchArgs) {
    const parts = eng.resolveCheckClauseParts(cid, strict, opts);
    for (const p of parts) {
      if (!p.refId) continue;
      const rec = refs[p.refId];
      assert(rec, `Unknown refId ${p.refId} in ${cid}`);
      usedIds.add(p.refId);
      if (rec.kind === 'range' && rec.memberRefIds) {
        rec.memberRefIds.forEach(m => usedIds.add(m));
      }
      if (rec.clause) {
        const coreTok = rec.clause.replace(/^§/, '');
        assert(p.text.includes(coreTok), `Clause number "${coreTok}" of ${p.refId} not found in part text "${p.text}" (${cid})`);
      } else {
        assert(p.text.includes(rec.std), `Standard "${rec.std}" of ${p.refId} not found in part text "${p.text}" (${cid})`);
      }
    }
  }
  const checkScopeIds = allIds.filter(id => refs[id].catalogScope === 'check');
  assert.strictEqual(checkScopeIds.length, 45, `Expected 45 check-scope entries, got ${checkScopeIds.length}`);
  const unusedCheck = checkScopeIds.filter(id => !usedIds.has(id));
  assert.deepStrictEqual(unusedCheck, [], `Unused check-scope STANDARD_REFS entries found: ${unusedCheck.join(', ')}`);

  // Verify every limits[i].value references DESIGN_STD / ENV_STD (zero hardcoded numeric literals in STANDARD_REFS source)
  const modelSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'model.js'), 'utf8');
  const mStdRefsSrc = modelSrc.match(/const STANDARD_REFS = freezeDeep\(\{([\s\S]*?)\n  \}\);/);
  assert(mStdRefsSrc, 'Could not locate STANDARD_REFS definition in model.js');
  const limitValMatches = mStdRefsSrc[1].match(/value:\s*([^,}]+)/g) || [];
  assert(limitValMatches.length >= 35, `Expected >= 35 model-referenced limit values, got ${limitValMatches.length}`);
  for (const vm of limitValMatches) {
    assert(/^value:\s*(DESIGN_STD|ENV_STD|ROPE_STD)\./.test(vm), `STANDARD_REFS limit must reference model constant, not literal: "${vm}"`);
  }
  const D = eng.DESIGN_STD;
  const E = eng.ENV_STD;
  assert.strictEqual(refs.EN12927_T6.limits[0].value, D.SHEAVE_RATIO.BULL_STD);
  assert.strictEqual(refs.EN12927_T6.limits[1].value, D.SHEAVE_RATIO.RET_STD);
  assert.strictEqual(refs.EN12927_T5.limits[0].value, D.SF_CABLE.EN_MIN);
  assert.strictEqual(refs.EN12927_T5.limits[1].value, D.SF_CABLE.SPLICE_MAX);
  assert.strictEqual(refs.EN13796_1_9_1.limits[0].value, E.OT_SF_MIN);
  assert.strictEqual(refs.EN13796_1_9_1.limits[1].value, E.OT_SF_OOS_MIN);
  assert.strictEqual(refs.EN13796_1_6_2_3_A.limits[1].value, E.WIND_Q_OOS_EN);
  assert.strictEqual(refs.GB19402_3_6_6_1.limits[1].value, E.WIND_Q_OOS_GB);
  assert.strictEqual(refs.GB19402_T2.limits[0].value, E.WIND_CF_GB);
});

// 63. I18N stdRefs Full PDF-Verified Schema, Key Parity, Hygiene & Audit Correction Regressions
check('63. I18N stdRefs PDF-verified schema: 77 FA/EN parity, equations/symbols/tables/conditions, zero Persian digits/Arabic YK, preview/outside notices & audit fixes', () => {
  const refs = eng.STANDARD_REFS;
  const allIds = Object.keys(refs);
  const faRefs = eng.I18N.fa.stdRefs;
  const enRefs = eng.I18N.en.stdRefs;
  assert(faRefs && enRefs, 'Missing I18N.{fa,en}.stdRefs');
  assert.deepStrictEqual(Object.keys(faRefs).sort(), allIds.slice().sort(), 'I18N.fa.stdRefs keys must match STANDARD_REFS');
  assert.deepStrictEqual(Object.keys(enRefs).sort(), allIds.slice().sort(), 'I18N.en.stdRefs keys must match STANDARD_REFS');

  const persianDigitRe = /[\u06F0-\u06F9\u0660-\u0669]/;
  const arabicYkRe = /[\u064A\u0643]/;
  const forbiddenRe = /\b(full compliance|fully compliant|complies fully|certified compliance)\b|انطباق کامل|مطابقت کامل|پوشش کامل استاندارد/i;

  for (const lang of ['fa', 'en']) {
    const map = eng.I18N[lang].stdRefs;
    for (const id of allIds) {
      const meta = refs[id];
      const rec = map[id];
      const serialized = JSON.stringify(rec);
      assert(rec && typeof rec.title === 'string' && rec.title.length > 0, `[${lang}] Missing title for ${id}`);
      assert(!persianDigitRe.test(serialized), `[${lang}] Persian/Arabic digit found in stdRefs.${id}`);
      assert(!arabicYkRe.test(serialized), `[${lang}] Arabic Yeh/Kaf found in stdRefs.${id}`);
      assert(!forbiddenRe.test(serialized), `[${lang}] Forbidden compliance claim in stdRefs.${id}`);
      if (lang === 'en') {
        assert(!/[\u0600-\u06FF]/.test(serialized), `[en] Persian leak in stdRefs.${id}`);
      }

      if (meta.kind === 'clause' && meta.summaryStatus === 'approved') {
        assert(typeof rec.summary === 'string' && rec.summary.length > 0, `[${lang}] Approved clause ${id} must have summary`);
        assert(typeof rec.scope === 'string' && rec.scope.length > 0, `[${lang}] Approved clause ${id} must have scope`);
        assert(Array.isArray(rec.body) && rec.body.length > 0, `[${lang}] Approved clause ${id} must have body[]`);
      } else {
        assert(!rec.summary && !rec.body && !rec.equations && !rec.tables,
          `[${lang}] Non-approved or range ref ${id} (${meta.kind}/${meta.summaryStatus}) must NOT have fabricated clause content`);
      }
    }
  }

  // Verify specific PDF audit corrections are present in BOTH EN and FA
  assert(enRefs.EN12385_8_5_5.previewNote && faRefs.EN12385_8_5_5.previewNote, 'EN12385_8_5_5 must declare 11p preview boundary');
  assert(!faRefs.GB19402_4_1_2.summary.includes('چندلایه') && !JSON.stringify(faRefs.GB19402_4_1_2).includes('چندلایه'), 'GB 4.1.2 FA must NOT falsely claim multi-layer (چندلایه)');
  assert(JSON.stringify(enRefs.GB19402_3_6_4_1).includes('2 / 3') && enRefs.GB19402_3_6_4_1.tables.length === 1, 'GB 3.6.4.1 must include exact 2/3 and Table 1');
  assert(JSON.stringify(enRefs.EN12930_8_2_1).includes('0.73') && JSON.stringify(enRefs.EN12930_8_2_1).includes('0.30'), 'EN 12930 §8.2.1 must include 0.73 μ and rubber 0.30');
  assert(JSON.stringify(enRefs.EN12929_1_10_1_1).includes('30'), 'EN 12929-1 §10.1.1 must include <= 30 carriers condition');
  assert(JSON.stringify(enRefs.GB19402_3_6_3).includes('0.4') && JSON.stringify(enRefs.GB19402_3_6_3).includes('0.6') && JSON.stringify(enRefs.GB19402_3_6_3).includes('1.5'), 'GB 3.6.3 must include all 5 dynamic force cases');
  assert(JSON.stringify(enRefs.GB19402_4_2_1).includes('> 3') && JSON.stringify(enRefs.GB19402_4_2_1).includes('≥ 6'), 'GB 4.2.1 must include > 3 and >= 6 safety factors');
  assert(JSON.stringify(enRefs.GB19402_4_2_5_1).includes('800') && JSON.stringify(enRefs.GB19402_4_2_5_1).includes('10 kN/mm²'), 'GB 4.2.5.1 must include 800 outer-wire ratio & 10 kN/mm² note');
  assert(JSON.stringify(enRefs.TSG_S7005_3_2_5).includes('Annex 2') && JSON.stringify(enRefs.TSG_S7005_3_2_5).includes('0.5 m/s²'), 'TSG S7005 §3.2.5 must include Annex 2 and >= 0.5 m/s²');
  assert(enRefs.EN12930_8_1.equations[0].num === '(5)' && enRefs.GB19402_5_3_4.equations[0].num === '(3)', 'Euler equations must carry exact PDF equation numbers (5) and (3)');
});

// 64. Standard Ref Card & Appendix Formatters: Printed-Standard Markup, Multi-Limit Context (D7), Range Expansion (D5), Outside-PDF Zero Limits (D8)
check('64. Card & appendix formatters: printed-standard sheet markup, multi-limit context filtering (D7), range expansion (D5), outside-PDF zero limits (D8) & EN/FA purity', () => {
  const sEn = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  const envEn = eng.computeAllLoadScenarios(sEn, null, 'en').designEnvelope;
  const sGb = Object.assign({ stdMode: 'EN_GB' }, eng.PRESETS.urban12);
  const envGb = eng.computeAllLoadScenarios(sGb, null, 'en').designEnvelope;
  const checksByIdEn = Object.fromEntries(envEn.checks.map(c => [c.id, c]));
  const checksByIdGb = Object.fromEntries(envGb.checks.map(c => [c.id, c]));

  const extractLimitsBlock = htmlStr => {
    const m = htmlStr.match(/<ul class="std-ref-limit-list">[\s\S]*?<\/ul>/);
    return m ? m[0] : '';
  };

  // Multi-limit context filtering strictly inside active .std-ref-limits block
  const cardT6Chk01 = eng.formatStdRefCardHtml('EN12927_T6', [checksByIdEn['CHK-01'], checksByIdEn['CHK-02']], 'en', { checkId: 'CHK-01', loopMode: 'closed' });
  const cardT6Chk02 = eng.formatStdRefCardHtml('EN12927_T6', [checksByIdEn['CHK-01'], checksByIdEn['CHK-02']], 'en', { checkId: 'CHK-02', loopMode: 'closed' });
  assert(extractLimitsBlock(cardT6Chk01).includes('D_bull/d') && !extractLimitsBlock(cardT6Chk01).includes('D_ret/d'), 'CHK-01 limits block for EN12927_T6 must show D_bull/d only');
  assert(extractLimitsBlock(cardT6Chk02).includes('D_ret/d') && !extractLimitsBlock(cardT6Chk02).includes('D_bull/d'), 'CHK-02 limits block for EN12927_T6 must show D_ret/d only');
  assert(cardT6Chk01.includes('std-ref-data-table') && cardT6Chk01.includes('Fixing drum'), 'EN12927_T6 card must render full Table 6 incl. fixing drum 22');

  const card91Chk11 = eng.formatStdRefCardHtml('EN13796_1_9_1', [checksByIdEn['CHK-11'], checksByIdEn['CHK-12']], 'en', { checkId: 'CHK-11' });
  const card91Chk12 = eng.formatStdRefCardHtml('EN13796_1_9_1', [checksByIdEn['CHK-11'], checksByIdEn['CHK-12']], 'en', { checkId: 'CHK-12' });
  assert(extractLimitsBlock(card91Chk11).includes('S_ot ≥ 2') && !extractLimitsBlock(card91Chk11).includes('S_ot,oos'), 'CHK-11 limits block for EN13796_1_9_1 must show S_ot only');
  assert(extractLimitsBlock(card91Chk12).includes('S_ot,oos ≥ 1.4') && !extractLimitsBlock(card91Chk12).includes('S_ot ≥ 2'), 'CHK-12 limits block for EN13796_1_9_1 must show S_ot,oos only');

  const card821Chk04 = eng.formatStdRefCardHtml('EN12930_8_2_1', [checksByIdEn['CHK-04'], checksByIdEn['CHK-05']], 'en', { checkId: 'CHK-04' });
  const card821Chk05 = eng.formatStdRefCardHtml('EN12930_8_2_1', [checksByIdEn['CHK-04'], checksByIdEn['CHK-05']], 'en', { checkId: 'CHK-05' });
  assert(extractLimitsBlock(card821Chk04).includes('0.67') && !extractLimitsBlock(card821Chk04).includes('0.8'), 'CHK-04 limits block for EN12930_8_2_1 must show 0.67 only');
  assert(extractLimitsBlock(card821Chk05).includes('0.8') && !extractLimitsBlock(card821Chk05).includes('0.67'), 'CHK-05 limits block for EN12930_8_2_1 must show 0.8 only');
  assert(card821Chk04.includes('0.73') && card821Chk04.includes('0.30'), 'EN12930_8_2_1 printed-standard table must display 0.73 μ and rubber 0.30');

  // Printed-standard equations, symbol table & preview note checks
  const card81 = eng.formatStdRefCardHtml('EN12930_8_1', [checksByIdEn['CHK-04']], 'en', { checkId: 'CHK-04' });
  assert(card81.includes('std-ref-eq-row') && card81.includes('(5)') && card81.includes('std-ref-sym-table'), 'EN12930_8_1 must render centered equation (5) and symbol table');
  const cardPreview = eng.formatStdRefCardHtml('EN12385_8_5_5', [checksByIdEn['CHK-03']], 'en', { checkId: 'CHK-03' });
  assert(cardPreview.includes('std-ref-preview-note') && cardPreview.includes('Table 4'), 'EN12385_8_5_5 must render explicit preview PDF limitation note');

  const cardT5Open = eng.formatStdRefCardHtml('EN12927_T5', [checksByIdEn['CHK-03']], 'en', { checkId: 'CHK-03', loopMode: 'open' });
  const cardT5Closed = eng.formatStdRefCardHtml('EN12927_T5', [checksByIdEn['CHK-03']], 'en', { checkId: 'CHK-03', loopMode: 'closed' });
  assert(extractLimitsBlock(cardT5Open).includes('S_t ≥ 4.2') && !extractLimitsBlock(cardT5Open).includes('S_t,stat'), 'EN12927_T5 limits in Open Loop must omit S_t,stat splice cap');
  assert(extractLimitsBlock(cardT5Closed).includes('S_t ≥ 4.2') && extractLimitsBlock(cardT5Closed).includes('S_t,stat ≤ 20'), 'EN12927_T5 limits in Closed Loop must show both limits');

  // Outside-project-PDF refs: explicit notice & ZERO limits
  for (const oid of ['IEC_60034_1', 'EN12385_8_T4', 'EN13223', 'EN13243', 'EN1908']) {
    for (const lang of ['en', 'fa']) {
      const outCard = eng.formatStdRefCardHtml(oid, oid === 'IEC_60034_1' ? [{ id: 'CHK-10', name: 'IEC Motor' }] : [], lang, {});
      assert(outCard.includes(eng.I18N[lang].stdRefOutsideMsg), `[${lang}] ${oid} card must show outsideProjectRefs notice`);
      assert(!outCard.includes('std-ref-limits') && !outCard.includes('630'), `[${lang}] ${oid} card must NOT show any limits`);
    }
  }

  // Range GB19402_5_5_1_TO_5_5_3 expands members in card AND renders 3 separate rows in print appendix
  const rangeCardEn = eng.formatStdRefCardHtml('GB19402_5_5_1_TO_5_5_3', [checksByIdGb['CHK-08']], 'en', { checkId: 'CHK-08' });
  assert(rangeCardEn.includes('GB19402_5_5_1') && rangeCardEn.includes('GB19402_5_5_2') && rangeCardEn.includes('GB19402_5_5_3'), 'Range card must render all 3 members');
  assert(rangeCardEn.includes('0.5') && rangeCardEn.includes('15%') && rangeCardEn.includes('2.0'), 'Range card must show all 3 member rules/limits');

  const activeGbExpanded = eng.collectActiveStandardRefs(envGb.checks, { expandRanges: true });
  const gbExpandedIds = activeGbExpanded.map(e => e.refId);
  assert(!gbExpandedIds.includes('GB19402_5_5_1_TO_5_5_3'), 'Print appendix must NOT include duplicate range wrapper row');
  assert(gbExpandedIds.includes('GB19402_5_5_1') && gbExpandedIds.includes('GB19402_5_5_2') && gbExpandedIds.includes('GB19402_5_5_3'), 'Print appendix must expand GB19402_5_5_1_TO_5_5_3 into 3 independent rows');

  // Zero Persian leak in EN cards & EN print appendix across ALL 77 refs
  const forbiddenRe = /\b(full compliance|fully compliant|complies fully|certified compliance)\b|انطباق کامل|مطابقت کامل|پوشش کامل استاندارد/i;
  for (const id of Object.keys(eng.STANDARD_REFS)) {
    const htmlEn = eng.formatStdRefCardHtml(id, [{ id: 'CHK-01', name: 'Test Check' }], 'en', { isTouch: true });
    assert(!/[\u0600-\u06FF]/.test(htmlEn), `Persian leak in EN card for ${id}`);
    assert(!forbiddenRe.test(htmlEn), `Forbidden compliance claim in EN card for ${id}`);
    assert(htmlEn.includes('data-std-ref-close'), `Touch card must include close button for ${id}`);
    const htmlDesktop = eng.formatStdRefCardHtml(id, [{ id: 'CHK-01', name: 'Test Check' }], 'en', { isTouch: false });
    assert(!htmlDesktop.includes('data-std-ref-close'), `Non-touch card must NOT include close button for ${id}`);
  }
  const appEnHtml = eng.formatStdRefAppendixRowsHtml(activeGbExpanded, 'en', checksByIdGb, { loopMode: 'closed', stdMode: 'EN_GB', wheelType: 'steel' });
  assert(!/[\u0600-\u06FF]/.test(appEnHtml), 'Persian leak in EN print appendix');
  assert(!forbiddenRe.test(appEnHtml), 'Forbidden compliance claim in EN print appendix');
  assert(appEnHtml.includes('Drive sheave') && appEnHtml.includes('Return sheave'), 'Print appendix must label multi-limit entries clearly');

  const modelSrc = fs.readFileSync(path.join(REPO_ROOT, 'src', 'js', 'model.js'), 'utf8');
  assert(!/\b(I18N|document|window)\b/.test(modelSrc), 'model.js must remain pure (zero I18N/document/window)');
  assert(!/<(bdi|span|button|div|tr|td|ul|li)\b/i.test(modelSrc), 'model.js must emit zero HTML');
});

// 65. Runtime DOM: Table 4-1 .basis-refs-line Parity, Dynamic Appendix & Site-Wide Interactive .basis-ref Across All Tabs
check('65. Runtime DOM: Table 4-1 .basis-refs-line parity, dynamic appendix & site-wide .basis-ref activation across Tabs 01, 02, 03, 04, 06', () => {
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');

  // Interactive .basis-ref triggers must be active across ALL main tabs (Tab 01, Tab 02 incl. Table 2-2, Tab 03, Tab 04, Tab 06)
  assert(rt.$('tab1SummaryBody').innerHTML.includes('class="basis-ref" data-ref-id="EN12929_1_5_2"'), 'Tab 01 summary must activate .basis-ref');
  assert(rt.$('t2MatrixRef').innerHTML.includes('class="basis-ref" data-ref-id="EN12930_8_1"'), 'Tab 02 matrix header must activate .basis-ref');
  assert(rt.$('tab2ChecksBody').innerHTML.includes('class="basis-ref" data-ref-id="EN12927_T6"'), 'Table 2-2 must activate .basis-ref');
  assert(rt.$('driveSpecBody').innerHTML.includes('class="basis-ref" data-ref-id="EN12930_9_2_1"'), 'Tab 03 drive table must activate .basis-ref');
  assert(rt.$('brakeSpecBody').innerHTML.includes('class="basis-ref" data-ref-id="GB19402_5_5_2"'), 'Tab 03 brake table must activate .basis-ref');
  assert(rt.$('calcSheetBody').innerHTML.includes('class="basis-ref" data-ref-id="EN12930_8_1"'), 'Tab 06 calcSheetBody must activate .basis-ref');
  assert(rt.$('dossierChecksBody').innerHTML.includes('class="basis-ref" data-ref-id="EN12927_T6"'), 'Tab 06 dossierChecksBody must activate .basis-ref');
  assert(rt.$('dossierEnvNotesBody').innerHTML.includes('class="basis-ref" data-ref-id="EN13107_7_3_3_7"'), 'Tab 06 dossierEnvNotesBody must activate .basis-ref');

  // Table 4-1 must render <button type="button" class="basis-ref" data-ref-id="..."> inside .basis-refs-line
  const t4EnHtml = rt.$('validationTableBody').innerHTML;
  assert(t4EnHtml.includes('<button type="button" class="basis-ref" data-ref-id="EN12927_T6"'), 'Table 4-1 must render button.basis-ref');
  assert(t4EnHtml.includes('basis-input-chip'), 'Table 4-1 must preserve basis input chips (Decision 1)');

  // Extract every .basis-refs-line from Table 4-1 and compare stripped textContent byte-for-byte with c.clause
  const envChecksEn = rt.api.computeAllLoadScenarios(rt.api.validateAndReadInputs().s).designEnvelope.checks;
  const lineMatches = t4EnHtml.match(/<div class="basis-refs-line">([\s\S]*?)<\/div>/g) || [];
  assert.strictEqual(lineMatches.length, 12, 'Expected 12 .basis-refs-line blocks in Table 4-1');
  lineMatches.forEach((blk, idx) => {
    const txt = blk.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    assert.strictEqual(txt, envChecksEn[idx].clause, `Row ${envChecksEn[idx].id} .basis-refs-line text mismatch`);
  });

  // Dynamic print appendix updates: EN -> EN_GB adds GB/TSG refs & expands 5.5.1/5.5.2/5.5.3; IWRC adds EN12927_T3 & EN12385_8_5_5
  const appEn = rt.$('stdRefAppendixBody').innerHTML;
  assert(appEn.includes('data-ref-id="EN12930_7_2_2"') && !appEn.includes('data-ref-id="TSG_S7005_2_5"'), 'EN appendix must include EN12930_7_2_2 and exclude TSG');
  assert(appEn.includes('data-ref-id="IEC_60034_1"') && appEn.includes(eng.I18N.en.stdRefOutsideMsg), 'EN appendix must include IEC_60034_1 with outsideProjectRefs notice');

  rt.$('stdModeSelect').value = 'EN_GB';
  rt.$('stdModeSelect').dispatchEvent('change');
  const appGb = rt.$('stdRefAppendixBody').innerHTML;
  assert(appGb.includes('data-ref-id="TSG_S7005_2_5"') && appGb.includes('data-ref-id="GB19402_5_5_1"') && appGb.includes('data-ref-id="GB19402_5_5_2"') && appGb.includes('data-ref-id="GB19402_5_5_3"'),
    'EN_GB appendix must include TSG & expanded GB 5.5.1, 5.5.2, 5.5.3');
  assert(!appGb.includes('data-ref-id="GB19402_5_5_1_TO_5_5_3"'), 'EN_GB appendix must NOT render duplicate range row');

  // Switch to IWRC -> adds EN12927_T3, EN12385_8_5_5, GB19402_4_1_2
  rt.$('inRopeCore').value = 'IWRC';
  rt.$('inRopeCore').dispatchEvent('change');
  const appIwrc = rt.$('stdRefAppendixBody').innerHTML;
  assert(appIwrc.includes('data-ref-id="EN12927_T3"') && appIwrc.includes('data-ref-id="EN12385_8_5_5"') && appIwrc.includes('data-ref-id="GB19402_4_1_2"'),
    'EN_GB + IWRC appendix must include EN12927_T3, EN12385_8_5_5 & GB19402_4_1_2');

  // Open Loop + Sheltered -> N/A rows CHK-02 & CHK-12 still contribute their printed clause refs per 4-4
  rt.$('inRopeLoop').value = 'open';
  rt.$('inRopeLoop').dispatchEvent('change');
  rt.$('inStationWindShelter').value = 'sheltered';
  rt.$('inStationWindShelter').dispatchEvent('change');
  const appNa = rt.$('stdRefAppendixBody').innerHTML;
  assert(appNa.includes('data-ref-id="EN13796_1_6_2_3_A"'), 'Appendix must retain refs from N/A rows whose clause prints in Table 4-1 (4-4)');

  // Restore clean preset
  rt.api.applyPreset('urban12');
});

// 66. Tab 04 Simplified 7-Column Checks Layout, Primary Inputs +N, Clean Limits, Short Reasons & Scope Note Isolation
check('66. Tab 04 simplified 7-column layout: exact headers, no Util, primary inputs +N, clean limits, governing/ice tag & Tab 06 scope note', () => {
  const mTab4 = html.match(/<section id="tab-4"[\s\S]*?<\/section>/);
  const mTab6 = html.match(/<section id="tab-6"[\s\S]*?<\/section>/);
  assert(mTab4 && mTab6, 'Both #tab-4 and #tab-6 sections must exist');
  const tab4Src = mTab4[0];
  const tab6Src = mTab6[0];

  // 1) Exact 7 columns in order in #tab-4 thead; zero Utilization Ratio; zero old clutter blocks; zero std-basis-note in #tab-4 (moved to #tab-6)
  const thMatches = Array.from(tab4Src.matchAll(/<th[^>]*data-i18n="([^"]+)"[^>]*>([^<]*)<\/th>/g));
  assert.deepStrictEqual(
    thMatches.map(m => m[1]),
    ['thChkId', 'thT4Criterion', 'thT4Inputs', 'thCalcVal', 'thT4AllowLim', 'thT4Ref', 'thStatus'],
    'Tab 04 must have exact 7 column i18n keys in exact order'
  );
  assert.deepStrictEqual(
    thMatches.map(m => m[2].trim()),
    ['ID', 'Criterion', 'Inputs', 'Calculated Value', 'Allowable Limit', 'Reference', 'Status'],
    'Tab 04 hydrated EN headers must match exact 7 column titles'
  );
  assert(!tab4Src.includes('t4DesignBasisHeader'), '#tab-4 must NOT contain #t4DesignBasisHeader');
  assert(!tab4Src.includes('compliance-summary-bar'), '#tab-4 must NOT contain 4-box .compliance-summary-bar');
  assert(!tab4Src.includes('t4EnvelopeScopeNote'), '#tab-4 must NOT contain #t4EnvelopeScopeNote');
  assert(!tab4Src.includes('std-basis-note'), '#tab-4 must NOT contain .std-basis-note');
  assert(tab4Src.includes('id="t4HeaderBar"'), '#tab-4 must contain single-line #t4HeaderBar');
  assert(tab6Src.includes('class="std-basis-note"'), '#tab-6 Report must retain .std-basis-note');

  // 2) Model primary-input partitioning: 1-5 primary inputs per check (2-5 for multi-input checks), excluding stdMode
  const sDef = Object.assign({ stdMode: 'EN' }, eng.PRESETS.urban12);
  for (const cid of eng.CHECK_IDS) {
    const active = eng.getActiveBasisInputsForCheck(cid, sDef).filter(b => b.key !== 'stdMode');
    const prim = active.filter(b => b.primary);
    assert(prim.length >= 1 && prim.length <= 5, `${cid} primary inputs must be 1..5, got ${prim.length}`);
    if (active.length >= 2) {
      assert(prim.length >= 2, `${cid} with >=2 physical inputs must have >=2 primary inputs, got ${prim.length}`);
    }
  }

  // 3) Runtime DOM checks in EN & FA: no I-xx codes, no Basis label, no repeated standard names in Allowable Limit, no util bar, clean PASS rows, concise FAIL/WARN/N/A reasons & governing/ice tags
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    const bodyHtml = rt.$('validationTableBody').innerHTML;
    assert(!bodyHtml.includes('util-wrap'), `[${lang}] Tab 04 must NOT render utilization bars`);
    assert(!/\bI-\d{2}\b/.test(bodyHtml), `[${lang}] Tab 04 must NOT display I-xx input codes`);
    assert(!bodyHtml.includes('basis-meta-lbl'), `[${lang}] Tab 04 must NOT render Basis/Refs meta labels`);
    assert(bodyHtml.includes('inputs-more-btn'), `[${lang}] Tab 04 must render +N expand button for multi-input checks`);

    const rows = bodyHtml.match(/<tr data-check-id="[^"]+"[\s\S]*?<\/tr>/g) || [];
    assert.strictEqual(rows.length, 12, `[${lang}] Expected 12 check rows`);
    for (const row of rows) {
      const idM = row.match(/data-check-id="([^"]+)"/);
      const stM = row.match(/data-check-status="([^"]+)"/);
      const tds = row.match(/<td[\s\S]*?<\/td>/g) || [];
      assert.strictEqual(tds.length, 7, `[${lang}] ${idM[1]} must have exactly 7 cells`);
      // PASS rows must have ZERO short reason / extra text in Criterion cell
      if (stM[1] === 'pass') {
        assert(!tds[1].includes('chk-short-reason'), `[${lang}] PASS row ${idM[1]} must have NO extra text in Criterion`);
      }
      // Allowable Limit cell (index 4) must NOT repeat standard names or clause numbers
      const limText = tds[4].replace(/<[^>]+>/g, '');
      assert(!/\b(BS\s*EN|EN\s*12|EN\s*13|GB\s*19402|GB\s*§|TSG|IEC\s*60034|\(EN|\(GB)\b/.test(limText),
        `[${lang}] ${idM[1]} Allowable Limit must not repeat standard references: "${limText}"`);
      // Reference cell (index 5) must NOT contain input chips
      assert(!tds[5].includes('basis-input-chip'), `[${lang}] ${idM[1]} Reference cell must not contain input chips`);
    }

    // Governing load case tag on CHK-03 (n/0), plus C1/C2 when ice is enabled
    const chk03NoIce = rows.find(r => r.includes('data-check-id="CHK-03"'));
    assert(chk03NoIce.includes('chk-gov-tag') && chk03NoIce.includes('n/0') && !chk03NoIce.includes('C1') && !chk03NoIce.includes('C2'),
      `[${lang}] CHK-03 without ice must show n/0 without C1/C2`);

    rt.$('inIceEnabled').checked = true;
    rt.$('inIceEnabled').dispatchEvent('change');
    const bodyIce = rt.$('validationTableBody').innerHTML;
    const chk03Ice = (bodyIce.match(/<tr data-check-id="CHK-03"[\s\S]*?<\/tr>/) || [''])[0];
    assert(chk03Ice.includes('chk-gov-tag') && /C[12]/.test(chk03Ice),
      `[${lang}] CHK-03 with ice must show C1 or C2 in governing tag under Calculated Value`);
    rt.$('inIceEnabled').checked = false;
    rt.$('inIceEnabled').dispatchEvent('change');

    // Non-obvious WARN/FAIL reasons appear cleanly: IWRC in EN, J_rot=0 WARN, Open Loop & Sheltered N/A
    rt.$('inRopeCore').value = 'IWRC';
    rt.$('inRopeCore').dispatchEvent('change');
    rt.$('inJrot').value = '0';
    rt.$('inJrot').dispatchEvent('input');
    rt.$('inRopeLoop').value = 'open';
    rt.$('inRopeLoop').dispatchEvent('change');
    rt.$('inStationWindShelter').value = 'sheltered';
    rt.$('inStationWindShelter').dispatchEvent('change');
    const bodySpecial = rt.$('validationTableBody').innerHTML;
    assert(bodySpecial.includes('chk-reason-na'), `[${lang}] N/A rows must show concise reason`);
    assert(bodySpecial.includes('chk-reason-warn'), `[${lang}] J_rot=0 WARN must show concise reason`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(bodySpecial), 'Zero Persian leak in EN simplified Tab 04');
    }
  }
  rt.api.applyPreset('urban12');
});

// 67. Simplified 2-Row Tab 06 Report Header & Unified A4 Print Header (No Scope Subtitle / Basis Header at Top; Scope Retained in Sec 4 & Appendix)
check('67. Tab 06 Report & A4 Print headers: clean 2-row essential metadata, zero printSub/Basis header at top, scope retained in Sec 4 & Appendix', () => {
  const mPrintHead = html.match(/<div class="print-dossier-header">[\s\S]*?<\/div>\s*<!-- TIER 1/);
  const mTab6 = html.match(/<section id="tab-6"[\s\S]*?<\/section>/);
  const mApp = html.match(/<section id="stdRefAppendix"[\s\S]*?<\/section>/);
  assert(mPrintHead && mTab6 && mApp, 'Print header, #tab-6, and #stdRefAppendix must exist');
  const printHeadSrc = mPrintHead[0];
  const tab6Src = mTab6[0];

  // Zero printSub in both Tab 06 header and A4 print header; zero t6DesignBasisHeader in Tab 06
  assert(!tab6Src.includes('data-i18n="printSub"'), '#tab-6 must NOT contain printSub scope subtitle');
  assert(!tab6Src.includes('t6DesignBasisHeader'), '#tab-6 must NOT contain #t6DesignBasisHeader');
  assert(!printHeadSrc.includes('data-i18n="printSub"'), '.print-dossier-header must NOT contain printSub scope subtitle');
  assert(tab6Src.includes('class="dossier-head-row1"') && tab6Src.includes('id="btnPrintDossier"') && tab6Src.includes('id="dossierMetaBlock"'),
    '#tab-6 must have clean 2-row header with title, print button, and meta bar');
  assert(printHeadSrc.includes('class="print-head-row1"') && printHeadSrc.includes('class="print-meta-bar"'),
    '.print-dossier-header must mirror clean 2-row structure');
  // Scope note retained in Section 4 and Print Appendix
  assert(tab6Src.includes('id="dossierStdBasisNote"') && mApp[0].includes('stdRefAppendixSub'),
    'Scope disclaimer must remain in Section 4 and Print Appendix');

  // Runtime EN & FA verification: version, standard, scenario, verdict & date present in both #dossierMetaBlock and print header
  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    const dosMeta = rt.$('dossierMetaBlock').textContent;
    const pVer = rt.$('printMetaVer').textContent;
    const pStd = rt.$('printMetaStd').textContent;
    const pDate = rt.$('printMetaDate').textContent;
    assert(dosMeta.includes('v3.0.0') && dosMeta.includes('FAIL [10 / 12]'), `[${lang}] dossierMetaBlock missing version/verdict: ${dosMeta}`);
    assert(dosMeta.includes(lang === 'fa' ? 'خط شهری 12 نفره' : 'Urban 12-Pax'), `[${lang}] dossierMetaBlock missing scenario: ${dosMeta}`);
    assert(dosMeta.includes(lang === 'fa' ? 'اروپایی' : 'BS EN'), `[${lang}] dossierMetaBlock missing standard mode: ${dosMeta}`);
    assert(pVer.includes('v3.0.0'), `[${lang}] printMetaVer missing version: ${pVer}`);
    assert(pStd.includes('BS EN') && pStd.includes(lang === 'fa' ? 'خط شهری 12 نفره' : 'Urban 12-Pax') && pStd.includes('FAIL [10 / 12]'),
      `[${lang}] printMetaStd must contain standard, scenario & verdict: ${pStd}`);
    assert(pDate.length >= 6, `[${lang}] printMetaDate missing: ${pDate}`);
    if (lang === 'en') {
      assert(!/[\u0600-\u06FF]/.test(dosMeta + pVer + pStd + pDate), 'Zero Persian leak in EN Report/Print headers');
    }
  }
  rt.api.applyPreset('urban12');
});

// 68. Simplified Tab 02 Rope Specifications: Clean Header/Badge/Catalog, No Clutter, Real Alerts & Ice q_eff Kept, Provenance in Report
check('68. Tab 02 simplified Rope Specifications: concise group title & 6×36 · 1960 MPa badge, clean catalog options, no provenance clutter, alerts/q_eff & Report provenance preserved', () => {
  const mTab2 = html.match(/<section id="tab-2"[\s\S]*?<\/section>\s*<!-- ={10,}/);
  assert(mTab2, '#tab-2 section must exist');
  const tab2Src = mTab2[0];

  assert(!tab2Src.includes('data-i18n="refBox2"'), '#tab-2 must NOT render redundant refBox2 badge');
  assert(!tab2Src.includes('id="ropeStdRef"'), '#tab-2 must NOT render long #ropeStdRef text');
  assert(!tab2Src.includes('id="hintRopeProvenance"'), '#tab-2 must NOT render #hintRopeProvenance paragraph');
  assert(!/\[Prov\. Ref\]|\[T9 Ref\]|\[Formula\]|\[Prov\. Formula\]/.test(tab2Src), '#tab-2 catalog options must NOT show [Prov. Ref]/[T9 Ref]/[Formula] tags');
  assert(tab2Src.includes('id="ropeClassBadge"') && tab2Src.includes('6×36 · 1960 MPa'), '#tab-2 must show concise 6×36 · 1960 MPa badge');
  assert(tab2Src.includes('data-i18n="grp2Rope">Rope Specifications<'), '#tab-2 hydrated EN group title must be Rope Specifications');
  assert(tab2Src.includes('data-i18n="lblRopePreset">Reference Catalog<'), '#tab-2 hydrated EN catalog label must be Reference Catalog');
  assert(tab2Src.includes('id="inRopeCore"') && tab2Src.includes('id="inRopeD"') && tab2Src.includes('id="inMBL"') && tab2Src.includes('id="inRopeQ"') && tab2Src.includes('id="inRopeLoop"') && tab2Src.includes('id="hintRopeQEff"'),
    '#tab-2 must retain core, diameter, MBL, unit mass, ice q_eff hint & loop arrangement');
  assert(tab2Src.includes('data-i18n="grp2Sheave"') && tab2Src.includes('data-i18n="grp2Fric"'),
    'Tab 02 Sheaves & Friction groups must remain unchanged');

  assert.strictEqual(eng.I18N.fa.grp2Rope, 'مشخصات کابل');
  assert.strictEqual(eng.I18N.en.grp2Rope, 'Rope Specifications');
  assert.strictEqual(eng.I18N.fa.lblRopePreset, 'کاتالوگ مرجع');
  assert.strictEqual(eng.I18N.en.lblRopePreset, 'Reference Catalog');

  // Table 2-2: Utilization Ratio column completely removed (exact 5 remaining columns, zero .util-wrap)
  const mT2Checks = html.match(/<section class="sheet-box" id="tab2ChecksBox">[\s\S]*?<\/section>/);
  assert(mT2Checks, '#tab2ChecksBox must exist');
  const t2Ths = Array.from(mT2Checks[0].matchAll(/<th[^>]*data-i18n="([^"]+)"[^>]*>/g)).map(m => m[1]);
  assert.deepStrictEqual(t2Ths, ['thCheckName', 'thCalcVal', 'thAllowLim', 'thRef', 'thStatus'],
    'Table 2-2 must have exact 5 columns without thUtil');
  assert(!mT2Checks[0].includes('thUtil') && !mT2Checks[0].includes('Utilization Ratio'),
    'Table 2-2 must NOT include Utilization Ratio header');

  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');
    const t2Body = rt.$('tab2ChecksBody').innerHTML;
    assert(!t2Body.includes('util-wrap') && !t2Body.includes('util-bar'), `[${lang}] Table 2-2 must NOT render utilization bars or percentages`);
    const rows = t2Body.match(/<tr>[\s\S]*?<\/tr>/g) || [];
    assert.strictEqual(rows.length, 6, `[${lang}] Table 2-2 must render 6 rope/sheave/Euler checks`);
    for (const row of rows) {
      const tds = row.match(/<td[\s\S]*?<\/td>/g) || [];
      assert.strictEqual(tds.length, 5, `[${lang}] Each Table 2-2 row must have exactly 5 cells`);
    }
    assert(t2Body.includes('BS EN 12927 Table 6') && t2Body.includes('badge-rect pass') && t2Body.includes('badge-rect fail'),
      `[${lang}] Table 2-2 must preserve calculated values, limits, standard refs & PASS/FAIL badges`);
  }
  // Invalid state colspan matches 5 columns
  rt.$('inV').value = '999';
  rt.$('inV').dispatchEvent('input');
  assert(rt.$('tab2ChecksBody').innerHTML.includes('colspan="5"'), 'Table 2-2 invalid row must span 5 columns');
  rt.api.applyPreset('urban12');
});

// 69. Main-Tab Formula Simplification: 3-Col Table 1-1 & 3-1, Clean Table 3-2, Concise Tab 04 Check Symbols, Conditional q_eff & v_peak, Report Full MathML Preserved
check('69. Main-tab displayed formula removal: 3-col Tables 1-1 & 3-1, clean Table 3-2, brief IEC assumption note, concise Tab 04 check symbols & full Report MathML preserved', () => {
  // Template header check: Table 1-1 & Table 3-1 must have 3 columns without thSymbol
  const mT1 = html.match(/<table class="data-table">(?:(?!<table\b)[\s\S])*?<tbody id="tab1SummaryBody"><\/tbody>/);
  const mT3Drive = html.match(/<table class="data-table">(?:(?!<table\b)[\s\S])*?<tbody id="driveSpecBody"><\/tbody>/);
  assert(mT1 && mT3Drive, 'Table 1-1 and Table 3-1 must exist in template');
  const t1Ths = Array.from(mT1[0].matchAll(/<th[^>]*data-i18n="([^"]+)"[^>]*>/g)).map(m => m[1]);
  const t3Ths = Array.from(mT3Drive[0].matchAll(/<th[^>]*data-i18n="([^"]+)"[^>]*>/g)).map(m => m[1]);
  assert.deepStrictEqual(t1Ths, ['thParam', 'thValue', 'thRef'], 'Table 1-1 must have exact 3 columns without thSymbol');
  assert.deepStrictEqual(t3Ths, ['thParam', 'thValue', 'thRef'], 'Table 3-1 must have exact 3 columns without thSymbol');

  const rt = createDashboardRuntime();
  for (const lang of ['en', 'fa']) {
    rt.api.applyLanguage(lang);
    rt.api.applyPreset('urban12');

    const t1Html = rt.$('tab1SummaryBody').innerHTML;
    const t3DriveHtml = rt.$('driveSpecBody').innerHTML;
    const t3BrakeHtml = rt.$('brakeSpecBody').innerHTML;
    const t4Html = rt.$('validationTableBody').innerHTML;
    const t6CalcHtml = rt.$('calcSheetBody').innerHTML;
    const t6EnvHtml = rt.$('dossierEnvNotesBody').innerHTML;

    // Zero <math> or .formula-cell on main tabs 01, 03, 04
    assert(!t1Html.includes('<math') && !t1Html.includes('formula-cell'), `[${lang}] Table 1-1 must have no <math> or .formula-cell`);
    assert(!t3DriveHtml.includes('<math') && !t3DriveHtml.includes('formula-cell'), `[${lang}] Table 3-1 must have no <math> or .formula-cell`);
    assert(!t3BrakeHtml.includes('<math') && !t3BrakeHtml.includes('formula-cell'), `[${lang}] Table 3-2 must have no <math> or .formula-cell`);

    // Exact 3 cells per row in Table 1-1 & Table 3-1
    for (const [tblName, tblHtml] of [['Table 1-1', t1Html], ['Table 3-1', t3DriveHtml]]) {
      const trs = tblHtml.match(/<tr[\s\S]*?<\/tr>/g) || [];
      assert.strictEqual(trs.length, 6, `[${lang}] ${tblName} must have 6 rows`);
      for (const tr of trs) {
        const tds = tr.match(/<td[\s\S]*?<\/td>/g) || [];
        assert.strictEqual(tds.length, 3, `[${lang}] Every ${tblName} row must have 3 cells`);
      }
    }

    // Table 3-2 removes unnecessary equations (T_apply = M_stat + M_dyn, S_b·M_stat, T_bull/GR, gearbox formula)
    assert(!t3BrakeHtml.includes('= <i>M</i><sub>stat</sub> + <i>M</i><sub>dyn</sub>') && !t3BrakeHtml.includes('S_b·M_stat') && !t3BrakeHtml.includes('T_bull/GR') && !t3BrakeHtml.includes('T_HS ='),
      `[${lang}] Table 3-2 must NOT render redundant brake/gearbox equations`);
    assert(t3BrakeHtml.includes('<i>T</i><sub>apply</sub>') && t3BrakeHtml.includes('<i>S</i><sub>b</sub>'),
      `[${lang}] Table 3-2 must keep concise parameter symbols`);

    // IEC motor row keeps brief Ks & P_peak/1.6 design-assumption note
    const driveRows = t3DriveHtml.match(/<tr[\s\S]*?<\/tr>/g) || [];
    const iecRow = driveRows[3] || '';
    assert(iecRow.includes('IEC 60034-1') && iecRow.includes('<i>K</i><sub>s</sub>') && iecRow.includes('<i>P</i><sub>peak</sub>') && iecRow.includes('/1.6'),
      `[${lang}] Table 3-1 IEC row must keep brief Ks & P_peak/1.6 note: ${iecRow}`);
    assert(iecRow.includes(lang === 'fa' ? 'فرض طراحی' : 'design assumption'),
      `[${lang}] Table 3-1 IEC row must label Ks & P_peak/1.6 as design assumption`);

    // Tab 04 check titles have concise symbols (no equation = expressions) and retain 7 columns
    const chkRows = t4Html.match(/<tr[\s\S]*?<\/tr>/g) || [];
    assert.strictEqual(chkRows.length, 12, `[${lang}] Tab 04 must render 12 check rows`);
    for (const tr of chkRows) {
      const tds = tr.match(/<td[\s\S]*?<\/td>/g) || [];
      assert.strictEqual(tds.length, 7, `[${lang}] Tab 04 must retain exact 7-column structure`);
      const nameCell = tds[1] || '';
      const strongM = nameCell.match(/<strong>([\s\S]*?)<\/strong>/);
      assert(strongM, `[${lang}] Tab 04 criterion cell must have <strong> title`);
      const titlePlain = strongM[1].replace(/<[^>]+>/g, '');
      assert(!titlePlain.includes('=') && !titlePlain.includes('MBL') && !titlePlain.includes('M_rest'),
        `[${lang}] Tab 04 check title must not contain formula equations: "${titlePlain}"`);
    }
    assert(t4Html.includes('(<i>S</i><sub>t</sub>)') || t4Html.includes('(<span class="sym"><i>S</i><sub>t</sub></span>)'),
      `[${lang}] CHK-03 title must show concise symbol (S_t)`);
    assert(t4Html.includes('(<i>S</i><sub>ot</sub>)') || t4Html.includes('(<span class="sym"><i>S</i><sub>ot</sub></span>)'),
      `[${lang}] CHK-11 title must show concise symbol (S_ot)`);

    // Report Tab 06 preserves full MathML equations & design assumptions
    const calcMathCount = (t6CalcHtml.match(/<math\b/g) || []).length;
    assert(calcMathCount >= 8, `[${lang}] Tab 06 Report #calcSheetBody must retain full MathML equations, got ${calcMathCount}`);
    assert(t6EnvHtml.includes('K_s') && t6EnvHtml.includes('S_b') && t6EnvHtml.includes('1.6'),
      `[${lang}] Tab 06 Report Section 4 must retain full design assumptions`);

    // Ice OFF -> q_eff hidden; Ice ON -> q_eff shown
    assert(rt.$('hintRopeQEff').classList.contains('hidden'), `[${lang}] q_eff hint must stay hidden when Ice OFF`);
    rt.$('inIceEnabled').checked = true;
    rt.$('inIceEnabled').dispatchEvent('change');
    assert(!rt.$('hintRopeQEff').classList.contains('hidden') && rt.$('hintRopeQEff').innerHTML.includes('<i>q</i><sub>eff</sub>'),
      `[${lang}] q_eff hint must show when Ice ON`);
    rt.$('inIceEnabled').checked = false;
    rt.$('inIceEnabled').dispatchEvent('change');
  }

  // Invalid state colspan matches 3 columns for Table 1-1 & Table 3-1, 4 for Table 3-2
  rt.$('inV').value = '999';
  rt.$('inV').dispatchEvent('input');
  assert(rt.$('tab1SummaryBody').innerHTML.includes('colspan="3"'), 'Table 1-1 invalid row must span 3 columns');
  assert(rt.$('driveSpecBody').innerHTML.includes('colspan="3"'), 'Table 3-1 invalid row must span 3 columns');
  assert(rt.$('brakeSpecBody').innerHTML.includes('colspan="4"'), 'Table 3-2 invalid row must span 4 columns');
  rt.api.applyPreset('urban12');
});

// 70. Inputs Consolidation & Pure Outputs Tab: 2-Col Tab 01 Layout, Zero Inputs in Tab 03, Rope Inputs Retained in Tab 02, Error Badges on Tab 01
check('70. Tab 03 inputs moved to balanced 2-col Tab 01, Tab 03 pure outputs (zero controls), Rope inputs kept in Tab 02 & input badges routed to Tab 01', () => {
  const mTab1 = html.match(/<section id="tab-1"[\s\S]*?<\/section>\s*<!-- ={10,}/);
  const mTab2 = html.match(/<section id="tab-2"[\s\S]*?<\/section>\s*<!-- ={10,}/);
  const mTab3 = html.match(/<section id="tab-3"[\s\S]*?<\/section>\s*<!-- ={10,}/);
  assert(mTab1 && mTab2 && mTab3, '#tab-1, #tab-2, and #tab-3 sections must exist');
  const tab1Src = mTab1[0];
  const tab2Src = mTab2[0];
  const tab3Src = mTab3[0];

  // Tab 01 structure: balanced 2-column grid + full-width elevation preview & summary below
  const mCol1 = tab1Src.match(/<section class="sheet-box inputs-col-box" id="tab1Col1Box">[\s\S]*?<\/section>/);
  const mCol2 = tab1Src.match(/<section class="sheet-box inputs-col-box" id="tab1Col2Box">[\s\S]*?<\/section>/);
  assert(mCol1 && mCol2, 'Tab 01 must contain #tab1Col1Box and #tab1Col2Box inside .inputs-grid-2');
  assert(tab1Src.includes('class="inputs-grid-2"'), 'Tab 01 must use .inputs-grid-2 two-column layout');
  for (const id of ['inL', 'inH', 'inAlpha', 'inV', 'inCap', 'inEmptyMass', 'inPaxMass', 'inLoadMode', 'inPaxUp', 'inPaxDown', 'inNmotor', 'inEta', 'inKs', 'inJrot', 'inJrotAccountedElsewhere']) {
    assert(mCol1[0].includes(`id="${id}"`), `Tab 01 Column 1 must contain #${id}`);
  }
  for (const id of ['inAstart', 'inAbServ', 'inAbEmerg', 'inSb', 'inWindArea', 'inWindQ', 'inTrackGauge', 'inWindHeight', 'inStationWindShelter', 'inIceEnabled', 'inSnowEnabled', 'inRoofArea', 'envComboStatus']) {
    assert(mCol2[0].includes(`id="${id}"`), `Tab 01 Column 2 must contain #${id}`);
  }
  const gridCloseIdx = tab1Src.indexOf('id="tab1Col2Box"');
  const elevIdx = tab1Src.indexOf('id="tab1ElevBox"');
  const sumIdx = tab1Src.indexOf('id="tab1SummaryBox"');
  assert(elevIdx > gridCloseIdx && sumIdx > gridCloseIdx, 'Elevation preview & summary table must appear below both columns in Tab 01');

  // Tab 02 retains all Rope & Sheaves inputs
  for (const id of ['inRopeCore', 'inRopeCatalog', 'inRopeD', 'inMBL', 'inRopeQ', 'inRopeLoop', 'inDbull', 'inDret', 'inWrap', 'inT0', 'inMu', 'inWheelType', 'inFr', 'inFroller', 'inSheaveBearing']) {
    assert(tab2Src.includes(`id="${id}"`), `Tab 02 must retain #${id}`);
  }

  // Tab 03 is strictly pure outputs: zero inputs/selects/textareas/aside, keeps all 4 output blocks
  assert(!/<input\b|<select\b|<textarea\b|<aside\b/i.test(tab3Src), 'Tab 03 Outputs must contain ZERO input, select, textarea, or aside elements');
  for (const id of ['driveSpecBody', 'brakeSpecBody', 'tab3ScenarioBox', 'tab3ChartBox', 'powerChart']) {
    assert(tab3Src.includes(`id="${id}"`), `Tab 03 Outputs must keep #${id}`);
  }

  // Badge routing: moved fields (inJrot, inAstart, inAbServ, inAbEmerg) report alerts & hard errors on navTab1Count, never navTab3Count
  const rt = createDashboardRuntime();
  rt.api.applyLanguage('en');
  rt.api.applyPreset('urban12');
  rt.$('inJrot').value = '0';
  rt.$('inJrot').dispatchEvent('input');
  assert.strictEqual(rt.$('navTab1Count').textContent, '1', 'J_rot = 0 warning must increment Tab 01 badge');
  assert(rt.$('navTab1Count').classList.contains('warn'), 'J_rot = 0 warning must style Tab 01 badge as warn');
  assert(rt.$('navTab3Count').classList.contains('hidden'), 'Tab 03 badge must stay hidden on J_rot = 0');

  // Brake order error (abServ > abEmerg) routes hard input error badge to Tab 01
  rt.api.applyPreset('urban12');
  rt.$('inAbServ').value = '1.20';
  rt.$('inAbServ').dispatchEvent('input');
  assert.strictEqual(rt.$('navTab1Count').textContent, '1', 'abServ > abEmerg error must increment Tab 01 badge');
  assert(rt.$('navTab1Count').classList.contains('fail'), 'abServ > abEmerg error must style Tab 01 badge as fail');
  assert(rt.$('navTab3Count').classList.contains('hidden'), 'Tab 03 badge must stay hidden on brake order error');

  // Bilingual column headers check
  for (const lang of ['en', 'fa']) {
    assert(eng.I18N[lang].box1Col1Title && eng.I18N[lang].box1Col2Title, `I18N[${lang}] must define Tab 01 column titles`);
  }
  rt.api.applyPreset('urban12');
});

console.log(`\nALL ${passed} INDEPENDENT ANALYTICAL, STANDARDS & UI VERIFICATION SUITES PASSED!`);
