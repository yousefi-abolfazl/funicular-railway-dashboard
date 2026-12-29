  /* ========================================================================
     6. CAD SIMULATOR KINEMATICS & ANIMATION LOOP
     ======================================================================== */
  const sideGeom = { x0: 120, y0: 222, x1: 980, y1: 52, angDeg: 15 };
  function updateSideGeometry(s, r) {
    const visualAng = Math.max(6, Math.min(38, r.alphaDeg));
    const rad = visualAng * Math.PI / 180;
    const dx = 860;
    const dy = Math.min(172, dx * Math.tan(rad));
    sideGeom.x0 = 120;
    sideGeom.y0 = 222;
    sideGeom.x1 = sideGeom.x0 + dx;
    sideGeom.y1 = sideGeom.y0 - dy;
    sideGeom.angDeg = visualAng;

    $('sideTerrain').setAttribute('points', `${sideGeom.x0},${sideGeom.y0} ${sideGeom.x1},${sideGeom.y0} ${sideGeom.x1},${sideGeom.y1}`);
    $('sideTrack').setAttribute('x1', sideGeom.x0); $('sideTrack').setAttribute('y1', sideGeom.y0);
    $('sideTrack').setAttribute('x2', sideGeom.x1); $('sideTrack').setAttribute('y2', sideGeom.y1);
    $('sideTailCable').setAttribute('x1', sideGeom.x0); $('sideTailCable').setAttribute('y1', sideGeom.y0 - 5);
    $('sideTailCable').setAttribute('x2', sideGeom.x0); $('sideTailCable').setAttribute('y2', sideGeom.y0 - 5);
    $('sideCable').setAttribute('x1', sideGeom.x0); $('sideCable').setAttribute('y1', sideGeom.y0 - 5);
    $('sideCable').setAttribute('x2', sideGeom.x1); $('sideCable').setAttribute('y2', sideGeom.y1 - 5);

    $('sideDimH').setAttribute('x1', sideGeom.x1 + 22); $('sideDimH').setAttribute('x2', sideGeom.x1 + 22);
    $('sideDimH').setAttribute('y1', sideGeom.y0); $('sideDimH').setAttribute('y2', sideGeom.y1);
    $('sideTxtH').setAttribute('x', sideGeom.x1 + 30);
    $('sideTxtH').setAttribute('y', (sideGeom.y0 + sideGeom.y1) / 2);
    $('sideTxtH').textContent = `H = ${formatDimMeters(s.H)} m`;

    $('sideTxtLh').setAttribute('x', (sideGeom.x0 + sideGeom.x1) / 2);
    $('sideTxtLh').innerHTML = `L = ${formatDimMeters(s.L)} m | L<tspan dy="3" font-size="8">h</tspan><tspan dy="-3"> = ${r.horizL.toFixed(1)} m</tspan>`;
    $('sideTxtAlpha').textContent = `α = ${r.alphaDeg.toFixed(2)}° (${r.gradePct.toFixed(1)}%)`;

    $('sideBottomStation').setAttribute('transform', `translate(${sideGeom.x0 - 15}, ${sideGeom.y0})`);
    $('sideTopStation').setAttribute('transform', `translate(${sideGeom.x1 + 15}, ${sideGeom.y1})`);
  }

  function getAbtY(x, branch) {
    if (x <= 335 || x >= 725) return 155;
    const t = (x - 335) / (725 - 335);
    const bell = 0.5 * (1 - Math.cos(2 * Math.PI * t));
    return 155 + branch * 69 * Math.pow(bell, 0.72);
  }

  function updateDynamicVisuals() {
    if (!appState.lastResult) return;
    const { s, r } = appState.lastResult;
    const isFa = appState.lang === 'fa';
    const f = anim.progress;

    const xMin = 212, xMax = 852;
    const x1 = xMin + f * (xMax - xMin);
    const x2 = xMax - f * (xMax - xMin);
    const y1 = getAbtY(x1, -1);
    const y2 = getAbtY(x2, +1);

    $('topCar1').setAttribute('transform', `translate(${x1.toFixed(1)}, ${y1.toFixed(1)})`);
    $('topCar2').setAttribute('transform', `translate(${x2.toFixed(1)}, ${y2.toFixed(1)})`);

    const goingRight = anim.dir > 0;
    $('topCar1Arrow').setAttribute('d', goingRight ? 'M 38,0 L 54,0' : 'M -38,0 L -54,0');
    $('topCar2Arrow').setAttribute('d', goingRight ? 'M -38,0 L -54,0' : 'M 38,0 L 54,0');

    // Solid haul cables connect car RIGHT faces to RIGHT Bullwheel (x=942)
    $('topHaul1').setAttribute('x1', (x1 + 32).toFixed(1));
    $('topHaul1').setAttribute('y1', (y1 - 6).toFixed(1));
    $('topHaul2').setAttribute('x1', (x2 + 32).toFixed(1));
    $('topHaul2').setAttribute('y1', (y2 + 6).toFixed(1));

    $('bullwheelSpokes').setAttribute('transform', `rotate(${anim.bullAngle.toFixed(1)})`);
    // Dashed tail/counter cables & return sheave rotation active ONLY when r.hasReturnSheave
    if (r.hasReturnSheave) {
      $('topTail1').setAttribute('x2', (x1 - 32).toFixed(1));
      $('topTail1').setAttribute('y2', (y1 - 6).toFixed(1));
      $('topTail2').setAttribute('x2', (x2 - 32).toFixed(1));
      $('topTail2').setAttribute('y2', (y2 + 6).toFixed(1));
      $('returnSpokes').setAttribute('transform', `rotate(${anim.retAngle.toFixed(1)})`);
    }

    const sx1 = sideGeom.x0 + f * (sideGeom.x1 - sideGeom.x0);
    const sy1 = sideGeom.y0 + f * (sideGeom.y1 - sideGeom.y0);
    const sx2 = sideGeom.x0 + (1 - f) * (sideGeom.x1 - sideGeom.x0);
    const sy2 = sideGeom.y0 + (1 - f) * (sideGeom.y1 - sideGeom.y0);
    $('sideCar1').setAttribute('transform', `translate(${sx1.toFixed(1)}, ${sy1.toFixed(1)}) rotate(${-sideGeom.angDeg.toFixed(2)})`);
    $('sideCar2').setAttribute('transform', `translate(${sx2.toFixed(1)}, ${sy2.toFixed(1)}) rotate(${-sideGeom.angDeg.toFixed(2)})`);

    // Side elevation cables: upper haul cable spans from lower car up to upper drive station; lower counter-rope exists only in Closed Loop
    const fLow = Math.min(f, 1 - f);
    const cableLowX = sideGeom.x0 + fLow * (sideGeom.x1 - sideGeom.x0);
    const cableLowY = (sideGeom.y0 - 5) + fLow * (sideGeom.y1 - sideGeom.y0);
    $('sideCable').setAttribute('x1', cableLowX.toFixed(1));
    $('sideCable').setAttribute('y1', cableLowY.toFixed(1));
    $('sideCable').setAttribute('x2', sideGeom.x1.toFixed(1));
    $('sideCable').setAttribute('y2', (sideGeom.y1 - 5).toFixed(1));
    if (r.hasReturnSheave) {
      $('sideTailCable').setAttribute('x1', sideGeom.x0.toFixed(1));
      $('sideTailCable').setAttribute('y1', (sideGeom.y0 - 5).toFixed(1));
      $('sideTailCable').setAttribute('x2', cableLowX.toFixed(1));
      $('sideTailCable').setAttribute('y2', cableLowY.toFixed(1));
    }

    const tel = r.getInstantTelemetryAt(f * s.L, anim.dir, {
      active: anim.braking,
      vel: anim.brakeVel,
      initVel: anim.brakeInitVel
    });
    let zoneTxt = isFa ? 'سیر یکنواخت' : 'CRUISE';
    let zoneCls = '';
    if (tel.zone === 'stopped') {
      zoneTxt = isFa ? 'واگن متوقف' : 'STOPPED';
      zoneCls = 'fail';
    } else if (tel.zone === 'emergBrake') {
      zoneTxt = isFa ? 'ترمز اضطراری' : 'EMERG BRAKE';
      zoneCls = 'fail';
    } else if (tel.zone === 'acc') {
      zoneTxt = isFa ? 'شتاب‌گیری' : 'ACCEL';
      zoneCls = 'warn';
    } else if (tel.zone === 'dec') {
      zoneTxt = isFa ? 'کاهش سرعت' : 'DECEL';
      zoneCls = 'warn';
    } else if (tel.isRegenerative) {
      zoneTxt = isFa ? 'بازتولید / ترمزی' : 'REGEN / BRAKE';
      zoneCls = 'warn';
    }

    const dirTag = isFa
      ? (anim.dir >= 0 ? 'رفت (0→L)' : 'برگشت (L→0)')
      : (anim.dir >= 0 ? 'Fwd (0→L)' : 'Rev (L→0)');
    if ($('simHudDir')) {
      $('simHudDir').textContent = isFa ? `جهت: ${dirTag}` : `Dir: ${dirTag}`;
      $('simHudDir').style.direction = isFa ? 'rtl' : 'ltr';
      $('simHudDir').style.fontFamily = isFa ? 'var(--font-fa)' : 'var(--font-mono)';
    }
    if ($('btnReverse')) {
      $('btnReverse').classList.toggle('sim-btn-active', anim.dir < 0 && !anim.braking);
    }

    $('svgT1Badge').textContent = `T₁ = ${tel.T1.toFixed(1)} kN`;
    $('svgT2Badge').textContent = `T₂ = ${tel.T2.toFixed(1)} kN`;
    $('simHudPos').textContent = `x = ${tel.x.toFixed(1)} m (${(tel.frac * 100).toFixed(1)}%)`;
    $('simHudVel').textContent = `v = ${tel.v.toFixed(2)} m/s`;
    $('simHudT1').textContent = `T₁ = ${tel.T1.toFixed(1)} kN`;
    $('simHudT2').textContent = `T₂ = ${tel.T2.toFixed(1)} kN`;
    $('simHudP').textContent = `P = ${tel.PinstKw.toFixed(1)} kW`;
    $('simHudZone').textContent = zoneTxt;
    $('simHudZone').className = `badge-rect ${zoneCls}`;
    $('simHudZone').style.direction = isFa ? 'rtl' : 'ltr';
    $('simHudZone').style.fontFamily = isFa ? 'var(--font-fa)' : 'var(--font-mono)';

    const cursorText = `${dirTag} | x = ${tel.x.toFixed(1)} m (${(tel.frac * 100).toFixed(0)}%)`;
    $('chartCursorTag1').textContent = cursorText;
    $('chartCursorTag2').textContent = cursorText;

    const cTop = $('caliperTop'), cBot = $('caliperBot');
    if (anim.braking) {
      cTop.setAttribute('fill', '#b91c1c');
      cBot.setAttribute('fill', '#b91c1c');
      $('topBrakeOverlay').classList.remove('hidden');
      const v0 = Math.max(0, anim.brakeInitVel || 0);
      if (v0 <= 1e-6) {
        $('svgTopBrakeText').textContent = isFa
          ? 'ترمز اضطراری فعال — واگن متوقف | فاصله توقف: 0.0 m (0.0 s)'
          : 'EMERGENCY BRAKE ENGAGED — Car Stopped | Stop Dist: 0.0 m (0.0 s)';
      } else {
        $('svgTopBrakeText').textContent = isFa
          ? `ترمز اضطراری (v₀ = ${v0.toFixed(2)} m/s) — فاصله توقف: ${tel.brakeStopDist.toFixed(1)} m (${tel.brakeStopTime.toFixed(1)} s)`
          : `EMERGENCY BRAKE (v₀ = ${v0.toFixed(2)} m/s) — Stop Dist: ${tel.brakeStopDist.toFixed(1)} m (${tel.brakeStopTime.toFixed(1)} s)`;
      }
    } else {
      cTop.setAttribute('fill', 'var(--bg-sheet)');
      cBot.setAttribute('fill', 'var(--bg-sheet)');
      $('topBrakeOverlay').classList.add('hidden');
    }
  }

  // Pure UI animation settings (display only — kinematics come strictly from pure model v(x))
  const UI_SIM_DISPLAY = {
    MAX_FRAME_DT_SEC: 0.05,
    MS_PER_SEC: 1000,
    SCRUBBER_MAX: 1000
  };

  function stepAnimation(ts) {
    if (anim.lastTs === null) anim.lastTs = ts;
    const dt = Math.min(UI_SIM_DISPLAY.MAX_FRAME_DT_SEC, (ts - anim.lastTs) / UI_SIM_DISPLAY.MS_PER_SEC);
    anim.lastTs = ts;

    if (appState.lastResult) {
      const { s, r } = appState.lastResult;
      const dtSim = dt * anim.speedMult;
      if (anim.braking) {
        if (anim.brakeVel > 0) {
          const st = r.stepEmergencyBrake(anim.progress * s.L, anim.dir, anim.brakeVel, dtSim);
          anim.brakeVel = st.brakeVel;
          anim.progress = st.frac;
          const rotDeg = (st.dxSigned / (Math.PI * r.DbullM)) * 360;
          anim.bullAngle = (anim.bullAngle + rotDeg) % 360;
          if (r.hasReturnSheave && s.Dret > 0) {
            anim.retAngle = (anim.retAngle + rotDeg * (s.Dbull / s.Dret)) % 360;
          }
          $('simScrubber').value = Math.round(anim.progress * UI_SIM_DISPLAY.SCRUBBER_MAX);
          updateDynamicVisuals();
          if (appState.activeMainTab === 'tab-2' || appState.activeMainTab === 'tab-3') drawCharts();
        }
      } else if (anim.playing) {
        const st = r.stepKinematics(anim.progress * s.L, anim.dir, dtSim);
        anim.progress = st.frac;
        anim.dir = st.dir;

        const rotDeg = (st.dxSigned / (Math.PI * r.DbullM)) * 360;
        anim.bullAngle = (anim.bullAngle + rotDeg) % 360;
        if (r.hasReturnSheave && s.Dret > 0) {
          anim.retAngle = (anim.retAngle + rotDeg * (s.Dbull / s.Dret)) % 360;
        }

        $('simScrubber').value = Math.round(anim.progress * UI_SIM_DISPLAY.SCRUBBER_MAX);
        updateDynamicVisuals();
        if (appState.activeMainTab === 'tab-2' || appState.activeMainTab === 'tab-3') drawCharts();
      }
    }
    requestAnimationFrame(stepAnimation);
  }
