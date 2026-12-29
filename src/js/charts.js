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
    POWER_Y_STEP: 5
  };

  function setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || 900));
    const h = Math.round(rect.height || 205);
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

  function drawInvalidCanvas(canvas, msg, bgCol, axisCol, failBg, failFg, isFa) {
    if (!canvas || canvas.getBoundingClientRect().width <= 0) return;
    const { ctx, w, h } = setupCanvas(canvas);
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
  }

  function drawCharts() {
    const isFa = appState.lang === 'fa';
    const bgCol = getCssVar('--bg-canvas') || '#ffffff';
    const abtCol = getCssVar('--bg-abt-zone') || '#f1f5f9';
    const gridCol = getCssVar('--cad-grid') || '#e2e8f0';
    const axisCol = getCssVar('--cad-axis') || '#94a3b8';
    const txtCol = getCssVar('--cad-text') || '#334155';
    const mutedCol = getCssVar('--cad-text-muted') || '#64748b';
    const colPrimary = getCssVar('--series-primary') || '#1d4b78';
    const colSecondary = getCssVar('--series-secondary') || '#b45309';
    const colLimit = getCssVar('--series-limit') || '#b91c1c';
    const colPlay = getCssVar('--series-playhead') || '#166534';
    const failBg = getCssVar('--fail-bg') || '#fef2f2';
    const failFg = getCssVar('--fail-fg') || '#b91c1c';
    const lblFont = isFa ? '10.5px VazirmatnEmbedded, Tahoma, sans-serif' : '10px Consolas, monospace';
    const lblBoldFont = isFa ? 'bold 10.5px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 10px Consolas, monospace';

    if (!appState.lastResult) {
      drawInvalidCanvas(
        $('tensionChart'),
        isFa ? 'ورودی نامعتبر — نمودار پروفیل کشش کابل غیرفعال است' : 'INVALID INPUT — TENSION PROFILE UNAVAILABLE',
        bgCol, axisCol, failBg, failFg, isFa
      );
      drawInvalidCanvas(
        $('powerChart'),
        isFa ? 'ورودی نامعتبر — نمودار سرعت و توان شفت غیرفعال است' : 'INVALID INPUT — VELOCITY & POWER PROFILE UNAVAILABLE',
        bgCol, axisCol, failBg, failFg, isFa
      );
      return;
    }
    const { s, r } = appState.lastResult;

    // 1. Tension Chart (Tab 02)
    const c1 = $('tensionChart');
    if (c1 && c1.getBoundingClientRect().width > 0) {
      const { ctx, w, h } = setupCanvas(c1);
      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, w, h);

      const pad = { l: 50, r: 18, t: 18, b: 32 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      const vals = r.profile.flatMap(p => [p.T1, p.T2]).concat([r.TminCar, r.Ttrip, 0]);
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

      // T1 curve (solid primary)
      ctx.strokeStyle = colPrimary;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      r.profile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPx(p.T1);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // T2 curve (dashed secondary)
      ctx.save();
      ctx.strokeStyle = colSecondary;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 3]);
      ctx.beginPath();
      r.profile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPx(p.T2);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // Live Playhead
      const px = xPx(anim.progress);
      ctx.save();
      ctx.strokeStyle = colPlay;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, pad.t + ph); ctx.stroke();
      ctx.restore();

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
    }

    // 2. Speed & Shaft Power Chart (Tab 03)
    const c2 = $('powerChart');
    if (c2 && c2.getBoundingClientRect().width > 0) {
      const { ctx, w, h } = setupCanvas(c2);
      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, w, h);

      const pad = { l: 50, r: 48, t: 18, b: 32 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      const refIEC = r.motorOutOfRange ? r.maxIEC : r.motorIEC;
      const maxP = Math.max(
        UI_CHART_DISPLAY.POWER_MIN_Y_MAX,
        Math.ceil((Math.max(refIEC, ...r.profile.map(p => Math.abs(p.P))) * UI_CHART_DISPLAY.Y_HEADROOM_FACTOR) / UI_CHART_DISPLAY.POWER_Y_STEP) * UI_CHART_DISPLAY.POWER_Y_STEP
      );
      const minP = Math.min(0, Math.floor(Math.min(...r.profile.map(p => p.P)) / UI_CHART_DISPLAY.POWER_Y_STEP) * UI_CHART_DISPLAY.POWER_Y_STEP);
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
        ctx.fillText(iecLbl, pad.l + 6, yPxP(refIEC) - 4);
        ctx.restore();
      }

      // Power curve
      ctx.strokeStyle = colPrimary;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      r.profile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPxP(p.P);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Velocity curve
      ctx.save();
      ctx.strokeStyle = colSecondary;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 3]);
      ctx.beginPath();
      r.profile.forEach((p, idx) => {
        const x = xPx(p.frac), y = yPxV(p.v);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // Playhead
      const px = xPx(anim.progress);
      ctx.save();
      ctx.strokeStyle = colPlay;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, pad.t + ph); ctx.stroke();
      ctx.restore();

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

      // Boxed Legend
      const legW = isFa ? 244 : 216;
      const lx = w - pad.r - legW - 6, ly = pad.t + 6;
      ctx.fillStyle = bgCol;
      ctx.fillRect(lx, ly, legW, 20);
      ctx.strokeStyle = axisCol;
      ctx.strokeRect(lx, ly, legW, 20);
      ctx.strokeStyle = colPrimary; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(lx + 8, ly + 10); ctx.lineTo(lx + 26, ly + 10); ctx.stroke();
      ctx.fillStyle = txtCol; ctx.textAlign = 'left'; ctx.font = isFa ? 'bold 9.8px VazirmatnEmbedded, Tahoma, sans-serif' : 'bold 9.8px Consolas, monospace';
      ctx.fillText(isFa ? 'P(x) توان [kW]' : 'P(x) [kW]', lx + 31, ly + 13.5);
      const midOff = isFa ? 124 : 112;
      ctx.save(); ctx.strokeStyle = colSecondary; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(lx + midOff, ly + 10); ctx.lineTo(lx + midOff + 18, ly + 10); ctx.stroke(); ctx.restore();
      ctx.fillText(isFa ? 'v(x) سرعت [m/s]' : 'v(x) [m/s]', lx + midOff + 23, ly + 13.5);
    }
  }
