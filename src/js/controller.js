  /* ========================================================================
     7. NAVIGATION, SYNC HELPERS, JSON I/O & CONTROLS
     ======================================================================== */
  function updateStatusTabIndicator() {
    const num = appState.activeMainTab.replace('tab-', '');
    const idxNum = num.padStart(2, '0');
    const tabName = I18N[appState.lang]['navTab' + num] || '';
    $('sbTabIndicator').textContent = appState.lang === 'fa'
      ? `تب ${idxNum} / 06 · ${tabName}`
      : `TAB ${idxNum} / 06 · ${tabName}`;
    $('sbTabIndicator').style.direction = appState.lang === 'fa' ? 'rtl' : 'ltr';
    $('sbTabIndicator').style.fontFamily = appState.lang === 'fa' ? 'var(--font-fa)' : 'var(--font-mono)';
  }

  function switchMainTab(tabId) {
    appState.activeMainTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      const isAct = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === tabId);
    });
    updateStatusTabIndicator();
    if (tabId === 'tab-2' || tabId === 'tab-3') {
      requestAnimationFrame(drawCharts);
    }
    if (tabId === 'tab-5') {
      updateDynamicVisuals();
    }
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchMainTab(btn.getAttribute('data-tab')));
  });
  $('overallStatusBtn').addEventListener('click', () => switchMainTab('tab-4'));

  // Keyboard shortcuts Alt+1..Alt+6 for desktop engineering workflow
  document.addEventListener('keydown', e => {
    if (e.altKey && e.key >= '1' && e.key <= '6') {
      e.preventDefault();
      switchMainTab('tab-' + e.key);
    }
  });

  function setGlobalNotice(msg, cls) {
    const bar = $('globalNoticeBanner');
    if (!bar) return;
    if (!msg) {
      $('globalNoticeMsg').textContent = '';
      bar.className = 'notice-bar no-print';
      return;
    }
    $('globalNoticeMsg').textContent = msg;
    bar.className = `notice-bar no-print visible ${cls || 'warn'}`;
  }
  $('btnDismissNotice').addEventListener('click', () => setGlobalNotice(''));

  function setT0Feedback(msg, cls) {
    const fb = $('autoT0Feedback');
    if (!msg) {
      fb.textContent = '';
      fb.className = 't0-feedback';
      if ($('globalNoticeBanner') && $('globalNoticeBanner').dataset.source === 't0') {
        delete $('globalNoticeBanner').dataset.source;
        setGlobalNotice('');
      }
      return;
    }
    fb.textContent = msg;
    fb.className = `t0-feedback visible ${cls || 'warn'}`;
    if (appState.activeMainTab === 'tab-2') {
      if (typeof fb.scrollIntoView === 'function') {
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if ($('globalNoticeBanner') && $('globalNoticeBanner').dataset.source === 't0') {
        delete $('globalNoticeBanner').dataset.source;
        setGlobalNotice('');
      }
    } else {
      $('globalNoticeBanner').dataset.source = 't0';
      setGlobalNotice(msg, cls || 'warn');
    }
  }

  function markPresetCustom() {
    if (!appState.isApplyingPreset && $('presetSelect').value !== 'custom') {
      $('presetSelect').value = 'custom';
    }
  }

  function syncAngleFromLH() {
    const lp = parseStrictNumber($('inL'));
    const hp = parseStrictNumber($('inH'));
    const synced = (lp.ok && hp.ok) ? computeSyncedAlphaFromLH(lp.val, hp.val) : null;
    $('inAlpha').value = synced ? synced.displayStr : '';
  }

  function syncHFromAlpha() {
    const lp = parseStrictNumber($('inL'));
    const ap = parseStrictNumber($('inAlpha'));
    if (!lp.ok || !ap.ok) return;
    const synced = computeSyncedHFromAlpha(lp.val, ap.val);
    if (!synced) return;
    $('inH').value = synced.hDisplayStr;
    const clampedSlider = Math.max(INPUT_NUMERIC_SPEC_BY_KEY.H.min, Math.min(DESIGN_STD.SLIDER_MAX.H, synced.H));
    $('rngH').value = clampedSlider;
  }

  function reconcileAlphaDisplayOnCommit() {
    const lp = parseStrictNumber($('inL'));
    const hp = parseStrictNumber($('inH'));
    const synced = (lp.ok && hp.ok) ? computeSyncedAlphaFromLH(lp.val, hp.val) : null;
    if (synced && $('inAlpha').value !== synced.displayStr) {
      $('inAlpha').value = synced.displayStr;
      renderUI();
    }
  }

  function toggleCustomPaxFields() {
    // Custom passenger fields stay visible & editable across all scenarios so the Custom comparison column updates live
    if ($('customPaxUpWrap')) $('customPaxUpWrap').classList.remove('hidden');
    if ($('customPaxDownWrap')) $('customPaxDownWrap').classList.remove('hidden');
  }

  function clearPresetCustomAdjustNotice() {
    appState.lastPresetCustomAdjust = null;
    if ($('globalNoticeBanner') && $('globalNoticeBanner').dataset.source === 'presetCustomClamp') {
      delete $('globalNoticeBanner').dataset.source;
      setGlobalNotice('');
    }
    if (typeof renderPresetCustomAdjustHint === 'function') renderPresetCustomAdjustHint();
  }

  function applyPreset(key, opts) {
    const p = PRESETS[key];
    if (!p) return;
    const resetCustom = !(opts && opts.resetCustom === false);
    const silent = !!(opts && opts.silent);
    let customAdjustRec = null;
    try {
      appState.isApplyingPreset = true;
      appState.lastNamedPreset = key;
      appState.projectNote = null;
      $('presetSelect').value = key;
      setT0Feedback('');
      delete $('globalNoticeBanner').dataset.source;
      setGlobalNotice('');
      const prevCustomUp = $('inPaxUp') ? $('inPaxUp').value : customPaxState.up;
      const prevCustomDown = $('inPaxDown') ? $('inPaxDown').value : customPaxState.down;
      $('inL').value = p.L; $('rngL').value = Math.min(DESIGN_STD.SLIDER_MAX.L, p.L);
      $('inH').value = p.H; $('rngH').value = Math.min(DESIGN_STD.SLIDER_MAX.H, p.H);
      syncAngleFromLH();
      $('inCap').value = p.cap; $('rngCap').value = Math.min(DESIGN_STD.SLIDER_MAX.CAP, p.cap);
      syncPaxMaxFromCap();
      $('inEmptyMass').value = p.emptyMass;
      $('inV').value = p.v; $('rngV').value = Math.min(DESIGN_STD.SLIDER_MAX.V, p.v);
      $('inPaxMass').value = String(p.paxMass);
      $('inLoadMode').value = p.loadMode;
      if (resetCustom) {
        $('inPaxUp').value = p.paxUp;
        $('inPaxDown').value = p.paxDown;
        customPaxState.up = String(p.paxUp);
        customPaxState.down = String(p.paxDown);
        appState.lastPresetCustomAdjust = null;
      } else {
        const adj = reconcileCustomPaxForPresetModel(
          { up: prevCustomUp, down: prevCustomDown },
          p.cap,
          { up: p.paxUp, down: p.paxDown }
        );
        $('inPaxUp').value = adj.nextUp;
        $('inPaxDown').value = adj.nextDown;
        customPaxState.up = String(adj.nextUp);
        customPaxState.down = String(adj.nextDown);
        customAdjustRec = adj.adjusted ? { presetKey: key, adj } : null;
        appState.lastPresetCustomAdjust = customAdjustRec;
      }
      toggleCustomPaxFields();

      $('inRopeCore').value = p.ropeCore || 'FC';
      syncRopeCoreUI($('inRopeCore').value);
      $('inRopeCatalog').value = p.ropeCatalog;
      $('inRopeD').value = p.d;
      $('inMBL').value = p.mbl;
      $('inRopeQ').value = p.q;
      $('inRopeLoop').value = p.ropeLoop;
      $('inDbull').value = p.Dbull;
      $('inDret').value = p.Dret;
      $('inT0').value = p.T0;
      $('inWrap').value = String(p.wrap);
      $('inMu').value = p.mu;
      $('inNmotor').value = String(p.Nmotor);
      $('inEta').value = p.eta;
      $('inKs').value = p.Ks;
      $('inSb').value = p.Sb;
      $('inAstart').value = p.aStart;
      $('inAbServ').value = p.abServ;
      $('inAbEmerg').value = p.abEmerg;
      if ($('inWheelType')) $('inWheelType').value = p.wheelType || DESIGN_STD.WHEEL_FRICTION.DEFAULT_TYPE;
      $('inFr').value = p.fr;
      $('inFroller').value = p.froller;
      if ($('inSheaveBearing')) $('inSheaveBearing').value = p.sheaveBearing || DESIGN_STD.SHEAVE_BEARING.DEFAULT_TYPE;
      $('inWindArea').value = p.windArea;
      $('inWindQ').value = p.windQ;
      if ($('inTrackGauge')) $('inTrackGauge').value = p.trackGauge !== undefined ? p.trackGauge : DESIGN_STD.GEOM_DEFAULTS.TRACK_GAUGE_M;
      if ($('inWindHeight')) $('inWindHeight').value = p.windHeight !== undefined ? p.windHeight : DESIGN_STD.GEOM_DEFAULTS.WIND_HEIGHT_M;
      if ($('inStationWindShelter')) $('inStationWindShelter').value = p.stationWindShelter || ENV_STD.STATION_SHELTER_DEFAULT;
      if ($('inIceEnabled')) $('inIceEnabled').checked = !!p.iceEnabled;
      if ($('inSnowEnabled')) $('inSnowEnabled').checked = !!p.snowEnabled;
      if ($('inRoofArea')) $('inRoofArea').value = p.roofArea !== undefined ? p.roofArea : DESIGN_STD.GEOM_DEFAULTS.ROOF_AREA_M2;
      $('inJrot').value = p.Jrot;
      if ($('inJrotAccountedElsewhere')) $('inJrotAccountedElsewhere').checked = !!p.jrotAccountedElsewhere;

      resetInlineOwners();
      resetBrakeState();
    } finally {
      appState.isApplyingPreset = false;
    }
    if (!silent) {
      renderUI();
      if (customAdjustRec) {
        const fmtAdj = formatPresetCustomAdjustNotice(customAdjustRec.adj, customAdjustRec.presetKey, appState.lang);
        if (fmtAdj) {
          $('globalNoticeBanner').dataset.source = 'presetCustomClamp';
          setGlobalNotice(fmtAdj.text, 'warn');
        }
      }
    }
  }

  function autoOptimizeT0() {
    const isFa = appState.lang === 'fa';
    // Hard lock in Open-Loop mode (GB 19402 §5.11.1): never silently switch ropeLoop back to closed
    const isOpenLoop = $('inRopeLoop').value === 'open';
    syncOpenLoopLocks(isOpenLoop);
    if (isOpenLoop) {
      setT0Feedback(isFa
        ? 'در آرایش «حلقه باز» ایستگاه کشش پایین (T₀) وجود ندارد؛ بهینه‌ساز خودکار T₀ قفل است. برای استفاده از پیش‌کشش، ابتدا آرایش کابل را به «حلقه بسته» تغییر دهید (GB 19402 §5.11.1).'
        : 'Lower tensioning (T₀) does not exist in Open Loop mode; Auto-Optimize T₀ is locked. Switch Rope Loop to Closed Loop first (GB 19402 §5.11.1).', 'warn');
      renderUI();
      return;
    }

    const valRes = validateAndReadInputs();
    if (!valRes.valid) {
      setT0Feedback(isFa
        ? 'محاسبه خودکار T₀ ممکن نیست: ابتدا ورودی‌های نامعتبر را اصلاح کنید.'
        : 'Cannot auto-optimize T₀: please fix invalid inputs first.', 'fail');
      renderUI();
      return;
    }
    const prevT0 = $('inT0').value;
    const s = valRes.s;
    const optSpec = DESIGN_STD.T0_OPT;
    const optRes = findOptimalT0(s);

    if (optRes.foundT0 !== null) {
      $('inT0').value = optRes.foundT0;
      markPresetCustom();
      const spliceMaxTxt = DESIGN_STD.SF_CABLE.SPLICE_MAX.toFixed(1);
      const spliceAdjFa = optRes.spliceAdjusted
        ? ` (افزایش از T₀ = ${optRes.eulerOnlyT0} kN برای رعایت سقف کابل اسپلایس‌شده S_t,stat ≤ ${spliceMaxTxt})`
        : '';
      const spliceAdjEn = optRes.spliceAdjusted
        ? ` (raised from T₀ = ${optRes.eulerOnlyT0} kN to satisfy spliced-rope static ceiling S_t,stat ≤ ${spliceMaxTxt})`
        : '';
      const envSum = optRes.envelopeSummary;
      const failIds = (optRes.remainingFailedChecks || []).map(c => c.id);
      const warnIds = (optRes.remainingWarnChecks || []).map(c => c.id);
      if (optRes.allChecksPass) {
        setT0Feedback(isFa
          ? `پیش‌کشش بهینه بر اساس پوش طراحی کامل یافت شد: T₀ = ${optRes.foundT0} kN${spliceAdjFa} — تمام بررسی‌های منتخب پوش طراحی قبول شدند (PASS [${envSum.nPass}/${envSum.nActive}]).`
          : `Feasible closed-loop pretension found over full Design Envelope: T₀ = ${optRes.foundT0} kN${spliceAdjEn} — all selected Design Envelope checks PASS [${envSum.nPass}/${envSum.nActive}].`, 'pass');
      } else {
        const remPartsFa = [];
        const remPartsEn = [];
        if (failIds.length > 0) {
          remPartsFa.push(`موارد مردود باقی‌مانده: ${failIds.join('، ')}`);
          remPartsEn.push(`remaining FAIL: ${failIds.join(', ')}`);
        }
        if (warnIds.length > 0) {
          remPartsFa.push(`هشدار باقی‌مانده: ${warnIds.join('، ')}`);
          remPartsEn.push(`remaining WARN: ${warnIds.join(', ')}`);
        }
        setT0Feedback(isFa
          ? `پیش‌کشش T₀ = ${optRes.foundT0} kN برای قیدهای وابسته به T₀ در پوش طراحی کامل (اویلر، ترمز ریل، S_t و S_t,stat ≤ ${spliceMaxTxt}) یافت شد${spliceAdjFa}، اما به معنی PASS همه کنترل‌ها نیست (${remPartsFa.join(' | ')} — وضعیت کل: ${envSum.overallState.toUpperCase()} [${envSum.nPass}/${envSum.nActive}]).`
          : `Pretension T₀ = ${optRes.foundT0} kN satisfies T₀-governed Design Envelope criteria (Euler, track-brake margin, S_t & S_t,stat ≤ ${spliceMaxTxt})${spliceAdjEn}, but NOT all checks pass (${remPartsEn.join(' | ')} — overall: ${envSum.overallState.toUpperCase()} [${envSum.nPass}/${envSum.nActive}]).`, 'warn');
      }
      renderUI();
    } else {
      // Preserve previous T0 — NEVER silently overwrite!
      $('inT0').value = prevT0;
      const spliceMaxTxt = DESIGN_STD.SF_CABLE.SPLICE_MAX.toFixed(1);
      let reasonFa, reasonEn;
      if (optRes.infeasibleReason === 'spliceExceededAtMax') {
        reasonFa = `حتی در T₀ = ${optSpec.MAX_KN} kN ضریب ایمنی استاتیکی کابل اسپلایس‌شده (S_t,stat = ${optRes.sfCableStat.toFixed(2)}) از سقف مجاز ${spliceMaxTxt} (EN 12930 §7.5.2(d)) بالاتر است. قطر/MBL کابل را کاهش دهید.`;
        reasonEn = `Even at T₀ = ${optSpec.MAX_KN} kN, spliced-rope static safety factor (S_t,stat = ${optRes.sfCableStat.toFixed(2)}) still exceeds the ${spliceMaxTxt} ceiling (EN 12930 §7.5.2(d)). Reduce rope diameter/MBL.`;
      } else if (optRes.infeasibleReason === 'spliceVsSfMinConflict') {
        const sfLimTxt = optRes.lastCheck.sfMinLimitLabel;
        reasonFa = `افزایش T₀ تا ${optRes.spliceOnlyT0} kN برای رعایت سقف اسپلایس (S_t,stat ≤ ${spliceMaxTxt}) ضریب ایمنی دینامیکی را به S_t = ${optRes.sfCable.toFixed(2)} (خارج از ${sfLimTxt}) می‌رساند.`;
        reasonEn = `Raising T₀ to ${optRes.spliceOnlyT0} kN to clear the splice ceiling (S_t,stat ≤ ${spliceMaxTxt}) drops dynamic S_t to ${optRes.sfCable.toFixed(2)} (fails ${sfLimTxt}).`;
      } else if (optRes.eulerOnlyT0 !== null) {
        const sfLimTxt = optRes.lastCheck.sfMinLimitLabel;
        reasonFa = `عدم لغزش اویلر در پوش طراحی کامل حداقل به T₀ = ${optRes.eulerOnlyT0} kN نیاز دارد، اما در این پیش‌کشش ضریب ایمنی کابل به S_t = ${optRes.eulerOnlySf.toFixed(2)} (خارج از حد مجاز ${sfLimTxt}) افت می‌کند. قطر/MBL کابل، زاویه پیچش یا μ را افزایش دهید.`;
        reasonEn = `Full Design Envelope Euler traction requires at least T₀ = ${optRes.eulerOnlyT0} kN, where rope safety factor drops to S_t = ${optRes.eulerOnlySf.toFixed(2)} (fails ${sfLimTxt}). Increase rope MBL/diameter, wrap angle, or μ.`;
      } else if (optRes.eulerFailedAtMax) {
        reasonFa = `ضریب اصطکاک شیار (μ = ${s.mu}) یا زاویه پیچش (${s.wrap}°) حتی در T₀ = ${optSpec.MAX_KN} kN شرط عدم لغزش اویلر در پوش طراحی را برآورده نمی‌کند. زاویه پیچش یا μ را افزایش دهید.`;
        reasonEn = `Groove friction (μ = ${s.mu}) or wrap angle (${s.wrap}°) cannot satisfy Design Envelope Euler non-slip even at T₀ = ${optSpec.MAX_KN} kN. Increase wrap angle or μ.`;
      } else {
        reasonFa = `کشش کمینه روی واگن در پوش طراحی حتی در T₀ = ${optSpec.MAX_KN} kN از ${optSpec.TRIP_MARGIN} برابر آستانه ترمز ریل عبور نمی‌کند.`;
        reasonEn = `Minimum car-end tension across the Design Envelope cannot clear ${optSpec.TRIP_MARGIN}× track-brake trip threshold even at T₀ = ${optSpec.MAX_KN} kN.`;
      }
      setT0Feedback(isFa
        ? `پاسخ شدنی در بازه ${optSpec.MIN_KN} تا ${optSpec.MAX_KN} kN یافت نشد (مقدار فعلی T₀ = ${prevT0} kN حفظ شد). علت: ${reasonFa}`
        : `No feasible T₀ found in ${optSpec.MIN_KN}–${optSpec.MAX_KN} kN (kept current T₀ = ${prevT0} kN). Cause: ${reasonEn}`, 'fail');
      renderUI();
    }
  }

  function setPlayPauseIcon(isPlaying) {
    $('iconPlayPause').innerHTML = isPlaying
      ? '<rect x="2" y="1.5" width="3" height="9"/><rect x="7" y="1.5" width="3" height="9"/>'
      : '<polygon points="2.5,1.5 10.5,6 2.5,10.5"/>';
  }

  function syncBrakeControlUI() {
    const t = I18N[appState.lang];
    const inputsValid = !!(appState.lastInputValidation && appState.lastInputValidation.valid);
    if ($('txtEmergBrake')) $('txtEmergBrake').textContent = anim.braking ? t.btnReleaseBrake : t.btnEmergBrake;
    if ($('btnEmergBrake')) {
      $('btnEmergBrake').className = anim.braking ? 'eng-btn eng-btn-warn' : 'eng-btn eng-btn-danger';
    }
    if ($('btnReverse')) {
      const lockRev = !inputsValid || anim.braking;
      $('btnReverse').disabled = lockRev;
      if (anim.braking && inputsValid) {
        $('btnReverse').setAttribute('aria-disabled', 'true');
        $('btnReverse').title = t.btnReverseLockedTitle;
      } else {
        $('btnReverse').removeAttribute('aria-disabled');
        $('btnReverse').title = '';
      }
      $('btnReverse').classList.toggle('sim-btn-active', anim.dir < 0 && !anim.braking && inputsValid);
    }
  }

  function resetBrakeState() {
    anim.braking = false;
    anim.brakeInitVel = 0;
    anim.brakeVel = 0;
    syncBrakeControlUI();
  }

  function updateThemeButtonLabel() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const t = I18N[appState.lang];
    $('btnTheme').textContent = isDark ? t.themeDark : t.themeLight;
  }

  function applyLanguage(lang) {
    appState.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.querySelectorAll('input[type="number"]').forEach(el => el.setAttribute('lang', 'en'));
    const t = I18N[lang];
    document.title = t.appTitle;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (t[k] !== undefined) el.textContent = t[k];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const k = el.getAttribute('data-i18n-html');
      if (t[k] !== undefined) el.innerHTML = t[k];
    });
    $('txtPlayPause').textContent = anim.playing ? t.btnPause : t.btnPlay;
    setPlayPauseIcon(anim.playing);
    syncBrakeControlUI();
    updateThemeButtonLabel();
    updateStatusTabIndicator();
    renderUI();
    if (appState.lastPresetCustomAdjust && $('globalNoticeBanner') && $('globalNoticeBanner').dataset.source === 'presetCustomClamp') {
      const fmtAdj = formatPresetCustomAdjustNotice(
        appState.lastPresetCustomAdjust.adj,
        appState.lastPresetCustomAdjust.presetKey,
        appState.lang
      );
      if (fmtAdj) setGlobalNotice(fmtAdj.text, 'warn');
    }
  }

  function bindPair(numId, rngId, extraCb) {
    $(numId).addEventListener('input', () => {
      if (rngId && $(numId).value !== '') $(rngId).value = $(numId).value;
      if (extraCb) extraCb();
      recordFieldEdit(numId);
      markPresetCustom();
      setT0Feedback('');
      renderUI();
    });
    if (rngId) {
      $(rngId).addEventListener('input', () => {
        $(numId).value = $(rngId).value;
        if (extraCb) extraCb();
        recordFieldEdit(numId);
        markPresetCustom();
        setT0Feedback('');
        renderUI();
      });
    }
  }

  bindPair('inL', 'rngL', syncAngleFromLH);
  bindPair('inH', 'rngH', syncAngleFromLH);
  bindPair('inV', 'rngV');
  bindPair('inCap', 'rngCap', () => {
    syncPaxMaxFromCap();
  });

  // Tab 05 Quick-Dock bidirectional sync
  $('qdL').addEventListener('input', () => { $('inL').value = $('qdL').value; if ($('qdL').value !== '') $('rngL').value = Math.min(DESIGN_STD.SLIDER_MAX.L, Number($('qdL').value)); syncAngleFromLH(); recordFieldEdit('qdL'); markPresetCustom(); setT0Feedback(''); renderUI(); });
  $('qdH').addEventListener('input', () => { $('inH').value = $('qdH').value; if ($('qdH').value !== '') $('rngH').value = Math.min(DESIGN_STD.SLIDER_MAX.H, Number($('qdH').value)); syncAngleFromLH(); recordFieldEdit('qdH'); markPresetCustom(); setT0Feedback(''); renderUI(); });
  $('qdV').addEventListener('input', () => { $('inV').value = $('qdV').value; if ($('qdV').value !== '') $('rngV').value = Math.min(DESIGN_STD.SLIDER_MAX.V, Number($('qdV').value)); markPresetCustom(); setT0Feedback(''); renderUI(); });
  $('qdT0').addEventListener('input', () => { $('inT0').value = $('qdT0').value; markPresetCustom(); setT0Feedback(''); renderUI(); });
  $('qdLoadMode').addEventListener('change', () => {
    $('inLoadMode').value = $('qdLoadMode').value;
    if ($('inLoadMode').value === 'custom') {
      inlineOwners.paxUpCap = 'inPaxUp';
      inlineOwners.paxDownCap = 'inPaxDown';
    }
    toggleCustomPaxFields();
    syncPaxMaxFromCap();
    markPresetCustom();
    setT0Feedback('');
    renderUI();
  });

  $('inAlpha').addEventListener('input', () => { syncHFromAlpha(); recordFieldEdit('inAlpha'); markPresetCustom(); setT0Feedback(''); renderUI(); });
  $('inAlpha').addEventListener('change', reconcileAlphaDisplayOnCommit);
  $('inAlpha').addEventListener('blur', reconcileAlphaDisplayOnCommit);
  $('inLoadMode').addEventListener('change', () => {
    if ($('inLoadMode').value === 'custom') {
      inlineOwners.paxUpCap = 'inPaxUp';
      inlineOwners.paxDownCap = 'inPaxDown';
    }
    toggleCustomPaxFields();
    syncPaxMaxFromCap();
    markPresetCustom();
    setT0Feedback('');
    renderUI();
  });

  $('inRopeCore').addEventListener('change', () => {
    const core = $('inRopeCore').value === 'IWRC' ? 'IWRC' : 'FC';
    syncRopeCoreUI(core);
    syncRopeSpecsFromModel($('inRopeD').value, core);
    markPresetCustom();
    setT0Feedback('');
    renderUI();
  });

  $('inRopeCatalog').addEventListener('change', () => {
    const core = $('inRopeCore').value === 'IWRC' ? 'IWRC' : 'FC';
    const val = $('inRopeCatalog').value;
    if (val !== 'custom') {
      const std = computeStandardRopeProps(Number(val), core);
      if (std) {
        $('inRopeD').value = std.d;
        $('inMBL').value = std.mbl;
        $('inRopeQ').value = std.q;
      }
    }
    recordFieldEdit('inRopeCatalog');
    markPresetCustom();
    setT0Feedback('');
    renderUI();
  });

  function handleRopeDiameterEdit() {
    const core = $('inRopeCore').value === 'IWRC' ? 'IWRC' : 'FC';
    syncRopeSpecsFromModel($('inRopeD').value, core);
    recordFieldEdit('inRopeD');
    markPresetCustom();
    setT0Feedback('');
    renderUI();
  }
  $('inRopeD').addEventListener('input', handleRopeDiameterEdit);

  ['inMBL', 'inRopeQ'].forEach(id => {
    $(id).addEventListener('input', () => {
      const core = $('inRopeCore').value === 'IWRC' ? 'IWRC' : 'FC';
      const pd = parseStrictNumber($('inRopeD'));
      const pm = parseStrictNumber($('inMBL'));
      const pq = parseStrictNumber($('inRopeQ'));
      if (pd.ok && pm.ok && pq.ok) {
        $('inRopeCatalog').value = classifyRopeProps(pd.val, pm.val, pq.val, core).catalogKey;
      } else {
        $('inRopeCatalog').value = 'custom';
      }
      recordFieldEdit(id);
      markPresetCustom();
      setT0Feedback('');
      renderUI();
    });
  });

  // Numeric fields listen to 'input' only (avoiding duplicate blur 'change' re-renders); selects listen to 'change' only
  [
    'inEmptyMass', 'inPaxUp', 'inPaxDown', 'inDbull', 'inDret', 'inT0', 'inMu',
    'inEta', 'inKs', 'inSb', 'inAstart', 'inAbServ', 'inAbEmerg',
    'inFr', 'inFroller', 'inWindArea', 'inWindQ', 'inTrackGauge', 'inWindHeight', 'inRoofArea', 'inJrot'
  ].forEach(id => {
    $(id).addEventListener('input', () => {
      if (id === 'inPaxUp' || id === 'inPaxDown') clearPresetCustomAdjustNotice();
      recordFieldEdit(id);
      markPresetCustom();
      setT0Feedback('');
      renderUI();
    });
  });
  if ($('inWheelType')) {
    $('inWheelType').addEventListener('change', () => {
      const wt = $('inWheelType').value === 'pneumatic' ? 'pneumatic' : DESIGN_STD.WHEEL_FRICTION.DEFAULT_TYPE;
      const stdStraight = DESIGN_STD.WHEEL_FRICTION.TYPES[wt].straight;
      $('inFr').value = stdStraight.toFixed(3);
      recordFieldEdit('inWheelType');
      markPresetCustom();
      setT0Feedback('');
      renderUI();
    });
  }
  ['inPaxMass', 'inRopeLoop', 'inWrap', 'inNmotor', 'inSheaveBearing', 'inStationWindShelter'].forEach(id => {
    if ($(id)) $(id).addEventListener('change', () => { recordFieldEdit(id); markPresetCustom(); setT0Feedback(''); renderUI(); });
  });

  ['inIceEnabled', 'inSnowEnabled', 'inJrotAccountedElsewhere'].forEach(id => {
    if ($(id)) {
      $(id).addEventListener('change', () => { markPresetCustom(); setT0Feedback(''); renderUI(); });
    }
  });

  $('stdModeSelect').addEventListener('change', () => { setT0Feedback(''); renderUI(); });

  $('presetSelect').addEventListener('change', () => {
    const v = $('presetSelect').value;
    if (PRESETS[v]) applyPreset(v, { resetCustom: false });
  });
  $('btnResetPreset').addEventListener('click', () => applyPreset(appState.lastNamedPreset, { resetCustom: true }));
  $('btnErrReset').addEventListener('click', () => applyPreset(appState.lastNamedPreset, { resetCustom: true }));
  $('btnAutoT0').addEventListener('click', autoOptimizeT0);
  $('btnSlackAutoT0').addEventListener('click', autoOptimizeT0);

  $('btnLang').addEventListener('click', () => applyLanguage(appState.lang === 'fa' ? 'en' : 'fa'));

  $('btnTheme').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
    updateThemeButtonLabel();
    drawCharts();
  });

  function prepareForPrint() {
    updatePrintMetadata();
    updateDynamicVisuals();
    drawCharts({ force: true, printMode: true });
  }

  function triggerPrint() {
    if (!appState.lastInputValidation.valid) {
      delete $('globalNoticeBanner').dataset.source;
      setGlobalNotice(I18N[appState.lang].printInvalidAlert, 'fail');
      return;
    }
    const prevTheme = document.documentElement.getAttribute('data-theme');
    if (prevTheme === 'dark') document.documentElement.setAttribute('data-theme', 'light');
    prepareForPrint();
    window.print();
    if (prevTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    drawCharts();
  }
  $('btnPrint').addEventListener('click', triggerPrint);
  $('btnPrintDossier').addEventListener('click', triggerPrint);
  window.addEventListener('beforeprint', prepareForPrint);
  window.addEventListener('afterprint', () => { drawCharts(); });
  if (typeof window.matchMedia === 'function') {
    const printMql = window.matchMedia('print');
    const onPrintMediaChange = e => {
      if (e.matches) prepareForPrint();
      else drawCharts();
    };
    if (typeof printMql.addEventListener === 'function') {
      printMql.addEventListener('change', onPrintMediaChange);
    } else if (typeof printMql.addListener === 'function') {
      printMql.addListener(onPrintMediaChange);
    }
  }

  // JSON Save / Load with Strict Validation, Inactive-Field Sanitization & Atomic Rollback
  function sanitizeInactiveCustomPaxForSave(el, fallbackRaw, cap) {
    const rawStr = String(el ? el.value : (fallbackRaw !== undefined ? fallbackRaw : '')).trim();
    if (rawStr === '') return '';
    const parsed = parseRawStrictNumber(rawStr);
    if (parsed.ok && Number.isInteger(parsed.val) && parsed.val >= 0 && parsed.val <= cap && parsed.val <= DESIGN_STD.CAP_MAX) {
      return parsed.val;
    }
    return '';
  }

  function buildConfigSnapshot() {
    const valRes = validateAndReadInputs();
    if (!valRes.valid) {
      return { ok: false, errors: valRes.errors };
    }
    const savedInputs = Object.assign({}, valRes.s);
    savedInputs.jrotAccountedElsewhere = (Number.isFinite(savedInputs.Jrot) && savedInputs.Jrot <= 1e-12)
      ? !!savedInputs.jrotAccountedElsewhere
      : false;
    if (savedInputs.ropeLoop === 'open') {
      const rawDret = parseStrictNumber($('inDret'));
      savedInputs.Dret = (rawDret.ok && isValidNumericForSpecKey('Dret', rawDret.val)) ? rawDret.val : null;
      const rawT0 = parseStrictNumber($('inT0'));
      savedInputs.T0 = (rawT0.ok && isValidNumericForSpecKey('T0', rawT0.val)) ? rawT0.val : null;
    }
    if (!savedInputs.snowEnabled && $('inRoofArea')) {
      const rawRoof = parseStrictNumber($('inRoofArea'));
      savedInputs.roofArea = (rawRoof.ok && isValidNumericForSpecKey('roofArea', rawRoof.val))
        ? rawRoof.val
        : DESIGN_STD.GEOM_DEFAULTS.ROOF_AREA_M2;
    }
    if (savedInputs.loadMode === 'custom') {
      savedInputs.customPaxUp = savedInputs.paxUp;
      savedInputs.customPaxDown = savedInputs.paxDown;
    } else {
      savedInputs.customPaxUp = sanitizeInactiveCustomPaxForSave($('inPaxUp'), customPaxState.up, savedInputs.cap);
      savedInputs.customPaxDown = sanitizeInactiveCustomPaxForSave($('inPaxDown'), customPaxState.down, savedInputs.cap);
    }
    const syncedCatalogKey = matchRopeCatalogKey(savedInputs.ropeCore, savedInputs.d, savedInputs.mbl, savedInputs.q);
    const data = {
      preset: $('presetSelect').value,
      ropeCore: savedInputs.ropeCore,
      ropeCatalog: syncedCatalogKey,
      customPaxUp: savedInputs.customPaxUp,
      customPaxDown: savedInputs.customPaxDown,
      inputs: savedInputs,
      timestamp: new Date().toISOString()
    };
    if (typeof appState.projectNote === 'string' && appState.projectNote.length > 0) {
      data.projectNote = appState.projectNote;
    }
    return { ok: true, data };
  }

  function matchRopeCatalogKey(core, d, mbl, q) {
    return classifyRopeProps(d, mbl, q, core).catalogKey;
  }

  function matchNamedPreset(s, preferredKey) {
    const keys = preferredKey && PRESETS[preferredKey]
      ? [preferredKey, ...Object.keys(PRESETS).filter(k => k !== preferredKey)]
      : Object.keys(PRESETS);
    const numKeys = ['L','H','cap','emptyMass','v','paxMass','paxUp','paxDown','d','mbl','q','Dbull','Dret','T0','wrap','mu','Nmotor','eta','Ks','Sb','aStart','abServ','abEmerg','fr','froller','windArea','windQ','trackGauge','windHeight','roofArea','Jrot'];
    const strKeys = ['loadMode','ropeLoop','ropeCore','wheelType','sheaveBearing','stationWindShelter'];
    const boolKeys = ['iceEnabled','snowEnabled','jrotAccountedElsewhere'];
    for (const pk of keys) {
      const p = PRESETS[pk];
      let eq = true;
      for (const nk of numKeys) {
        if (Math.abs(Number(s[nk]) - Number(p[nk])) > 1e-6) { eq = false; break; }
      }
      if (!eq) continue;
      for (const sk of strKeys) {
        if (String(s[sk]) !== String(p[sk])) { eq = false; break; }
      }
      if (!eq) continue;
      for (const bk of boolKeys) {
        if (Boolean(s[bk]) !== Boolean(p[bk])) { eq = false; break; }
      }
      if (!eq) continue;
      if (Math.abs(Number(customPaxState.up) - Number(p.paxUp)) > 1e-6 || Math.abs(Number(customPaxState.down) - Number(p.paxDown)) > 1e-6) {
        continue;
      }
      if (eq) return pk;
    }
    return 'custom';
  }

  function validateLoadedConfigPayload(parsed, lang) {
    const useLang = lang !== undefined ? lang : appState.lang;
    const defaultStd = $('stdModeSelect') ? $('stdModeSelect').value : 'EN';
    const mRes = validateConfigDataModel(parsed, defaultStd);
    const errors = mRes.issues.map(iss => formatValidationIssue(iss, useLang).text);
    const warnings = (mRes.warnings || []).map(w => Object.assign({}, w, { text: formatValidationIssue(w, useLang).text }));
    return { ok: mRes.ok, kind: mRes.kind, errors, issues: mRes.issues, warnings, normalized: mRes.normalized };
  }

  const ATOMIC_VALUE_IDS = [
    ...INPUT_NUMERIC_SPECS.map(sp => sp.id),
    'inAlpha', 'inPaxUp', 'inPaxDown',
    'rngL', 'rngH', 'rngCap', 'rngV',
    'qdL', 'qdH', 'qdV', 'qdT0', 'qdLoadMode',
    'stdModeSelect', 'presetSelect', 'inPaxMass', 'inLoadMode',
    'inRopeCore', 'inRopeCatalog', 'inRopeLoop', 'inWrap', 'inNmotor', 'inWheelType', 'inSheaveBearing', 'inStationWindShelter'
  ];

  function captureFormSnapshot() {
    const values = {};
    ATOMIC_VALUE_IDS.forEach(id => {
      const el = $(id);
      if (el) values[id] = el.value;
    });
    return {
      values,
      iceEnabled: !!($('inIceEnabled') && $('inIceEnabled').checked),
      snowEnabled: !!($('inSnowEnabled') && $('inSnowEnabled').checked),
      jrotAccountedElsewhere: !!($('inJrotAccountedElsewhere') && $('inJrotAccountedElsewhere').checked),
      customPaxUp: customPaxState.up,
      customPaxDown: customPaxState.down,
      inlineOwners: Object.assign({}, inlineOwners),
      lastNamedPreset: appState.lastNamedPreset,
      lastPresetCustomAdjust: appState.lastPresetCustomAdjust,
      projectNote: appState.projectNote,
      braking: anim.braking,
      brakeInitVel: anim.brakeInitVel,
      brakeVel: anim.brakeVel
    };
  }

  function restoreFormSnapshot(snap) {
    try {
      appState.isApplyingPreset = true;
      const coreVal = snap.values.inRopeCore || 'FC';
      if ($('inRopeCore')) $('inRopeCore').value = coreVal;
      syncRopeCoreUI(coreVal);
      Object.keys(snap.values).forEach(id => {
        const el = $(id);
        if (el) el.value = snap.values[id];
      });
      if ($('inIceEnabled')) $('inIceEnabled').checked = snap.iceEnabled;
      if ($('inSnowEnabled')) $('inSnowEnabled').checked = snap.snowEnabled;
      if ($('inJrotAccountedElsewhere')) $('inJrotAccountedElsewhere').checked = !!snap.jrotAccountedElsewhere;
      customPaxState.up = snap.customPaxUp;
      customPaxState.down = snap.customPaxDown;
      Object.assign(inlineOwners, snap.inlineOwners);
      appState.lastNamedPreset = snap.lastNamedPreset;
      appState.lastPresetCustomAdjust = snap.lastPresetCustomAdjust || null;
      appState.projectNote = snap.projectNote;
      anim.braking = snap.braking;
      anim.brakeInitVel = snap.brakeInitVel;
      anim.brakeVel = snap.brakeVel;
      syncOpenLoopLocks($('inRopeLoop').value === 'open');
      if ($('inRoofArea')) $('inRoofArea').disabled = !snap.snowEnabled;
      syncJrotElsewhereUI();
      syncPaxMaxFromCap();
      toggleCustomPaxFields();
    } finally {
      appState.isApplyingPreset = false;
    }
  }

  function applyLoadedConfig(rawText) {
    const t = I18N[appState.lang];
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      delete $('globalNoticeBanner').dataset.source;
      setGlobalNotice(t.invalidJsonErr, 'fail');
      return { ok: false, error: t.invalidJsonErr };
    }

    const vRes = validateLoadedConfigPayload(parsed);
    if (!vRes.ok) {
      delete $('globalNoticeBanner').dataset.source;
      if (vRes.kind === 'malformed') {
        setGlobalNotice(t.invalidJsonErr, 'fail');
        return { ok: false, error: t.invalidJsonErr };
      }
      const errDetail = vRes.errors.join(' | ');
      $('globalNoticeBanner').dataset.source = 'loadJsonInvalid';
      setGlobalNotice(`${t.loadJsonInvalidInputs} ${errDetail}`, 'fail');
      return { ok: false, error: errDetail };
    }

    const prevSnap = captureFormSnapshot();
    const n = vRes.normalized;
    let postCheck = null;
    try {
      appState.isApplyingPreset = true;
      $('inL').value = n.L; $('rngL').value = Math.min(DESIGN_STD.SLIDER_MAX.L, n.L);
      $('inH').value = n.H; $('rngH').value = Math.min(DESIGN_STD.SLIDER_MAX.H, n.H);
      syncAngleFromLH();
      $('inCap').value = n.cap; $('rngCap').value = Math.min(DESIGN_STD.SLIDER_MAX.CAP, n.cap);
      $('inEmptyMass').value = n.emptyMass;
      $('inV').value = n.v; $('rngV').value = Math.min(DESIGN_STD.SLIDER_MAX.V, n.v);
      $('inPaxMass').value = String(n.paxMass);
      $('inLoadMode').value = n.loadMode;
      const upStr = n.customPaxUp !== undefined ? String(n.customPaxUp) : String(n.cap);
      const downStr = n.customPaxDown !== undefined ? String(n.customPaxDown) : String(n.loadMode === 'sym' ? n.cap : 0);
      $('inPaxUp').value = upStr;
      customPaxState.up = upStr;
      $('inPaxDown').value = downStr;
      customPaxState.down = downStr;
      toggleCustomPaxFields();
      $('inRopeD').value = n.d;
      $('inMBL').value = n.mbl;
      $('inRopeQ').value = n.q;
      $('inRopeCore').value = n.ropeCore;
      syncRopeCoreUI(n.ropeCore);
      $('inRopeLoop').value = n.ropeLoop;
      $('inDbull').value = n.Dbull;
      $('inDret').value = n.Dret !== null ? n.Dret : n.Dbull;
      $('inT0').value = n.T0 !== null ? n.T0 : 0;
      $('inMu').value = n.mu;
      $('inWrap').value = String(n.wrap);
      $('inNmotor').value = String(n.Nmotor);
      $('inEta').value = n.eta;
      $('inKs').value = n.Ks;
      $('inSb').value = n.Sb;
      $('inAstart').value = n.aStart;
      $('inAbServ').value = n.abServ;
      $('inAbEmerg').value = n.abEmerg;
      if ($('inWheelType')) $('inWheelType').value = n.wheelType;
      $('inFr').value = n.fr;
      $('inFroller').value = n.froller;
      if ($('inSheaveBearing')) $('inSheaveBearing').value = n.sheaveBearing;
      $('inWindArea').value = n.windArea;
      $('inWindQ').value = n.windQ;
      if ($('inTrackGauge')) $('inTrackGauge').value = n.trackGauge;
      if ($('inWindHeight')) $('inWindHeight').value = n.windHeight;
      if ($('inStationWindShelter')) $('inStationWindShelter').value = n.stationWindShelter;
      if ($('inIceEnabled')) $('inIceEnabled').checked = n.iceEnabled;
      if ($('inSnowEnabled')) $('inSnowEnabled').checked = n.snowEnabled;
      if ($('inRoofArea')) $('inRoofArea').value = n.roofArea;
      $('inJrot').value = n.Jrot;
      if ($('inJrotAccountedElsewhere')) $('inJrotAccountedElsewhere').checked = !!n.jrotAccountedElsewhere;
      $('stdModeSelect').value = n.stdMode;

      $('inRopeCatalog').value = matchRopeCatalogKey(n.ropeCore, n.d, n.mbl, n.q);
      appState.projectNote = n.projectNote;
      appState.lastPresetCustomAdjust = null;
      syncOpenLoopLocks(n.ropeLoop === 'open');
      if ($('inRoofArea')) $('inRoofArea').disabled = !n.snowEnabled;
      syncJrotElsewhereUI();
      resetInlineOwners();
      syncPaxMaxFromCap();
      postCheck = validateAndReadInputs();
      if (postCheck.valid) {
        const matchedPreset = matchNamedPreset(postCheck.s, n.preferredPreset);
        $('presetSelect').value = matchedPreset;
        if (PRESETS[matchedPreset]) appState.lastNamedPreset = matchedPreset;
        resetBrakeState();
      }
    } finally {
      appState.isApplyingPreset = false;
    }

    if (!postCheck || !postCheck.valid) {
      restoreFormSnapshot(prevSnap);
      renderUI();
      const errDetail = postCheck && postCheck.errors && postCheck.errors.length
        ? postCheck.errors.join(' | ')
        : t.invalidJsonErr;
      $('globalNoticeBanner').dataset.source = 'loadJsonInvalid';
      setGlobalNotice(`${t.loadJsonInvalidInputs} ${errDetail}`, 'fail');
      return { ok: false, error: errDetail };
    }

    setT0Feedback('');
    delete $('globalNoticeBanner').dataset.source;
    renderUI();
    if (!appState.lastInputValidation.valid) {
      const errDetail = (appState.lastInputValidation.errors || []).join(' | ') || t.invalidJsonErr;
      restoreFormSnapshot(prevSnap);
      renderUI();
      $('globalNoticeBanner').dataset.source = 'loadJsonInvalid';
      setGlobalNotice(`${t.loadJsonInvalidInputs} ${errDetail}`, 'fail');
      return { ok: false, error: errDetail };
    }
    if (vRes.warnings && vRes.warnings.length > 0) {
      const warnDetail = vRes.warnings.map(w => w.text).join(' | ');
      setGlobalNotice(`${t.loadJsonLegacyWarn} ${warnDetail}`, 'warn');
      return { ok: true, warnings: vRes.warnings };
    }
    setGlobalNotice(t.loadJsonOk, 'pass');
    return { ok: true, warnings: [] };
  }

  $('btnSaveJson').addEventListener('click', () => {
    const snap = buildConfigSnapshot();
    if (!snap.ok) {
      delete $('globalNoticeBanner').dataset.source;
      setGlobalNotice(I18N[appState.lang].saveJsonInvalid, 'fail');
      renderUI();
      return;
    }
    delete $('globalNoticeBanner').dataset.source;
    setGlobalNotice('');
    const blob = new Blob([JSON.stringify(snap.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `funicular_config_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $('btnLoadJson').addEventListener('click', () => $('jsonFileInput').click());
  $('jsonFileInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { applyLoadedConfig(ev.target.result); };
    reader.readAsText(file);
    e.target.value = '';
  });

  // Simulator Views & Transport Controls
  function setSimView(view) {
    appState.currentSimView = view;
    ['tabTop', 'tabSide', 'tabSplit'].forEach(id => $(id).classList.remove('sim-btn-active'));
    if (view === 'top') {
      $('tabTop').classList.add('sim-btn-active');
      $('topSvgWrap').classList.remove('hidden');
      $('sideSvgWrap').classList.add('hidden');
    } else if (view === 'side') {
      $('tabSide').classList.add('sim-btn-active');
      $('topSvgWrap').classList.add('hidden');
      $('sideSvgWrap').classList.remove('hidden');
    } else {
      $('tabSplit').classList.add('sim-btn-active');
      $('topSvgWrap').classList.remove('hidden');
      $('sideSvgWrap').classList.remove('hidden');
    }
  }
  $('tabTop').addEventListener('click', () => setSimView('top'));
  $('tabSide').addEventListener('click', () => setSimView('side'));
  $('tabSplit').addEventListener('click', () => setSimView('split'));

  $('btnPlayPause').addEventListener('click', () => {
    if (anim.braking) resetBrakeState();
    anim.playing = !anim.playing;
    const t = I18N[appState.lang];
    $('txtPlayPause').textContent = anim.playing ? t.btnPause : t.btnPlay;
    setPlayPauseIcon(anim.playing);
    updateDynamicVisuals();
    drawCharts();
  });

  $('btnReverse').addEventListener('click', () => {
    if (anim.braking) return;
    anim.dir *= -1;
    updateDynamicVisuals();
    drawCharts();
  });

  $('btnEmergBrake').addEventListener('click', () => {
    const t = I18N[appState.lang];
    if (!anim.braking) {
      anim.braking = true;
      let v0 = 0;
      if (appState.lastResult && anim.playing) {
        const curKin = appState.lastResult.r.getKinematicsAt(anim.progress * appState.lastResult.s.L, anim.dir);
        v0 = Math.max(0, curKin.v);
      }
      anim.brakeInitVel = v0;
      anim.brakeVel = v0;
      syncBrakeControlUI();
    } else {
      resetBrakeState();
      anim.playing = true;
      $('txtPlayPause').textContent = t.btnPause;
      setPlayPauseIcon(true);
    }
    updateDynamicVisuals();
    drawCharts();
  });

  document.querySelectorAll('.spd-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.spd-btn').forEach(b => b.classList.remove('sim-btn-active'));
      btn.classList.add('sim-btn-active');
      anim.speedMult = parseFloat(btn.getAttribute('data-spd')) || 1;
    });
  });

  $('simScrubber').addEventListener('input', () => {
    if (anim.braking) resetBrakeState();
    anim.progress = parseFloat($('simScrubber').value) / UI_SIM_DISPLAY.SCRUBBER_MAX;
    updateDynamicVisuals();
    drawCharts();
  });

  window.addEventListener('resize', drawCharts);

  // Support URL hash/query params for deterministic verification & deep-linking (e.g., ?tab=tab-2&lang=fa&theme=dark&pause=1)
  const params = new URLSearchParams(window.location.search);
  const initPreset = params.get('preset') || 'urban12';
  const initLang = params.get('lang') === 'fa' ? 'fa' : 'en';
  if (PRESETS[initPreset]) $('presetSelect').value = initPreset;
  applyPreset(initPreset, { silent: true });
  if (params.get('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  applyLanguage(initLang);
  if (params.get('tab') && document.getElementById(params.get('tab'))) {
    switchMainTab(params.get('tab'));
  }
  if (params.get('pause') === '1') {
    anim.playing = false;
    $('txtPlayPause').textContent = I18N[appState.lang].btnPlay;
    setPlayPauseIcon(false);
    updateDynamicVisuals();
    drawCharts();
  }
  requestAnimationFrame(stepAnimation);
