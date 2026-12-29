  const INPUT_NUMERIC_SPECS = [
    { id: 'inL', key: 'L', min: 20, max: DESIGN_STD.SLIDER_MAX.L, step: 0.01 },
    { id: 'inH', key: 'H', min: 1, max: DESIGN_STD.SLIDER_MAX.H, step: 0.01 },
    { id: 'inCap', key: 'cap', min: 1, max: DESIGN_STD.CAP_MAX, step: 1, integer: true },
    { id: 'inEmptyMass', key: 'emptyMass', min: 500, max: 20000, step: 1 },
    { id: 'inV', key: 'v', min: 0.5, max: DESIGN_STD.SLIDER_MAX.V, step: 0.01 },
    { id: 'inRopeD', key: 'd', min: ROPE_STD.D_MIN, max: ROPE_STD.D_MAX, step: 0.1 },
    { id: 'inMBL', key: 'mbl', min: 40, max: 3000, step: 0.1 },
    { id: 'inRopeQ', key: 'q', min: 0.2, max: 15, step: 0.01 },
    { id: 'inDbull', key: 'Dbull', min: 400, max: 6000, step: 1 },
    { id: 'inDret', key: 'Dret', min: 400, max: 6000, step: 1 },
    { id: 'inT0', key: 'T0', min: 0, max: DESIGN_STD.T0_OPT.MAX_KN, step: 0.1 },
    { id: 'inMu', key: 'mu', min: 0.05, max: 0.45, step: 0.01 },
    { id: 'inEta', key: 'eta', min: 0.60, max: 0.98, step: 0.01 },
    { id: 'inKs', key: 'Ks', min: 1.0, max: 1.6, step: 0.01 },
    { id: 'inSb', key: 'Sb', min: 1.2, max: 2.5, step: 0.01 },
    { id: 'inAstart', key: 'aStart', min: 0.05, max: 1.0, step: 0.01 },
    { id: 'inAbServ', key: 'abServ', min: 0.2, max: 1.8, step: 0.01 },
    { id: 'inAbEmerg', key: 'abEmerg', min: 0.3, max: 2.5, step: 0.01 },
    { id: 'inFr', key: 'fr', min: 0, max: 0.05, step: 0.001 },
    { id: 'inFroller', key: 'froller', min: 0, max: 0.08, step: 0.001 },
    { id: 'inWindArea', key: 'windArea', min: ENV_STD.WIND_AREA_MIN, max: 40, step: 0.01 },
    { id: 'inWindQ', key: 'windQ', min: ENV_STD.WIND_Q_MIN, max: 1.0, step: 0.01 },
    { id: 'inTrackGauge', key: 'trackGauge', min: 0.60, max: 2.50, step: 0.001 },
    { id: 'inWindHeight', key: 'windHeight', min: 0.50, max: 5.00, step: 0.01 },
    { id: 'inRoofArea', key: 'roofArea', min: 1.0, max: 60.0, step: 0.1 },
    { id: 'inJrot', key: 'Jrot', min: 0, max: 20000, step: 1 }
  ];

  const INPUT_NUMERIC_SPEC_BY_KEY = {};
  INPUT_NUMERIC_SPECS.forEach(sp => { INPUT_NUMERIC_SPEC_BY_KEY[sp.key] = sp; });

  const SELECT_OPTION_SPECS = {
    stdMode: { id: 'stdModeSelect', values: ['EN', 'EN_GB'], numeric: false },
    paxMass: { id: 'inPaxMass', values: [75, 80], numeric: true },
    loadMode: { id: 'inLoadMode', values: ['asym', 'sym', 'custom'], numeric: false },
    ropeCore: { id: 'inRopeCore', values: ['FC', 'IWRC'], numeric: false },
    ropeLoop: { id: 'inRopeLoop', values: ['closed', 'open'], numeric: false },
    wrap: { id: 'inWrap', values: [180, 210, 270, 360, 540], numeric: true },
    Nmotor: { id: 'inNmotor', values: [980, 1480, 2950], numeric: true },
    wheelType: { id: 'inWheelType', values: ['steel', 'pneumatic'], numeric: false },
    sheaveBearing: { id: 'inSheaveBearing', values: ['roller', 'journal'], numeric: false },
    stationWindShelter: { id: 'inStationWindShelter', values: ['unsheltered', 'sheltered'], numeric: false }
  };

  function parseRawStrictNumber(rawVal) {
    const raw = String(rawVal === null || rawVal === undefined ? '' : rawVal).trim();
    if (raw === '') return { ok: false, reason: 'empty', val: NaN };
    const val = Number(raw);
    if (!Number.isFinite(val)) return { ok: false, reason: 'nan', val: NaN };
    return { ok: true, reason: null, val };
  }

  // Exact base-10 decimal step alignment matching HTML5 numeric min/step stepMismatch
  function isStepAligned(val, min, step) {
    if (!Number.isFinite(val) || !Number.isFinite(min) || !Number.isFinite(step) || step <= 0) return false;
    const stepStr = String(step);
    const dotIdx = stepStr.indexOf('.');
    const decPlaces = dotIdx >= 0 ? (stepStr.length - dotIdx - 1) : 0;
    const scale = Math.pow(10, decPlaces);
    const scaledStep = Math.round(step * scale);
    const scaledDiff = (val - min) * scale;
    const nearest = Math.round(scaledDiff);
    if (Math.abs(scaledDiff - nearest) > 1e-9 * Math.max(1, Math.abs(nearest))) return false;
    return (Math.abs(nearest) % scaledStep) === 0;
  }

  function isValidNumericForSpecKey(key, val) {
    const sp = INPUT_NUMERIC_SPEC_BY_KEY[key];
    if (!sp || typeof val !== 'number' || !Number.isFinite(val)) return false;
    if (val < 0 || val < sp.min || val > sp.max) return false;
    if (sp.integer && !Number.isInteger(val)) return false;
    if (sp.step && !isStepAligned(val, sp.min, sp.step)) return false;
    return true;
  }

  // Pure single-source geometry sync between (L, H) and slope angle alpha (F-24)
  function computeSyncedAlphaFromLH(L, H) {
    if (!Number.isFinite(L) || !Number.isFinite(H) || L <= 0 || H <= 0 || H >= L) return null;
    const exactDeg = Math.asin(H / L) * 180 / Math.PI;
    return {
      exactDeg,
      roundedDeg: Number(exactDeg.toFixed(2)),
      displayStr: exactDeg.toFixed(2)
    };
  }

  function computeSyncedHFromAlpha(L, alphaDeg) {
    const ab = DESIGN_STD.ANGLE_BOUNDS;
    const hSpec = INPUT_NUMERIC_SPEC_BY_KEY.H;
    if (!Number.isFinite(L) || !Number.isFinite(alphaDeg) || L <= 0 || alphaDeg < ab.MIN_DEG || alphaDeg > ab.MAX_DEG) {
      return null;
    }
    const step = hSpec.step;
    const invStep = Math.round(1 / step);
    const rawH = L * Math.sin(alphaDeg * Math.PI / 180);
    const H = Math.round(rawH * invStep) / invStep;
    const inRange = H >= hSpec.min && H <= hSpec.max && H < L;
    const alphaActualDeg = (H > 0 && H < L) ? (Math.asin(H / L) * 180 / Math.PI) : NaN;
    const alphaRoundedDeg = Number.isFinite(alphaActualDeg) ? Number(alphaActualDeg.toFixed(2)) : NaN;
    const roundedDivergenceDeg = Number.isFinite(alphaActualDeg) ? Math.abs(alphaActualDeg - alphaDeg) : NaN;
    return {
      H,
      hDisplayStr: Number.isInteger(H) ? String(H) : Number(H.toFixed(2)).toString(),
      inRange,
      alphaActualDeg,
      alphaRoundedDeg,
      alphaDisplayStr: Number.isFinite(alphaActualDeg) ? alphaActualDeg.toFixed(2) : '',
      roundedDivergenceDeg
    };
  }

  // Pure input validation model: accepts plain values & HTML-validity booleans (ZERO DOM, ZERO language)
  function validateInputsModel(raw, owners) {
    const issues = [];
    const invalidIds = new Set();
    const specs = INPUT_NUMERIC_SPECS.slice();
    const selMap = (raw && raw.selects) || {};
    const numMap = (raw && raw.numbers) || {};
    const htmlValidMap = (raw && raw.htmlValid) || {};
    const own = owners || { paxUpCap: 'inPaxUp', paxDownCap: 'inPaxDown' };

    const readSelect = key => {
      const sp = SELECT_OPTION_SPECS[key];
      const rawStr = selMap[key] !== undefined && selMap[key] !== null ? String(selMap[key]) : '';
      if (sp.numeric) {
        const num = rawStr.trim() === '' ? NaN : Number(rawStr);
        if (!Number.isFinite(num) || !sp.values.includes(num)) {
          invalidIds.add(sp.id);
          issues.push({ code: 'invalidSelect', fieldId: sp.id, fieldKey: key, allowed: sp.values });
          return NaN;
        }
        return num;
      }
      if (!sp.values.includes(rawStr)) {
        invalidIds.add(sp.id);
        issues.push({ code: 'invalidSelect', fieldId: sp.id, fieldKey: key, allowed: sp.values });
        return rawStr;
      }
      return rawStr;
    };

    const stdMode = readSelect('stdMode');
    const paxMass = readSelect('paxMass');
    const loadMode = readSelect('loadMode');
    const ropeCore = readSelect('ropeCore');
    const ropeLoop = readSelect('ropeLoop');
    const wrap = readSelect('wrap');
    const Nmotor = readSelect('Nmotor');
    const wheelType = readSelect('wheelType');
    const sheaveBearing = readSelect('sheaveBearing');
    const stationWindShelter = readSelect('stationWindShelter');

    if (loadMode === 'custom') {
      specs.push(
        { id: 'inPaxUp', key: 'paxUp', min: 0, max: DESIGN_STD.CAP_MAX, integer: true, skipHtmlValidity: true },
        { id: 'inPaxDown', key: 'paxDown', min: 0, max: DESIGN_STD.CAP_MAX, integer: true, skipHtmlValidity: true }
      );
    }

    const iceEnabled = !!(raw && raw.iceEnabled);
    const snowEnabled = !!(raw && raw.snowEnabled);
    const rawJrotElsewhere = !!(raw && raw.jrotAccountedElsewhere);
    const s = { stdMode, paxMass, loadMode, ropeCore, ropeLoop, iceEnabled, snowEnabled, jrotAccountedElsewhere: rawJrotElsewhere, wrap, Nmotor, wheelType, sheaveBearing, stationWindShelter };

    for (const sp of specs) {
      if (sp.key === 'T0' && ropeLoop === 'open') { s.T0 = 0; continue; }
      if (sp.key === 'Dret' && ropeLoop === 'open') { s.Dret = null; continue; }
      if (sp.key === 'roofArea' && !snowEnabled) {
        const rawRoof = parseRawStrictNumber(numMap[sp.id]);
        s.roofArea = (rawRoof.ok && isValidNumericForSpecKey('roofArea', rawRoof.val))
          ? rawRoof.val
          : DESIGN_STD.GEOM_DEFAULTS.ROOF_AREA_M2;
        continue;
      }
      const parsed = parseRawStrictNumber(numMap[sp.id]);
      if (!parsed.ok) {
        invalidIds.add(sp.id);
        issues.push({ code: 'emptyOrInvalid', fieldId: sp.id, fieldKey: sp.key });
        s[sp.key] = NaN;
        continue;
      }
      if (parsed.val < 0) {
        invalidIds.add(sp.id);
        issues.push({ code: 'negative', fieldId: sp.id, fieldKey: sp.key });
      } else if (parsed.val < sp.min || parsed.val > sp.max) {
        invalidIds.add(sp.id);
        issues.push({ code: 'outOfRange', fieldId: sp.id, fieldKey: sp.key, min: sp.min, max: sp.max });
      } else if (sp.integer && !Number.isInteger(parsed.val)) {
        invalidIds.add(sp.id);
        issues.push({ code: 'notInteger', fieldId: sp.id, fieldKey: sp.key });
      } else if (!sp.skipHtmlValidity && htmlValidMap[sp.id] === false) {
        invalidIds.add(sp.id);
        issues.push({ code: 'htmlValidity', fieldId: sp.id, fieldKey: sp.key });
      }
      s[sp.key] = sp.integer ? Math.round(parsed.val) : parsed.val;
    }

    s.jrotAccountedElsewhere = (Number.isFinite(s.Jrot) && s.Jrot <= 1e-12) ? rawJrotElsewhere : false;

    if (!invalidIds.has('inAbServ') && !invalidIds.has('inAbEmerg')
      && Number.isFinite(s.abServ) && Number.isFinite(s.abEmerg)
      && s.abServ > s.abEmerg + 1e-12) {
      invalidIds.add('inAbServ');
      invalidIds.add('inAbEmerg');
      const owner = (own && own.brakeOrder) || 'inAbServ';
      issues.push({ code: 'brakeDecelOrder', fieldId: owner, abServ: s.abServ, abEmerg: s.abEmerg, inline: true });
    }

    if (Number.isFinite(s.L) && Number.isFinite(s.H) && s.L > 0 && s.H > 0 && s.H >= s.L) {
      invalidIds.add('inH');
      invalidIds.add('inL');
      issues.push({ code: 'geomHgeL', fieldId: 'inH', H: s.H, L: s.L });
    }

    const lhInvalid = invalidIds.has('inL') || invalidIds.has('inH');
    const alphaParsed = parseRawStrictNumber(raw ? raw.alpha : '');
    const ab = DESIGN_STD.ANGLE_BOUNDS;
    if (lhInvalid) {
      if (!alphaParsed.ok) invalidIds.add('inAlpha');
    } else if (!alphaParsed.ok || alphaParsed.val < ab.MIN_DEG || alphaParsed.val > ab.MAX_DEG) {
      invalidIds.add('inAlpha');
      issues.push({ code: 'alphaOutOfRange', fieldId: 'inAlpha', min: ab.MIN_DEG, max: ab.MAX_DEG });
    } else if (raw && raw.alphaHtmlValid === false) {
      invalidIds.add('inAlpha');
      issues.push({ code: 'alphaStep', fieldId: 'inAlpha', step: ab.STEP_DEG });
    }

    if (loadMode === 'custom' && !invalidIds.has('inCap') && Number.isFinite(s.cap)) {
      if (!invalidIds.has('inPaxUp') && Number.isFinite(s.paxUp) && s.paxUp > s.cap) {
        const owner = own.paxUpCap;
        invalidIds.add(owner);
        issues.push({ code: 'paxExceedsCap', fieldId: owner, carNum: 1, pax: s.paxUp, cap: s.cap, inline: true });
      }
      if (!invalidIds.has('inPaxDown') && Number.isFinite(s.paxDown) && s.paxDown > s.cap) {
        const owner = own.paxDownCap;
        invalidIds.add(owner);
        issues.push({ code: 'paxExceedsCap', fieldId: owner, carNum: 2, pax: s.paxDown, cap: s.cap, inline: true });
      }
    }

    if (loadMode === 'asym') {
      s.paxUp = s.cap;
      s.paxDown = 0;
    } else if (loadMode === 'sym') {
      s.paxUp = s.cap;
      s.paxDown = s.cap;
    }

    const mirrorMap = { inL: 'qdL', inH: 'qdH', inV: 'qdV', inT0: 'qdT0' };
    Object.keys(mirrorMap).forEach(srcKey => {
      if (invalidIds.has(srcKey)) invalidIds.add(mirrorMap[srcKey]);
    });

    return { valid: issues.length === 0, issues, invalidIds: Array.from(invalidIds), s };
  }

  // Pure JSON config schema & domain validator (ZERO DOM, ZERO language)
  function validateConfigDataModel(parsed, defaultStdMode) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, kind: 'malformed', issues: [{ code: 'malformed' }], warnings: [], normalized: null };
    }

    const ALLOWED_TOP_KEYS = new Set([
      'inputs', 'preset', 'ropeCore', 'ropeCatalog', 'customPaxUp', 'customPaxDown', 'timestamp', 'projectNote'
    ]);
    const ALLOWED_PRESETS = new Set(['custom', ...Object.keys(PRESETS)]);
    const ALLOWED_CATALOG = new Set(['custom', ...Object.keys(ROPE_CATALOG.FC)]);
    const ALLOWED_INPUT_KEYS = new Set([
      ...Object.keys(INPUT_NUMERIC_SPEC_BY_KEY),
      ...Object.keys(SELECT_OPTION_SPECS),
      'paxUp', 'paxDown', 'customPaxUp', 'customPaxDown',
      'iceEnabled', 'snowEnabled', 'jrotAccountedElsewhere', 'ropeCatalog'
    ]);

    const hasWrapper = Object.prototype.hasOwnProperty.call(parsed, 'inputs');
    let inp;
    const issues = [];
    const warnings = [];

    if (hasWrapper) {
      if (!parsed.inputs || typeof parsed.inputs !== 'object' || Array.isArray(parsed.inputs)) {
        return { ok: false, kind: 'malformed', issues: [{ code: 'malformed' }], warnings: [], normalized: null };
      }
      inp = parsed.inputs;
      Object.keys(parsed).forEach(k => {
        if (!ALLOWED_TOP_KEYS.has(k)) issues.push({ code: 'unknownRootField', key: k });
      });
      if (parsed.preset !== undefined && (typeof parsed.preset !== 'string' || !ALLOWED_PRESETS.has(parsed.preset))) {
        issues.push({ code: 'invalidPreset', rawVal: String(parsed.preset) });
      }
      if (parsed.ropeCore !== undefined && (typeof parsed.ropeCore !== 'string' || !SELECT_OPTION_SPECS.ropeCore.values.includes(parsed.ropeCore))) {
        issues.push({ code: 'invalidRopeCore', rawVal: String(parsed.ropeCore) });
      }
      if (parsed.ropeCatalog !== undefined && (typeof parsed.ropeCatalog !== 'string' || !ALLOWED_CATALOG.has(parsed.ropeCatalog))) {
        issues.push({ code: 'invalidRopeCatalog', rawVal: String(parsed.ropeCatalog) });
      }
      if (parsed.timestamp !== undefined && typeof parsed.timestamp !== 'string') {
        issues.push({ code: 'invalidTimestamp' });
      }
      if (parsed.projectNote !== undefined && typeof parsed.projectNote !== 'string') {
        issues.push({ code: 'invalidProjectNote', fieldKey: 'projectNote' });
      }
    } else {
      const flatAllowed = new Set([...ALLOWED_INPUT_KEYS, 'preset', 'timestamp', 'projectNote']);
      if (!Object.keys(parsed).some(k => ALLOWED_INPUT_KEYS.has(k))) {
        return { ok: false, kind: 'malformed', issues: [{ code: 'malformed' }], warnings: [], normalized: null };
      }
      inp = parsed;
      Object.keys(parsed).forEach(k => {
        if (!flatAllowed.has(k)) issues.push({ code: 'unknownField', key: k });
      });
      if (parsed.projectNote !== undefined && typeof parsed.projectNote !== 'string') {
        issues.push({ code: 'invalidProjectNote', fieldKey: 'projectNote' });
      }
    }

    if (hasWrapper) {
      if (!Object.keys(inp).some(k => ALLOWED_INPUT_KEYS.has(k))) {
        return { ok: false, kind: 'malformed', issues: [{ code: 'malformed' }], warnings: [], normalized: null };
      }
      Object.keys(inp).forEach(k => {
        if (!ALLOWED_INPUT_KEYS.has(k)) issues.push({ code: 'unknownField', key: k });
      });
    }

    if (inp.ropeCatalog !== undefined && (typeof inp.ropeCatalog !== 'string' || !ALLOWED_CATALOG.has(inp.ropeCatalog))) {
      issues.push({ code: 'invalidRopeCatalog', rawVal: String(inp.ropeCatalog) });
    }
    if (hasWrapper && parsed.ropeCore !== undefined && inp.ropeCore !== undefined
      && SELECT_OPTION_SPECS.ropeCore.values.includes(parsed.ropeCore)
      && SELECT_OPTION_SPECS.ropeCore.values.includes(inp.ropeCore)
      && parsed.ropeCore !== inp.ropeCore) {
      issues.push({ code: 'ropeCoreConflict', rootVal: parsed.ropeCore, inputVal: inp.ropeCore });
    }
    if (hasWrapper && parsed.ropeCatalog !== undefined && inp.ropeCatalog !== undefined
      && ALLOWED_CATALOG.has(parsed.ropeCatalog)
      && ALLOWED_CATALOG.has(inp.ropeCatalog)
      && parsed.ropeCatalog !== inp.ropeCatalog) {
      issues.push({ code: 'ropeCatalogConflict', rootVal: parsed.ropeCatalog, inputVal: inp.ropeCatalog });
    }

    const normalized = {};
    normalized.projectNote = typeof parsed.projectNote === 'string' ? parsed.projectNote : null;
    ['iceEnabled', 'snowEnabled'].forEach(bk => {
      if (inp[bk] === undefined) normalized[bk] = false;
      else if (typeof inp[bk] !== 'boolean') issues.push({ code: 'invalidBoolean', key: bk });
      else normalized[bk] = inp[bk];
    });
    const hasJrotElsewhereField = Object.prototype.hasOwnProperty.call(inp, 'jrotAccountedElsewhere') && inp.jrotAccountedElsewhere !== undefined;
    if (!hasJrotElsewhereField) normalized.jrotAccountedElsewhere = false;
    else if (typeof inp.jrotAccountedElsewhere !== 'boolean') issues.push({ code: 'invalidBoolean', key: 'jrotAccountedElsewhere' });
    else normalized.jrotAccountedElsewhere = inp.jrotAccountedElsewhere;

    const REQUIRED_SELECTS = new Set(['paxMass', 'loadMode', 'ropeLoop', 'wrap', 'Nmotor']);
    Object.keys(SELECT_OPTION_SPECS).forEach(sk => {
      const sp = SELECT_OPTION_SPECS[sk];
      const rawVal = sk === 'ropeCore'
        ? (inp.ropeCore !== undefined ? inp.ropeCore : (hasWrapper ? parsed.ropeCore : undefined))
        : inp[sk];
      if (rawVal === undefined) {
        if (REQUIRED_SELECTS.has(sk)) issues.push({ code: 'missingRequired', fieldKey: sk });
        else if (sk === 'stdMode') normalized.stdMode = defaultStdMode || 'EN';
        else if (sk === 'ropeCore') normalized.ropeCore = null;
        else if (sk === 'wheelType') {
          normalized.wheelType = DESIGN_STD.WHEEL_FRICTION.DEFAULT_TYPE;
          warnings.push({
            code: 'legacyMissingWheelType',
            fieldKey: 'wheelType',
            defaultValue: DESIGN_STD.WHEEL_FRICTION.DEFAULT_TYPE
          });
        }
        else if (sk === 'sheaveBearing') {
          normalized.sheaveBearing = DESIGN_STD.SHEAVE_BEARING.DEFAULT_TYPE;
          warnings.push({
            code: 'legacyMissingSheaveBearing',
            fieldKey: 'sheaveBearing',
            defaultValue: DESIGN_STD.SHEAVE_BEARING.DEFAULT_TYPE
          });
        }
        else if (sk === 'stationWindShelter') {
          normalized.stationWindShelter = ENV_STD.STATION_SHELTER_DEFAULT;
          warnings.push({
            code: 'legacyMissingStationShelter',
            fieldKey: 'stationWindShelter',
            defaultValue: ENV_STD.STATION_SHELTER_DEFAULT
          });
        }
        return;
      }
      const validSel = sp.numeric
        ? (typeof rawVal === 'number' && Number.isFinite(rawVal) && sp.values.includes(rawVal))
        : (typeof rawVal === 'string' && sp.values.includes(rawVal));
      if (!validSel) {
        issues.push({ code: 'invalidSelectVal', fieldKey: sk, rawVal: String(rawVal), allowed: sp.values });
      } else {
        normalized[sk] = rawVal;
      }
    });

    const OPTIONAL_LEGACY_NUMS = {
      trackGauge: DESIGN_STD.GEOM_DEFAULTS.TRACK_GAUGE_M,
      windHeight: DESIGN_STD.GEOM_DEFAULTS.WIND_HEIGHT_M,
      roofArea: DESIGN_STD.GEOM_DEFAULTS.ROOF_AREA_M2
    };
    const isOpenLoop = normalized.ropeLoop === 'open';
    const snowOn = normalized.snowEnabled === true;

    INPUT_NUMERIC_SPECS.forEach(sp => {
      const key = sp.key;
      const val = inp[key];
      if ((key === 'Dret' || key === 'T0') && isOpenLoop && (val === undefined || val === null)) {
        normalized[key] = null;
        return;
      }
      if (key === 'roofArea' && !snowOn && (val === undefined || val === null)) {
        normalized.roofArea = OPTIONAL_LEGACY_NUMS.roofArea;
        return;
      }
      if ((key === 'trackGauge' || key === 'windHeight') && val === undefined) {
        normalized[key] = OPTIONAL_LEGACY_NUMS[key];
        return;
      }
      if (val === undefined) { issues.push({ code: 'missingRequired', fieldKey: key }); return; }
      if (typeof val !== 'number' || !Number.isFinite(val)) { issues.push({ code: 'notFiniteNumber', fieldKey: key }); return; }
      if (val < 0) { issues.push({ code: 'negative', fieldKey: key }); return; }
      if (val < sp.min || val > sp.max) { issues.push({ code: 'outOfRange', fieldKey: key, min: sp.min, max: sp.max }); return; }
      if (sp.integer && !Number.isInteger(val)) { issues.push({ code: 'notInteger', fieldKey: key }); return; }
      if (sp.step && !isStepAligned(val, sp.min, sp.step)) {
        issues.push({ code: 'stepMismatch', fieldKey: key, val, step: sp.step, min: sp.min });
        return;
      }
      normalized[key] = sp.integer ? Math.round(val) : val;
    });

    if (Number.isFinite(normalized.abServ) && Number.isFinite(normalized.abEmerg)
      && normalized.abServ > normalized.abEmerg + 1e-12) {
      issues.push({ code: 'brakeDecelOrder', fieldKey: 'abServ', abServ: normalized.abServ, abEmerg: normalized.abEmerg });
    }
    if (Number.isFinite(normalized.Jrot)) {
      if (normalized.Jrot > 1e-12 && normalized.jrotAccountedElsewhere === true) {
        issues.push({ code: 'jrotElsewhereConflict', fieldKey: 'jrotAccountedElsewhere', Jrot: normalized.Jrot });
      } else if (normalized.Jrot <= 1e-12 && !hasJrotElsewhereField) {
        warnings.push({ code: 'legacyMissingJrotBasis', fieldKey: 'jrotAccountedElsewhere' });
      }
    }

    const ab = DESIGN_STD.ANGLE_BOUNDS;
    if (Number.isFinite(normalized.L) && Number.isFinite(normalized.H)) {
      if (normalized.H >= normalized.L) {
        issues.push({ code: 'geomHgeL', H: normalized.H, L: normalized.L });
      } else {
        const alphaRounded = Number((Math.asin(normalized.H / normalized.L) * 180 / Math.PI).toFixed(2));
        if (!Number.isFinite(alphaRounded) || alphaRounded < ab.MIN_DEG || alphaRounded > ab.MAX_DEG) {
          issues.push({ code: 'alphaOutOfRange', min: ab.MIN_DEG, max: ab.MAX_DEG });
        }
      }
    }

    const checkIntPax = (val, fieldKey, allowEmpty) => {
      if (allowEmpty && val === '') return { ok: true, val: '' };
      if (typeof val !== 'number' || !Number.isFinite(val)) {
        issues.push({ code: 'notInteger', fieldKey });
        return { ok: false, val: NaN };
      }
      if (!Number.isInteger(val) || val < 0 || val > DESIGN_STD.CAP_MAX) {
        issues.push({ code: 'paxOutOfRange', fieldKey, min: 0, max: DESIGN_STD.CAP_MAX });
        return { ok: false, val: NaN };
      }
      return { ok: true, val };
    };

    const isCustomMode = normalized.loadMode === 'custom';
    const rootCustomUp = hasWrapper ? parsed.customPaxUp : undefined;
    const rootCustomDown = hasWrapper ? parsed.customPaxDown : undefined;
    const inpCustomUp = inp.customPaxUp;
    const inpCustomDown = inp.customPaxDown;

    // Detect root vs inputs duplicate conflicts for customPaxUp / customPaxDown before resolving
    const resolveCustomPaxField = (rootVal, inpVal, fieldKey, allowEmpty) => {
      const hasRoot = rootVal !== undefined && (isCustomMode || rootVal !== null);
      const hasInp = inpVal !== undefined && (isCustomMode || inpVal !== null);
      let rRoot = null;
      let rInp = null;
      if (hasRoot) rRoot = checkIntPax(rootVal, fieldKey, allowEmpty);
      if (hasInp) rInp = checkIntPax(inpVal, fieldKey, allowEmpty);
      if (hasRoot && hasInp && rRoot.ok && rInp.ok && rRoot.val !== rInp.val) {
        issues.push({ code: 'customPaxConflict', fieldKey, rootVal: rRoot.val, inputVal: rInp.val });
        return { present: true, ok: false, val: NaN };
      }
      if (hasInp) return { present: true, ok: rInp.ok, val: rInp.val };
      if (hasRoot) return { present: true, ok: rRoot.ok, val: rRoot.val };
      return { present: false, ok: false, val: undefined };
    };

    const resolvedCustomUp = resolveCustomPaxField(rootCustomUp, inpCustomUp, 'customPaxUp', !isCustomMode);
    const resolvedCustomDown = resolveCustomPaxField(rootCustomDown, inpCustomDown, 'customPaxDown', !isCustomMode);

    if (isCustomMode) {
      const rPaxUp = inp.paxUp !== undefined ? checkIntPax(inp.paxUp, 'paxUpCfg', false) : null;
      const rPaxDown = inp.paxDown !== undefined ? checkIntPax(inp.paxDown, 'paxDownCfg', false) : null;

      if (!resolvedCustomUp.present && inp.paxUp === undefined) {
        issues.push({ code: 'missingRequired', fieldKey: 'paxUpCfg' });
      } else {
        if (resolvedCustomUp.present && rPaxUp && resolvedCustomUp.ok && rPaxUp.ok && resolvedCustomUp.val !== rPaxUp.val) {
          issues.push({ code: 'customLoadPaxConflict', fieldKey: 'paxUpCfg', customKey: 'customPaxUp', customVal: resolvedCustomUp.val, paxVal: rPaxUp.val });
        }
        const effUp = resolvedCustomUp.present ? resolvedCustomUp : (rPaxUp || { ok: false, val: NaN });
        if (effUp.ok) {
          if (Number.isFinite(normalized.cap) && effUp.val > normalized.cap) {
            issues.push({ code: 'paxExceedsCap', fieldKey: resolvedCustomUp.present ? 'customPaxUp' : 'paxUpCfg', carNum: 1, pax: effUp.val, cap: normalized.cap });
          } else {
            normalized.customPaxUp = effUp.val;
          }
        }
        if (resolvedCustomUp.present && rPaxUp && rPaxUp.ok && Number.isFinite(normalized.cap) && rPaxUp.val > normalized.cap && (!resolvedCustomUp.ok || rPaxUp.val !== resolvedCustomUp.val)) {
          issues.push({ code: 'paxExceedsCap', fieldKey: 'paxUpCfg', carNum: 1, pax: rPaxUp.val, cap: normalized.cap });
        }
      }

      if (!resolvedCustomDown.present && inp.paxDown === undefined) {
        issues.push({ code: 'missingRequired', fieldKey: 'paxDownCfg' });
      } else {
        if (resolvedCustomDown.present && rPaxDown && resolvedCustomDown.ok && rPaxDown.ok && resolvedCustomDown.val !== rPaxDown.val) {
          issues.push({ code: 'customLoadPaxConflict', fieldKey: 'paxDownCfg', customKey: 'customPaxDown', customVal: resolvedCustomDown.val, paxVal: rPaxDown.val });
        }
        const effDown = resolvedCustomDown.present ? resolvedCustomDown : (rPaxDown || { ok: false, val: NaN });
        if (effDown.ok) {
          if (Number.isFinite(normalized.cap) && effDown.val > normalized.cap) {
            issues.push({ code: 'paxExceedsCap', fieldKey: resolvedCustomDown.present ? 'customPaxDown' : 'paxDownCfg', carNum: 2, pax: effDown.val, cap: normalized.cap });
          } else {
            normalized.customPaxDown = effDown.val;
          }
        }
        if (resolvedCustomDown.present && rPaxDown && rPaxDown.ok && Number.isFinite(normalized.cap) && rPaxDown.val > normalized.cap && (!resolvedCustomDown.ok || rPaxDown.val !== resolvedCustomDown.val)) {
          issues.push({ code: 'paxExceedsCap', fieldKey: 'paxDownCfg', carNum: 2, pax: rPaxDown.val, cap: normalized.cap });
        }
      }
    } else {
      // Non-custom mode (asym / sym): validate customPaxUp/Down against cap too, and reset omitted fields cleanly (never leak stale DOM!)
      if (resolvedCustomUp.present) {
        if (resolvedCustomUp.ok) {
          if (resolvedCustomUp.val !== '' && Number.isFinite(normalized.cap) && resolvedCustomUp.val > normalized.cap) {
            issues.push({ code: 'paxExceedsCap', fieldKey: 'customPaxUp', carNum: 1, pax: resolvedCustomUp.val, cap: normalized.cap });
          } else {
            normalized.customPaxUp = resolvedCustomUp.val;
          }
        }
      } else {
        normalized.customPaxUp = Number.isFinite(normalized.cap) ? normalized.cap : 0;
      }

      if (resolvedCustomDown.present) {
        if (resolvedCustomDown.ok) {
          if (resolvedCustomDown.val !== '' && Number.isFinite(normalized.cap) && resolvedCustomDown.val > normalized.cap) {
            issues.push({ code: 'paxExceedsCap', fieldKey: 'customPaxDown', carNum: 2, pax: resolvedCustomDown.val, cap: normalized.cap });
          } else {
            normalized.customPaxDown = resolvedCustomDown.val;
          }
        }
      } else {
        normalized.customPaxDown = (normalized.loadMode === 'sym' && Number.isFinite(normalized.cap)) ? normalized.cap : 0;
      }

      // Check loadMode vs paxUp/paxDown consistency when paxUp/paxDown are explicitly supplied
      if (inp.paxUp !== undefined) {
        const rUp = checkIntPax(inp.paxUp, 'paxUpCfg', false);
        if (rUp.ok && Number.isFinite(normalized.cap) && (normalized.loadMode === 'asym' || normalized.loadMode === 'sym')) {
          const expUp = normalized.cap;
          if (rUp.val !== expUp) {
            issues.push({ code: 'loadModePaxConflict', fieldKey: 'paxUpCfg', loadMode: normalized.loadMode, actual: rUp.val, expected: expUp });
          }
        }
      }
      if (inp.paxDown !== undefined) {
        const rDn = checkIntPax(inp.paxDown, 'paxDownCfg', false);
        if (rDn.ok && Number.isFinite(normalized.cap) && (normalized.loadMode === 'asym' || normalized.loadMode === 'sym')) {
          const expDn = normalized.loadMode === 'sym' ? normalized.cap : 0;
          if (rDn.val !== expDn) {
            issues.push({ code: 'loadModePaxConflict', fieldKey: 'paxDownCfg', loadMode: normalized.loadMode, actual: rDn.val, expected: expDn });
          }
        }
      }
    }

    const declaredCatalog = inp.ropeCatalog !== undefined
      ? inp.ropeCatalog
      : (hasWrapper && parsed.ropeCatalog !== undefined ? parsed.ropeCatalog : undefined);
    const explicitRopeCore = inp.ropeCore !== undefined || (hasWrapper && parsed.ropeCore !== undefined);
    if (Number.isFinite(normalized.d) && Number.isFinite(normalized.mbl) && Number.isFinite(normalized.q)) {
      if (declaredCatalog !== undefined && declaredCatalog !== 'custom' && ALLOWED_CATALOG.has(declaredCatalog)) {
        const catD = Number(declaredCatalog);
        if (normalized.ropeCore) {
          const exp = computeStandardRopeProps(catD, normalized.ropeCore);
          if (!exp
            || Math.abs(normalized.d - exp.d) > 1e-6
            || Math.abs(normalized.mbl - exp.mbl) > 1e-6
            || Math.abs(normalized.q - exp.q) > 1e-6) {
            issues.push({
              code: 'ropeCatalogMismatch',
              catalogKey: declaredCatalog,
              core: normalized.ropeCore,
              d: normalized.d,
              mbl: normalized.mbl,
              q: normalized.q,
              expD: exp ? exp.d : catD,
              expMbl: exp ? exp.mbl : null,
              expQ: exp ? exp.q : null
            });
          }
        } else if (!explicitRopeCore) {
          const expFc = computeStandardRopeProps(catD, 'FC');
          const expIw = computeStandardRopeProps(catD, 'IWRC');
          const matchesFc = expFc && Math.abs(normalized.d - expFc.d) <= 1e-6 && Math.abs(normalized.mbl - expFc.mbl) <= 1e-6 && Math.abs(normalized.q - expFc.q) <= 1e-6;
          const matchesIw = expIw && Math.abs(normalized.d - expIw.d) <= 1e-6 && Math.abs(normalized.mbl - expIw.mbl) <= 1e-6 && Math.abs(normalized.q - expIw.q) <= 1e-6;
          if (matchesFc) normalized.ropeCore = 'FC';
          else if (matchesIw) normalized.ropeCore = 'IWRC';
          else {
            issues.push({
              code: 'ropeCatalogMismatch',
              catalogKey: declaredCatalog,
              core: 'FC/IWRC',
              d: normalized.d,
              mbl: normalized.mbl,
              q: normalized.q,
              expD: catD,
              expMbl: null,
              expQ: null
            });
          }
        }
      } else if (explicitRopeCore && normalized.ropeCore) {
        const ownCls = classifyRopeProps(normalized.d, normalized.mbl, normalized.q, normalized.ropeCore);
        const oppCore = normalized.ropeCore === 'IWRC' ? 'FC' : 'IWRC';
        const oppCls = classifyRopeProps(normalized.d, normalized.mbl, normalized.q, oppCore);
        if (ownCls.source === 'custom' && oppCls.source !== 'custom') {
          issues.push({
            code: 'ropeCorePropsMismatch',
            core: normalized.ropeCore,
            matchedCore: oppCore,
            d: normalized.d,
            mbl: normalized.mbl,
            q: normalized.q
          });
        }
      }
    }

    if (issues.length > 0) {
      return { ok: false, kind: 'invalidFields', issues, warnings: [], normalized: null };
    }

    if (!normalized.ropeCore) {
      normalized.ropeCore = classifyRopeProps(normalized.d, normalized.mbl, normalized.q, 'IWRC').source !== 'custom' ? 'IWRC' : 'FC';
    }
    normalized.ropeCatalog = declaredCatalog;
    normalized.preferredPreset = parsed.preset;
    return { ok: true, kind: 'ok', issues: [], warnings, normalized };
  }
