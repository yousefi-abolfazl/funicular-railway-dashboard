  const appState = {
    lang: 'en',
    activeMainTab: 'tab-1',
    currentSimView: 'top',
    lastResult: null,
    lastInputValidation: { valid: true, errors: [], invalidIds: [] },
    lastNamedPreset: 'urban12',
    lastPresetCustomAdjust: null,
    isApplyingPreset: false,
    projectNote: null,
    lastEnvChecks: null,
    lastEnvChecksById: null,
    lastActiveStdRefs: null,
    renderCount: 0
  };
  const customPaxState = { up: '12', down: '0' };

  const DEFAULT_INLINE_OWNERS = {
    chk01: 'inDbull',
    chk02: 'inDret',
    chk09: 'inH',
    brakeOrder: 'inAbServ',
    paxUpCap: 'inPaxUp',
    paxDownCap: 'inPaxDown'
  };
  const inlineOwners = Object.assign({}, DEFAULT_INLINE_OWNERS);
  const INLINE_FIELD_TABS = {
    inL: 1, inH: 1, inAlpha: 1, inV: 1, inCap: 1, inPaxUp: 1, inPaxDown: 1,
    inRopeCore: 2, inRopeD: 2, inDbull: 2, inDret: 2, inFr: 2, inFroller: 2,
    inAstart: 3, inAbServ: 3, inAbEmerg: 3, inJrot: 3
  };
  const INLINE_ELIGIBLE_IDS = Object.keys(INLINE_FIELD_TABS);
  const QUICK_DOCK_MIRRORS = { inL: 'qdL', inH: 'qdH', inV: 'qdV' };

  function resetInlineOwners() {
    Object.assign(inlineOwners, DEFAULT_INLINE_OWNERS);
  }

  function recordFieldEdit(fieldId) {
    if (fieldId === 'inRopeD' || fieldId === 'inRopeCatalog') {
      inlineOwners.chk01 = 'inRopeD';
      inlineOwners.chk02 = 'inRopeD';
    } else if (fieldId === 'inDbull') {
      inlineOwners.chk01 = 'inDbull';
    } else if (fieldId === 'inDret') {
      inlineOwners.chk02 = 'inDret';
    } else if (fieldId === 'inCap' || fieldId === 'rngCap') {
      inlineOwners.paxUpCap = 'inCap';
      inlineOwners.paxDownCap = 'inCap';
    } else if (fieldId === 'inPaxUp') {
      inlineOwners.paxUpCap = 'inPaxUp';
    } else if (fieldId === 'inPaxDown') {
      inlineOwners.paxDownCap = 'inPaxDown';
    } else if (fieldId === 'inH' || fieldId === 'rngH' || fieldId === 'qdH') {
      inlineOwners.chk09 = 'inH';
    } else if (fieldId === 'inL' || fieldId === 'rngL' || fieldId === 'qdL') {
      inlineOwners.chk09 = 'inL';
    } else if (fieldId === 'inAlpha') {
      inlineOwners.chk09 = 'inAlpha';
    } else if (fieldId === 'inAbServ') {
      inlineOwners.brakeOrder = 'inAbServ';
    } else if (fieldId === 'inAbEmerg') {
      inlineOwners.brakeOrder = 'inAbEmerg';
    }
  }

  const anim = {
    playing: true,
    progress: 0.15,
    dir: 1,
    speedMult: 1,
    braking: false,
    brakeInitVel: 0,
    brakeVel: 0,
    bullAngle: 0,
    retAngle: 0,
    lastTs: null
  };

  const $ = id => document.getElementById(id);

  function escapeHtml(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseStrictNumber(el) {
    return parseRawStrictNumber(el ? el.value : '');
  }

  function validateAndReadInputs(lang) {
    const useLang = lang !== undefined ? lang : appState.lang;
    const selects = {};
    Object.keys(SELECT_OPTION_SPECS).forEach(k => {
      const el = $(SELECT_OPTION_SPECS[k].id);
      selects[k] = el ? String(el.value) : '';
    });
    const numbers = {};
    const htmlValid = {};
    const allNumIds = INPUT_NUMERIC_SPECS.map(sp => sp.id).concat(['inPaxUp', 'inPaxDown']);
    allNumIds.forEach(id => {
      const el = $(id);
      numbers[id] = el ? el.value : '';
      htmlValid[id] = (!el || el.disabled || typeof el.checkValidity !== 'function') ? true : el.checkValidity();
    });
    const alphaEl = $('inAlpha');
    const raw = {
      selects,
      numbers,
      htmlValid,
      alpha: alphaEl ? alphaEl.value : '',
      alphaHtmlValid: (!alphaEl || typeof alphaEl.checkValidity !== 'function') ? true : alphaEl.checkValidity(),
      iceEnabled: !!($('inIceEnabled') && $('inIceEnabled').checked),
      snowEnabled: !!($('inSnowEnabled') && $('inSnowEnabled').checked),
      jrotAccountedElsewhere: !!($('inJrotAccountedElsewhere') && $('inJrotAccountedElsewhere').checked)
    };
    const modelRes = validateInputsModel(raw, inlineOwners);
    const errors = [];
    const inlineErrors = [];
    modelRes.issues.forEach(iss => {
      const fmt = formatValidationIssue(iss, useLang);
      errors.push(fmt.text);
      if (fmt.inline) inlineErrors.push(fmt.inline);
    });
    return { valid: modelRes.valid, errors, invalidIds: modelRes.invalidIds, inlineErrors, s: modelRes.s, issues: modelRes.issues, rawValues: modelRes.rawValues };
  }

  /* ==DESIGN_BASIS_RENDERER_START== */
  // Shared Design Basis UI renderers (ZERO hardcoded limits or standard clause strings)
  function renderDesignBasisHeaderHtml(vm) {
    if (!vm) return '';
    const L = vm.labels;
    const h = vm.header;
    const metaBlock = vm.isBlocked
      ? `<div class="db-halted-box">`
          + `<strong class="db-halted-title">${escapeHtml(L.haltedTitle)}</strong>`
          + `<span class="db-halted-sub">${escapeHtml(L.haltedSub)}</span>`
        + `</div>`
      : `<div class="db-header-meta">`
          + `<div class="db-meta-item"><span class="db-meta-lbl">${escapeHtml(L.lblStd)}:</span> <strong>${escapeHtml(h.stdLabel)}</strong></div>`
          + `<div class="db-meta-item"><span class="db-meta-lbl">${escapeHtml(L.lblPreset)}:</span> <strong>${escapeHtml(h.presetLabel)}</strong></div>`
          + (h.envelopeCasesText ? `<div class="db-meta-item"><span class="db-meta-lbl">${escapeHtml(L.lblEnvelope)}:</span> <bdi dir="ltr" class="mono">${escapeHtml(h.envelopeCasesText)}</bdi></div>` : '')
          + (h.activeCaseLabel ? `<div class="db-meta-item"><span class="db-meta-lbl">${escapeHtml(L.lblActiveCase)}:</span> <span>${escapeHtml(h.activeCaseLabel)}</span></div>` : '')
          + (h.summary && h.summaryText ? `<div class="db-meta-item"><span class="db-meta-lbl">${escapeHtml(L.lblVerdict)}:</span> ${statusStampHtml(h.summary.overallState)} <bdi dir="ltr" class="mono">${escapeHtml(h.summaryText)}</bdi></div>` : '')
        + `</div>`;
    const assumpItems = (h.assumptions || []).map(a => `<li data-assumption-code="${escapeHtml(a.code)}">${a.html}</li>`).join('');
    return `<div class="db-header${vm.isBlocked ? ' db-header-blocked' : ''}" data-calc-status="${escapeHtml(vm.calcStatus)}">`
      + `<div class="db-header-top">`
        + `<div class="db-header-title-wrap">`
          + `<strong class="db-header-title">${escapeHtml(L.headerTitle)}</strong>`
          + `<span class="db-scope-note">${escapeHtml(L.scopeText)}</span>`
        + `</div>`
      + `</div>`
      + metaBlock
      + (assumpItems ? `<div class="db-assump-wrap"><div class="db-assump-title">${escapeHtml(L.lblAssumptions)}</div><ul class="db-assump-list">${assumpItems}</ul></div>` : '')
      + `</div>`;
  }

  function renderDesignBasisTableHtml(vm, tbodyId) {
    if (!vm) return '';
    const L = vm.labels;
    const isLtrToken = txt => !/[\u0600-\u06FF]/.test(String(txt || ''));
    const wrapCellText = (txt, forceMono) => {
      const safe = escapeHtml(txt);
      if (isLtrToken(txt)) return `<bdi dir="ltr" class="${forceMono ? 'mono' : ''}">${safe}</bdi>`;
      return `<bdi dir="rtl">${safe}</bdi>`;
    };
    const rowsHtml = vm.groups.map(grp => {
      const grpHead = `<tr class="db-group-row" data-group-key="${escapeHtml(grp.key)}"><td colspan="7">${escapeHtml(grp.title)}</td></tr>`;
      const inpRows = grp.inputs.map(inp => {
        const reasonsHtml = inp.reasons && inp.reasons.length > 0
          ? `<div class="db-reason-list">${inp.reasons.map(rTxt => `<div class="db-reason-item">${escapeHtml(rTxt)}</div>`).join('')}</div>`
          : '';
        return `<tr class="db-input-row db-st-${escapeHtml(inp.status)}" data-input-key="${escapeHtml(inp.key)}" data-input-status="${escapeHtml(inp.status)}" data-input-source="${escapeHtml(inp.source)}">`
          + `<td class="db-cell-code" data-col-label="${escapeHtml(L.thCode)}"><bdi dir="ltr" class="mono db-code">${escapeHtml(inp.code)}</bdi></td>`
          + `<td class="db-cell-param" data-col-label="${escapeHtml(L.thParam)}"><strong>${escapeHtml(inp.label)}</strong> <bdi dir="ltr" class="mono db-sym">${escapeHtml(inp.symbol)}</bdi></td>`
          + `<td class="db-cell-val" data-col-label="${escapeHtml(L.thValue)}">${wrapCellText(inp.valueText, true)}${inp.extraDetailHtml || ''}</td>`
          + `<td class="db-cell-unit" data-col-label="${escapeHtml(L.thUnit)}"><bdi dir="ltr" class="mono">${escapeHtml(inp.unitText)}</bdi></td>`
          + `<td class="db-cell-source" data-col-label="${escapeHtml(L.thSource)}"><span class="db-src-tag db-src-${escapeHtml(inp.source)}">${escapeHtml(inp.sourceLabel)}</span>${linkifyStdRefsInHtml(inp.sourceSubHtml || '')}</td>`
          + `<td class="db-cell-range" data-col-label="${escapeHtml(L.thRange)}">${wrapCellText(inp.rangeText, true)}</td>`
          + `<td class="db-cell-status" data-col-label="${escapeHtml(L.thStatus)}"><span class="db-status-badge db-st-${escapeHtml(inp.status)}">${escapeHtml(inp.statusLabel)}</span>${reasonsHtml}</td>`
          + `</tr>`;
      }).join('');
      return grpHead + inpRows;
    }).join('');
    const idAttr = tbodyId ? ` id="${escapeHtml(tbodyId)}"` : '';
    return `<div class="table-scroll">`
      + `<table class="data-table design-basis-table">`
        + `<thead><tr>`
          + `<th class="db-col-code">${escapeHtml(L.thCode)}</th>`
          + `<th class="db-col-param">${escapeHtml(L.thParam)}</th>`
          + `<th class="db-col-val">${escapeHtml(L.thValue)}</th>`
          + `<th class="db-col-unit">${escapeHtml(L.thUnit)}</th>`
          + `<th class="db-col-source">${escapeHtml(L.thSource)}</th>`
          + `<th class="db-col-range">${escapeHtml(L.thRange)}</th>`
          + `<th class="db-col-status">${escapeHtml(L.thStatus)}</th>`
        + `</tr></thead>`
        + `<tbody${idAttr}>${rowsHtml}</tbody>`
      + `</table>`
      + `</div>`
      + `<div class="db-table-footnote">${escapeHtml(L.footnote)}</div>`;
  }

  function renderCheckInputsCellHtml(chkBasis, dict) {
    if (!chkBasis || !Array.isArray(chkBasis.basisInputs) || chkBasis.basisInputs.length === 0) {
      return '<span class="mono">—</span>';
    }
    const active = chkBasis.basisInputs.filter(b => b && b.key !== 'stdMode');
    if (active.length === 0) return '<span class="mono">—</span>';
    let primary = active.filter(b => b.primary);
    let extra = active.filter(b => !b.primary);
    if (primary.length === 0) {
      primary = active.slice(0, 4);
      extra = active.slice(4);
    }
    const fmtChip = b => {
      const valUnit = b.unit ? `${b.valueText} ${b.unit}` : b.valueText;
      const isRtlVal = /[\u0600-\u06FF]/.test(String(valUnit || ''));
      const valHtml = valUnit
        ? `<span class="basis-val">=${isRtlVal ? `<bdi dir="rtl">${escapeHtml(valUnit)}</bdi>` : `<bdi dir="ltr" class="mono">${escapeHtml(valUnit)}</bdi>`}</span>`
        : '';
      return `<span class="basis-input-chip" data-input-key="${escapeHtml(b.key)}"><bdi dir="ltr" class="mono">${escapeHtml(b.symbol)}</bdi>${valHtml}</span>`;
    };
    const primaryHtml = primary.map(fmtChip).join('');
    let moreHtml = '';
    if (extra.length > 0) {
      const moreTitle = (dict && dict.t4InputsMoreTitle) ? dict.t4InputsMoreTitle : 'Show remaining active inputs';
      moreHtml = `<button type="button" class="inputs-more-btn no-print" data-inputs-toggle="${escapeHtml(chkBasis.id || '')}" data-more-count="${extra.length}" aria-expanded="false" title="${escapeHtml(moreTitle)}">+${extra.length}</button>`
        + `<div class="chk-inputs-extra no-print" hidden>${extra.map(fmtChip).join('')}</div>`;
    }
    return `<div class="chk-inputs-wrap">${primaryHtml}${moreHtml}</div>`;
  }

  function renderCheckRefsCellHtml(chkBasis) {
    if (!chkBasis) return '';
    const chkIdAttr = chkBasis.id ? ` data-check-id="${escapeHtml(chkBasis.id)}"` : '';
    let refsHtml = '';
    if (Array.isArray(chkBasis.clauseParts) && chkBasis.clauseParts.length > 0) {
      refsHtml = chkBasis.clauseParts.map(part => {
        if (part && part.refId) {
          return `<button type="button" class="basis-ref" data-ref-id="${escapeHtml(part.refId)}"${chkIdAttr}><bdi dir="ltr" class="mono">${escapeHtml(part.text)}</bdi></button>`;
        }
        return `<span class="basis-ref-sep">${escapeHtml(part ? part.text : '')}</span>`;
      }).join('');
    } else if (Array.isArray(chkBasis.refs) && chkBasis.refs.length > 0) {
      refsHtml = chkBasis.refs.map(ref =>
        `<button type="button" class="basis-ref" data-ref-id="${escapeHtml(ref.refId)}"${chkIdAttr}><bdi dir="ltr" class="mono">${escapeHtml(ref.clause)}</bdi></button>`
      ).join('<span class="basis-ref-sep"> / </span>');
    }
    if (!refsHtml) return '';
    return `<div class="basis-cell-wrap"><div class="basis-refs-line"><bdi dir="ltr">${refsHtml}</bdi></div></div>`;
  }

  function renderStdRefAppendix(s, envChecks) {
    const checksById = {};
    (envChecks || []).forEach(c => { if (c && c.id) checksById[c.id] = c; });
    appState.lastEnvChecks = envChecks || null;
    appState.lastEnvChecksById = checksById;
    appState.lastActiveStdRefs = collectActiveStandardRefs(envChecks || []);
    const bodyEl = $('stdRefAppendixBody');
    if (!bodyEl) return;
    const expandedRefs = collectActiveStandardRefs(envChecks || [], { expandRanges: true });
    const limitCtx = s
      ? { loopMode: s.ropeLoop, stdMode: s.stdMode, wheelType: s.wheelType }
      : {};
    bodyEl.innerHTML = formatStdRefAppendixRowsHtml(expandedRefs, appState.lang, checksById, limitCtx);
  }

  function enhanceStaticStdRefsInDom() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    const nodes = document.querySelectorAll('.sheet-ref, .micro-range, .std-basis-note, .field-hint, .prop-group-sub, .scen-note');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (!el || typeof el.innerHTML !== 'string') continue;
      if (el.closest && (el.closest('#stdRefCard') || el.closest('#stdRefAppendix'))) continue;
      const cur = el.innerHTML;
      if (!cur || !/(?:EN\s+\d|GB\s+|TSG\s+S7005|IEC\s+60034)/i.test(cur)) continue;
      const next = linkifyStdRefsInHtml(cur);
      if (next !== cur) el.innerHTML = next;
    }
  }
  /* ==DESIGN_BASIS_RENDERER_END== */

  function formatDimMeters(val) {
    if (!Number.isFinite(val)) return '—';
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  }

  /* ========================================================================
     4. ISO 80000-2 NATIVE MATHML FORMULAS & UI RENDERING ACROSS ALL 6 TABS
     ======================================================================== */
  const EQ = {
    horizGrade: `<math><msub><mi>L</mi><mtext>h</mtext></msub><mo>=</mo><mi>L</mi><mi mathvariant="normal">cos</mi><mi>α</mi><mo>,</mo><mspace width="0.5em"/><msub><mi>g</mi><mo>%</mo></msub><mo>=</mo><mn>100</mn><mi mathvariant="normal">tan</mi><mi>α</mi></math>`,
    slopeGrade: `<math><mi mathvariant="normal">sin</mi><mi>α</mi><mo>=</mo><mfrac><mi>H</mi><mi>L</mi></mfrac><mo>,</mo><mspace width="0.5em"/><msub><mi>g</mi><mo>%</mo></msub><mo>=</mo><mn>100</mn><mi mathvariant="normal">tan</mi><mi>α</mi></math>`,
    tripTime: `<math><msub><mi>t</mi><mtext>trip</mtext></msub><mo>=</mo><msub><mi>t</mi><mtext>acc</mtext></msub><mo>+</mo><msub><mi>t</mi><mtext>cruise</mtext></msub><mo>+</mo><msub><mi>t</mi><mtext>dec</mtext></msub></math>`,
    tripTimeTri: `<math><msub><mi>t</mi><mtext>trip</mtext></msub><mo>=</mo><msub><mi>t</mi><mtext>acc</mtext></msub><mo>+</mo><msub><mi>t</mi><mtext>dec</mtext></msub><mspace width="0.4em"/><mrow><mo>(</mo><msub><mi>v</mi><mtext>peak</mtext></msub><mo>&lt;</mo><mi>v</mi><mo>)</mo></mrow></math>`,
    mFull: `<math><msub><mi>m</mi><mtext>full</mtext></msub><mo>=</mo><msub><mi>m</mi><mtext>empty</mtext></msub><mo>+</mo><mi>n</mi><mo>·</mo><msub><mi>m</mi><mtext>p</mtext></msub></math>`,
    mFullSnow: `<math><msub><mi>m</mi><mtext>full</mtext></msub><mo>=</mo><msub><mi>m</mi><mtext>empty</mtext></msub><mo>+</mo><mi>n</mi><mo>·</mo><msub><mi>m</mi><mtext>p</mtext></msub><mo>+</mo><msub><mi>m</mi><mtext>snow</mtext></msub></math>`,
    ropeIceEff: `<math><msub><mi>q</mi><mtext>eff</mtext></msub><mo>=</mo><mi>q</mi><mo>+</mo><msub><mi>k</mi><mtext>ice</mtext></msub><mo>·</mo><msub><mi>q</mi><mtext>ice</mtext></msub><mo>,</mo><mspace width="0.5em"/><msub><mi>q</mi><mtext>ice</mtext></msub><mo>=</mo><mfrac><msub><mi>w</mi><mtext>ice</mtext></msub><mi>g</mi></mfrac></math>`,
    mUpDown: `<math><msub><mi>m</mi><mn>1</mn></msub><mtext>&nbsp;(Up)</mtext><mo>,</mo><mspace width="0.5em"/><msub><mi>m</mi><mn>2</mn></msub><mtext>&nbsp;(Down)</mtext></math>`,
    mEff: `<math><msub><mi>m</mi><mtext>eff</mtext></msub><mo>=</mo><msub><mi>m</mi><mtext>lin</mtext></msub><mo>+</mo><mfrac><msub><mi>J</mi><mtext>rot</mtext></msub><msup><mrow><mo>(</mo><msub><mi>D</mi><mtext>bull</mtext></msub><mo>/</mo><mn>2</mn><mo>)</mo></mrow><mn>2</mn></msup></mfrac></math>`,
    windLoad: `<math><msub><mi>F</mi><mtext>w,⊥</mtext></msub><mo>=</mo><msub><mi>q</mi><mtext>w</mtext></msub><mo>·</mo><msub><mi>c</mi><mtext>f</mtext></msub><mo>·</mo><msub><mi>A</mi><mtext>ref</mtext></msub></math>`,
    overturning: `<math><msub><mi>S</mi><mtext>ot</mtext></msub><mo>=</mo><mfrac><mrow><msub><mi>m</mi><mtext>empty</mtext></msub><mi>g</mi><mi mathvariant="normal">cos</mi><mi>α</mi><mo>·</mo><mo>(</mo><msub><mi>b</mi><mtext>g</mtext></msub><mo>/</mo><mn>2</mn><mo>)</mo></mrow><mrow><msub><mi>F</mi><mtext>w,⊥</mtext></msub><mo>·</mo><msub><mi>h</mi><mtext>w</mtext></msub></mrow></mfrac><mo>≥</mo><mn>${ENV_STD.OT_SF_MIN.toFixed(1)}</mn></math>`,
    fuForce: `<math><msub><mi>F</mi><mtext>u</mtext></msub><mo>=</mo><msub><mi>T</mi><mn>1</mn></msub><mo>−</mo><msub><mi>T</mi><mn>2</mn></msub><mo>+</mo><msub><mi>m</mi><mtext>eq,rot</mtext></msub><mo>·</mo><mi>a</mi></math>`,
    fuSimple: `<math><msub><mi>F</mi><mtext>u</mtext></msub><mo>=</mo><msub><mi>T</mi><mn>1</mn></msub><mo>−</mo><msub><mi>T</mi><mn>2</mn></msub></math>`,
    pMech: `<math><msub><mi>P</mi><mtext>mech</mtext></msub><mo>=</mo><msub><mi>F</mi><mtext>u,nom</mtext></msub><mo>·</mo><mi>v</mi></math>`,
    pMechTri: `<math><msub><mi>P</mi><mtext>mech</mtext></msub><mo>=</mo><msub><mi>F</mi><mtext>u,nom</mtext></msub><mo>·</mo><msub><mi>v</mi><mtext>peak</mtext></msub></math>`,
    pMot: `<math><msub><mi>P</mi><mtext>mot</mtext></msub><mo>=</mo><mfrac><mrow><msub><mi>F</mi><mtext>u</mtext></msub><mo>·</mo><mi>v</mi></mrow><mi>η</mi></mfrac><mo>·</mo><msub><mi>K</mi><mtext>s</mtext></msub></math>`,
    pMotTri: `<math><msub><mi>P</mi><mtext>mot</mtext></msub><mo>=</mo><mfrac><mrow><msub><mi>F</mi><mtext>u</mtext></msub><mo>·</mo><msub><mi>v</mi><mtext>peak</mtext></msub></mrow><mi>η</mi></mfrac><mo>·</mo><msub><mi>K</mi><mtext>s</mtext></msub></math>`,
    pRMS: `<math><msub><mi>P</mi><mtext>RMS</mtext></msub><mo>=</mo><msqrt><mfrac><mn>1</mn><msub><mi>t</mi><mtext>trip</mtext></msub></mfrac><mo>∫</mo><msup><mi>P</mi><mn>2</mn></msup><mspace width="0.15em"/><mi mathvariant="normal">d</mi><mi>t</mi></msqrt></math>`,
    pIEC: `<math><msub><mi>P</mi><mtext>IEC</mtext></msub><mo>≥</mo><mi mathvariant="normal">max</mi><mrow><mo>(</mo><msub><mi>P</mi><mtext>mot</mtext></msub><mo>,</mo><mspace width="0.2em"/><msub><mi>P</mi><mtext>RMS</mtext></msub><msub><mi>K</mi><mtext>s</mtext></msub><mo>,</mo><mspace width="0.2em"/><mfrac><msub><mi>P</mi><mtext>peak</mtext></msub><mn>${DESIGN_STD.IEC_PEAK_DIVISOR}</mn></mfrac><mo>)</mo></mrow></math>`,
    kinematics: `<math><msub><mi>N</mi><mtext>bull</mtext></msub><mo>=</mo><mfrac><mrow><mn>60</mn><mi>v</mi></mrow><mrow><mi>π</mi><msub><mi>D</mi><mtext>bull</mtext></msub></mrow></mfrac><mo>,</mo><mspace width="0.5em"/><mi mathvariant="normal">GR</mi><mo>=</mo><mfrac><msub><mi>N</mi><mtext>mot</mtext></msub><msub><mi>N</mi><mtext>bull</mtext></msub></mfrac></math>`,
    kinematicsTri: `<math><msub><mi>N</mi><mtext>bull</mtext></msub><mo>=</mo><mfrac><mrow><mn>60</mn><msub><mi>v</mi><mtext>peak</mtext></msub></mrow><mrow><mi>π</mi><msub><mi>D</mi><mtext>bull</mtext></msub></mrow></mfrac><mo>,</mo><mspace width="0.5em"/><mi mathvariant="normal">GR</mi><mo>=</mo><mfrac><msub><mi>N</mi><mtext>mot</mtext></msub><msub><mi>N</mi><mtext>bull</mtext></msub></mfrac></math>`,
    tMot: `<math><msub><mi>T</mi><mtext>mot</mtext></msub><mo>=</mo><mfrac><mrow><mn>${DESIGN_STD.TORQUE_KW_RPM_FACTOR}</mn><mo>·</mo><msub><mi>P</mi><mtext>mot</mtext></msub></mrow><msub><mi>N</mi><mtext>mot</mtext></msub></mfrac></math>`,
    tBrake: `<math><msub><mi>T</mi><mtext>apply</mtext></msub><mo>=</mo><msub><mi>M</mi><mtext>stat</mtext></msub><mo>+</mo><msub><mi>M</mi><mtext>dyn</mtext></msub><mo>,</mo><mspace width="0.4em"/><msub><mi>T</mi><mtext>hold</mtext></msub><mo>=</mo><msub><mi>S</mi><mtext>b</mtext></msub><mo>·</mo><msub><mi>M</mi><mtext>stat</mtext></msub><mo>,</mo><mspace width="0.4em"/><msub><mi>T</mi><mtext>hs</mtext></msub><mo>=</mo><mfrac><mrow><msub><mi>T</mi><mtext>bull</mtext></msub><mo>·</mo><mi>η</mi></mrow><mi mathvariant="normal">GR</mi></mfrac></math>`,
    stopDist: `<math><msub><mi>s</mi><mtext>b</mtext></msub><mo>=</mo><mfrac><msup><mi>v</mi><mn>2</mn></msup><mrow><mn>2</mn><msub><mi>a</mi><mtext>b</mtext></msub></mrow></mfrac></math>`,
    stopDistTri: `<math><msub><mi>s</mi><mtext>b</mtext></msub><mo>=</mo><mfrac><msup><msub><mi>v</mi><mtext>peak</mtext></msub><mn>2</mn></msup><mrow><mn>2</mn><msub><mi>a</mi><mtext>b</mtext></msub></mrow></mfrac></math>`,
    sfCable: `<math><msub><mi>S</mi><mtext>t</mtext></msub><mo>=</mo><mfrac><mi mathvariant="normal">MBL</mi><msub><mi>T</mi><mtext>max</mtext></msub></mfrac></math>`,
    euler: `<math><msub><mi>μ</mi><mtext>erf</mtext></msub><mo>=</mo><mfrac><mn>1</mn><msub><mi>α</mi><mtext>wrap</mtext></msub></mfrac><mi mathvariant="normal">ln</mi><mrow><mo>(</mo><mfrac><msub><mi>T</mi><mtext>max</mtext></msub><msub><mi>T</mi><mtext>min</mtext></msub></mfrac><mo>)</mo></mrow><mo>≤</mo><msub><mi>μ</mi><mtext>zul</mtext></msub></math>`
  };

  function statusStampHtml(st) {
    const label = st === 'pass' ? 'PASS' : (st === 'warn' ? 'WARN' : (st === 'na' ? 'N/A' : 'FAIL'));
    return `<span class="badge-rect ${st}">${label}</span>`;
  }

  function utilBarHtml(pct, st) {
    if (st === 'na' || pct === null || pct === undefined) {
      return '<span class="mono" style="color:var(--ink-muted);">—</span>';
    }
    const isInf = !Number.isFinite(pct);
    const barWidth = isInf ? 100 : Math.max(0, Math.min(100, pct));
    const txt = isInf ? '>100%' : `${Math.max(0, pct).toFixed(1)}%`;
    const cls = st === 'fail' ? 'fail' : (st === 'warn' ? 'warn' : '');
    return `<div class="util-wrap"><div class="util-track"><div class="util-fill ${cls}" style="width:${barWidth.toFixed(1)}%;"></div></div><span class="util-pct">${txt}</span></div>`;
  }

  function clearAllInlineStdAlerts() {
    document.querySelectorAll('.std-msg-row').forEach(row => row.remove());
    INLINE_ELIGIBLE_IDS.forEach(id => {
      const el = $(id);
      if (!el) return;
      el.classList.remove('std-fail', 'std-warn');
      el.removeAttribute('aria-describedby');
      el.removeAttribute('aria-invalid');
      const host = (el.closest && (el.closest('tr') || el.closest('[data-inline-host]'))) || el.parentNode;
      if (host && host.classList) host.classList.remove('prop-row-std-fail', 'prop-row-std-warn');
    });
    Object.values(QUICK_DOCK_MIRRORS).forEach(qdId => {
      const qdEl = $(qdId);
      if (qdEl) {
        qdEl.classList.remove('std-fail', 'std-warn');
        qdEl.removeAttribute('title');
        qdEl.removeAttribute('aria-describedby');
        qdEl.removeAttribute('aria-invalid');
      }
      const srEl = $('stdMsg_' + qdId);
      if (srEl) srEl.textContent = '';
    });
    updateInputTabBadges({ 1: 0, 2: 0, 3: 0 }, { 1: '', 2: '', 3: '' });
  }

  function updateInputTabBadges(tabCounts, tabSev) {
    [1, 2, 3].forEach(n => {
      const badge = $('navTab' + n + 'Count');
      if (!badge) return;
      if (tabCounts[n] > 0) {
        badge.textContent = String(tabCounts[n]);
        badge.className = `tab-count ${tabSev[n] || 'fail'}`;
      } else {
        badge.textContent = '';
        badge.className = 'tab-count hidden';
      }
    });
  }

  function computeRowColspan(tr) {
    if (!tr || !tr.children || tr.children.length === 0) return 1;
    let total = 0;
    for (let i = 0; i < tr.children.length; i++) {
      const cell = tr.children[i];
      const cs = cell && typeof cell.getAttribute === 'function' ? parseInt(cell.getAttribute('colspan'), 10) : 1;
      total += (Number.isFinite(cs) && cs > 0) ? cs : 1;
    }
    return Math.max(1, total);
  }

  function mountFieldInlineMessages(fieldId, items, maxSev, srPrefixFor) {
    const el = $(fieldId);
    if (!el || !items || items.length === 0) return;

    const msgId = 'stdMsg_' + fieldId;
    if (maxSev === 'fail') el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', msgId);

    const listDiv = document.createElement('div');
    listDiv.id = msgId;
    listDiv.className = 'std-msg-list';
    listDiv.innerHTML = items.map(a => {
      const sev = a.severity || maxSev;
      const srTxt = srPrefixFor(sev);
      return `<div class="std-msg-line std-${sev}"><span class="sr-only">${srTxt}</span>${a.html}</div>`;
    }).join('');

    const tr = el.closest ? el.closest('tr') : null;
    if (tr) {
      if (tr.classList) tr.classList.add(maxSev === 'fail' ? 'prop-row-std-fail' : 'prop-row-std-warn');
      const msgRow = document.createElement('tr');
      msgRow.id = 'stdMsgRow_' + fieldId;
      msgRow.className = `std-msg-row no-print std-${maxSev}`;
      const td = document.createElement('td');
      td.setAttribute('colspan', String(computeRowColspan(tr)));
      td.appendChild(listDiv);
      msgRow.appendChild(td);
      if (tr.parentNode) tr.parentNode.insertBefore(msgRow, tr.nextSibling || null);
      return;
    }

    // Fallback for non-table field layouts (flex/grid/[data-inline-host])
    const host = (el.closest && el.closest('[data-inline-host]')) || el.parentNode;
    if (host) {
      if (host.classList) host.classList.add(maxSev === 'fail' ? 'prop-row-std-fail' : 'prop-row-std-warn');
      const msgBox = document.createElement('div');
      msgBox.id = 'stdMsgRow_' + fieldId;
      msgBox.className = `std-msg-row no-print std-${maxSev}`;
      msgBox.appendChild(listDiv);
      host.appendChild(msgBox);
    }
  }

  function renderInlineStdAlerts(checks, invalidIdSet) {
    clearAllInlineStdAlerts();
    const isFa = appState.lang === 'fa';
    const byField = {};

    for (const chk of checks) {
      if (!chk.inlineAlerts || chk.inlineAlerts.length === 0) continue;
      for (const al of chk.inlineAlerts) {
        const fieldId = al.ownerKey ? inlineOwners[al.ownerKey] : al.targetId;
        if (!fieldId || !INLINE_FIELD_TABS[fieldId]) continue;
        if (invalidIdSet && invalidIdSet.has(fieldId)) continue;
        if (!byField[fieldId]) byField[fieldId] = [];
        byField[fieldId].push(al);
      }
    }

    const tabCounts = { 1: 0, 2: 0, 3: 0 };
    const tabSev = { 1: '', 2: '', 3: '' };
    const stdSrPrefix = sev => isFa
      ? (sev === 'fail' ? 'خطای استاندارد: ' : 'هشدار استاندارد: ')
      : (sev === 'fail' ? 'Standard error: ' : 'Standard warning: ');

    for (const fieldId of INLINE_ELIGIBLE_IDS) {
      const alerts = byField[fieldId];
      if (!alerts || alerts.length === 0) continue;
      const el = $(fieldId);
      if (!el) continue;

      const maxSev = alerts.some(a => a.severity === 'fail') ? 'fail' : 'warn';
      const tabNum = INLINE_FIELD_TABS[fieldId];
      tabCounts[tabNum] += alerts.length;
      if (maxSev === 'fail' || tabSev[tabNum] !== 'fail') tabSev[tabNum] = maxSev;

      el.classList.add(maxSev === 'fail' ? 'std-fail' : 'std-warn');
      mountFieldInlineMessages(fieldId, alerts, maxSev, stdSrPrefix);

      const qdId = QUICK_DOCK_MIRRORS[fieldId];
      if (qdId) {
        const qdEl = $(qdId);
        if (qdEl && !(invalidIdSet && invalidIdSet.has(qdId))) {
          qdEl.classList.add(maxSev === 'fail' ? 'std-fail' : 'std-warn');
          qdEl.setAttribute('title', alerts.map(a => a.text).join(' | '));
          const srEl = $('stdMsg_' + qdId);
          if (srEl) {
            srEl.textContent = alerts.map(a => stdSrPrefix(a.severity) + a.text).join(' | ');
            qdEl.setAttribute('aria-describedby', 'stdMsg_' + qdId);
          }
          if (maxSev === 'fail') qdEl.setAttribute('aria-invalid', 'true');
        }
      }
    }

    updateInputTabBadges(tabCounts, tabSev);
  }

  function renderInlineInputErrors(inlineErrors) {
    if (!inlineErrors || inlineErrors.length === 0) return;
    const isFa = appState.lang === 'fa';
    const byField = {};
    for (const item of inlineErrors) {
      if (!item.fieldId || !INLINE_FIELD_TABS[item.fieldId]) continue;
      if (!byField[item.fieldId]) byField[item.fieldId] = [];
      byField[item.fieldId].push(item);
    }
    const tabCounts = { 1: 0, 2: 0, 3: 0 };
    const tabSev = { 1: 'fail', 2: 'fail', 3: 'fail' };
    const errSrPrefix = () => (isFa ? 'خطای ورودی: ' : 'Input error: ');
    for (const fieldId of INLINE_ELIGIBLE_IDS) {
      const items = byField[fieldId];
      if (!items || items.length === 0) continue;
      if (!$(fieldId)) continue;
      tabCounts[INLINE_FIELD_TABS[fieldId]] += items.length;
      mountFieldInlineMessages(fieldId, items, 'fail', errSrPrefix);
    }
    updateInputTabBadges(tabCounts, tabSev);
  }

  function updatePrintMetadata() {
    const isFa = appState.lang === 'fa';
    const t = I18N[appState.lang];
    const dateStr = new Date().toLocaleDateString(isFa ? 'fa-IR-u-nu-latn' : 'en-US');
    const presetKeyMap = {
      urban12: 'presetUrban',
      mountain12: 'presetMountain',
      short10: 'presetShort',
      boundary: 'presetBoundary',
      custom: 'presetCustom'
    };
    const presetKey = $('presetSelect') ? $('presetSelect').value : 'custom';
    const presetStr = t[presetKeyMap[presetKey] || 'presetCustom'] || presetKey;
    const rawStdMode = (appState.lastResult && appState.lastResult.s && appState.lastResult.s.stdMode)
      || ($('stdModeSelect') ? $('stdModeSelect').value : 'EN');
    const stdStr = rawStdMode === 'EN_GB' ? t.optStdENGB : t.optStdEN;
    const stdShort = rawStdMode === 'EN_GB' ? 'BS EN + GB 19402' : 'BS EN';

    if ($('printMetaVer')) {
      $('printMetaVer').textContent = `${SOFTWARE_META.releaseTag} (${SOFTWARE_META.stdClause})`;
    }
    if ($('printMetaDate')) {
      $('printMetaDate').textContent = isFa ? `تاریخ: ${dateStr}` : `DATE: ${dateStr}`;
    }

    const buildDossierMetaHtml = verdictHtml => (
      `<span class="dos-meta-item"><bdi dir="ltr" class="mono">${escapeHtml(SOFTWARE_META.releaseTag)}</bdi></span>`
      + `<span class="t4-bar-sep" aria-hidden="true">·</span>`
      + `<span class="dos-meta-item"><span class="dos-meta-lbl">${escapeHtml(t.dbLblStd)}:</span> <strong>${escapeHtml(stdStr)}</strong></span>`
      + `<span class="t4-bar-sep" aria-hidden="true">·</span>`
      + `<span class="dos-meta-item"><span class="dos-meta-lbl">${escapeHtml(t.dbLblPreset)}:</span> <strong>${escapeHtml(presetStr)}</strong></span>`
      + `<span class="t4-bar-sep" aria-hidden="true">·</span>`
      + `<span class="dos-meta-item">${verdictHtml}</span>`
      + `<span class="t4-bar-sep" aria-hidden="true">·</span>`
      + `<span class="dos-meta-item dos-meta-date"><bdi dir="ltr" class="mono">${escapeHtml(dateStr)}</bdi></span>`
    );

    if (!appState.lastResult || !appState.lastInputValidation.valid) {
      if ($('printMetaStd')) {
        $('printMetaStd').textContent = isFa
          ? `${t.dbLblStd}: ${stdShort} · ${t.dbLblPreset}: ${presetStr} · وضعیت: ورودی نامعتبر`
          : `${t.dbLblStd}: ${stdShort} · ${t.dbLblPreset}: ${presetStr} · STATUS: INVALID INPUT`;
      }
      if ($('dossierMetaBlock')) {
        const invHtml = `${statusStampHtml('fail')} <strong style="color:var(--fail-fg);">${isFa ? 'ورودی نامعتبر' : 'INVALID INPUT'}</strong>`;
        $('dossierMetaBlock').innerHTML = buildDossierMetaHtml(invHtml);
      }
      return;
    }

    const { allScenarios } = appState.lastResult;
    const { nActive, nPass, overallState } = allScenarios.designEnvelope.summary;
    const envVerdictCode = `${overallState.toUpperCase()} [${nPass} / ${nActive}]`;
    if ($('printMetaStd')) {
      $('printMetaStd').textContent = isFa
        ? `${t.dbLblStd}: ${stdShort} · ${t.dbLblPreset}: ${presetStr} · ${envVerdictCode}`
        : `${t.dbLblStd}: ${stdShort} · ${t.dbLblPreset}: ${presetStr} · ${envVerdictCode}`;
    }
    if ($('dossierMetaBlock')) {
      const verdictHtml = `${statusStampHtml(overallState)} <bdi dir="ltr" class="mono dos-verdict-code">${escapeHtml(envVerdictCode)}</bdi>`;
      $('dossierMetaBlock').innerHTML = buildDossierMetaHtml(verdictHtml);
    }
  }

  function renderInvalidUI(valRes) {
    if (typeof closeStdRefCard === 'function') closeStdRefCard();
    appState.lastEnvChecks = null;
    appState.lastEnvChecksById = null;
    appState.lastActiveStdRefs = null;
    if ($('stdRefAppendixBody')) $('stdRefAppendixBody').innerHTML = '';
    clearAllInlineStdAlerts();
    renderInlineInputErrors(valRes.inlineErrors);
    const t = I18N[appState.lang];
    const isFa = appState.lang === 'fa';
    appState.lastResult = null;
    document.body.classList.add('has-invalid-inputs');
    $('slackAlertBanner').classList.remove('visible');
    $('inputErrorBanner').classList.add('visible');
    $('inputErrorMsg').textContent = (isFa ? 'خطای اعتبارسنجی ورودی: ' : 'Input Validation Error: ') + valRes.errors.join(' | ');

    // Clear stale KPIs so invalid input NEVER displays stale PASS outputs
    const invLbl = isFa ? 'نامعتبر' : 'INVALID';
    const invSubLbl = isFa ? 'ورودی نامعتبر' : 'INVALID INPUT';
    $('datGeomVal').textContent = invLbl;
    $('datGeomSub').textContent = isFa ? 'لطفاً فیلدهای مشخص‌شده با کادر قرمز را اصلاح کنید' : 'Please fix highlighted invalid inputs';
    $('kpiPower').classList.remove('out-of-range');
    $('kpiPower').title = '';
    $('kpiPower').textContent = '—';
    $('kpiPowerSub').classList.remove('wrap-sub');
    $('kpiPowerSub').textContent = invSubLbl;
    $('kpiGR').textContent = '—';
    $('kpiGearSub').textContent = invSubLbl;
    $('kpiBrake').textContent = '—';
    $('kpiBrakeSub').textContent = invSubLbl;
    $('kpiTension').textContent = '—';
    $('kpiTensionSub').textContent = invSubLbl;

    const invOpen = $('inRopeLoop').value === 'open';
    const invSheltered = !!($('inStationWindShelter') && $('inStationWindShelter').value === 'sheltered');
    const invActive = getActiveCheckCount(invOpen, invSheltered);
    const stBtn = $('overallStatusBtn');
    stBtn.className = 'status-stamp-btn fail';
    $('overallStatusText').textContent = t.overallInvalid;
    $('overallStatusCode').textContent = `FAIL [0 / ${invActive}]`;

    const navCnt = $('navComplianceCount');
    navCnt.textContent = 'ERR';
    navCnt.className = 'tab-count fail';

    $('csTotalVal').textContent = String(invActive);
    $('csPassVal').textContent = '0';
    $('csWarnVal').textContent = '0';
    $('csFailVal').textContent = String(invActive);
    if ($('t4VerdictStamp')) $('t4VerdictStamp').innerHTML = statusStampHtml('fail');

    const errSummary = escapeHtml(valRes.errors.join(' · '));
    const guardLbl = isFa ? 'کنترل ورودی' : 'INPUT GUARD';
    const invalidRow4 = `<tr><td class="mono chk-cell-id" data-col-label="${escapeHtml(t.thChkId)}" style="font-weight:700; color:var(--fail-fg);">ERR-IN</td><td class="chk-cell-name" data-col-label="${escapeHtml(t.thT4Criterion)}"><strong>${isFa ? 'خطای اعتبارسنجی ورودی‌ها' : 'Input Validation Error'}</strong><div class="chk-short-reason chk-reason-fail">${errSummary}</div></td><td class="chk-cell-inputs" data-col-label="${escapeHtml(t.thT4Inputs)}">—</td><td class="num-cell chk-cell-actual" data-col-label="${escapeHtml(t.thCalcVal)}">${invLbl}</td><td class="num-cell chk-cell-limit" data-col-label="${escapeHtml(t.thT4AllowLim)}">—</td><td class="chk-cell-ref ${isFa ? '' : 'mono'}" data-col-label="${escapeHtml(t.thT4Ref)}">${guardLbl}</td><td class="chk-cell-status" data-col-label="${escapeHtml(t.thStatus)}">${statusStampHtml('fail')}</td></tr>`;
    $('validationTableBody').innerHTML = invalidRow4;
    $('tab2ChecksBody').innerHTML = `<tr><td colspan="5" style="color:var(--fail-fg); font-weight:600;">${isFa ? 'محاسبه متوقف شد — ورودی نامعتبر:' : 'Calculation halted — invalid input:'} ${errSummary}</td></tr>`;
    $('tensionMatrixBody').innerHTML = `<tr><td colspan="7" style="color:var(--fail-fg); font-weight:600;">${errSummary}</td></tr>`;
    $('tab1SummaryBody').innerHTML = `<tr><td colspan="4" style="color:var(--fail-fg); font-weight:600;">${errSummary}</td></tr>`;
    $('driveSpecBody').innerHTML = `<tr><td colspan="4" style="color:var(--fail-fg); font-weight:600;">${errSummary}</td></tr>`;
    $('brakeSpecBody').innerHTML = `<tr><td colspan="4" style="color:var(--fail-fg); font-weight:600;">${errSummary}</td></tr>`;
    const invScenHead = `<tr><th>${isFa ? 'شاخص خروجی' : 'Output Parameter'}</th><th>${isFa ? 'نامتقارن بحرانی' : 'Critical Asymmetric'}</th><th>${isFa ? 'متقارن پُر' : 'Symmetric Full'}</th><th>${isFa ? 'دستی Custom' : 'Custom'}</th></tr>`;
    const invScenBody = `<tr><td colspan="4" style="color:var(--fail-fg); font-weight:600;">${errSummary}</td></tr>`;
    if ($('tab3ScenarioHead')) $('tab3ScenarioHead').innerHTML = invScenHead;
    if ($('tab3ScenarioBody')) $('tab3ScenarioBody').innerHTML = invScenBody;
    if ($('dossierScenarioHead')) $('dossierScenarioHead').innerHTML = invScenHead;
    if ($('dossierScenarioBody')) $('dossierScenarioBody').innerHTML = invScenBody;
    $('calcSheetBody').innerHTML = `<tr><td colspan="4" style="color:var(--fail-fg); font-weight:600;">${isFa ? 'گزارش محاسباتی نامعتبر — ' : 'Invalid Calculation Sheet — '}${errSummary}</td></tr>`;
    $('dossierChecksBody').innerHTML = `<tr><td class="mono" style="font-weight:700; color:var(--fail-fg);">ERR-IN</td><td><strong>${t.overallInvalid}</strong></td><td style="color:var(--fail-fg);">${errSummary}</td><td class="${isFa ? '' : 'mono'}">${guardLbl}</td><td>${statusStampHtml('fail')}</td></tr>`;

    // Clear stale Tab 01 elevation SVG, internal geometry text nodes & header ref
    $('t1GeomRef').textContent = isFa ? 'هندسه خط نامعتبر' : 'INVALID TRACK GEOMETRY';
    if ($('t1TxtH')) $('t1TxtH').textContent = 'H = —';
    if ($('t1TxtLh')) $('t1TxtLh').textContent = 'L_h = — | L = —';
    if ($('t1TxtAlpha')) $('t1TxtAlpha').textContent = 'α = —';
    if ($('t1ElevContent')) $('t1ElevContent').classList.add('hidden');
    if ($('t1ElevInvalid')) $('t1ElevInvalid').classList.remove('hidden');
    if ($('t1ElevInvalidTxt')) {
      $('t1ElevInvalidTxt').textContent = isFa
        ? 'ورودی نامعتبر — پروفیل هندسی قابل ترسیم نیست'
        : 'INVALID INPUT — ELEVATION PROFILE UNAVAILABLE';
      $('t1ElevInvalidTxt').setAttribute('font-family', isFa ? 'VazirmatnEmbedded, Tahoma, sans-serif' : 'Consolas, monospace');
    }

    // Clear stale input hints
    $('hintGrade').innerHTML = isFa ? 'شیب: —' : 'Grade: —';
    $('hintKmh').innerHTML = '<bdi class="mono">— km/h</bdi>';
    $('hintPayload').innerHTML = isFa ? 'بار مفید: —' : 'Payload: —';
    $('hintRatioBull').innerHTML = '<bdi class="mono">D/d = —</bdi>';
    $('hintRatioRet').innerHTML = invOpen
      ? (isFa ? '— (حلقه باز)' : '— (Open Loop)')
      : '<bdi class="mono">D/d = —</bdi>';

    // Clear stale Statusbar wind & slack info
    $('sbWindInfo').innerHTML = `<strong style="color:var(--fail-fg);">${isFa ? 'بار باد عرضی: نامعتبر (ورودی خطادار)' : 'Lateral wind: INVALID (input error)'}</strong>`;
    $('sbSlackInfo').innerHTML = `<strong style="color:var(--fail-fg);">${t.overallInvalid}</strong>`;

    // Clear stale chart cursor tags & redraw canvases with invalid state
    $('chartCursorTag1').textContent = invLbl;
    $('chartCursorTag2').textContent = invLbl;
    drawCharts();

    // Clear stale Tab 05 telemetry & SVG labels
    if ($('simHudDir')) $('simHudDir').textContent = '—';
    $('simHudPos').textContent = 'x = —';
    $('simHudVel').textContent = 'v = —';
    $('simHudT1').textContent = 'T₁ = —';
    $('simHudT2').textContent = 'T₂ = —';
    $('simHudP').textContent = 'P = —';
    $('simHudZone').textContent = invSubLbl;
    $('simHudZone').className = 'badge-rect fail';
    $('simHudZone').style.direction = isFa ? 'rtl' : 'ltr';
    $('simHudZone').style.fontFamily = isFa ? 'var(--font-fa)' : 'var(--font-mono)';
    $('svgT1Badge').textContent = 'T₁ = —';
    $('svgT2Badge').textContent = 'T₂ = —';
    $('svgMotorKw').textContent = '—';
    $('svgGRVal').textContent = '—';
    $('svgBullInfo').textContent = 'D = —';
    $('svgRetInfo').textContent = invOpen ? '' : 'D = —';
    $('svgT0Val').textContent = invOpen ? (isFa ? 'باز' : 'Open') : '—';
    $('topReturnAssembly').style.display = invOpen ? 'none' : '';
    $('returnGroup').style.display = invOpen ? 'none' : '';
    $('topTail1').style.display = invOpen ? 'none' : '';
    $('topTail2').style.display = invOpen ? 'none' : '';
    $('sideRetSheave').style.display = invOpen ? 'none' : '';
    $('sideTailCable').style.display = invOpen ? 'none' : '';
    $('svgRetTitle').textContent = invOpen ? t.svgRetTitleOpen : t.svgRetTitle;
    $('svgRetTitle').setAttribute('font-size', invOpen ? '10.2' : '11.5');
    $('sideBotLbl').textContent = invOpen ? t.sideBotLblOpen : t.sideBotLbl;
    $('topCar1Pax').textContent = '—';
    $('topCar2Pax').textContent = '—';
    $('sideTxtH').textContent = 'H = —';
    $('sideTxtLh').textContent = 'L = —';
    $('sideTxtAlpha').textContent = 'α = —';
    $('topBrakeOverlay').classList.add('hidden');

    // Explicitly suspend simulator controls & show stopped state
    resetBrakeState();
    $('btnPlayPause').disabled = true;
    $('btnReverse').disabled = true;
    $('btnEmergBrake').disabled = true;
    $('simScrubber').disabled = true;
    $('txtPlayPause').textContent = isFa ? 'متوقف (ورودی نامعتبر)' : 'Stopped (Invalid)';
    setPlayPauseIcon(false);

    // Clear stale Tab 06 input summary & render D6 Design Basis panel (blocked state with raw values & out_of_range)
    const invPresetKey = $('presetSelect') ? $('presetSelect').value : 'custom';
    const invBasisModel = buildDesignBasisModel(valRes.s, null, null, valRes, {
      presetKey: invPresetKey,
      isCustom: invPresetKey === 'custom'
    });
    const invBasisView = formatDesignBasisForView(invBasisModel, appState.lang);
    const invHeaderHtml = renderDesignBasisHeaderHtml(invBasisView);
    if ($('t4StdBadge') && invBasisView && invBasisView.header) {
      $('t4StdBadge').textContent = invBasisView.header.stdLabel;
    }
    if ($('t4ScenarioVal') && invBasisView && invBasisView.header) {
      $('t4ScenarioVal').textContent = invBasisView.header.presetLabel;
    }
    if ($('dossierDesignBasisWrap')) {
      $('dossierDesignBasisWrap').innerHTML = renderDesignBasisTableHtml(invBasisView, 'dossierDesignBasisBody');
    }
    if ($('invalidDesignBasisWrap')) {
      $('invalidDesignBasisWrap').classList.remove('hidden');
      $('invalidDesignBasisWrap').innerHTML = `<div class="sheet-box invalid-basis-box">`
        + invHeaderHtml
        + renderDesignBasisTableHtml(invBasisView, 'invalidDesignBasisBody')
        + `</div>`;
    }
    if ($('dossierEnvNotesBody')) {
      $('dossierEnvNotesBody').innerHTML = `<div class="dossier-env-item" style="border-inline-start-color:var(--fail-fg); color:var(--fail-fg); font-weight:600;">${errSummary}</div>`;
    }
    if ($('envComboStatus')) $('envComboStatus').classList.add('hidden');
    if ($('hintRopeQEff')) {
      $('hintRopeQEff').classList.add('hidden');
      $('hintRopeQEff').innerHTML = '';
    }
    if ($('hintRopeProvenance')) $('hintRopeProvenance').innerHTML = '';
    if ($('hintFrStd')) $('hintFrStd').innerHTML = '';
    if ($('hintFrollerStd')) $('hintFrollerStd').innerHTML = '';
    if ($('hintJrotBasis')) $('hintJrotBasis').innerHTML = '';
    if ($('hintStationShelter')) $('hintStationShelter').innerHTML = '';
    if ($('hintIceLoad')) $('hintIceLoad').textContent = '—';
    if ($('hintSnowLoad')) $('hintSnowLoad').textContent = '—';
    updatePrintMetadata();
    if ($('dossierComplianceRef')) $('dossierComplianceRef').textContent = t.refDosSec3;
    if ($('t4EnvelopeScopeNote')) $('t4EnvelopeScopeNote').textContent = '';
    if ($('dossierComplianceScope')) $('dossierComplianceScope').textContent = '';
  }

  function getRopeStdRef(core) {
    return (core === 'IWRC' ? ROPE_STD.IWRC : ROPE_STD.FC).badgeRef;
  }

  function syncRopeCoreUI(core) {
    const useCore = core === 'IWRC' ? 'IWRC' : 'FC';
    const cat = ROPE_CATALOG[useCore];
    const sel = $('inRopeCatalog');
    if (sel && sel.options) {
      for (let i = 0; i < sel.options.length; i++) {
        const opt = sel.options[i];
        if (opt.value !== 'custom' && cat[opt.value]) {
          const c = cat[opt.value];
          opt.textContent = `d = ${c.d} mm | MBL = ${c.mbl} kN | q = ${c.q.toFixed(2)} kg/m`;
        }
      }
    }
    if ($('ropeClassBadge')) $('ropeClassBadge').textContent = `${ROPE_STD.CLASS_LABEL} · ${ROPE_STD.GRADE_RR} MPa`;
  }

  function syncPaxMaxFromCap() {
    const cp = parseStrictNumber($('inCap'));
    const capUpper = DESIGN_STD.CAP_MAX;
    const maxCap = (cp.ok && Number.isInteger(cp.val) && cp.val >= 1 && cp.val <= capUpper) ? String(cp.val) : String(capUpper);
    $('inPaxUp').setAttribute('max', maxCap);
    $('inPaxDown').setAttribute('max', maxCap);
  }

  function syncOpenLoopLocks(isOpenLoop) {
    $('inT0').disabled = isOpenLoop;
    $('qdT0').disabled = isOpenLoop;
    $('inDret').disabled = isOpenLoop;
    $('btnAutoT0').disabled = isOpenLoop;
    $('btnSlackAutoT0').disabled = isOpenLoop;
    $('hintT0Open').classList.toggle('hidden', !isOpenLoop);
    if ($('hintSheaveBearingOpen')) $('hintSheaveBearingOpen').classList.toggle('hidden', !isOpenLoop);
  }

  function syncJrotElsewhereUI() {
    const row = $('jrotElsewhereRow');
    const cb = $('inJrotAccountedElsewhere');
    if (!row || !cb) return;
    const jp = parseStrictNumber($('inJrot'));
    const isZero = jp.ok && jp.val <= 1e-12;
    cb.disabled = !isZero;
    if (!isZero) cb.checked = false;
    row.classList.toggle('hidden', !isZero);
  }

  function renderPresetCustomAdjustHint() {
    const row = $('customPaxAdjustRow');
    const hint = $('hintCustomPaxAdjust');
    if (!row || !hint) return;
    const rec = appState.lastPresetCustomAdjust;
    if (!rec || !rec.adj || !rec.adj.adjusted) {
      hint.textContent = '';
      row.classList.add('hidden');
      return;
    }
    const fmt = formatPresetCustomAdjustNotice(rec.adj, rec.presetKey, appState.lang);
    hint.textContent = fmt ? fmt.inlineText : '';
    row.classList.toggle('hidden', !fmt);
  }

  function syncRopeSpecsFromModel(dRaw, core) {
    const parsedD = parseRawStrictNumber(dRaw);
    if (parsedD.ok) {
      const std = computeStandardRopeProps(parsedD.val, core);
      if (std) {
        $('inMBL').value = std.mbl;
        $('inRopeQ').value = std.q;
        $('inRopeCatalog').value = std.catalogKey;
        return;
      }
    }
    $('inRopeCatalog').value = 'custom';
  }

  function renderUI() {
    if (typeof closeStdRefCard === 'function') closeStdRefCard();
    appState.renderCount += 1;
    // Sync rope core catalog labels & standard reference badge
    syncRopeCoreUI($('inRopeCore') ? $('inRopeCore').value : 'FC');
    // Keep custom passenger spinner ceiling strictly aligned with current capacity
    syncPaxMaxFromCap();

    // Open-loop T0, return sheave & optimizer lock guard (GB 19402 §5.11.1) + Roof Snow Area + Jrot=0 basis lock
    syncOpenLoopLocks($('inRopeLoop').value === 'open');
    if ($('inRoofArea')) $('inRoofArea').disabled = !($('inSnowEnabled') && $('inSnowEnabled').checked);
    syncJrotElsewhereUI();
    renderPresetCustomAdjustHint();

    // Sync raw Quick Dock values in Tab 05 BEFORE invalid exit so Tab 05 always matches Tab 01/02
    if ($('qdL').value !== $('inL').value) $('qdL').value = $('inL').value;
    if ($('qdH').value !== $('inH').value) $('qdH').value = $('inH').value;
    if ($('qdV').value !== $('inV').value) $('qdV').value = $('inV').value;
    if ($('qdT0').value !== $('inT0').value) $('qdT0').value = $('inT0').value;
    if ($('qdLoadMode').value !== $('inLoadMode').value) $('qdLoadMode').value = $('inLoadMode').value;

    const valRes = validateAndReadInputs();
    appState.lastInputValidation = valRes;

    // Highlight invalid inputs cleanly without mutating user text
    document.querySelectorAll('.eng-input').forEach(el => el.classList.remove('input-invalid'));
    valRes.invalidIds.forEach(id => { if ($(id)) $(id).classList.add('input-invalid'); });

    if (!valRes.valid) {
      renderInvalidUI(valRes);
      return;
    }

    document.body.classList.remove('has-invalid-inputs');
    $('inputErrorBanner').classList.remove('visible');
    if ($('invalidDesignBasisWrap')) {
      $('invalidDesignBasisWrap').classList.add('hidden');
      $('invalidDesignBasisWrap').innerHTML = '';
    }
    if ($('globalNoticeBanner') && $('globalNoticeBanner').dataset.source === 'loadJsonInvalid') {
      delete $('globalNoticeBanner').dataset.source;
      setGlobalNotice('');
    }

    // Keep independent Custom passenger state synced from the always-editable Custom fields
    customPaxState.up = String($('inPaxUp').value);
    customPaxState.down = String($('inPaxDown').value);

    const s = valRes.s;
    const allScenarios = computeAllLoadScenarios(s, customPaxState);
    const activeSc = allScenarios.scenarios[allScenarios.activeKey];
    const r = activeSc.r;
    appState.lastResult = { s, r, allScenarios };
    const t = I18N[appState.lang];
    const isFa = appState.lang === 'fa';

    // Re-enable simulator controls when inputs return to valid state (preserving emergency-brake Reverse lock)
    $('btnPlayPause').disabled = false;
    $('btnEmergBrake').disabled = false;
    $('simScrubber').disabled = false;
    if (typeof syncBrakeControlUI === 'function') syncBrakeControlUI();
    else $('btnReverse').disabled = !!anim.braking;
    $('txtPlayPause').textContent = anim.playing ? t.btnPause : t.btnPlay;
    setPlayPauseIcon(anim.playing);

    // Input hints (fully bilingual) — disclose reconciled effective angle whenever typed inAlpha differs from asin(H/L)
    const alphaRawParsed = parseStrictNumber($('inAlpha'));
    const alphaDiffers = alphaRawParsed.ok && Math.abs(alphaRawParsed.val - r.alphaDeg) >= 0.005;
    $('hintGrade').innerHTML = isFa
      ? `شیب: <bdi class="mono">${r.gradePct.toFixed(1)}%</bdi>${alphaDiffers ? ` · <bdi dir="ltr" class="mono">α_calc = ${r.alphaDeg.toFixed(2)}°</bdi>` : ''}`
      : `Grade: ${r.gradePct.toFixed(1)}%${alphaDiffers ? ` · α_calc: ${r.alphaDeg.toFixed(2)}°` : ''}`;
    $('hintKmh').innerHTML = `<bdi class="mono">${(s.v * 3.6).toFixed(1)} km/h</bdi>`;
    $('hintPayload').innerHTML = isFa
      ? `بار مفید: <bdi class="mono">${r.maxPax * s.paxMass} kg</bdi>`
      : `Payload: ${r.maxPax * s.paxMass} kg`;
    $('hintRatioBull').innerHTML = `<bdi class="mono">D/d = ${r.ratioBull.toFixed(1)}</bdi>`;
    $('hintRatioRet').innerHTML = r.hasReturnSheave
      ? `<bdi class="mono">D/d = ${r.ratioRet.toFixed(1)}</bdi>`
      : (isFa ? '— (حلقه باز)' : '— (Open Loop)');
    if ($('hintWheelAbt') && r.abtLoop) {
      $('hintWheelAbt').innerHTML = isFa
        ? `قوس دوراهی ابت (<bdi dir="ltr" class="mono">${r.abtLoop.xStart.toFixed(0)}–${r.abtLoop.xEnd.toFixed(0)} m</bdi>): <bdi dir="ltr" class="mono">f_r,Abt = ${r.abtLoop.effectiveFr.toFixed(3)}</bdi>`
        : `Abt loop bend (<bdi dir="ltr" class="mono">${r.abtLoop.xStart.toFixed(0)}–${r.abtLoop.xEnd.toFixed(0)} m</bdi>): <bdi dir="ltr" class="mono">f_r,Abt = ${r.abtLoop.effectiveFr.toFixed(3)}</bdi>`;
    }
    if (r.physicalConsistency) {
      const pc = r.physicalConsistency;
      if ($('hintFrStd')) {
        $('hintFrStd').innerHTML = isFa
          ? `حداقل استاندارد: <bdi dir="ltr" class="mono">≥ ${pc.fr.stdMin.toFixed(3)}</bdi> (<bdi dir="ltr">${pc.fr.clause}</bdi>)`
          : `Standard min: <bdi dir="ltr" class="mono">≥ ${pc.fr.stdMin.toFixed(3)}</bdi> (${pc.fr.clause})`;
      }
      if ($('hintFrollerStd')) {
        $('hintFrollerStd').innerHTML = isFa
          ? `حداقل رولر لاینردار: <bdi dir="ltr" class="mono">≥ ${pc.froller.stdMin.toFixed(3)}</bdi> (لاستیکی <bdi dir="ltr" class="mono">${pc.froller.rubberStd.toFixed(3)}</bdi> — <bdi dir="ltr">${pc.froller.clause}</bdi>)`
          : `Lined-roller min: <bdi dir="ltr" class="mono">≥ ${pc.froller.stdMin.toFixed(3)}</bdi> (rubber <bdi dir="ltr" class="mono">${pc.froller.rubberStd.toFixed(3)}</bdi> — ${pc.froller.clause})`;
      }
      if ($('hintJrotBasis')) {
        if (pc.jrot.unacknowledgedZero) {
          $('hintJrotBasis').innerHTML = isFa
            ? `<span style="color:var(--warn-fg); font-weight:600;">محدودیت مدل: اینرسی چرخان حذف شده (<bdi dir="ltr" class="mono">m_eq,rot = 0</bdi>) — تیک زیر را فقط در صورت محاسبه جداگانه فعال کنید</span>`
            : `<span style="color:var(--warn-fg); font-weight:600;">Model Limitation: rotating inertia omitted (<bdi dir="ltr" class="mono">m_eq,rot = 0</bdi>) — check below only if accounted for elsewhere</span>`;
        } else if (pc.jrot.accountedElsewhere) {
          $('hintJrotBasis').innerHTML = isFa
            ? `<span style="color:var(--ink-secondary); font-weight:600;">فرض اعلام‌شده: اینرسی چرخان جای دیگری حساب شده (<bdi dir="ltr" class="mono">m_eq,rot = 0</bdi>)</span>`
            : `<span style="color:var(--ink-secondary); font-weight:600;">Declared basis: rotating inertia accounted elsewhere (<bdi dir="ltr" class="mono">m_eq,rot = 0</bdi>)</span>`;
        } else {
          $('hintJrotBasis').innerHTML = isFa
            ? `ارجاع‌شده به محور فلکه محرک (<bdi dir="ltr" class="mono">m_eq,rot = ${r.mEqRot.toFixed(0)} kg</bdi>)`
            : `Referred to bullwheel shaft (<bdi dir="ltr" class="mono">m_eq,rot = ${r.mEqRot.toFixed(0)} kg</bdi>)`;
        }
      }
    }

    // Station wind-shelter live hint directly from pure model r.outOfServiceOverturning
    if ($('hintStationShelter') && r.outOfServiceOverturning) {
      const oos = r.outOfServiceOverturning;
      if (oos.sheltered) {
        $('hintStationShelter').innerHTML = isFa
          ? `معاف طبق <bdi dir="ltr">${oos.en.clause}</bdi> و <bdi dir="ltr">${oos.gb.clause}</bdi> (پناهگاه سازه‌ای ایستگاه راستی‌آزمایی شود)`
          : `Exempt per ${oos.en.clause} &amp; ${oos.gb.clause} (verify station enclosure)`;
      } else {
        const oosColor = oos.status === 'fail' ? 'var(--fail-fg)' : 'var(--pass-fg)';
        const enSotStr = Number.isFinite(oos.en.Sot) ? oos.en.Sot.toFixed(2) : '∞';
        const gbSotStr = Number.isFinite(oos.gb.Sot) ? oos.gb.Sot.toFixed(2) : '∞';
        const valStr = oos.gb.activeInMode
          ? `EN ${enSotStr} | GB ${gbSotStr}`
          : `${enSotStr}`;
        $('hintStationShelter').innerHTML = isFa
          ? `<span style="color:${oosColor}; font-weight:600;">واژگونی خارج از بهره‌برداری: <bdi dir="ltr" class="mono">S_ot,oos = ${valStr} (≥ ${oos.otSfMin.toFixed(2)})</bdi></span>`
          : `<span style="color:${oosColor}; font-weight:600;">Out-of-service: <bdi dir="ltr" class="mono">S_ot,oos = ${valStr} (≥ ${oos.otSfMin.toFixed(2)})</bdi></span>`;
      }
    }

    // Tab 02 quiet hint under Unit Rope Mass (q) — strictly shown only when Ice Curtain is active
    if ($('hintRopeQEff')) {
      if (r.iceEnabled && r.envCombos && r.envCombos.active) {
        const c1 = r.envCombos.combo1;
        const c2 = r.envCombos.combo2;
        $('hintRopeQEff').classList.remove('hidden');
        $('hintRopeQEff').innerHTML = isFa
          ? `جرم مؤثر با یخ: <bdi dir="ltr" class="mono"><span class="sym"><i>q</i><sub>eff</sub></span> = ${c1.qEff.toFixed(2)} / ${c2.qEff.toFixed(2)} kg/m</bdi>`
          : `Effective w/ ice: <bdi dir="ltr" class="mono"><span class="sym"><i>q</i><sub>eff</sub></span> = ${c1.qEff.toFixed(2)} / ${c2.qEff.toFixed(2)} kg/m</bdi>`;
      } else {
        $('hintRopeQEff').classList.add('hidden');
        $('hintRopeQEff').innerHTML = '';
      }
    }

    // Optional Ice & Roof Snow live hints + Dual-Combination status box (strictly model-driven)
    if ($('hintIceLoad')) {
      $('hintIceLoad').innerHTML = r.iceEnabled
        ? (isFa
          ? `فعال: <bdi dir="ltr" class="mono">w_ice = ${r.wIceNm.toFixed(2)} N/m (q_ice = ${r.qIceKgM.toFixed(2)} kg/m)</bdi> · دو ترکیب <bdi dir="ltr">${r.iceComboClause}</bdi>`
          : `ON: <bdi dir="ltr" class="mono">w_ice = ${r.wIceNm.toFixed(2)} N/m (q_ice = ${r.qIceKgM.toFixed(2)} kg/m)</bdi> · Dual Combo ${r.iceComboClause}`)
        : (isFa ? 'خاموش — <bdi dir="ltr" class="mono">q_ice = 0</bdi>' : 'OFF — q_ice = 0');
    }
    if ($('hintSnowLoad')) {
      $('hintSnowLoad').innerHTML = r.snowEnabled
        ? (isFa
          ? `فعال: <bdi class="mono">${r.snowPressureKnM2.toFixed(2)} kN/m² → m_snow = ${r.mSnow.toFixed(1)} kg</bdi> (متقارن و یک‌طرفه هر دو واگن در پوش طراحی؛ خارج از M_rest)`
          : `ON: <bdi class="mono">${r.snowPressureKnM2.toFixed(2)} kN/m² → m_snow = ${r.mSnow.toFixed(1)} kg</bdi> (both-car &amp; one-sided in Design Envelope; excl. from M_rest)`)
        : (isFa ? 'خاموش — m_snow = 0' : 'OFF — m_snow = 0');
    }
    if ($('envComboStatus')) {
      if (r.iceEnabled && r.envCombos && r.envCombos.active) {
        const g = r.envCombos.governing;
        const c1 = r.envCombos.combo1;
        const c2 = r.envCombos.combo2;
        const symFormula = `<bdi dir="ltr" class="mono"><span class="sym"><i>q</i><sub>eff</sub></span> = <span class="sym"><i>q</i></span> + <span class="sym"><i>k</i><sub>ice</sub></span>·<span class="sym"><i>q</i><sub>ice</sub></span></bdi>`;
        $('envComboStatus').classList.remove('hidden');
        $('envComboStatus').innerHTML = isFa
          ? `<strong>ارزیابی جداگانه دو ترکیب <bdi dir="ltr">${r.envCombos.clause}</bdi></strong> — ${symFormula}<br>`
            + `<bdi dir="ltr" class="mono"><strong>${c1.id}</strong></bdi> (<bdi dir="ltr" class="mono">${c1.windPct}%</bdi> باد، <bdi dir="ltr" class="mono"><span class="sym"><i>k</i><sub>ice</sub></span>=${c1.iceFactor.toFixed(2)}</bdi>) ← <bdi dir="ltr" class="mono"><span class="sym"><i>q</i><sub>eff</sub></span>=${c1.qEff.toFixed(2)} kg/m | <span class="sym"><i>S</i><sub>ot</sub></span>=${c1.Sot.toFixed(2)}, <span class="sym"><i>T</i><sub>max</sub></span>=${c1.Tmax.toFixed(1)} kN, <span class="sym"><i>P</i><sub>mot</sub></span>=${c1.Pmotor.toFixed(1)} kW</bdi><br>`
            + `<bdi dir="ltr" class="mono"><strong>${c2.id}</strong></bdi> (<bdi dir="ltr" class="mono">${c2.windPct}%</bdi> باد، <bdi dir="ltr" class="mono"><span class="sym"><i>k</i><sub>ice</sub></span>=${c2.iceFactor.toFixed(2)}</bdi>) ← <bdi dir="ltr" class="mono"><span class="sym"><i>q</i><sub>eff</sub></span>=${c2.qEff.toFixed(2)} kg/m | <span class="sym"><i>S</i><sub>ot</sub></span>=${c2.Sot.toFixed(2)}, <span class="sym"><i>T</i><sub>max</sub></span>=${c2.Tmax.toFixed(1)} kN, <span class="sym"><i>P</i><sub>mot</sub></span>=${c2.Pmotor.toFixed(1)} kW</bdi><br>`
            + `ترکیب حاکم ← واژگونی: <bdi dir="ltr" class="mono"><strong>${g.wind}</strong></bdi> | کشش/موتور/ترمز: <bdi dir="ltr" class="mono"><strong>${g.tension}/${g.motor}/${g.brake}</strong></bdi>`
          : `<strong>Separate ${r.envCombos.clause} Combinations</strong> — ${symFormula}<br>`
            + `<bdi dir="ltr" class="mono"><strong>${c1.id}</strong> (${c1.windPct}%W, <span class="sym"><i>k</i><sub>ice</sub></span>=${c1.iceFactor.toFixed(2)}): <span class="sym"><i>q</i><sub>eff</sub></span>=${c1.qEff.toFixed(2)} kg/m | <span class="sym"><i>S</i><sub>ot</sub></span>=${c1.Sot.toFixed(2)}, <span class="sym"><i>T</i><sub>max</sub></span>=${c1.Tmax.toFixed(1)} kN, <span class="sym"><i>P</i><sub>mot</sub></span>=${c1.Pmotor.toFixed(1)} kW</bdi><br>`
            + `<bdi dir="ltr" class="mono"><strong>${c2.id}</strong> (${c2.windPct}%W, <span class="sym"><i>k</i><sub>ice</sub></span>=${c2.iceFactor.toFixed(2)}): <span class="sym"><i>q</i><sub>eff</sub></span>=${c2.qEff.toFixed(2)} kg/m | <span class="sym"><i>S</i><sub>ot</sub></span>=${c2.Sot.toFixed(2)}, <span class="sym"><i>T</i><sub>max</sub></span>=${c2.Tmax.toFixed(1)} kN, <span class="sym"><i>P</i><sub>mot</sub></span>=${c2.Pmotor.toFixed(1)} kW</bdi><br>`
            + `Governing → Overturning: <bdi dir="ltr" class="mono"><strong>${g.wind}</strong></bdi> | Tension/Drive/Brake: <bdi dir="ltr" class="mono"><strong>${g.tension}/${g.motor}/${g.brake}</strong></bdi>`;
      } else {
        $('envComboStatus').classList.add('hidden');
        $('envComboStatus').innerHTML = '';
      }
    }

    // Slack banner (contextual message for open vs closed loop + separate Normal vs Emergency breakdown, F-14)
    const envHasSlack = !!(allScenarios.designEnvelope && allScenarios.designEnvelope.hasSlack);
    const anySlack = envHasSlack || r.hasSlack;
    const baseSlackHtml = s.ropeLoop === 'open' ? t.slackAlertOpen : t.slackAlert;
    if (anySlack) {
      const envObj = allScenarios.designEnvelope;
      const normSlack = !!(envObj && envObj.hasSlackNorm) || r.hasSlackNorm;
      const emergSlack = !!(envObj && envObj.hasSlackEmerg) || r.hasSlackEmerg;
      const tNormMin = Math.min(r.TminNorm, (envObj && Number.isFinite(envObj.TminNorm)) ? envObj.TminNorm : r.TminNorm);
      const tEmergMin = Math.min(r.TminEmerg, (envObj && Number.isFinite(envObj.TminEmerg)) ? envObj.TminEmerg : r.TminEmerg);
      const scopeTxt = (normSlack && emergSlack)
        ? (isFa ? 'عادی و ترمز اضطراری' : 'Normal & Emergency braking')
        : (emergSlack
          ? (isFa ? 'فقط ترمز اضطراری (رژیم عادی بدون شل‌شدگی)' : 'Emergency braking only (Normal operation has no slack)')
          : (normSlack
            ? (isFa ? 'فقط رژیم عادی (ترمز اضطراری بدون شل‌شدگی)' : 'Normal operation only (Emergency braking has no slack)')
            : (isFa ? 'پوش کشش' : 'Tension envelope')));
      const detailHtml = isFa
        ? ` — <strong>${scopeTxt}</strong> (<bdi dir="ltr" class="mono"><span class="sym"><i>T</i><sub>min,norm</sub></span> = ${tNormMin.toFixed(2)} kN | <span class="sym"><i>T</i><sub>min,emg</sub></span> = ${tEmergMin.toFixed(2)} kN</bdi>)`
        : ` — <strong>${scopeTxt}</strong> (<span class="mono"><span class="sym"><i>T</i><sub>min,norm</sub></span> = ${tNormMin.toFixed(2)} kN | <span class="sym"><i>T</i><sub>min,emg</sub></span> = ${tEmergMin.toFixed(2)} kN</span>)`;
      $('slackAlertText').innerHTML = baseSlackHtml + detailHtml;
    } else {
      $('slackAlertText').innerHTML = baseSlackHtml;
    }
    $('slackAlertBanner').classList.toggle('visible', anySlack);

    // Tier 2 Persistent Datum Strip (fully bilingual)
    $('datGeomVal').textContent = `${formatDimMeters(s.L)} m / ${formatDimMeters(s.H)} m / ${r.alphaDeg.toFixed(2)}°`;
    $('datGeomSub').innerHTML = isFa
      ? `شیب: <bdi class="mono">${r.gradePct.toFixed(1)}%</bdi> &nbsp;|&nbsp; <bdi class="mono"><span class="sym"><i>L</i><sub>h</sub></span>: ${r.horizL.toFixed(1)} m</bdi> &nbsp;|&nbsp; <bdi class="mono"><span class="sym"><i>v</i></span>: ${s.v.toFixed(1)} m/s</bdi>`
      : `Grade: ${r.gradePct.toFixed(1)}% | <span class="sym"><i>L</i><sub>h</sub></span>: ${r.horizL.toFixed(1)} m | <span class="sym"><i>v</i></span>: ${s.v.toFixed(1)} m/s`;

    if (r.motorOutOfRange) {
      $('kpiPower').classList.add('out-of-range');
      $('kpiPower').innerHTML = `<span style="color:var(--fail-fg);">${r.Pmotor.toFixed(1)} kW (&gt; ${r.maxIEC} kW)</span>`;
      $('kpiPower').title = `${r.Pmotor.toFixed(1)} kW (req ${r.reqIEC.toFixed(1)} kW) — ${t.motorOutOfRange}`;
      $('kpiPowerSub').classList.add('wrap-sub');
      $('kpiPowerSub').innerHTML = isFa
        ? `<span style="color:var(--fail-fg); font-weight:700;">خارج از رنج IEC</span> &nbsp;|&nbsp; <bdi class="mono"><span class="sym"><i>P</i><sub>mech</sub></span>: ${r.Pmech.toFixed(1)} kW</bdi>`
        : `<span style="color:var(--fail-fg); font-weight:700;">Out of IEC Range</span> | <span class="sym"><i>P</i><sub>mech</sub></span>: ${r.Pmech.toFixed(1)} kW`;
    } else {
      $('kpiPower').classList.remove('out-of-range');
      $('kpiPower').title = '';
      $('kpiPower').innerHTML = `${r.Pmotor.toFixed(1)} kW → IEC ${r.motorIEC} kW`;
      $('kpiPowerSub').classList.remove('wrap-sub');
      $('kpiPowerSub').innerHTML = isFa
        ? `<bdi class="mono"><span class="sym"><i>P</i><sub>mech</sub></span>: ${r.Pmech.toFixed(1)} kW</bdi> &nbsp;|&nbsp; <bdi class="mono"><span class="sym"><i>P</i><sub>peak</sub></span>: ${r.Ppeak.toFixed(1)} kW</bdi>`
        : `<span class="sym"><i>P</i><sub>mech</sub></span>: ${r.Pmech.toFixed(1)} kW | <span class="sym"><i>P</i><sub>peak</sub></span>: ${r.Ppeak.toFixed(1)} kW`;
    }

    $('kpiGR').textContent = `${r.GR.toFixed(2)} : 1`;
    $('kpiGearSub').innerHTML = isFa
      ? `فلکه محرک: <bdi class="mono">${r.Nbull.toFixed(1)} RPM</bdi> &nbsp;|&nbsp; <bdi class="mono"><span class="sym"><i>T</i><sub>mot</sub></span>: ${r.motorTorqueNom.toFixed(0)} N·m</bdi>`
      : `Bull: ${r.Nbull.toFixed(1)} RPM | <span class="sym"><i>T</i><sub>mot</sub></span>: ${r.motorTorqueNom.toFixed(0)} N·m`;

    $('kpiBrake').textContent = `${r.TbrakeEmergBullKnm.toFixed(2)} kN·m`;
    $('kpiBrakeSub').innerHTML = isFa
      ? `سرویس: <bdi class="mono">${r.TbrakeServBullKnm.toFixed(2)} kN·m</bdi> &nbsp;|&nbsp; نگهداری: <bdi class="mono">${r.TbrakeHoldCapBullKnm.toFixed(2)} kN·m</bdi> &nbsp;|&nbsp; <bdi class="mono"><span class="sym"><i>s</i><sub>b</sub></span>: ${r.stopDistEmerg.toFixed(1)} m</bdi>`
      : `Serv: ${r.TbrakeServBullKnm.toFixed(2)} kN·m | Hold: ${r.TbrakeHoldCapBullKnm.toFixed(2)} kN·m | <span class="sym"><i>s</i><sub>b</sub></span>: ${r.stopDistEmerg.toFixed(1)} m`;

    // Overall compliance verdict, counts & audit tables ALWAYS come from the 4-case Design Envelope (NEVER active/sym/custom)
    const designEnv = allScenarios.designEnvelope;
    const envChecks = designEnv.checks;
    const { nActive, nPass, nWarn, nFail, overallState } = designEnv.summary;

    const chk03Active = activeSc.checks.find(c => c.id === 'CHK-03');
    const sfFail = !!(chk03Active && chk03Active.status === 'fail');
    const corePol = r.ropeCorePolicy;
    const coreFailOnly = !!(sfFail && corePol && corePol.status === 'fail' && !r.overSplice && !r.sfBelowMin);
    const coreCondWarn = !!(!sfFail && chk03Active && chk03Active.status === 'warn' && corePol && corePol.status === 'warn');
    const sfValHtml = sfFail
      ? `<span style="color:var(--fail-fg);"><span class="sym"><i>S</i><sub>t</sub></span> = ${r.sfCable.toFixed(2)}</span>`
      : `<span class="sym"><i>S</i><sub>t</sub></span> = ${r.sfCable.toFixed(2)}`;
    const sfMinHtml = sfFail
      ? (coreFailOnly
        ? (isFa
          ? `<span style="color:var(--fail-fg); font-weight:700;">مغزی <bdi class="mono">IWRC</bdi> غیرمجاز (<bdi class="mono">${corePol.shortClause}</bdi>)</span>`
          : `<span style="color:var(--fail-fg); font-weight:700;">IWRC prohibited (<span class="mono">${corePol.shortClause}</span>)</span>`)
        : (r.overSplice
          ? (isFa
            ? `<span style="color:var(--fail-fg); font-weight:700;">اسپلایس <bdi class="mono"><span class="sym"><i>S</i><sub>t,stat</sub></span> = ${r.sfCableStat.toFixed(2)} (${r.sfSpliceLimitLabel})</bdi></span>`
            : `<span style="color:var(--fail-fg); font-weight:700;">Splice <span class="sym"><i>S</i><sub>t,stat</sub></span> = ${r.sfCableStat.toFixed(2)} (${r.sfSpliceLimitLabel})</span>`)
          : (isFa
            ? `<span style="color:var(--fail-fg); font-weight:700;">حداقل <bdi class="mono"><span class="sym"><i>S</i><sub>t</sub></span> ${r.sfMinLimitLabel}</bdi></span>`
            : `<span style="color:var(--fail-fg); font-weight:700;">Min <span class="sym"><i>S</i><sub>t</sub></span> ${r.sfMinLimitLabel}</span>`)))
      : (coreCondWarn
        ? (isFa
          ? `<span style="color:var(--warn-fg); font-weight:700;">IWRC مشروط به سرکابل (<bdi class="mono">${corePol.shortClause}</bdi>)</span>`
          : `<span style="color:var(--warn-fg); font-weight:700;">IWRC end-fixed cond. (<span class="mono">${corePol.shortClause}</span>)</span>`)
        : (isFa
          ? `حداقل <bdi class="mono"><span class="sym"><i>S</i><sub>t</sub></span> ${r.sfMinLimitLabel}</bdi>`
          : `Min <span class="sym"><i>S</i><sub>t</sub></span> ${r.sfMinLimitLabel}`));
    $('kpiTension').innerHTML = `${r.Tmax.toFixed(1)} kN | ${sfValHtml}`;
    $('kpiTensionSub').innerHTML = isFa
      ? `<bdi class="mono"><span class="sym"><i>T</i><sub>min</sub></span>: ${r.Tmin.toFixed(1)} kN</bdi> &nbsp;|&nbsp; ${sfMinHtml}`
      : `<span class="sym"><i>T</i><sub>min</sub></span>: ${r.Tmin.toFixed(1)} kN | ${sfMinHtml}`;

    // Render quiet single-source inline standard alerts next to owning inputs & tab counters
    renderInlineStdAlerts(envChecks, new Set(valRes.invalidIds));

    const envVerdictCode = `${overallState.toUpperCase()} [${nPass} / ${nActive}]`;
    const stBtn = $('overallStatusBtn');
    stBtn.className = `status-stamp-btn ${overallState === 'pass' ? '' : overallState}`;
    $('overallStatusText').textContent = overallState === 'fail' ? t.overallFail : (overallState === 'warn' ? t.overallWarn : t.overallPass);
    $('overallStatusCode').textContent = envVerdictCode;

    const navCnt = $('navComplianceCount');
    navCnt.textContent = `${nPass}/${nActive}`;
    navCnt.className = `tab-count ${overallState === 'pass' ? '' : overallState}`;

    // Build pure Design Basis model & shared bilingual view model (single source for Tab 02, Tab 04 & Tab 06)
    const activePresetKey = $('presetSelect') ? $('presetSelect').value : 'custom';
    const designBasisModel = buildDesignBasisModel(s, r, allScenarios, valRes, {
      presetKey: activePresetKey,
      isCustom: activePresetKey === 'custom'
    });
    const designBasisView = formatDesignBasisForView(designBasisModel, appState.lang);

    // Tab 01: Derived Kinematics Summary & Elevation Preview
    renderTab1(s, r, isFa);

    // Tab 02: Tension Matrix & Design-Envelope Rope/Euler Checks
    renderTab2(s, r, envChecks, isFa, designBasisView);

    // Tab 03: Drivetrain, Braking & 3-Scenario Comparison Tables
    renderTab3(s, r, allScenarios, isFa);

    // Tab 04: Full Design-Envelope Compliance Matrix
    renderTab4(s, envChecks, nActive, nPass, nWarn, nFail, allScenarios, isFa, designBasisView);

    // Print-only Active Standard References Appendix (strictly driven by collectActiveStandardRefs)
    renderStdRefAppendix(s, envChecks);

    // Tab 06: Official Dossier, Calculation Sheet & Design-Envelope Sign-Off
    renderTab6(s, r, envChecks, nActive, nPass, allScenarios, isFa, designBasisView);

    // Activate interactive standard reference cards on static labels/hints across all tabs
    enhanceStaticStdRefsInDom();

    // Tab 05 SVG Static Annotations (driven strictly by r.hasReturnSheave from model)
    $('svgMotorKw').textContent = r.motorOutOfRange ? `>${r.maxIEC} kW` : `${r.motorIEC} kW`;
    $('svgGRVal').textContent = `${r.GR.toFixed(1)}:1`;
    $('svgBullInfo').textContent = `D = ${s.Dbull} mm (${r.Nbull.toFixed(1)} RPM)`;
    $('svgRetTitle').textContent = r.hasReturnSheave ? t.svgRetTitle : t.svgRetTitleOpen;
    $('svgRetTitle').setAttribute('font-size', r.hasReturnSheave ? '11.5' : '10.2');
    $('svgRetInfo').textContent = r.hasReturnSheave ? `D = ${s.Dret} mm` : '';
    $('svgT0Val').textContent = r.hasReturnSheave ? `${s.T0.toFixed(0)} kN` : (isFa ? 'باز' : 'Open');
    $('topReturnAssembly').style.display = r.hasReturnSheave ? '' : 'none';
    $('returnGroup').style.display = r.hasReturnSheave ? '' : 'none';
    $('topTail1').style.display = r.hasReturnSheave ? '' : 'none';
    $('topTail2').style.display = r.hasReturnSheave ? '' : 'none';
    $('sideRetSheave').style.display = r.hasReturnSheave ? '' : 'none';
    $('sideTailCable').style.display = r.hasReturnSheave ? '' : 'none';
    $('sideBotLbl').textContent = r.hasReturnSheave ? t.sideBotLbl : t.sideBotLblOpen;
    $('topCar1Pax').textContent = `${s.paxUp} ${t.unitPax}`;
    $('topCar2Pax').textContent = `${s.paxDown} ${t.unitPax}`;

    // Bottom Statusbar
    const sbEnvExtra = (r.iceEnabled || r.snowEnabled)
      ? (isFa
        ? ` | ${r.iceEnabled ? `یخ: <bdi class="mono">${r.qIceKgM.toFixed(2)} kg/m (${r.envCombos.governing.tension})</bdi>` : ''}${r.iceEnabled && r.snowEnabled ? ' · ' : ''}${r.snowEnabled ? `برف: <bdi class="mono">+${r.mSnow.toFixed(0)} kg/واگن</bdi>` : ''}`
        : ` | ${r.iceEnabled ? `Ice: <bdi class="mono">${r.qIceKgM.toFixed(2)} kg/m (${r.envCombos.governing.tension})</bdi>` : ''}${r.iceEnabled && r.snowEnabled ? ' · ' : ''}${r.snowEnabled ? `Snow: <bdi class="mono">+${r.mSnow.toFixed(0)} kg/car</bdi>` : ''}`)
      : '';
    const sbOosTxt = r.isStationSheltered
      ? (isFa ? ' · ایستگاه: <bdi class="mono">پناهگاه باد (CHK-12 معاف)</bdi>' : ' · Station: <bdi class="mono">Sheltered (CHK-12 N/A)</bdi>')
      : (isFa ? ` · خارج از بهره‌برداری: <bdi class="mono"><span class="sym"><i>S</i><sub>ot,oos</sub></span> = ${r.SotOosGov.toFixed(2)}</bdi>` : ` · Out-of-service: <bdi class="mono"><span class="sym"><i>S</i><sub>ot,oos</sub></span> = ${r.SotOosGov.toFixed(2)}</bdi>`);
    $('sbWindInfo').innerHTML = isFa
      ? `بار باد عرضی: <bdi class="mono"><span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${r.FwKn.toFixed(2)} kN (<span class="sym"><i>c</i><sub>f</sub></span>=${r.cf.toFixed(1)})</bdi> · <bdi class="mono"><span class="sym"><i>S</i><sub>ot</sub></span> = ${r.Sot.toFixed(2)}</bdi>${sbOosTxt}${sbEnvExtra}`
      : `Lateral wind: <bdi class="mono"><span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${r.FwKn.toFixed(2)} kN (<span class="sym"><i>c</i><sub>f</sub></span>=${r.cf.toFixed(1)})</bdi> · <bdi class="mono"><span class="sym"><i>S</i><sub>ot</sub></span> = ${r.Sot.toFixed(2)}</bdi>${sbOosTxt}${sbEnvExtra}`;
    if (r.hasSlack) {
      const sbSlackScope = (r.hasSlackNorm && r.hasSlackEmerg)
        ? (isFa ? 'عادی و اضطراری' : 'Normal & Emergency')
        : (r.hasSlackEmerg
          ? (isFa ? 'فقط اضطراری' : 'Emergency only')
          : (isFa ? 'فقط عادی' : 'Normal only'));
      $('sbSlackInfo').innerHTML = `<strong style="color:var(--fail-fg);">${isFa ? 'هشدار شل‌شدگی کابل' : 'SLACK ROPE ALERT'} (${sbSlackScope}) — <bdi class="mono" dir="ltr"><span class="sym"><i>T</i><sub>min,norm</sub></span> = ${r.TminNorm.toFixed(2)} kN | <span class="sym"><i>T</i><sub>min,emg</sub></span> = ${r.TminEmerg.toFixed(2)} kN</bdi></strong>`;
    } else {
      $('sbSlackInfo').innerHTML = `${isFa ? 'وضعیت کشش شاخه برگشت:' : 'Return branch state:'} <strong style="color:var(--pass-fg);">${isFa ? 'بدون شل‌شدگی' : 'No slack'} (<bdi class="mono"><span class="sym"><i>T</i><sub>min</sub></span> = ${r.Tmin.toFixed(2)} kN &gt; 0</bdi>)</strong>`;
    }

    // Print & Dossier Metadata (always English digits 0-9 in both FA and EN modes; BS EN 12930 §6.3 program version)
    updatePrintMetadata();

    updateSideGeometry(s, r);
    updateDynamicVisuals();
    drawCharts();
  }

  function renderTab1(s, r, isFa) {
    const loadModeLabel = escapeHtml(isFa
      ? (s.loadMode === 'asym' ? 'نامتقارن' : (s.loadMode === 'sym' ? 'متقارن' : 'دستی'))
      : s.loadMode.toUpperCase());
    const windClause = r.windClauseFull;
    const eqTrip = r.isTriangular ? EQ.tripTimeTri : EQ.tripTime;
    const eqMFull = r.snowEnabled ? EQ.mFullSnow : EQ.mFull;
    const mFullSnowSub = r.snowEnabled
      ? (isFa ? ` + برف <bdi class="mono">${r.mSnow.toFixed(1)} kg</bdi>` : ` + Snow ${r.mSnow.toFixed(1)} kg`)
      : '';
    const rows = [
      [isFa ? 'تصویر افقی مسیر و درصد شیب' : 'Horizontal Span & Track Grade', EQ.horizGrade, `<span class="sym"><i>L</i><sub>h</sub></span> = ${r.horizL.toFixed(1)} m | ${r.gradePct.toFixed(1)}% (<span class="sym"><i>α</i></span> = ${r.alphaDeg.toFixed(2)}°)`, 'EN 12929-1 §5.2'],
      [isFa ? 'سرعت نامی و زمان کل یک سفر' : 'Operating Speed & Cycle Trip Time', eqTrip, `${s.v.toFixed(1)} m/s (${(s.v * 3.6).toFixed(1)} km/h) | <span class="sym"><i>t</i><sub>trip</sub></span> = ${r.tripTime.toFixed(1)} s${r.isTriangular ? ` (<span class="sym"><i>v</i><sub>peak</sub></span>=${r.vPeak.toFixed(2)} m/s)` : ''}`, `<span class="sym"><i>t</i><sub>acc</sub></span>=${r.tAcc.toFixed(1)}s (${r.dAcc.toFixed(0)}m), <span class="sym"><i>t</i><sub>dec</sub></span>=${r.tDec.toFixed(1)}s (${r.dDec.toFixed(0)}m)`],
      [isFa ? 'جرم واگن پُر و بار مفید مسافران' : 'Loaded Car Mass & Payload', eqMFull, isFa ? `<span class="sym"><i>m</i><sub>full</sub></span> = ${Number.isInteger(r.mFull) ? r.mFull : r.mFull.toFixed(1)} kg (<bdi dir="rtl">بار مفید: <bdi class="mono">${(r.maxPax * s.paxMass).toFixed(0)} kg</bdi>${mFullSnowSub}</bdi>)` : `<span class="sym"><i>m</i><sub>full</sub></span> = ${Number.isInteger(r.mFull) ? r.mFull : r.mFull.toFixed(1)} kg (Payload: ${(r.maxPax * s.paxMass).toFixed(0)} kg${mFullSnowSub})`, isFa ? `EN 12930 §7.2.1 (${s.paxMass} kg/نفر)${r.snowEnabled ? ' + GB §3.6.8.3' : ''}` : `EN 12930 §7.2.1 (${s.paxMass} kg/pax)${r.snowEnabled ? ' + GB §3.6.8.3' : ''}`],
      [isFa ? 'جرم فعال واگن‌های بالارونده و پایین‌رونده' : 'Active Ascending / Descending Masses', EQ.mUpDown, isFa ? `<span class="sym"><i>m</i><sub>1</sub></span> = ${r.mUp.toFixed(0)} kg (<bdi dir="rtl">${s.paxUp} نفر</bdi>) | <span class="sym"><i>m</i><sub>2</sub></span> = ${r.mDown.toFixed(0)} kg (<bdi dir="rtl">${s.paxDown} نفر</bdi>)` : `<span class="sym"><i>m</i><sub>1</sub></span> = ${r.mUp.toFixed(0)} kg (${s.paxUp}p) | <span class="sym"><i>m</i><sub>2</sub></span> = ${r.mDown.toFixed(0)} kg (${s.paxDown}p)`, loadModeLabel],
      [isFa ? 'جرم کل خطی متحرک و جرم معادل چرخشی' : 'Total Moving Linear & Rotary Mass', EQ.mEff, `<span class="sym"><i>m</i><sub>lin</sub></span> = ${r.mLinActive.toFixed(0)} kg | <span class="sym"><i>m</i><sub>eq,rot</sub></span> = ${r.mEqRot.toFixed(0)} kg`, `<span class="sym"><i>m</i><sub>eff</sub></span> = ${r.mEffActive.toFixed(0)} kg`],
      [isFa ? 'نیروی باد عرضی کارکرد روی واگن (عمود بر محور ریل)' : 'Lateral Operating Wind Load (Perpendicular to Rail)', EQ.windLoad, isFa ? `<span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${r.FwKn.toFixed(2)} kN (<bdi dir="rtl">عرضی افقی، <bdi class="mono"><span class="sym"><i>c</i><sub>f</sub></span> = ${r.cf.toFixed(1)}</bdi></bdi>)` : `<span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${r.FwKn.toFixed(2)} kN (Lateral horiz., <span class="sym"><i>c</i><sub>f</sub></span> = ${r.cf.toFixed(1)})`, windClause]
    ];
    $('tab1SummaryBody').innerHTML = rows.map(row => `
      <tr>
        <td><strong>${row[0]}</strong></td>
        <td class="formula-cell">${row[1]}</td>
        <td class="num-cell">${row[2]}</td>
        <td class="mono" style="font-size:10.5px; color:var(--ink-muted);">${linkifyStdRefsInHtml(row[3])}</td>
      </tr>
    `).join('');

    // Update static elevation SVG in Tab 01 (restore valid graphic & localize labels)
    if ($('t1ElevContent')) $('t1ElevContent').classList.remove('hidden');
    if ($('t1ElevInvalid')) $('t1ElevInvalid').classList.add('hidden');
    const svgFont = isFa ? 'VazirmatnEmbedded, Tahoma, sans-serif' : 'Consolas, monospace';
    $('t1GeomRef').textContent = `L = ${formatDimMeters(s.L)} m | H = ${formatDimMeters(s.H)} m | α = ${r.alphaDeg.toFixed(2)}° (${r.gradePct.toFixed(1)}%)`;
    const ang = Math.max(6, Math.min(36, r.alphaDeg));
    const dx = 720, dy = Math.min(146, dx * Math.tan(ang * Math.PI / 180));
    const x0 = 90, y0 = 180, x1 = x0 + dx, y1 = y0 - dy;
    $('t1Terrain').setAttribute('points', `${x0},${y0} ${x1},${y0} ${x1},${y1}`);
    $('t1Track').setAttribute('x1', x0); $('t1Track').setAttribute('y1', y0);
    $('t1Track').setAttribute('x2', x1); $('t1Track').setAttribute('y2', y1);
    const abtStart = r.abtLoop.startFrac;
    const abtEnd = r.abtLoop.endFrac;
    $('t1AbtZone').setAttribute('x1', (x0 + abtStart * dx).toFixed(1));
    $('t1AbtZone').setAttribute('y1', (y0 - abtStart * dy).toFixed(1));
    $('t1AbtZone').setAttribute('x2', (x0 + abtEnd * dx).toFixed(1));
    $('t1AbtZone').setAttribute('y2', (y0 - abtEnd * dy).toFixed(1));
    $('t1DimH').setAttribute('y2', y1.toFixed(1));
    $('t1TxtH').setAttribute('y', ((y0 + y1) / 2 + 4).toFixed(1));
    $('t1TxtH').textContent = `H = ${formatDimMeters(s.H)} m`;
    $('t1TxtLh').innerHTML = `L<tspan dy="3" font-size="8">h</tspan><tspan dy="-3"> = ${r.horizL.toFixed(1)} m  |  L = ${formatDimMeters(s.L)} m</tspan>`;
    $('t1TxtAlpha').textContent = `α = ${r.alphaDeg.toFixed(2)}° (${r.gradePct.toFixed(1)}%)`;
    $('t1TxtAbt').setAttribute('y', (y0 - 0.50 * dy - 26).toFixed(1));
    $('t1TxtAbt').setAttribute('font-family', svgFont);
    const abtSpanTxt = `${abtStart.toFixed(2)}L – ${abtEnd.toFixed(2)}L`;
    $('t1TxtAbt').textContent = isFa ? `دوراهی ابت (${abtSpanTxt})` : `Abt Loop (${abtSpanTxt})`;
    if ($('t1LowStTxt')) {
      $('t1LowStTxt').setAttribute('font-family', svgFont);
      $('t1LowStTxt').textContent = r.hasReturnSheave
        ? (isFa ? 'ایستگاه پایین (T₀)' : 'Lower (T₀)')
        : (isFa ? 'ایستگاه پایین (حلقه باز)' : 'Lower (Open Loop)');
    }
    $('t1TopSt').setAttribute('y', (y1 - 14).toFixed(1));
    $('t1TopStTxt').setAttribute('y', (y1 - 20).toFixed(1));
    $('t1TopStTxt').setAttribute('font-family', svgFont);
    $('t1TopStTxt').textContent = isFa ? 'محرک (M+GR)' : 'Drive (M+GR)';
  }

  function renderTab2(s, r, checks, isFa, basisView) {
    const labelForRegime = rg => {
      const xTxt = `${rg.x.toFixed(0)} m`;
      const abtTag = rg.inAbt
        ? (isFa
          ? ` · <bdi dir="ltr">Abt f_r=${rg.frUsed.toFixed(3)}</bdi>`
          : ` · Abt f_r=${rg.frUsed.toFixed(3)}`)
        : '';
      const gbTag = rg.gbStartInertiaApplied
        ? (isFa ? ' · <bdi dir="ltr">1.2× GB §3.6.3</bdi>' : ' · 1.2× GB §3.6.3')
        : '';
      if (rg.key === 'start') return (isFa ? `راه‌اندازی رفت (x = ${xTxt})` : `Forward Start (x = ${xTxt})`) + abtTag + gbTag;
      if (rg.key === 'startFwdB') return (isFa ? `راه‌اندازی رفت انتهایی (x = ${xTxt})` : `Forward Start — Far End (x = ${xTxt})`) + abtTag + gbTag;
      if (rg.key === 'cruise') return (isFa ? `سیر یکنواخت نامی (x = ${xTxt})` : `Nominal Cruise (x = ${xTxt})`) + abtTag;
      if (rg.key === 'cruiseFwd') return (isFa ? `سیر یکنواخت رفت (x = ${xTxt})` : `Forward Cruise (x = ${xTxt})`) + abtTag;
      if (rg.key === 'cruiseRev') return (isFa ? `سیر یکنواخت برگشت (x = ${xTxt})` : `Reverse Cruise (x = ${xTxt})`) + abtTag;
      if (rg.key === 'servBrake') {
        const dirLbl = rg.dir < 0 ? (isFa ? 'برگشت' : 'Rev') : (isFa ? 'رفت' : 'Fwd');
        return (isFa ? `ترمز سرویس بحرانی (${dirLbl}، x = ${xTxt})` : `Critical Service Brake (${dirLbl}, x = ${xTxt})`) + abtTag;
      }
      if (rg.key === 'startRev') return (isFa ? `راه‌اندازی برگشت (x = ${xTxt})` : `Reverse Start (x = ${xTxt})`) + abtTag + gbTag;
      if (rg.key === 'gbStartFwd') return (isFa ? `راه‌اندازی سربالایی پُر (n/0، x = ${xTxt})` : `Full-Load Uphill Start (n/0, x = ${xTxt})`) + abtTag + gbTag;
      if (rg.key === 'gbStartRev') return (isFa ? `راه‌اندازی سربالایی پُر معکوس (0/n، x = ${xTxt})` : `Rev. Full-Load Uphill Start (0/n, x = ${xTxt})`) + abtTag + gbTag;
      if (rg.key === 'emergDown') return (isFa ? `ترمز اضطراری سرازیری پُر (n/0، x = ${xTxt})` : `Emergency Brake — Loaded Downhill (n/0, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergUp') return (isFa ? `ترمز اضطراری سرازیری معکوس (0/n، x = ${xTxt})` : `Emergency Brake — Rev. Loaded Downhill (0/n, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergSym') return (isFa ? `ترمز اضطراری متقارن پُر (n/n، x = ${xTxt})` : `Emergency Brake — Symmetric Full (n/n, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergAsc') return (isFa ? `ترمز اضطراری سربالایی پُر (n/0، x = ${xTxt})` : `Emergency Brake — Loaded Ascending (n/0, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergDownSnow1') return (isFa ? `ترمز اضطراری سرازیری با برف یک‌طرفه (n+snow/0، x = ${xTxt})` : `Emergency Brake — One-Sided Snow Downhill (n+snow/0, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergUpSnow2') return (isFa ? `ترمز اضطراری سرازیری معکوس با برف یک‌طرفه (0/n+snow، x = ${xTxt})` : `Emergency Brake — Rev. One-Sided Snow Downhill (0/n+snow, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergAscSnow1') return (isFa ? `ترمز اضطراری سربالایی با برف یک‌طرفه (n+snow/0، x = ${xTxt})` : `Emergency Brake — One-Sided Snow Ascending (n+snow/0, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergSymSnow1') return (isFa ? `ترمز اضطراری متقارن با برف واگن 1 (n+snow/n، x = ${xTxt})` : `Emergency Brake — Sym. + Snow Car 1 (n+snow/n, x = ${xTxt})`) + abtTag;
      if (rg.key === 'emergSymSnow2') return (isFa ? `ترمز اضطراری متقارن با برف واگن 2 (n/n+snow، x = ${xTxt})` : `Emergency Brake — Sym. + Snow Car 2 (n/n+snow, x = ${xTxt})`) + abtTag;
      return rg.key;
    };
    const renderGovRoleTags = roles => {
      if (!Array.isArray(roles) || roles.length === 0) return '';
      const roleMeta = {
        Tmax: {
          cls: 'gov-tag-tmax',
          fa: 'حاکم <bdi dir="ltr"><span class="sym"><i>T</i><sub>max</sub></span></bdi>',
          en: 'Gov. <span class="sym"><i>T</i><sub>max</sub></span>'
        },
        Tmin: {
          cls: 'gov-tag-tmin',
          fa: 'حاکم <bdi dir="ltr"><span class="sym"><i>T</i><sub>min</sub></span></bdi>',
          en: 'Gov. <span class="sym"><i>T</i><sub>min</sub></span>'
        },
        muErfNorm: {
          cls: 'gov-tag-eulernorm',
          fa: 'حاکم <bdi dir="ltr"><span class="sym"><i>μ</i><sub>erf,norm</sub></span></bdi>',
          en: 'Gov. <span class="sym"><i>μ</i><sub>erf,norm</sub></span>'
        },
        muErfEmerg: {
          cls: 'gov-tag-euleremg',
          fa: 'حاکم <bdi dir="ltr"><span class="sym"><i>μ</i><sub>erf,emg</sub></span></bdi>',
          en: 'Gov. <span class="sym"><i>μ</i><sub>erf,emg</sub></span>'
        }
      };
      return `<span class="gov-tag-wrap">${roles.map(role => {
        const meta = roleMeta[role];
        if (!meta) return '';
        return `<span class="gov-tag ${meta.cls}">${isFa ? meta.fa : meta.en}</span>`;
      }).join('')}</span>`;
    };
    const fmtAcc = a => (a > 0 ? `+${a.toFixed(2)}` : (a < 0 ? a.toFixed(2) : '0.00'));
    const fmtRatio = rg => (rg.isSlack || !Number.isFinite(rg.ratio)) ? '∞' : rg.ratio.toFixed(3);
    const fmtMu = rg => rg.isSlack ? (isFa ? 'شل‌شدگی' : 'SLACK') : rg.muErf.toFixed(3);
    const fmtSf = rg => (rg.sf !== null && Number.isFinite(rg.sf)) ? rg.sf.toFixed(2) : '—';

    const comboRefSuffix = (r.iceEnabled && r.tensionRegimesComboId && r.tensionRegimesComboId !== 'BASE')
      ? ` | ${r.tensionRegimesComboId}`
      : '';
    const t2MatrixStdLinks = `<button type="button" class="basis-ref" data-ref-id="EN12930_7_2_2"><bdi dir="ltr" class="mono">BS EN 12930 §7.2</bdi></button>, <button type="button" class="basis-ref" data-ref-id="EN12930_7_5_1"><bdi dir="ltr" class="mono">§7.5</bdi></button> &amp; <button type="button" class="basis-ref" data-ref-id="EN12930_8_1"><bdi dir="ltr" class="mono">§8.1</bdi></button>${escapeHtml(comboRefSuffix)}`;
    $('t2MatrixRef').innerHTML = isFa
      ? `<bdi dir="ltr">${t2MatrixStdLinks}</bdi> | <span style="font-family:var(--font-fa);">بارگذاری: ${s.paxUp}/${s.paxDown} نفر</span>`
      : `${t2MatrixStdLinks} | Load: ${s.paxUp}/${s.paxDown} pax`;
    $('tensionMatrixBody').innerHTML = r.tensionRegimes.map(rg => `
      <tr class="${rg.governing ? 'governing-row' : ''}">
        <td><strong>${linkifyStdRefsInHtml(labelForRegime(rg))}</strong>${renderGovRoleTags(rg.governingRoles)}</td>
        <td class="num-cell">${fmtAcc(rg.acc)}</td>
        <td class="num-cell">${rg.T1.toFixed(2)}</td>
        <td class="num-cell">${rg.T2.toFixed(2)}</td>
        <td class="num-cell">${fmtRatio(rg)}</td>
        <td class="num-cell">${fmtMu(rg)}</td>
        <td class="num-cell">${fmtSf(rg)}</td>
      </tr>
    `).join('');

    // Subset of checks relevant to Rope, Sheaves & Euler — selected strictly by stable check ID
    const ropeChecks = selectChecksById(checks, TAB2_ROPE_CHECK_IDS);
    $('tab2ChecksBody').innerHTML = ropeChecks.map(c => {
      const chkBasis = basisView && basisView.checksById ? basisView.checksById[c.id] : null;
      const refHtml = chkBasis ? renderCheckRefsCellHtml(chkBasis) : linkifyStdRefsInHtml(c.clause);
      return `
      <tr>
        <td><strong>${c.name}</strong></td>
        <td class="num-cell">${c.actual}</td>
        <td class="num-cell">${c.limit}</td>
        <td class="mono" style="font-size:10.4px; color:var(--ink-secondary);">${refHtml}</td>
        <td>${statusStampHtml(c.status)}</td>
      </tr>
    `;
    }).join('');
  }

  function renderScenarioComparisonTable(allScenarios, headId, bodyId, isFa) {
    const headEl = $(headId);
    const bodyEl = $(bodyId);
    if (!headEl || !bodyEl || !allScenarios) return;
    const { activeKey, scenarios, envelope } = allScenarios;
    const { asym, sym, custom } = scenarios;
    const activePill = `<span class="scen-active-tag">${isFa ? 'فعال' : 'Active'}</span>`;
    const clsFor = k => (activeKey === k ? 'scen-col-active' : '');

    const asymTitle = isFa ? 'نامتقارن بحرانی' : 'Critical Asymmetric';
    const symTitle = isFa ? 'متقارن پُر' : 'Symmetric Full';
    const custTitle = isFa ? 'دستی Custom' : 'Custom';
    const safeCustUp = escapeHtml(custom.upDisplay);
    const safeCustDn = escapeHtml(custom.downDisplay);

    headEl.innerHTML = `
      <tr>
        <th style="width:24%;">${isFa ? 'شاخص خروجی' : 'Output Parameter'}</th>
        <th class="${clsFor('asym')}" style="width:25.3%;">
          <div class="scen-col-head">
            <span>${asymTitle}${activeKey === 'asym' ? activePill : ''}</span>
            <span class="scen-col-sub">(${asym.paxUp}/${asym.paxDown})</span>
          </div>
        </th>
        <th class="${clsFor('sym')}" style="width:25.3%;">
          <div class="scen-col-head">
            <span>${symTitle}${activeKey === 'sym' ? activePill : ''}</span>
            <span class="scen-col-sub">(${sym.paxUp}/${sym.paxDown})</span>
          </div>
        </th>
        <th class="${clsFor('custom')}" style="width:25.4%;">
          <div class="scen-col-head">
            <span>${custTitle} (${safeCustUp}/${safeCustDn})${activeKey === 'custom' ? activePill : ''}</span>
            <span class="scen-col-sub">n₁/n₂ = ${safeCustUp}/${safeCustDn}</span>
          </div>
        </th>
      </tr>
    `;

    const rowDefs = [
      {
        label: isFa ? 'ترکیب مسافران و جرم فعال واگن‌ها' : 'Passenger Split & Active Car Masses',
        cell: sc => isFa
          ? `<div dir="rtl"><bdi class="mono" dir="ltr">${sc.paxUp}/${sc.paxDown}</bdi> <span style="font-family:var(--font-fa);">نفر</span> | <bdi class="mono" dir="ltr">${sc.r.mUp.toFixed(0)} / ${sc.r.mDown.toFixed(0)} kg</bdi></div>`
          : `${sc.paxUp}/${sc.paxDown} pax | ${sc.r.mUp.toFixed(0)} / ${sc.r.mDown.toFixed(0)} kg`
      },
      {
        label: isFa ? 'نیروی محیطی سیر یکنواخت و شروع' : 'Peripheral Force (Cruise & Start)',
        cell: sc => `<span class="sym"><i>F</i><sub>u,nom</sub></span> = ${sc.r.FuNom.toFixed(2)} kN<br><span class="sym"><i>F</i><sub>u,start</sub></span> = ${sc.r.FuStart.toFixed(2)} kN`
      },
      {
        label: isFa ? 'کشش سیر یکنواخت و اویلر عادی' : 'Cruise Tensions & Normal Euler',
        cell: sc => {
          const muNormTxt = sc.r.hasSlackNorm ? (isFa ? 'شل‌شدگی' : 'SLACK') : sc.r.muErfNorm.toFixed(3);
          return `<span class="sym"><i>T</i><sub>1</sub>/<i>T</i><sub>2</sub></span> = ${sc.r.cruiseTen.T1.toFixed(2)} / ${sc.r.cruiseTen.T2.toFixed(2)} kN<br><span class="sym"><i>μ</i><sub>erf,norm</sub></span> = ${muNormTxt} (≤ ${sc.r.muZulNorm.toFixed(3)})`;
        }
      },
      {
        label: isFa ? 'بیشینه و کمینه کشش و ضریب ایمنی' : 'Peak/Min Tension & Safety Factor',
        cell: sc => `<span class="sym"><i>T</i><sub>max</sub>/<i>T</i><sub>min</sub></span> = ${sc.r.Tmax.toFixed(2)} / ${sc.r.Tmin.toFixed(2)} kN<br><span class="sym"><i>S</i><sub>t</sub></span> = ${sc.r.sfCable.toFixed(2)}`
      },
      {
        label: isFa ? 'اویلر ترمز اضطراری' : 'Emergency Braking Euler',
        cell: sc => {
          const muEmgTxt = sc.r.hasSlackEmerg ? (isFa ? 'شل‌شدگی' : 'SLACK') : sc.r.muErfEmerg.toFixed(3);
          return `<span class="sym"><i>μ</i><sub>erf,emg</sub></span> = ${muEmgTxt} (≤ ${sc.r.muZulEmerg.toFixed(3)})`;
        }
      },
      {
        label: isFa ? 'توان مکانیکی، پیوسته، RMS و پیک' : 'Mechanical, Rated, RMS & Peak Power',
        cell: sc => `<span style="white-space:nowrap;"><span class="sym"><i>P</i><sub>mech</sub></span> = ${sc.r.Pmech.toFixed(2)}</span> | <span style="white-space:nowrap;"><span class="sym"><i>P</i><sub>mot</sub></span> = ${sc.r.Pmotor.toFixed(2)} kW</span><br><span style="white-space:nowrap;"><span class="sym"><i>P</i><sub>RMS</sub></span> = ${sc.r.Prms.toFixed(2)}</span> | <span style="white-space:nowrap;"><span class="sym"><i>P</i><sub>peak</sub></span> = ${sc.r.Ppeak.toFixed(2)} kW</span>`
      },
      {
        label: isFa ? 'گشتاور نامی شفت و موتور لازم سناریو' : 'Nominal Shaft Torque & Required IEC Motor',
        cell: sc => {
          const reqMotorTxt = sc.r.motorOutOfRange
            ? `<span style="color:var(--fail-fg);">${isFa ? `<bdi dir="ltr">&gt; ${sc.r.maxIEC} kW</bdi> (خارج از رنج)` : `&gt; ${sc.r.maxIEC} kW (Out of Range)`}</span>`
            : `IEC ${sc.r.motorIEC} kW`;
          return isFa
            ? `<div><span class="sym"><i>T</i><sub>mot</sub></span> = ${sc.r.motorTorqueNom.toFixed(1)} N·m</div><div dir="rtl"><span style="font-family:var(--font-fa);">موتور لازم:</span> <bdi class="mono" dir="ltr">${reqMotorTxt}</bdi></div>`
            : `<span class="sym"><i>T</i><sub>mot</sub></span> = ${sc.r.motorTorqueNom.toFixed(1)} N·m<br>Required: ${reqMotorTxt}`;
        }
      },
      {
        label: isFa ? 'گشتاور ترمز اعمال‌شده (فلکه/شفت) و مسافت توقف' : 'Applied Brake Torque (Bullwheel/HS) & Stop Dist.',
        cell: sc => isFa
          ? `<div dir="rtl"><span style="font-family:var(--font-fa);">سرویس:</span> <bdi class="mono" dir="ltr">${sc.r.TbrakeServBullKnm.toFixed(2)} kN·m (HS: ${sc.r.TbrakeServHigh.toFixed(0)} N·m)</bdi> | <bdi class="mono" dir="ltr" style="white-space:nowrap;"><span class="sym"><i>s</i><sub>b,serv</sub></span> = ${sc.r.stopDistServ.toFixed(1)} m</bdi></div><div dir="rtl"><span style="font-family:var(--font-fa);">ایمنی (مستقیم روی فلکه):</span> <bdi class="mono" dir="ltr">${sc.r.TbrakeEmergBullKnm.toFixed(2)} kN·m</bdi> | <bdi class="mono" dir="ltr" style="white-space:nowrap;"><span class="sym"><i>s</i><sub>b,emg</sub></span> = ${sc.r.stopDistEmerg.toFixed(1)} m</bdi></div>`
          : `<div>Serv: ${sc.r.TbrakeServBullKnm.toFixed(2)} kN·m (HS: ${sc.r.TbrakeServHigh.toFixed(0)} N·m) | <span style="white-space:nowrap;"><span class="sym"><i>s</i><sub>b,serv</sub></span> = ${sc.r.stopDistServ.toFixed(1)} m</span></div><div>Safety (Direct Bullwheel): ${sc.r.TbrakeEmergBullKnm.toFixed(2)} kN·m | <span style="white-space:nowrap;"><span class="sym"><i>s</i><sub>b,emg</sub></span> = ${sc.r.stopDistEmerg.toFixed(1)} m</span></div>`
      },
      {
        label: isFa ? 'نتیجه چک‌ها در همین سناریو (موردی)' : 'Scenario Check Result (Case-Only)',
        cell: sc => `${statusStampHtml(sc.summary.overallState)} <bdi class="mono" style="margin-inline-start:4px;">${sc.summary.nPass} / ${sc.summary.nActive}</bdi>`
      }
    ];

    const dataRowsHtml = rowDefs.map((rd, idx) => {
      let custTd = '';
      if (custom.valid) {
        custTd = `<td class="scen-val ${clsFor('custom')}">${rd.cell(custom)}</td>`;
      } else if (idx === 0) {
        const customInvalidTitle = custom.reasonCode === 'exceedsCap'
          ? (isFa ? 'نامعتبر برای ظرفیت فعلی' : 'Invalid for current capacity')
          : (custom.reasonCode === 'empty'
            ? (isFa ? 'مسافر دستی وارد نشده' : 'Custom passengers not set')
            : (isFa ? 'ورودی مسافر دستی نامعتبر' : 'Invalid Custom passenger input'));
        custTd = `<td rowspan="${rowDefs.length}" class="scen-invalid-cell ${clsFor('custom')}">
          <div style="margin-bottom:5px;">${statusStampHtml('na')}</div>
          <div style="font-weight:700;">${customInvalidTitle}</div>
          <div style="font-size:10px; margin-top:3px; color:var(--ink-muted);">${escapeHtml(custom.reason)}</div>
        </td>`;
      }
      return `<tr>
        <td><strong>${rd.label}</strong></td>
        <td class="scen-val ${clsFor('asym')}">${rd.cell(asym)}</td>
        <td class="scen-val ${clsFor('sym')}">${rd.cell(sym)}</td>
        ${custTd}
      </tr>`;
    }).join('');

    const govNameMap = {
      asym: isFa ? `نامتقارن بحرانی (${envelope.governingPaxUp}/${envelope.governingPaxDown})` : `Critical Asymmetric (${envelope.governingPaxUp}/${envelope.governingPaxDown})`,
      asym_down: isFa ? `نامتقارن معکوس (${envelope.governingPaxUp}/${envelope.governingPaxDown})` : `Reverse Asymmetric (${envelope.governingPaxUp}/${envelope.governingPaxDown})`,
      sym: isFa ? `متقارن پُر (${envelope.governingPaxUp}/${envelope.governingPaxDown})` : `Symmetric Full (${envelope.governingPaxUp}/${envelope.governingPaxDown})`,
      sym_empty: isFa ? `خالی-خالی (${envelope.governingPaxUp}/${envelope.governingPaxDown})` : `Empty-Empty (${envelope.governingPaxUp}/${envelope.governingPaxDown})`,
      asym_up_snow1: isFa ? `برف یک‌طرفه واگن 1 (${envelope.governingCode})` : `One-Sided Snow Car 1 (${envelope.governingCode})`,
      asym_down_snow2: isFa ? `برف یک‌طرفه واگن 2 (${envelope.governingCode})` : `One-Sided Snow Car 2 (${envelope.governingCode})`,
      sym_full_snow1: isFa ? `متقارن پُر + برف واگن 1 (${envelope.governingCode})` : `Sym. Full + Snow Car 1 (${envelope.governingCode})`,
      sym_full_snow2: isFa ? `متقارن پُر + برف واگن 2 (${envelope.governingCode})` : `Sym. Full + Snow Car 2 (${envelope.governingCode})`,
      sym_empty_snow1: isFa ? `خالی + برف واگن 1 (${envelope.governingCode})` : `Empty + Snow Car 1 (${envelope.governingCode})`,
      sym_empty_snow2: isFa ? `خالی + برف واگن 2 (${envelope.governingCode})` : `Empty + Snow Car 2 (${envelope.governingCode})`
    };
    const govName = govNameMap[envelope.governingKey] || envelope.governingKey;
    const reqPartHtml = isFa
      ? `<span style="color:var(--ink-secondary); font-weight:600;">(توان مبنا <bdi class="mono" dir="ltr">${envelope.reqIEC.toFixed(1)} kW</bdi>)</span>`
      : `<bdi class="mono" dir="ltr" style="color:var(--ink-secondary); font-weight:600;">(req ${envelope.reqIEC.toFixed(1)} kW)</bdi>`;
    const envMotorHtml = envelope.outOfRange
      ? `<span style="color:var(--fail-fg);">${isFa ? `<bdi class="mono" dir="ltr">&gt; ${asym.r.maxIEC} kW</bdi> — خارج از رنج IEC` : `&gt; ${asym.r.maxIEC} kW — Out of IEC Range`}</span> ${reqPartHtml}`
      : `<bdi class="mono" dir="ltr" style="color:var(--accent); font-size:11.6px;">IEC ${envelope.motorIEC} kW</bdi> ${reqPartHtml}`;
    const envSum = allScenarios.designEnvelope.summary;
    const envVerdictHtml = `${statusStampHtml(envSum.overallState)} <span class="mono" style="margin-inline-start:4px;">${envSum.overallState.toUpperCase()} [${envSum.nPass} / ${envSum.nActive}]</span>`;

    const envRowHtml = `
      <tr class="scen-envelope-row">
        <td><strong>${isFa ? 'موتور منتخب نهایی خط و حکم کلی پوش طراحی' : 'Final Selected Line Motor &amp; Overall Design Envelope Verdict'}</strong></td>
        <td colspan="3">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px;">
            <span>${envMotorHtml}</span>
            <span>${envVerdictHtml}</span>
            <span class="gov-tag" style="font-family:${isFa ? 'var(--font-fa)' : 'var(--font-mono)'}; direction:${isFa ? 'rtl' : 'ltr'};">${isFa ? 'سناریوی حاکم:' : 'Governing:'} ${govName}${asym.r.iceEnabled ? (isFa ? ` · یخ/باد: ${asym.r.envCombos.governing.motor} (واژگونی: ${asym.r.envCombos.governing.wind})` : ` · Ice/Wind: ${asym.r.envCombos.governing.motor} (OT: ${asym.r.envCombos.governing.wind})`) : ''}</span>
          </div>
        </td>
      </tr>
    `;

    bodyEl.innerHTML = dataRowsHtml + envRowHtml;
  }

  function renderTab3(s, r, allScenarios, isFa) {
    const ms = r.motorSelection;
    const dt = r.driveTorque;
    const pk = r.driveEnvelope && r.driveEnvelope.peakPower;
    const divStr = ms ? ms.assumptions.peakDivisor.value.toFixed(1) : '';
    const peakPtTxt = pk
      ? (isFa
        ? `<div style="font-size:10px; color:var(--ink-muted);" dir="rtl">اوج واقعی پروفیل در <bdi class="mono" dir="ltr">x = ${pk.x.toFixed(1)} m, v = ${pk.v.toFixed(2)} m/s (${pk.zone})</bdi> · <bdi class="mono" dir="ltr">P_peak/${divStr} = ${ms.candidates.peakFactored.toFixed(2)} kW</bdi> (فرض طراحی)</div>`
        : `<div style="font-size:10px; color:var(--ink-muted);">True profile peak at x = ${pk.x.toFixed(1)} m, v = ${pk.v.toFixed(2)} m/s (${pk.zone}) · P_peak/${divStr} = ${ms.candidates.peakFactored.toFixed(2)} kW (design assumption)</div>`)
      : '';
    const rawIecLbl = ms
      ? (ms.rawOutOfRange ? `> ${r.maxIEC} kW` : `IEC ${ms.rawIecMotor} kW`)
      : '';
    const ksIecLbl = ms
      ? (ms.ksOnlyOutOfRange ? `> ${r.maxIEC} kW` : `IEC ${ms.ksOnlyIecMotor} kW`)
      : '';
    const iecImpactHtml = ms
      ? (isFa
        ? `<div style="font-size:10px; color:var(--ink-muted);" dir="rtl">بدون ضریب (<bdi class="mono" dir="ltr">EN §9.2.1</bdi>): <bdi class="mono" dir="ltr">${ms.rawContinuousReq.toFixed(1)} kW → ${rawIecLbl}</bdi> | با فرض طراحی <bdi class="mono" dir="ltr">K_s=${s.Ks.toFixed(2)}</bdi>: <bdi class="mono" dir="ltr">${ms.ksOnlyReq.toFixed(1)} kW → ${ksIecLbl}</bdi>${ms.assumptionsUpgradedIec ? ' <strong style="color:var(--warn-fg);">(ارتقای رده IEC ناشی از فرض طراحی)</strong>' : ''}</div>`
        : `<div style="font-size:10px; color:var(--ink-muted);">Unfactored (EN §9.2.1): ${ms.rawContinuousReq.toFixed(1)} kW → ${rawIecLbl} | Design assumption K_s=${s.Ks.toFixed(2)}: ${ms.ksOnlyReq.toFixed(1)} kW → ${ksIecLbl}${ms.assumptionsUpgradedIec ? ' <strong style="color:var(--warn-fg);">(IEC frame upgraded by design assumption)</strong>' : ''}</div>`)
      : '';
    const triSpeedNote = (dt && dt.referencedToTriangularPeak)
      ? (isFa
        ? `<div style="font-size:10px; color:var(--warn-fg);" dir="rtl">پروفیل مثلثی: نقطه کاری سازگار در <bdi class="mono" dir="ltr">v_peak = ${r.vPeak.toFixed(2)} m/s</bdi> (سرعت ورودی <bdi class="mono" dir="ltr">${s.v.toFixed(1)} m/s</bdi> دست‌نیافتنی است)</div>`
        : `<div style="font-size:10px; color:var(--warn-fg);">Triangular profile: consistent operating point at v_peak = ${r.vPeak.toFixed(2)} m/s (input v = ${s.v.toFixed(1)} m/s unreachable)</div>`)
      : '';
    const torqueSubHtml = dt
      ? (isFa
        ? `<div style="font-size:10px; color:var(--ink-muted);" dir="rtl">شفت بدون <bdi class="mono" dir="ltr">K_s</bdi>: <bdi class="mono" dir="ltr">${dt.shaftNomNm.toFixed(1)} N·m</bdi> | اوج پروفیل (<bdi class="mono" dir="ltr">${dt.peakProfileSpeedRpm.toFixed(0)} RPM</bdi>): <bdi class="mono" dir="ltr">${dt.peakProfileNm.toFixed(1)} N·m</bdi>${dt.iecRatedNm !== null ? ` | نامی IEC: <bdi class="mono" dir="ltr">${dt.iecRatedNm.toFixed(1)} N·m</bdi>` : ''}</div>`
        : `<div style="font-size:10px; color:var(--ink-muted);">Unfactored shaft: ${dt.shaftNomNm.toFixed(1)} N·m | Profile peak (${dt.peakProfileSpeedRpm.toFixed(0)} RPM): ${dt.peakProfileNm.toFixed(1)} N·m${dt.iecRatedNm !== null ? ` | IEC rated: ${dt.iecRatedNm.toFixed(1)} N·m` : ''}</div>`)
      : '';

    const eqPmech = r.isTriangular ? EQ.pMechTri : EQ.pMech;
    const eqKin = r.isTriangular ? EQ.kinematicsTri : EQ.kinematics;
    const eqStopDist = r.isTriangular ? EQ.stopDistTri : EQ.stopDist;
    const driveRows = [
      [isFa ? 'نیروی محیطی کششی نامی و راه‌اندازی' : 'Nominal & Starting Peripheral Force', EQ.fuForce, `<span class="sym"><i>F</i><sub>u,nom</sub></span> = ${r.FuNom.toFixed(2)} kN | <span class="sym"><i>F</i><sub>u,start</sub></span> = ${r.FuStart.toFixed(2)} kN`, 'EN 12930 §7.2'],
      [isFa ? 'توان مکانیکی خالص و توان شفت بدون ضریب' : 'Net Mechanical & Unfactored Shaft Power', eqPmech, `<span class="sym"><i>P</i><sub>mech</sub></span> = ${r.Pmech.toFixed(2)} kW | <span class="sym"><i>P</i><sub>shaft</sub></span> = ${r.PshaftNom.toFixed(2)} kW`, isFa ? `بدون فرض طراحی <span class="sym"><i>K</i><sub>s</sub></span> (<span class="sym"><i>η</i></span>=${s.eta.toFixed(2)})` : `Before design assumption <span class="sym"><i>K</i><sub>s</sub></span> (<span class="sym"><i>η</i></span>=${s.eta.toFixed(2)})`],
      [isFa ? 'توان پیوسته، مؤثر چرخه (RMS) و اوج پروفیل' : 'Factored, Cycle RMS & True Profile Peak Power', EQ.pRMS, `<div><span class="sym"><i>P</i><sub>mot</sub></span> = ${r.Pmotor.toFixed(2)} kW | <span class="sym"><i>P</i><sub>RMS</sub></span> = ${r.Prms.toFixed(2)} kW | <span class="sym"><i>P</i><sub>peak</sub></span> = ${r.Ppeak.toFixed(2)} kW</div>${peakPtTxt}`, isFa ? `EN 12930 §9.2.1 · <span class="sym"><i>K</i><sub>s</sub></span>=${s.Ks.toFixed(2)} و <span class="sym"><i>P</i><sub>peak</sub>/${divStr}</span> (فرض طراحی)` : `EN 12930 §9.2.1 · <span class="sym"><i>K</i><sub>s</sub></span>=${s.Ks.toFixed(2)} &amp; <span class="sym"><i>P</i><sub>peak</sub>/${divStr}</span> (design assumption)`],
      [isFa ? 'الکتروموتور استاندارد انتخابی (IEC)' : 'Selected Standard IEC Motor Rating', EQ.pIEC, `<div>${r.motorOutOfRange ? `<span style="color:var(--fail-fg);">${I18N[appState.lang].motorOutOfRange} (${isFa ? 'نیاز' : 'req'} ${r.reqIEC.toFixed(1)} kW)</span>` : `IEC ${r.motorIEC} kW (${s.Nmotor} RPM)`}</div>${iecImpactHtml}`, isFa ? 'IEC 60034-1 (خارج از منابع) · فرض طراحی K_s و /' + divStr : 'IEC 60034-1 (not in refs) · design assumptions K_s &amp; /' + divStr],
      [isFa ? 'دور فلکه محرک و نسبت تبدیل گیربکس' : 'Bullwheel Speed & Gearbox Ratio', eqKin, `<div><span class="sym"><i>N</i><sub>bull</sub></span> = ${r.Nbull.toFixed(2)} RPM | GR = ${r.GR.toFixed(2)} : 1</div>${triSpeedNote}`, `<span class="sym"><i>D</i><sub>bull</sub></span> = ${s.Dbull} mm · <span class="sym"><i>v</i><sub>op</sub></span> = ${r.vPeak.toFixed(2)} m/s`],
      [isFa ? 'گشتاور شفت الکتروموتور در سرعت متناظر' : 'Motor Shaft Torque at Corresponding Speed', EQ.tMot, `<div>${r.motorTorqueNom.toFixed(1)} N·m</div>${torqueSubHtml}`, `<span class="sym"><i>N</i><sub>mot</sub></span> = ${s.Nmotor} RPM`]
    ];
    $('driveSpecBody').innerHTML = driveRows.map((row, idx) => `
      <tr class="${idx === 3 ? 'governing-row' : ''}">
        <td><strong>${row[0]}</strong></td>
        <td class="formula-cell">${row[1]}</td>
        <td class="num-cell">${linkifyStdRefsInHtml(row[2])}</td>
        <td class="${(idx === 1 || idx === 2 || idx === 3) && isFa ? '' : 'mono'}" style="font-size:10.5px; color:var(--ink-muted);">${linkifyStdRefsInHtml(row[3])}</td>
      </tr>
    `).join('');

    const br = r.braking;
    const fmtDecelEnv = ch => {
      const upWarn = ch.unregulated.exceedsMaxCap
        ? (isFa ? ' <span style="color:var(--fail-fg); font-weight:700;">(نیاز به تنظیم گشتاور)</span>' : ' <span style="color:var(--fail-fg); font-weight:700;">(modulation req.)</span>')
        : '';
      return isFa
        ? `<div dir="rtl">سرازیری کنترل‌شده: <bdi class="mono" dir="ltr">${ch.controlled.decelDown.toFixed(2)} m/s²</bdi></div><div dir="rtl">سربالایی بدون تنظیم: <bdi class="mono" dir="ltr">${ch.unregulated.decelUp.toFixed(2)} m/s²</bdi>${upWarn}</div>`
        : `<div>Controlled down: ${ch.controlled.decelDown.toFixed(2)} m/s²</div><div>Unreg. uphill: ${ch.unregulated.decelUp.toFixed(2)} m/s²${upWarn}</div>`;
    };
    const fmtGb552 = ch => {
      const g85 = ch.gbReducedForce;
      if (!g85.canStop) {
        return isFa
          ? `<span style="color:var(--fail-fg); font-weight:700;">عدم توقف در 85%</span> (<bdi class="mono" dir="ltr">${g85.torque85BullKnm.toFixed(2)} kN·m, a = ${g85.decel85.toFixed(2)} m/s²</bdi>)`
          : `<span style="color:var(--fail-fg); font-weight:700;">CANNOT STOP at 85%</span> (${g85.torque85BullKnm.toFixed(2)} kN·m, a = ${g85.decel85.toFixed(2)} m/s²)`;
      }
      return isFa
        ? `<div dir="rtl">85% نیرو: <bdi class="mono" dir="ltr">${g85.torque85BullKnm.toFixed(2)} kN·m</bdi></div><div dir="rtl"><bdi class="mono" dir="ltr">a_85 = ${g85.decel85.toFixed(2)} m/s²</bdi> (<bdi class="mono" dir="ltr">s_85 = ${g85.stopDist85.toFixed(1)} m</bdi>)</div>`
        : `<div>85% force: ${g85.torque85BullKnm.toFixed(2)} kN·m</div><div>a_85 = ${g85.decel85.toFixed(2)} m/s² (s_85 = ${g85.stopDist85.toFixed(1)} m)</div>`;
    };
    const fmtCapCell = ch => {
      const govTxt = ch.capacity.governingBasis === 'staticHold'
        ? (isFa ? 'حاکم: نگهداری استاتیکی' : 'Gov: static hold')
        : (isFa ? 'حاکم: توقف دینامیکی' : 'Gov: dynamic stop');
      return isFa
        ? `<div dir="rtl">حداقل ظرفیت: <bdi class="mono" dir="ltr">${ch.capacity.minRequiredBullKnm.toFixed(2)} kN·m</bdi></div><div dir="rtl" style="font-size:10px; color:var(--ink-muted);">نگهداری (<bdi class="mono" dir="ltr">S_b·M_stat</bdi>): <bdi class="mono" dir="ltr">${ch.capacity.staticHoldBullKnm.toFixed(2)} kN·m</bdi> (${govTxt})</div>`
        : `<div>Min. Cap.: ${ch.capacity.minRequiredBullKnm.toFixed(2)} kN·m</div><div style="font-size:10px; color:var(--ink-muted);">Static hold (S_b·M_stat): ${ch.capacity.staticHoldBullKnm.toFixed(2)} kN·m (${govTxt})</div>`;
    };

    const brakeRows = [
      [
        isFa ? 'شتاب کاهنده طراحی کنترل‌شده (<span class="sym"><i>a</i><sub>b</sub></span>)' : 'Design Controlled Deceleration (<span class="sym"><i>a</i><sub>b</sub></span>)',
        `${s.abServ.toFixed(2)} m/s²`,
        `${s.abEmerg.toFixed(2)} m/s²`,
        '<button type="button" class="basis-ref" data-ref-id="EN12930_7_2_2"><bdi dir="ltr" class="mono">EN 12930 §7.2.2(b)(1)</bdi></button> [serv] / <button type="button" class="basis-ref" data-ref-id="GB19402_5_5_1"><bdi dir="ltr" class="mono">GB 19402 §5.5.1</bdi></button> &amp; <button type="button" class="basis-ref" data-ref-id="GB19402_5_5_3"><bdi dir="ltr" class="mono">§5.5.3</bdi></button>'
      ],
      [
        isFa ? 'گشتاور استاتیکی نگهداری روی فلکه (<span class="sym"><i>M</i><sub>stat</sub></span>)' : 'Static Holding Torque at Bullwheel (<span class="sym"><i>M</i><sub>stat</sub></span>)',
        `${r.MstatBullKnm.toFixed(2)} kN·m`,
        `${r.MstatBullKnm.toFixed(2)} kN·m`,
        isFa
          ? `بدترین حالت سرازیری، بدون اصطکاک (${br.staticHold.holdClause} / ${br.staticHold.unfavourableClause})`
          : `Worst loaded downhill, friction neglected (${br.staticHold.holdClause} / ${br.staticHold.unfavourableClause})`
      ],
      [
        isFa ? 'گشتاور دینامیکی ترمز روی فلکه (<span class="sym"><i>M</i><sub>dyn</sub></span>)' : 'Dynamic Braking Torque at Bullwheel (<span class="sym"><i>M</i><sub>dyn</sub></span>)',
        `${r.MdynServKnm.toFixed(2)} kN·m`,
        `${r.MdynEmergKnm.toFixed(2)} kN·m`,
        isFa ? 'شامل اینرسی خطی بدترین بار و <span class="sym"><i>J</i><sub>rot</sub></span>' : 'Worst-case linear mass + <span class="sym"><i>J</i><sub>rot</sub></span>'
      ],
      [
        isFa ? 'گشتاور اعمال‌شده/کنترل‌شده روی فلکه (<span class="sym"><i>T</i><sub>apply</sub> = <i>M</i><sub>stat</sub> + <i>M</i><sub>dyn</sub></span>)' : 'Applied / Controlled Bullwheel Torque (<span class="sym"><i>T</i><sub>apply</sub> = <i>M</i><sub>stat</sub> + <i>M</i><sub>dyn</sub></span>)',
        `${r.TbrakeServBullKnm.toFixed(2)} kN·m`,
        `${r.TbrakeEmergBullKnm.toFixed(2)} kN·m`,
        isFa ? 'گشتاور واقعی تولیدکننده شتاب طراحی (بدون ضرب <span class="sym"><i>S</i><sub>b</sub></span> در <span class="sym"><i>M</i><sub>dyn</sub></span>)' : 'Actual regulated torque for target a_b (no S_b on M_dyn)'
      ],
      [
        isFa ? 'ظرفیت نگهداری استاتیکی (<span class="sym"><i>S</i><sub>b</sub>·<i>M</i><sub>stat</sub></span>) و حداقل ظرفیت ترمز' : 'Static Holding Design Capacity (<span class="sym"><i>S</i><sub>b</sub>·<i>M</i><sub>stat</sub></span>) & Min. Capacity',
        fmtCapCell(br.serv),
        fmtCapCell(br.emerg),
        isFa
          ? `فرض طراحی <span class="sym"><i>S</i><sub>b</sub></span> = ${s.Sb.toFixed(2)} (خارج از الزام عمومی EN/GB؛ ظرفیت بیشتر ≠ اعمال شتاب بیشتر)`
          : `Design assumption S_b = ${s.Sb.toFixed(2)} (not an EN/GB mandate; larger capacity ≠ higher applied decel.)`
      ],
      [
        isFa ? 'بازه شتاب کاهنده حاصل (سرازیری کنترل‌شده / سربالایی بدون تنظیم)' : 'Resulting Deceleration Envelope (Controlled Down / Unreg. Up)',
        fmtDecelEnv(br.serv),
        fmtDecelEnv(br.emerg),
        `${br.staticHold.holdClause} / GB 19402 §5.5.3 (≤ ${DESIGN_STD.ACCEL.EMERG_MAX.toFixed(2)} m/s²)`
      ],
      [
        isFa ? 'کنترل کاهش 15% نیروی ترمز (<span class="sym"><i>GB 19402 §5.5.2</i></span>)' : 'Reduced Brake Force Check (−15% Force, GB 19402 §5.5.2)',
        fmtGb552(br.serv),
        fmtGb552(br.emerg),
        isFa
          ? `جدا از <span class="sym"><i>S</i><sub>b</sub></span> — حداقل توقف: <bdi class="mono" dir="ltr">${br.serv.gbReducedForce.minStopTorqueBullKnm.toFixed(2)} kN·m</bdi> (<bdi class="mono">${br.serv.gbReducedForce.clause}</bdi>)`
          : `Separate from S_b — min stop torque: ${br.serv.gbReducedForce.minStopTorqueBullKnm.toFixed(2)} kN·m (${br.serv.gbReducedForce.clause})`
      ],
      [
        isFa ? 'محل نصب الزامی و تبدیل شفت سریع (جریان توان فلکه ← گیربکس ← شفت)' : 'Mandatory Mounting Location & High-Speed Shaft Conversion',
        isFa
          ? `<div dir="rtl">شفت سریع (با <span class="sym"><i>η</i></span>): <bdi class="mono" dir="ltr">${r.TbrakeServHigh.toFixed(1)} N·m</bdi></div><div dir="rtl" style="font-size:10px; color:var(--ink-muted);">مرجع بدون اتلاف (<bdi class="mono" dir="ltr">T_bull/GR</bdi>): <bdi class="mono" dir="ltr">${r.TbrakeServHighNoLoss.toFixed(1)} N·m</bdi></div>`
          : `<div>HS Shaft (with η): ${r.TbrakeServHigh.toFixed(1)} N·m</div><div style="font-size:10px; color:var(--ink-muted);">No-loss ref (T_bull/GR): ${r.TbrakeServHighNoLoss.toFixed(1)} N·m</div>`,
        isFa
          ? `<div dir="rtl" style="font-weight:700; color:var(--accent);">الزاماً مستقیم روی فلکه محرک</div><div dir="rtl" style="font-size:10px; color:var(--ink-muted);">شفت سریع به‌تنهایی کافی نیست (${br.location.enClause} / ${br.location.gbClause})</div>`
          : `<div style="font-weight:700; color:var(--accent);">Direct on Drive Sheave (Bullwheel) ONLY</div><div style="font-size:10px; color:var(--ink-muted);">HS shaft alone NOT sufficient (${br.location.enClause} / ${br.location.gbClause})</div>`,
        `${br.gearboxPowerFlow.formulaWithLoss} (GR = ${r.GR.toFixed(2)}:1, η = ${s.eta.toFixed(2)}) · ${br.location.gbNoSimultaneousClause}`
      ],
      [
        isFa ? 'مسافت توقف و زمان توقف کنترل‌شده' : 'Controlled Stopping Distance & Stopping Time',
        `${r.stopDistServ.toFixed(1)} m (${r.stopTimeServ.toFixed(1)} s)`,
        `${r.stopDistEmerg.toFixed(1)} m (${r.stopTimeEmerg.toFixed(1)} s)`,
        eqStopDist
      ]
    ];
    $('brakeSpecBody').innerHTML = brakeRows.map((row, idx) => `
      <tr class="${idx === 3 ? 'governing-row' : ''}">
        <td><strong>${linkifyStdRefsInHtml(row[0])}</strong></td>
        <td class="num-cell">${linkifyStdRefsInHtml(row[1])}</td>
        <td class="num-cell">${linkifyStdRefsInHtml(row[2])}</td>
        <td class="${(idx === 1 || idx === 2 || idx === 3 || idx === 4 || idx === 6) && isFa ? '' : 'mono'}" style="font-size:10.5px; color:var(--ink-muted);">${linkifyStdRefsInHtml(row[3])}</td>
      </tr>
    `).join('');

    renderScenarioComparisonTable(allScenarios, 'tab3ScenarioHead', 'tab3ScenarioBody', isFa);
  }

  function buildEnvelopeScopeHtml(allScenarios, isFa) {
    if (!allScenarios || !allScenarios.designEnvelope) return '';
    const dEnv = allScenarios.designEnvelope;
    const dSum = dEnv.summary;
    const casesStr = dEnv.caseCodes.join(' · ');
    const activeSc = allScenarios.scenarios[allScenarios.activeKey];
    const activeCaseLbl = allScenarios.activeKey === 'asym'
      ? (isFa ? `نامتقارن بحرانی (${activeSc.paxUp}/${activeSc.paxDown})` : `Critical Asymmetric (${activeSc.paxUp}/${activeSc.paxDown})`)
      : (allScenarios.activeKey === 'sym'
        ? (isFa ? `متقارن پُر (${activeSc.paxUp}/${activeSc.paxDown})` : `Symmetric Full (${activeSc.paxUp}/${activeSc.paxDown})`)
        : (isFa ? `بررسی موردی Custom (${escapeHtml(activeSc.upDisplay)}/${escapeHtml(activeSc.downDisplay)})` : `Custom What-If (${escapeHtml(activeSc.upDisplay)}/${escapeHtml(activeSc.downDisplay)})`));
    const activeSummaryTxt = activeSc && activeSc.valid && activeSc.summary
      ? `${activeSc.summary.overallState.toUpperCase()} [${activeSc.summary.nPass} / ${activeSc.summary.nActive}]`
      : 'N/A';
    if (isFa) {
      return `<span><strong>مبنای حکم کلی:</strong> پوش 4 حالت طراحی (<bdi dir="ltr" class="mono">${casesStr}</bdi>) ← ${statusStampHtml(dSum.overallState)} <bdi dir="ltr" class="mono">${dSum.overallState.toUpperCase()} [${dSum.nPass} / ${dSum.nActive}]</bdi></span>`
        + `<span><strong>نمای جزئیات فعال:</strong> ${activeCaseLbl} — نتیجه موردی: <bdi dir="ltr" class="mono">${activeSummaryTxt}</bdi> (جایگزین حکم کلی پوش طراحی نمی‌شود)</span>`;
    }
    return `<span><strong>Overall Verdict Scope:</strong> 4-Case Design Envelope (<span class="mono">${casesStr}</span>) → ${statusStampHtml(dSum.overallState)} <span class="mono">${dSum.overallState.toUpperCase()} [${dSum.nPass} / ${dSum.nActive}]</span></span>`
      + `<span><strong>Active Detail View:</strong> ${activeCaseLbl} — Case-only: <span class="mono">${activeSummaryTxt}</span> (does not override Design Envelope)</span>`;
  }

  function renderTab4(s, checks, nActive, nPass, nWarn, nFail, allScenarios, isFa, basisView) {
    const t = I18N[appState.lang];
    const overallState = (allScenarios && allScenarios.designEnvelope && allScenarios.designEnvelope.summary)
      ? allScenarios.designEnvelope.summary.overallState
      : (nFail > 0 ? 'fail' : (nWarn > 0 ? 'warn' : 'pass'));
    if ($('t4StdBadge')) {
      $('t4StdBadge').textContent = (basisView && basisView.header && basisView.header.stdLabel)
        ? basisView.header.stdLabel
        : (s.stdMode === 'EN_GB' ? t.optStdENGB : t.optStdEN);
    }
    if ($('t4ScenarioVal')) {
      $('t4ScenarioVal').textContent = (basisView && basisView.header && basisView.header.presetLabel)
        ? basisView.header.presetLabel
        : '';
    }
    if ($('t4VerdictStamp')) {
      $('t4VerdictStamp').innerHTML = statusStampHtml(overallState);
    }
    $('csTotalVal').textContent = String(nActive);
    $('csPassVal').textContent = String(nPass);
    $('csWarnVal').textContent = String(nWarn);
    $('csFailVal').textContent = String(nFail);

    $('validationTableBody').innerHTML = checks.map(c => {
      const chkBasis = basisView && basisView.checksById ? basisView.checksById[c.id] : null;
      const inputsHtml = renderCheckInputsCellHtml(chkBasis, t);
      const refsHtml = chkBasis
        ? renderCheckRefsCellHtml(chkBasis)
        : `<div class="basis-cell-wrap"><div class="basis-refs-line"><bdi dir="ltr"><span class="basis-ref" data-ref-id="${escapeHtml(c.id)}"><bdi dir="ltr" class="mono">${escapeHtml(c.clause)}</bdi></span></bdi></div></div>`;
      const reasonHtml = c.shortReason
        ? `<div class="chk-short-reason chk-reason-${escapeHtml(c.status)}">${escapeHtml(c.shortReason)}</div>`
        : '';
      const govParts = [];
      if (c.governingCase && c.governingCase.code) govParts.push(c.governingCase.code);
      if (c.govComboId) govParts.push(c.govComboId);
      const govHtml = govParts.length > 0
        ? `<div class="chk-gov-tag"><bdi dir="ltr" class="mono">${escapeHtml(govParts.join(' · '))}</bdi></div>`
        : '';
      const actualDisplay = c.tableActual !== undefined ? c.tableActual : c.actual;
      const limitDisplay = c.tableLimit !== undefined ? c.tableLimit : c.limit;
      const limitIsRtl = /[\u0600-\u06FF]/.test(String(limitDisplay || ''));
      const limitHtml = limitIsRtl ? limitDisplay : `<bdi dir="ltr" class="mono">${limitDisplay}</bdi>`;
      return `
      <tr data-check-id="${escapeHtml(c.id)}" data-check-status="${escapeHtml(c.status)}">
        <td class="mono chk-cell-id" data-col-label="${escapeHtml(t.thChkId)}" style="font-weight:700; color:var(--accent);"><bdi dir="ltr" class="mono">${escapeHtml(c.id)}</bdi></td>
        <td class="chk-cell-name" data-col-label="${escapeHtml(t.thT4Criterion)}">
          <strong>${c.name}</strong>${reasonHtml}
        </td>
        <td class="chk-cell-inputs" data-col-label="${escapeHtml(t.thT4Inputs)}">${inputsHtml}</td>
        <td class="num-cell chk-cell-actual" data-col-label="${escapeHtml(t.thCalcVal)}"><bdi dir="ltr" class="mono">${actualDisplay}</bdi>${govHtml}</td>
        <td class="num-cell chk-cell-limit" data-col-label="${escapeHtml(t.thT4AllowLim)}">${limitHtml}</td>
        <td class="chk-cell-ref" data-col-label="${escapeHtml(t.thT4Ref)}">${refsHtml}</td>
        <td class="chk-cell-status" data-col-label="${escapeHtml(t.thStatus)}">${statusStampHtml(c.status)}</td>
      </tr>
    `;
    }).join('');
  }

  function renderTab6(s, r, checks, nActive, nPass, allScenarios, isFa, basisView) {
    const t = I18N[appState.lang];
    const ratioRetText = r.hasReturnSheave
      ? `<span class="sym"><i>D</i><sub>ret</sub>/<i>d</i></span> = ${r.ratioRet.toFixed(1)}`
      : (isFa ? `<span class="sym"><i>D</i><sub>ret</sub>/<i>d</i></span>: <bdi dir="rtl" style="font-family:var(--font-fa); white-space:nowrap;">ندارد (حلقه باز)</bdi>` : `<span class="sym"><i>D</i><sub>ret</sub>/<i>d</i></span> = N/A (Open Loop)`);
    const windClause = r.windClauseFull;
    if ($('dossierDesignBasisWrap') && basisView) {
      $('dossierDesignBasisWrap').innerHTML = renderDesignBasisTableHtml(basisView, 'dossierDesignBasisBody');
    }

    // Step-by-step analytical equations — typeset in native ISO 80000-2 MathML (dynamically reflects snow & triangular v_peak)
    const eqMFullDos = r.snowEnabled ? EQ.mFullSnow : EQ.mFull;
    const eqPmotDos = r.isTriangular ? EQ.pMotTri : EQ.pMot;
    const eqKinDos = r.isTriangular ? EQ.kinematicsTri : EQ.kinematics;
    const rows = [
      [
        isFa ? 'زاویه شیب و شیب درصدی مسیر' : 'Track Slope Angle & Grade',
        EQ.slopeGrade,
        `<span class="sym"><i>α</i></span> = ${r.alphaDeg.toFixed(2)}° (${r.gradePct.toFixed(1)}%) | <span class="sym"><i>L</i><sub>h</sub></span> = ${r.horizL.toFixed(1)} m`,
        '<button type="button" class="basis-ref" data-ref-id="EN12929_1_5_2"><bdi dir="ltr" class="mono">EN 12929-1 §5.2</bdi></button> &amp; <button type="button" class="basis-ref" data-ref-id="EN12929_1_10_1_1"><bdi dir="ltr" class="mono">§10.1.1</bdi></button> / <button type="button" class="basis-ref" data-ref-id="EN13107_11_6_1"><bdi dir="ltr" class="mono">EN 13107 §11.6.1</bdi></button>'
      ],
      [
        isFa ? 'جرم واگن پُر و بار خطی کل' : 'Loaded Car & Total Moving Mass',
        eqMFullDos,
        `<span class="sym"><i>m</i><sub>full</sub></span> = ${Number.isInteger(r.mFull) ? r.mFull : r.mFull.toFixed(1)} kg${r.snowEnabled ? ` (<span class="sym"><i>m</i><sub>snow</sub></span> = ${r.mSnow.toFixed(1)} kg)` : ''} | <span class="sym"><i>m</i><sub>lin</sub></span> = ${r.mLinActive.toFixed(0)} kg`,
        r.snowEnabled ? 'EN 12930 §7.2.1 / GB 19402 §3.6.8.3' : 'EN 12930 §7.2.1'
      ],
      [
        isFa ? 'نیروی محیطی و کشش‌های بحرانی کابل' : 'Peripheral Force & Peak Rope Tensions',
        EQ.fuSimple,
        `<span class="sym"><i>T</i><sub>max</sub></span> = ${r.Tmax.toFixed(2)} kN | <span class="sym"><i>T</i><sub>min</sub></span> = ${r.Tmin.toFixed(2)} kN | <span class="sym"><i>T</i><sub>min,car</sub></span> = ${r.TminCar.toFixed(2)} kN | <span class="sym"><i>F</i><sub>u,nom</sub></span> = ${r.FuNom.toFixed(2)} kN`,
        'EN 12930 §7.2 / EN 13796-1 §10.1'
      ],
      [
        isFa ? 'توان مکانیکی، مؤثر چرخه، اوج پروفیل و موتور انتخابی' : 'Mechanical, RMS, Profile Peak & Selected Motor Power',
        eqPmotDos,
        `<div><span class="sym"><i>P</i><sub>mech</sub></span> = ${r.Pmech.toFixed(2)} kW | <span class="sym"><i>P</i><sub>mot</sub></span> = ${r.Pmotor.toFixed(2)} kW | <span class="sym"><i>P</i><sub>RMS</sub></span> = ${r.Prms.toFixed(2)} kW | <span class="sym"><i>P</i><sub>peak</sub></span> = ${r.Ppeak.toFixed(2)} kW → ${r.motorOutOfRange ? `<span style="color:var(--fail-fg);">${I18N[appState.lang].motorOutOfRange}</span>` : `IEC ${r.motorIEC} kW`}</div>`
          + (r.motorSelection ? `<div style="font-size:9.3px; color:var(--ink-muted);">${isFa ? `<bdi dir="rtl">بدون ضریب: <bdi class="mono">${r.motorSelection.rawContinuousReq.toFixed(1)} kW (${r.motorSelection.rawOutOfRange ? `>${r.maxIEC} kW` : `IEC ${r.motorSelection.rawIecMotor} kW`})</bdi> · فرض‌های طراحی <bdi class="mono">K_s=${s.Ks.toFixed(2)}</bdi> و <bdi class="mono">P_peak/${r.motorSelection.assumptions.peakDivisor.value.toFixed(1)}</bdi></bdi>` : `Unfactored: ${r.motorSelection.rawContinuousReq.toFixed(1)} kW (${r.motorSelection.rawOutOfRange ? `>${r.maxIEC} kW` : `IEC ${r.motorSelection.rawIecMotor} kW`}) · design assumptions K_s=${s.Ks.toFixed(2)} &amp; P_peak/${r.motorSelection.assumptions.peakDivisor.value.toFixed(1)}`}</div>` : ''),
        '<button type="button" class="basis-ref" data-ref-id="EN12930_7_2_2"><bdi dir="ltr" class="mono">EN 12930 §7.2</bdi></button> &amp; <button type="button" class="basis-ref" data-ref-id="EN12930_9_2_1"><bdi dir="ltr" class="mono">§9</bdi></button>'
      ],
      [
        isFa ? 'دور فلکه محرک، نسبت تبدیل گیربکس و گشتاور شفت' : 'Bullwheel RPM, Gearbox Ratio & Motor Shaft Torque',
        eqKinDos,
        `<span class="sym"><i>N</i><sub>bull</sub></span> = ${r.Nbull.toFixed(2)} RPM | GR = ${r.GR.toFixed(2)} : 1 | <span class="sym"><i>T</i><sub>mot</sub></span> = ${r.motorTorqueNom.toFixed(1)} N·m${r.isTriangular ? (isFa ? ` (<bdi dir="rtl">مثلثی: <bdi class="mono">v_peak=${r.vPeak.toFixed(2)} m/s</bdi></bdi>)` : ` (triangular: v_peak=${r.vPeak.toFixed(2)} m/s)`) : ''}`,
        isFa ? 'سینماتیک محرکه (نقطه کاری سازگار)' : 'Drive Kinematics (Consistent Point)'
      ],
      [
        isFa ? 'گشتاور ترمز سرویس و ایمنی، ظرفیت نگهداری و محل نصب' : 'Service & Safety Brake Torque, Hold Capacity & Location',
        EQ.tBrake,
        isFa
          ? `<div><bdi dir="rtl">سرویس اعمال‌شده: <bdi class="mono">${r.TbrakeServBullKnm.toFixed(2)} kN·m</bdi> (شفت سریع: <bdi class="mono">${r.TbrakeServHigh.toFixed(1)} N·m</bdi>؛ بدون اتلاف <bdi class="mono">${r.TbrakeServHighNoLoss.toFixed(1)} N·m</bdi>) | <bdi class="mono"><span class="sym"><i>s</i><sub>b,serv</sub></span> = ${r.stopDistServ.toFixed(1)} m</bdi></bdi></div><div><bdi dir="rtl">ایمنی (الزاماً مستقیم روی فلکه محرک): <bdi class="mono">${r.TbrakeEmergBullKnm.toFixed(2)} kN·m</bdi> | نگهداری (<bdi class="mono">S_b·M_stat</bdi>): <bdi class="mono">${r.TbrakeHoldCapBullKnm.toFixed(2)} kN·m</bdi> | <bdi class="mono"><span class="sym"><i>s</i><sub>b,emg</sub></span> = ${r.stopDistEmerg.toFixed(1)} m</bdi></bdi></div>`
          : `<div>Service Applied: ${r.TbrakeServBullKnm.toFixed(2)} kN·m (HS: ${r.TbrakeServHigh.toFixed(1)} N·m; no-loss ${r.TbrakeServHighNoLoss.toFixed(1)} N·m) | <span class="sym"><i>s</i><sub>b,serv</sub></span> = ${r.stopDistServ.toFixed(1)} m</div><div>Safety (Direct on Bullwheel): ${r.TbrakeEmergBullKnm.toFixed(2)} kN·m | Static Hold (S_b·M_stat): ${r.TbrakeHoldCapBullKnm.toFixed(2)} kN·m | <span class="sym"><i>s</i><sub>b,emg</sub></span> = ${r.stopDistEmerg.toFixed(1)} m</div>`,
        `${r.braking.location.enClause} & ${r.braking.location.gbClause} / GB 19402 §5.5.1–5.5.3`
      ],
      [
        isFa ? 'ضریب ایمنی کششی و نسبت‌های فلکه' : 'Rope Safety Factor & D/d Ratios',
        EQ.sfCable,
        r.isSplicedRope
          ? `<span class="sym"><i>S</i><sub>t</sub></span> = ${r.sfCable.toFixed(2)} | <span class="sym"><i>S</i><sub>t,stat</sub></span> = ${r.sfCableStat.toFixed(2)} | <span class="sym"><i>D</i><sub>bull</sub>/<i>d</i></span> = ${r.ratioBull.toFixed(1)} | ${ratioRetText}`
          : `<span class="sym"><i>S</i><sub>t</sub></span> = ${r.sfCable.toFixed(2)} (${isFa ? '<bdi dir="rtl">حلقه باز بدون اسپلایس</bdi>' : 'Open Loop, unspliced'}) | <span class="sym"><i>D</i><sub>bull</sub>/<i>d</i></span> = ${r.ratioBull.toFixed(1)} | ${ratioRetText}`,
        '<button type="button" class="basis-ref" data-ref-id="EN12927_T5"><bdi dir="ltr" class="mono">EN 12927 Table 5</bdi></button> &amp; <button type="button" class="basis-ref" data-ref-id="EN12927_T6"><bdi dir="ltr" class="mono">6</bdi></button> / <button type="button" class="basis-ref" data-ref-id="EN12930_7_5_2_AD"><bdi dir="ltr" class="mono">EN 12930 §7.5.2</bdi></button>'
      ],
      [
        isFa ? 'معادله اویلر (عدم لغزش کابل)' : 'Euler Traction Non-Slip Check',
        EQ.euler,
        (() => {
          const normVal = r.hasSlackNorm ? (isFa ? 'شل‌شدگی' : 'SLACK') : r.muErfNorm.toFixed(3);
          const emgVal = r.hasSlackEmerg ? (isFa ? 'شل‌شدگی' : 'SLACK') : r.muErfEmerg.toFixed(3);
          return isFa
            ? `<bdi dir="rtl">عادی: <bdi class="mono">${normVal} (≤ ${r.muZulNorm.toFixed(3)})</bdi></bdi> | <bdi dir="rtl">اضطراری: <bdi class="mono">${emgVal} (≤ ${r.muZulEmerg.toFixed(3)})</bdi></bdi>`
            : `Norm: ${normVal} (≤ ${r.muZulNorm.toFixed(3)}) | Emerg: ${emgVal} (≤ ${r.muZulEmerg.toFixed(3)})`;
        })(),
        '<button type="button" class="basis-ref" data-ref-id="EN12930_8_1"><bdi dir="ltr" class="mono">EN 12930 §8.1</bdi></button> &amp; <button type="button" class="basis-ref" data-ref-id="EN12930_8_2_1"><bdi dir="ltr" class="mono">8.2.1</bdi></button>'
      ],
      [
        isFa ? 'نیروی باد عرضی و پایداری واژگونی واگن (بهره‌برداری و خارج از بهره‌برداری)' : 'Lateral Wind & Overturning Stability (In-Service & Out-of-Service)',
        EQ.overturning,
        `<div><span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${r.FwKn.toFixed(2)} kN (<span class="sym"><i>c</i><sub>f</sub></span> = ${r.cf.toFixed(1)}) | <span class="sym"><i>S</i><sub>ot</sub></span> = ${r.Sot.toFixed(2)} (<span class="sym"><i>M</i><sub>rest</sub></span>=${r.MrestKnm.toFixed(2)} / <span class="sym"><i>M</i><sub>ot</sub></span>=${r.MotKnm.toFixed(2)} kN·m)</div><div>${r.isStationSheltered ? (isFa ? '<bdi dir="rtl">خارج از بهره‌برداری: معاف — ایستگاه دارای پناهگاه باد (EN 13796-1 §9.1 / GB Table 7)</bdi>' : 'Out-of-service: Exempt — wind-sheltered station (EN 13796-1 §9.1 / GB Table 7)') : (isFa ? `<bdi dir="rtl">خارج از بهره‌برداری (بدون پناهگاه): <bdi class="mono"><span class="sym"><i>S</i><sub>ot,oos</sub></span> = ${r.SotOosEn.toFixed(2)} (EN)${s.stdMode === 'EN_GB' ? ` | ${r.SotOosGb.toFixed(2)} (GB)` : ''}</bdi></bdi>` : `Out-of-service (Unsheltered): <span class="sym"><i>S</i><sub>ot,oos</sub></span> = ${r.SotOosEn.toFixed(2)} (EN)${s.stdMode === 'EN_GB' ? ` | ${r.SotOosGb.toFixed(2)} (GB)` : ''}`)}</div>`,
        `${windClause} · EN 13796-1 §9.1 / GB 19402 Table 7`
      ]
    ];

    if (r.iceEnabled && r.envCombos && r.envCombos.active) {
      const c1 = r.envCombos.combo1;
      const c2 = r.envCombos.combo2;
      rows.splice(2, 0, [
        isFa ? 'جرم مؤثر واحد طول کابل با یخ (<bdi dir="ltr"><span class="sym"><i>q</i><sub>eff</sub></span></bdi>)' : 'Effective Unit Rope Mass with Ice (<span class="sym"><i>q</i><sub>eff</sub></span>)',
        EQ.ropeIceEff,
        `<bdi dir="ltr" class="mono"><span class="sym"><i>q</i></span> = ${r.qBase.toFixed(2)} kg/m | <span class="sym"><i>w</i><sub>ice</sub></span> = ${r.wIceNm.toFixed(2)} N/m (<span class="sym"><i>q</i><sub>ice</sub></span> = ${r.qIceKgM.toFixed(2)} kg/m)</bdi><br>`
          + `<bdi dir="ltr" class="mono">${c1.id} (<span class="sym"><i>k</i><sub>ice</sub></span>=${c1.iceFactor.toFixed(2)}): <span class="sym"><i>q</i><sub>eff</sub></span> = ${c1.qEff.toFixed(2)} kg/m | ${c2.id} (<span class="sym"><i>k</i><sub>ice</sub></span>=${c2.iceFactor.toFixed(2)}): <span class="sym"><i>q</i><sub>eff</sub></span> = ${c2.qEff.toFixed(2)} kg/m</bdi>`,
        r.iceRefClause
      ]);
    }

    $('calcSheetBody').innerHTML = rows.map(row => `
      <tr>
        <td><strong>${row[0]}</strong></td>
        <td class="formula-cell">${row[1]}</td>
        <td class="num-cell">${linkifyStdRefsInHtml(row[2])}</td>
        <td class="${/[\u0600-\u06FF]/.test(row[3]) ? '' : 'mono'}" style="font-size:10.5px; color:var(--ink-muted);">${linkifyStdRefsInHtml(row[3])}</td>
      </tr>
    `).join('');

    renderScenarioComparisonTable(allScenarios, 'dossierScenarioHead', 'dossierScenarioBody', isFa);

    // Render Official Section 4 Environmental Loads, Assumptions & Out-of-Scope Notes directly from model
    if ($('dossierEnvNotesBody')) {
      const envSum = buildEnvDossierSummary(s, r);
      const blocks = [
        `<div class="dossier-env-item">${linkifyStdRefsInHtml(envSum.activeSummary)}</div>`,
        envSum.omissionNote ? `<div class="dossier-env-item warn-note">${linkifyStdRefsInHtml(envSum.omissionNote)}</div>` : '',
        `<div class="dossier-env-item">${linkifyStdRefsInHtml(envSum.assumptionNote)}</div>`,
        `<div class="dossier-env-item scope-note">${linkifyStdRefsInHtml(envSum.scopeNote)}</div>`
      ].filter(Boolean);
      $('dossierEnvNotesBody').innerHTML = blocks.join('');
    }

    if ($('dossierComplianceRef')) {
      $('dossierComplianceRef').textContent = `${t.refDosSec3} · ${nPass} / ${nActive}`;
    }
    if ($('dossierComplianceScope')) {
      $('dossierComplianceScope').innerHTML = buildEnvelopeScopeHtml(allScenarios, isFa);
    }

    $('dossierChecksBody').innerHTML = checks.map(c => {
      const chkBasis = basisView && basisView.checksById ? basisView.checksById[c.id] : null;
      const refHtml = chkBasis ? renderCheckRefsCellHtml(chkBasis) : linkifyStdRefsInHtml(c.clause);
      return `
      <tr>
        <td class="mono" style="font-weight:700; color:var(--accent);">${c.id}</td>
        <td><strong>${c.name}</strong></td>
        <td style="font-size:11px;">${linkifyStdRefsInHtml(c.desc)}</td>
        <td class="mono" style="font-size:10.4px; color:var(--ink-secondary);">${refHtml}</td>
        <td>${statusStampHtml(c.status)}</td>
      </tr>
    `;
    }).join('');
  }
