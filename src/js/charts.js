  /* ========================================================================
     5. HIGH-DPI INDUSTRIAL TECHNICAL CHARTS (DIRECTION: LTR)
     ======================================================================== */
  // Pure UI display settings for chart axes & padding (never engineering thresholds)
  const UI_CHART_DISPLAY = {
    Y_HEADROOM_FACTOR: 1.15,
    V_HEADROOM_FACTOR: 1.25,
    TENSION_MIN_Y_MAX: 20,
    TENSION_Y_STEP: 10,
    POWER_MIN_Y_MAX: 10,
    POWER_Y_STEP: 5,
    PRINT_FALLBACK_W: 740,
    PRINT_FALLBACK_H: 185,
    SCREEN_FALLBACK_W: 900,
    SCREEN_FALLBACK_H: 205
  };

  const PRINT_LIGHT_CHART_PALETTE = {
    bgCol: '#ffffff',
    abtCol: '#f1f5f9',
    gridCol: '#e2e8f0',
    axisCol: '#94a3b8',
    txtCol: '#334155',
    mutedCol: '#64748b',
    colPrimary: '#1d4b78',
    colSecondary: '#b45309',
    colLimit: '#b91c1c',
    colPlay: '#166534',
    failBg: '#fef2f2',
    failFg: '#b91c1c'
  };

  function setupCanvas(canvas, opts) {
    const force = !!(opts && opts.force);
    const printMode = !!(opts && opts.printMode);
    const baseDpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    const dpr = printMode ? Math.max(2, baseDpr) : baseDpr;
    const rect = canvas.getBoundingClientRect();
    const fallbackW = printMode ? UI_CHART_DISPLAY.PRINT_FALLBACK_W : UI_CHART_DISPLAY.SCREEN_FALLBACK_W;
    const fallbackH = printMode ? UI_CHART_DISPLAY.PRINT_FALLBACK_H : UI_CHART_DISPLAY.SCREEN_FALLBACK_H;
    const w = rect.width > 0 ? Math.max(320, Math.round(rect.width)) : (force ? fallbackW : UI_CHART_DISPLAY.SCREEN_FALLBACK_W);
    const h = rect.height > 0 ? Math.round(rect.height) : fallbackH;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';
    return { ctx, w, h };
  }

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function drawInvalidCanvas(canvas, msg, bgCol, axisCol, failBg, failFg, isFa, opts) {
    const force = !!(opts && opts.force);
    const printMode = !!(opts && opts.printMode);
    if (!canvas || (!force && canvas.getBoundingClientRect().width <= 0)) return;
    const { ctx, w, h } = setupCanvas(canvas, opts);
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = axisCol;
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    const bw = Math.min(w - 60, 480);
    const bh = 46;
    const bx = (w - bw) / 2;
    const by = (h - bh) / 2;
    ctx.fillStyle = failBg;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = failFg;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = failFg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = isFa ? 'bold 12px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 11.5px Consolas, monospace';
    ctx.fillText(msg, w / 2, h / 2);
    if (canvas.dataset) {
      canvas.dataset.renderedState = 'invalid';
      canvas.dataset.renderedTheme = printMode ? 'print-light' : (document.documentElement.getAttribute('data-theme') || 'light');
      canvas.dataset.renderedLang = appState.lang;
      canvas.dataset.renderCount = String(appState.renderCount);
    }
  }

  function drawCharts(opts) {
    const isFa = appState.lang === 'fa';
    const mediaPrint = (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
      ? window.matchMedia('print').matches
      : false;
    const printMode = !!(opts && opts.printMode) || mediaPrint;
    const force = !!(opts && opts.force) || printMode;
    const drawOpts = { force, printMode };
    const themeTag = printMode ? 'print-light' : (document.documentElement.getAttribute('data-theme') || 'light');

    const pal = printMode
      ? PRINT_LIGHT_CHART_PALETTE
      : {
          bgCol: getCssVar('--bg-canvas') || '#ffffff',
          abtCol: getCssVar('--bg-abt-zone') || '#f1f5f9',
          gridCol: getCssVar('--cad-grid') || '#e2e8f0',
          axisCol: getCssVar('--cad-axis') || '#94a3b8',
          txtCol: getCssVar('--cad-text') || '#334155',
          mutedCol: getCssVar('--cad-text-muted') || '#64748b',
          colPrimary: getCssVar('--series-primary') || '#1d4b78',
          colSecondary: getCssVar('--series-secondary') || '#b45309',
          colLimit: getCssVar('--series-limit') || '#b91c1c',
          colPlay: getCssVar('--series-playhead') || '#166534',
          failBg: getCssVar('--fail-bg') || '#fef2f2',
          failFg: getCssVar('--fail-fg') || '#b91c1c'
        };
    const { bgCol, abtCol, gridCol, axisCol, txtCol, mutedCol, colPrimary, colSecondary, colLimit, colPlay, failBg, failFg } = pal;
    const lblFont = isFa ? '10.5px VazirmatnEmbedded, Tahoma, sans-serif' : '10px Consolas, monospace';
    const lblBoldFont = isFa ? 'bold 10.5px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 10px Consolas, monospace';

    if (!appState.lastResult) {
      drawInvalidCanvas(
        $('tensionChart'),
        isFa ? 'ورودی نامعتبر — نمودار پروفیل کشش کابل غیرفعال است' : 'INVALID INPUT — TENSION PROFILE UNAVAILABLE',
        bgCol, axisCol, failBg, failFg, isFa, drawOpts
      );
      drawInvalidCanvas(
        $('powerChart'),
        isFa ? 'ورودی نامعتبر — نمودار سرعت و توان شفت غیرفعال است' : 'INVALID INPUT — VELOCITY & POWER PROFILE UNAVAILABLE',
        bgCol, axisCol, failBg, failFg, isFa, drawOpts
      );
      return;
    }
    const { s, r } = appState.lastResult;
    const isRev = anim.dir < 0;
    const activeProfile = (isRev && r.profileRev) ? r.profileRev : r.profile;
    const oppProfile = isRev ? r.profile : (r.profileRev || null);
    const allProfiles = oppProfile ? activeProfile.concat(oppProfile) : activeProfile;
    const tel = r.getInstantTelemetryAt(anim.progress * s.L, anim.dir, {
      active: anim.braking,
      vel: anim.brakeVel,
      initVel: anim.brakeInitVel
    });
    const activeDirBadge = isFa
      ? (isRev ? 'جهت فعال: برگشت (L→0)' : 'جهت فعال: رفت (0→L)')
      : (isRev ? 'Active: Rev (L→0)' : 'Active: Fwd (0→L)');

    const drawPlayDot = (ctx, x, y, color) => {
      if (typeof ctx.arc !== 'function' || typeof ctx.fill !== 'function') return;
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // 1. Tension Chart (Tab 02)
    const c1 = $('tensionChart');
    if (c1 && (force || c1.getBoundingClientRect().width > 0)) {
      const { ctx, w, h } = setupCanvas(c1, drawOpts);
      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, w, h);

      const pad = { l: 50, r: 18, t: 18, b: 32 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      const vals = allProfiles.flatMap(p => [p.T1, p.T2]).concat([r.TminCar, r.Ttrip, tel.T1, tel.T2, 0]);
      const maxY = Math.max(
        UI_CHART_DISPLAY.TENSION_MIN_Y_MAX,
        Math.ceil((Math.max(...vals) * UI_CHART_DISPLAY.Y_HEADROOM_FACTOR) / UI_CHART_DISPLAY.TENSION_Y_STEP) * UI_CHART_DISPLAY.TENSION_Y_STEP
      );
      const minY = Math.min(0, Math.floor(Math.min(...vals) / UI_CHART_DISPLAY.TENSION_Y_STEP) * UI_CHART_DISPLAY.TENSION_Y_STEP);

      const xPx = frac => pad.l + frac * pw;
      const yPx = val => pad.t + ph - ((val - minY) / (maxY - minY)) * ph;

      // Abt Passing Loop shaded zone (from model r.abtLoop)
      const abtS = r.abtLoop.startFrac;
      const abtE = r.abtLoop.endFrac;
      ctx.fillStyle = abtCol;
      ctx.fillRect(xPx(abtS), pad.t, xPx(abtE) - xPx(abtS), ph);
      ctx.save();
      ctx.strokeStyle = axisCol;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(xPx(abtS), pad.t); ctx.lineTo(xPx(abtS), pad.t + ph);
      ctx.moveTo(xPx(abtE), pad.t); ctx.lineTo(xPx(abtE), pad.t + ph);
      ctx.stroke();
      ctx.restore();

      ctx.font = lblFont;
      ctx.fillStyle = mutedCol;
      ctx.textAlign = 'center';
      const abtRangeStr = `${abtS.toFixed(2)}L - ${abtE.toFixed(2)}L, f_r=${r.abtLoop.effectiveFr.toFixed(3)}`;
      ctx.fillText(isFa ? `دوراهی ابت (${abtRangeStr})` : `Abt Passing Loop (${abtRangeStr})`, xPx((abtS + abtE) / 2), pad.t + 12);

      // Active direction tag (top-left inside plot)
      ctx.font = isFa ? 'bold 9.8px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 9.8px Consolas, monospace';
      ctx.fillStyle = colPrimary;
      ctx.textAlign = 'left';
      ctx.fillText(activeDirBadge, pad.l + 6, pad.t + 12);

      // Grid & Y-axis ticks
      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1;
      ctx.font = '10px Consolas, monospace';
      ctx.fillStyle = txtCol;
      ctx.textAlign = 'right';
      for (let i = 0; i <= 5; i++) {
        const v = minY + (i / 5) * (maxY - minY);
        const y = yPx(v);
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
        ctx.fillText(v.toFixed(0), pad.l - 6, y + 3);
      }
      for (let i = 1; i <= 4; i++) {
        const x = xPx(i / 5);
        ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
      }

      // Plot frame border
      ctx.strokeStyle = axisCol;
      ctx.strokeRect(pad.l, pad.t, pw, ph);

      // T_trip limit line
      if (r.Ttrip >= minY && r.Ttrip <= maxY) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = colLimit;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pad.l, yPx(r.Ttrip));
        ctx.lineTo(w - pad.r, yPx(r.Ttrip));
        ctx.stroke();
        ctx.fillStyle = colLimit;
        ctx.textAlign = 'left';
        ctx.font = 'bold 9.8px Consolas, monospace';
        ctx.fillText(`T_trip (Car) = ${r.Ttrip.toFixed(1)} kN (${r.TtripClause})`, pad.l + 6, yPx(r.Ttrip) - 4);
        ctx.restore();
      }

      // Active-direction T1 curve (solid primary)
      ctx.strokeStyle = colPrimary;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      activeProfile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPx(p.T1);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Active-direction T2 curve (dashed secondary)
      ctx.save();
      ctx.strokeStyle = colSecondary;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 3]);
      ctx.beginPath();
      activeProfile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPx(p.T2);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // Live Playhead & HUD-matched telemetry dots
      const px = xPx(anim.progress);
      ctx.save();
      ctx.strokeStyle = colPlay;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, pad.t + ph); ctx.stroke();
      ctx.restore();
      drawPlayDot(ctx, px, yPx(tel.T1), colPrimary);
      drawPlayDot(ctx, px, yPx(tel.T2), colSecondary);

      // Axis Labels
      ctx.fillStyle = txtCol;
      ctx.font = '10px Consolas, monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i <= 5; i++) {
        ctx.fillText(`${((s.L * i) / 5).toFixed(0)} m`, xPx(i / 5), pad.t + ph + 13);
      }
      ctx.font = lblBoldFont;
      ctx.fillText(isFa ? 'موقعیت روی مسیر مایل x [m]' : 'Position Along Inclined Track x [m]', pad.l + pw / 2, h - 4);

      ctx.save();
      ctx.translate(14, pad.t + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(isFa ? 'کشش کابل [kN]' : 'Tension [kN]', 0, 0);
      ctx.restore();

      // Boxed Legend
      const legW = isFa ? 236 : 220;
      const lx = w - pad.r - legW - 6, ly = pad.t + 6;
      ctx.fillStyle = bgCol;
      ctx.fillRect(lx, ly, legW, 20);
      ctx.strokeStyle = axisCol;
      ctx.strokeRect(lx, ly, legW, 20);
      ctx.strokeStyle = colPrimary; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(lx + 8, ly + 10); ctx.lineTo(lx + 26, ly + 10); ctx.stroke();
      ctx.fillStyle = txtCol; ctx.textAlign = 'left'; ctx.font = isFa ? 'bold 9.8px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 9.8px Consolas, monospace';
      ctx.fillText(isFa ? 'T₁(x) کشنده' : 'T₁(x) Pull', lx + 31, ly + 13.5);
      const midOff = isFa ? 118 : 112;
      ctx.save(); ctx.strokeStyle = colSecondary; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(lx + midOff, ly + 10); ctx.lineTo(lx + midOff + 18, ly + 10); ctx.stroke(); ctx.restore();
      ctx.fillText(isFa ? 'T₂(x) برگشت' : 'T₂(x) Return', lx + midOff + 23, ly + 13.5);

      if (c1.dataset) {
        c1.dataset.renderedState = 'valid';
        c1.dataset.renderedDir = String(anim.dir);
        c1.dataset.renderedTheme = themeTag;
        c1.dataset.renderedLang = appState.lang;
        c1.dataset.renderCount = String(appState.renderCount);
      }
    }

    // 2. Speed & Shaft Power Chart (Tab 03)
    const c2 = $('powerChart');
    if (c2 && (force || c2.getBoundingClientRect().width > 0)) {
      const { ctx, w, h } = setupCanvas(c2, drawOpts);
      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, w, h);

      const pad = { l: 50, r: 48, t: 18, b: 32 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      const refIEC = r.motorOutOfRange ? r.maxIEC : r.motorIEC;
      const pAllVals = allProfiles.map(p => p.P).concat([tel.PinstKw, 0]);
      const maxP = Math.max(
        UI_CHART_DISPLAY.POWER_MIN_Y_MAX,
        Math.ceil((Math.max(refIEC, ...pAllVals.map(v => Math.abs(v))) * UI_CHART_DISPLAY.Y_HEADROOM_FACTOR) / UI_CHART_DISPLAY.POWER_Y_STEP) * UI_CHART_DISPLAY.POWER_Y_STEP
      );
      const minP = Math.min(0, Math.floor(Math.min(...pAllVals) / UI_CHART_DISPLAY.POWER_Y_STEP) * UI_CHART_DISPLAY.POWER_Y_STEP);
      const maxV = Math.max(1, Math.ceil(s.v * UI_CHART_DISPLAY.V_HEADROOM_FACTOR));

      const xPx = frac => pad.l + frac * pw;
      const yPxP = val => pad.t + ph - ((val - minP) / (maxP - minP)) * ph;
      const yPxV = val => pad.t + ph - (val / maxV) * ph;

      // Abt zone (from model r.abtLoop)
      ctx.fillStyle = abtCol;
      ctx.fillRect(xPx(r.abtLoop.startFrac), pad.t, xPx(r.abtLoop.endFrac) - xPx(r.abtLoop.startFrac), ph);

      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1;
      ctx.font = '10px Consolas, monospace';
      ctx.fillStyle = txtCol;
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const vp = minP + (i / 4) * (maxP - minP);
        const y = yPxP(vp);
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
        ctx.fillText(vp.toFixed(0), pad.l - 6, y + 3);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = colSecondary;
      for (let i = 0; i <= 4; i++) {
        const vv = (i / 4) * maxV;
        ctx.fillText(vv.toFixed(1), w - pad.r + 6, yPxV(vv) + 3);
      }
      ctx.strokeStyle = axisCol;
      ctx.strokeRect(pad.l, pad.t, pw, ph);

      // Zero-power reference baseline when regenerative values (P < 0) are present
      if (minP < 0 && maxP > 0) {
        ctx.save();
        ctx.strokeStyle = axisCol;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pad.l, yPxP(0));
        ctx.lineTo(w - pad.r, yPxP(0));
        ctx.stroke();
        ctx.restore();
      }

      // Active direction tag (top-left inside plot)
      ctx.font = isFa ? 'bold 9.8px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 9.8px Consolas, monospace';
      ctx.fillStyle = colPrimary;
      ctx.textAlign = 'left';
      ctx.fillText(activeDirBadge, pad.l + 6, pad.t + 12);

      // IEC Motor line
      if (refIEC <= maxP) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = colLimit;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pad.l, yPxP(refIEC));
        ctx.lineTo(w - pad.r, yPxP(refIEC));
        ctx.stroke();
        ctx.fillStyle = colLimit;
        ctx.font = isFa ? 'bold 9.8px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 9.8px Consolas, monospace';
        const iecLbl = isFa
          ? (r.motorOutOfRange ? `سقف کاتالوگ IEC = ${refIEC} kW (خارج از رنج)` : `موتور استاندارد IEC = ${refIEC} kW`)
          : (r.motorOutOfRange ? `Max IEC Catalog = ${refIEC} kW (EXCEEDED)` : `IEC Rating = ${refIEC} kW`);
        ctx.fillText(iecLbl, pad.l + 6, Math.max(pad.t + 24, yPxP(refIEC) - 4));
        ctx.restore();
      }

      // Opposite-direction power reference curve (subtle dotted line so both directions are visible)
      if (oppProfile && oppProfile.length > 0) {
        ctx.save();
        ctx.strokeStyle = mutedCol;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        oppProfile.forEach((p, idx) => {
          const x = xPx(p.frac), y = yPxP(p.P);
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Active-direction Power curve
      ctx.strokeStyle = colPrimary;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      activeProfile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPxP(p.P);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Active-direction Velocity curve
      ctx.save();
      ctx.strokeStyle = colSecondary;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 3]);
      ctx.beginPath();
      activeProfile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPxV(p.v);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // Playhead & HUD-matched telemetry dots
      const px = xPx(anim.progress);
      ctx.save();
      ctx.strokeStyle = colPlay;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, pad.t + ph); ctx.stroke();
      ctx.restore();
      drawPlayDot(ctx, px, yPxP(tel.PinstKw), colPrimary);
      drawPlayDot(ctx, px, yPxV(tel.v), colSecondary);

      // Axis labels
      ctx.fillStyle = txtCol;
      ctx.font = '10px Consolas, monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i <= 5; i++) {
        ctx.fillText(`${((s.L * i) / 5).toFixed(0)} m`, xPx(i / 5), pad.t + ph + 13);
      }
      ctx.font = lblBoldFont;
      ctx.fillText(isFa ? 'موقعیت روی مسیر مایل x [m]' : 'Position Along Inclined Track x [m]', pad.l + pw / 2, h - 4);

      ctx.save();
      ctx.translate(14, pad.t + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = colPrimary;
      ctx.fillText(isFa ? 'توان شفت [kW]' : 'Shaft Power [kW]', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(w - 12, pad.t + ph / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = colSecondary;
      ctx.fillText(isFa ? 'سرعت [m/s]' : 'Velocity [m/s]', 0, 0);
      ctx.restore();

      // Boxed Legend (active P, opposite-dir P ref, active v)
      const legW = isFa ? 316 : 292;
      const lx = w - pad.r - legW - 6, ly = pad.t + 6;
      ctx.fillStyle = bgCol;
      ctx.fillRect(lx, ly, legW, 20);
      ctx.strokeStyle = axisCol;
      ctx.strokeRect(lx, ly, legW, 20);
      ctx.strokeStyle = colPrimary; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(lx + 8, ly + 10); ctx.lineTo(lx + 24, ly + 10); ctx.stroke();
      ctx.fillStyle = txtCol; ctx.textAlign = 'left'; ctx.font = isFa ? 'bold 9.5px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 9.5px Consolas, monospace';
      ctx.fillText(isFa ? 'P(x) فعال' : 'P(x) Active', lx + 28, ly + 13.5);

      const oppOff = isFa ? 104 : 102;
      ctx.save(); ctx.strokeStyle = mutedCol; ctx.lineWidth = 1.4; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(lx + oppOff, ly + 10); ctx.lineTo(lx + oppOff + 16, ly + 10); ctx.stroke(); ctx.restore();
      const oppLbl = isFa ? (isRev ? 'P رفت' : 'P برگشت') : (isRev ? 'P_fwd' : 'P_rev');
      ctx.fillText(oppLbl, lx + oppOff + 20, ly + 13.5);

      const vOff = isFa ? 196 : 184;
      ctx.save(); ctx.strokeStyle = colSecondary; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(lx + vOff, ly + 10); ctx.lineTo(lx + vOff + 16, ly + 10); ctx.stroke(); ctx.restore();
      ctx.fillText(isFa ? 'v(x) سرعت [m/s]' : 'v(x) [m/s]', lx + vOff + 20, ly + 13.5);

      if (c2.dataset) {
        c2.dataset.renderedState = 'valid';
        c2.dataset.renderedDir = String(anim.dir);
        c2.dataset.renderedTheme = themeTag;
        c2.dataset.renderedLang = appState.lang;
        c2.dataset.renderCount = String(appState.renderCount);
      }
    }
  }
