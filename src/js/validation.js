  const INPUT_NUMERIC_SPECS = [
    { id: 'inL', key: 'L', min: 20, max: DESIGN_STD.SLIDER_MAX.L },
    { id: 'inH', key: 'H', min: 1, max: DESIGN_STD.SLIDER_MAX.H },
    { id: 'inCap', key: 'cap', min: 1, max: DESIGN_STD.CAP_MAX, integer: true },
    { id: 'inEmptyMass', key: 'emptyMass', min: 500, max: 20000 },
    { id: 'inV', key: 'v', min: 0.5, max: DESIGN_STD.SLIDER_MAX.V },
    { id: 'inRopeD', key: 'd', min: ROPE_STD.D_MIN, max: ROPE_STD.D_MAX },
    { id: 'inMBL', key: 'mbl', min: 40, max: 3000 },
    { id: 'inRopeQ', key: 'q', min: 0.2, max: 15 },
    { id: 'inDbull', key: 'Dbull', min: 400, max: 6000 },
    { id: 'inDret', key: 'Dret', min: 400, max: 6000 },
    { id: 'inT0', key: 'T0', min: 0, max: DESIGN_STD.T0_OPT.MAX_KN },
    { id: 'inMu', key: 'mu', min: 0.05, max: 0.45 },
    { id: 'inEta', key: 'eta', min: 0.60, max: 0.98 },
    { id: 'inKs', key: 'Ks', min: 1.0, max: 1.6 },
    { id: 'inSb', key: 'Sb', min: 1.2, max: 2.5 },
    { id: 'inAstart', key: 'aStart', min: 0.05, max: 1.0 },
    { id: 'inAbServ', key: 'abServ', min: 0.2, max: 1.8 },
    { id: 'inAbEmerg', key: 'abEmerg', min: 0.3, max: 2.5 },
    { id: 'inFr', key: 'fr', min: 0, max: 0.05 },
    { id: 'inFroller', key: 'froller', min: 0, max: 0.08 },
    { id: 'inWindArea', key: 'windArea', min: ENV_STD.WIND_AREA_MIN, max: 40 },
    { id: 'inWindQ', key: 'windQ', min: ENV_STD.WIND_Q_MIN, max: 1.0 },
    { id: 'inTrackGauge', key: 'trackGauge', min: 0.60, max: 2.50 },
    { id: 'inWindHeight', key: 'windHeight', min: 0.50, max: 5.00 },
    { id: 'inRoofArea', key: 'roofArea', min: 1.0, max: 60.0 },
    { id: 'inJrot', key: 'Jrot', min: 0, max: 20000 }
  ];

  const SELECT_OPTION_SPECS = {
    stdMode: { id: 'stdModeSelect', values: ['EN', 'EN_GB'], numeric: false },
    paxMass: { id: 'inPaxMass', values: [75, 80], numeric: true },
    loadMode: { id: 'inLoadMode', values: ['asym', 'sym', 'custom'], numeric: false },
    ropeCore: { id: 'inRopeCore', values: ['FC', 'IWRC'], numeric: false },
    ropeLoop: { id: 'inRopeLoop', values: ['closed', 'open'], numeric: false },
    wrap: { id: 'inWrap', values: [180, 210, 270, 360, 540], numeric: true },
    Nmotor: { id: 'inNmotor', values: [980, 1480, 2950], numeric: true },
    stationWindShelter: { id: 'inStationWindShelter', values: ['unsheltered', 'sheltered'], numeric: false }
  };

  function parseRawStrictNumber(rawVal) {
    const raw = String(rawVal === null || rawVal === undefined ? '' : rawVal).trim();
    if (raw === '') return { ok: false, reason: 'empty', val: NaN };
    const val = Number(raw);
    if (!Number.isFinite(val)) return { ok: false, reason: 'nan', val: NaN };
    return { ok: true, reason: null, val };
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
    const stationWindShelter = readSelect('stationWindShelter');

    if (loadMode === 'custom') {
      specs.push(
        { id: 'inPaxUp', key: 'paxUp', min: 0, max: DESIGN_STD.CAP_MAX, integer: true, skipHtmlValidity: true },
        { id: 'inPaxDown', key: 'paxDown', min: 0, max: DESIGN_STD.CAP_MAX, integer: true, skipHtmlValidity: true }
      );
    }

    const iceEnabled = !!(raw && raw.iceEnabled);
    const snowEnabled = !!(raw && raw.snowEnabled);
    const s = { stdMode, paxMass, loadMode, ropeCore, ropeLoop, iceEnabled, snowEnabled, wrap, Nmotor, stationWindShelter };

    for (const sp of specs) {
      if (sp.key === 'T0' && ropeLoop === 'open') { s.T0 = 0; continue; }
      if (sp.key === 'Dret' && ropeLoop === 'open') { s.Dret = null; continue; }
      if (sp.key === 'roofArea' && !snowEnabled) {
        const rawRoof = parseRawStrictNumber(numMap[sp.id]);
        s.roofArea = rawRoof.ok ? rawRoof.val : DESIGN_STD.GEOM_DEFAULTS.ROOF_AREA_M2;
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

    const ALLOWED_TOP_KEYS = new Set(['inputs', 'preset', 'ropeCore', 'ropeCatalog', 'customPaxUp', 'customPaxDown', 'timestamp']);
    const ALLOWED_PRESETS = new Set(['custom', ...Object.keys(PRESETS)]);
    const ALLOWED_CATALOG = new Set(['custom', ...Object.keys(ROPE_CATALOG.FC)]);
    const NUMERIC_SPEC_BY_KEY = {};
    INPUT_NUMERIC_SPECS.forEach(sp => { NUMERIC_SPEC_BY_KEY[sp.key] = sp; });
    const ALLOWED_INPUT_KEYS = new Set([
      ...Object.keys(NUMERIC_SPEC_BY_KEY),
      ...Object.keys(SELECT_OPTION_SPECS),
      'paxUp', 'paxDown', 'customPaxUp', 'customPaxDown',
      'iceEnabled', 'snowEnabled', 'ropeCatalog'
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
    } else {
      const flatAllowed = new Set([...ALLOWED_INPUT_KEYS, 'preset', 'timestamp']);
      if (!Object.keys(parsed).some(k => ALLOWED_INPUT_KEYS.has(k))) {
        return { ok: false, kind: 'malformed', issues: [{ code: 'malformed' }], warnings: [], normalized: null };
      }
      inp = parsed;
      Object.keys(parsed).forEach(k => {
        if (!flatAllowed.has(k)) issues.push({ code: 'unknownField', key: k });
      });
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
    ['iceEnabled', 'snowEnabled'].forEach(bk => {
      if (inp[bk] === undefined) normalized[bk] = false;
      else if (typeof inp[bk] !== 'boolean') issues.push({ code: 'invalidBoolean', key: bk });
      else normalized[bk] = inp[bk];
    });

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
      if (key === 'roofArea' && !snowOn && val === undefined) {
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
      normalized[key] = sp.integer ? Math.round(val) : val;
    });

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

    const customUpRaw = inp.customPaxUp !== undefined ? inp.customPaxUp : (hasWrapper ? parsed.customPaxUp : undefined);
    const customDownRaw = inp.customPaxDown !== undefined ? inp.customPaxDown : (hasWrapper ? parsed.customPaxDown : undefined);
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

    if (normalized.loadMode === 'custom') {
      const upVal = customUpRaw !== undefined ? customUpRaw : inp.paxUp;
      const dnVal = customDownRaw !== undefined ? customDownRaw : inp.paxDown;
      if (upVal === undefined) {
        issues.push({ code: 'missingRequired', fieldKey: 'paxUpCfg' });
      } else {
        const rUp = checkIntPax(upVal, 'paxUpCfg', false);
        if (rUp.ok) {
          if (Number.isFinite(normalized.cap) && rUp.val > normalized.cap) {
            issues.push({ code: 'paxExceedsCap', carNum: 1, pax: rUp.val, cap: normalized.cap });
          } else {
            normalized.customPaxUp = rUp.val;
          }
        }
      }
      if (dnVal === undefined) {
        issues.push({ code: 'missingRequired', fieldKey: 'paxDownCfg' });
      } else {
        const rDn = checkIntPax(dnVal, 'paxDownCfg', false);
        if (rDn.ok) {
          if (Number.isFinite(normalized.cap) && rDn.val > normalized.cap) {
            issues.push({ code: 'paxExceedsCap', carNum: 2, pax: rDn.val, cap: normalized.cap });
          } else {
            normalized.customPaxDown = rDn.val;
          }
        }
      }
      if (customUpRaw !== undefined && inp.paxUp !== undefined) checkIntPax(inp.paxUp, 'paxUpCfg', false);
      if (customDownRaw !== undefined && inp.paxDown !== undefined) checkIntPax(inp.paxDown, 'paxDownCfg', false);
    } else {
      if (customUpRaw !== undefined && customUpRaw !== null) {
        const rUp = checkIntPax(customUpRaw, 'customPaxUp', true);
        if (rUp.ok) normalized.customPaxUp = rUp.val;
      }
      if (customDownRaw !== undefined && customDownRaw !== null) {
        const rDn = checkIntPax(customDownRaw, 'customPaxDown', true);
        if (rDn.ok) normalized.customPaxDown = rDn.val;
      }
      if (inp.paxUp !== undefined) checkIntPax(inp.paxUp, 'paxUpCfg', false);
      if (inp.paxDown !== undefined) checkIntPax(inp.paxDown, 'paxDownCfg', false);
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
