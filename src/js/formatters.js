  /* ==VIEW_FORMATTERS_START== */
  /* ========================================================================
     3. VIEW FORMATTERS & PRESENTATION ADAPTERS (NO ENGINEERING CONSTANTS)
     ======================================================================== */
  function resolveLang(lang) {
    return lang !== undefined ? lang : (typeof appState !== 'undefined' ? appState.lang : 'en');
  }

  function formatLimitHtml(limitStr, isFa) {
    if (!isFa || !/[\u0600-\u06FF]/.test(limitStr)) {
      return `<bdi dir="ltr">${limitStr}</bdi>`;
    }
    return limitStr.replace(/[≤≥<>]?\s*\d+(?:\.\d+)?[%°]?(?:\s*\([A-Za-z0-9 &./+§-]+\))?|[A-Za-z][A-Za-z0-9 &./+§-]*/g, m => `<bdi dir="ltr">${m}</bdi>`);
  }

  function formatGoverningLoadCase(govCase, lang) {
    if (!govCase) return null;
    const isFa = lang === 'fa';
    const pair = `${govCase.paxUp}/${govCase.paxDown}`;
    if (govCase.id === 'asym_up') {
      return isFa ? `نامتقارن ${govCase.code} (${pair})` : `Asymmetric ${govCase.code} (${pair})`;
    }
    if (govCase.id === 'asym_down') {
      return isFa ? `نامتقارن معکوس ${govCase.code} (${pair})` : `Reverse Asym. ${govCase.code} (${pair})`;
    }
    if (govCase.id === 'sym_full') {
      return isFa ? `متقارن پُر ${govCase.code} (${pair})` : `Symmetric Full ${govCase.code} (${pair})`;
    }
    if (govCase.id === 'sym_empty') {
      return isFa ? `خالی-خالی ${govCase.code} (${pair})` : `Empty-Empty ${govCase.code} (${pair})`;
    }
    return `${govCase.code} (${pair})`;
  }

  function formatCheckForView(chk, lang) {
    const isFa = lang === 'fa';
    const m = chk.metrics;
    const strict = chk.strict;
    const clause = chk.clause;
    const comboBadgeTxt = chk.govCombo
      ? (isFa
        ? ` · ترکیب حاکم: <bdi dir="ltr">${chk.govCombo.clause} (${chk.govCombo.windPct}% Wind + ${chk.govCombo.icePct}% Ice)</bdi>`
        : ` · Governing: ${chk.govCombo.clause} (${chk.govCombo.windPct}% Wind + ${chk.govCombo.icePct}% Ice)`)
      : '';
    const governingCase = chk.governingCase || null;
    const governingCaseLabel = formatGoverningLoadCase(governingCase, lang);
    const govLoadTxt = governingCase
      ? (isFa
        ? ` · حالت حاکم: <bdi dir="ltr">${governingCase.code} (${governingCase.paxUp}/${governingCase.paxDown})</bdi>`
        : ` · Governing load: ${governingCase.code} (${governingCase.paxUp}/${governingCase.paxDown})`)
      : '';

    let name = '';
    let actual = '';
    let limit = '';
    let desc = '';
    let subLimits = null;
    const inlineAlerts = [];

    if (chk.id === 'CHK-01') {
      limit = `≥ ${m.stdRatio.toFixed(1)} (EN & GB)`;
      name = isFa
        ? 'نسبت قطر فلکه محرک به کابل (<span class="sym"><i>D</i><sub>bull</sub> / <i>d</i></span>)'
        : 'Bullwheel Ratio (<span class="sym"><i>D</i><sub>bull</sub> / <i>d</i></span>)';
      actual = `${m.ratioBull.toFixed(1)}`;
      desc = isFa
        ? `مقدار فعلی: ${m.ratioBull.toFixed(1)} — حداقل مجاز استاندارد EN/GB برای فلکه محرک کابل کشنده: <bdi dir="ltr">≥ ${m.stdRatio.toFixed(1)}</bdi>`
        : `Actual: ${m.ratioBull.toFixed(1)} — Minimum EN/GB haulage-rope bullwheel ratio: ≥ ${m.stdRatio.toFixed(1)}`;
      chk.alerts.forEach(a => {
        inlineAlerts.push({
          ownerKey: a.ownerKey,
          severity: a.severity,
          html: isFa
            ? `<bdi dir="ltr"><span class="sym"><i>D</i><sub>bull</sub>/<i>d</i></span> = ${m.ratioBull.toFixed(1)}</bdi> — حد مجاز ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`
            : `<bdi dir="ltr"><span class="sym"><i>D</i><sub>bull</sub>/<i>d</i></span> = ${m.ratioBull.toFixed(1)}</bdi> — limit ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`,
          text: isFa
            ? `D_bull/d = ${m.ratioBull.toFixed(1)} — حد مجاز ${limit} (${clause})`
            : `D_bull/d = ${m.ratioBull.toFixed(1)} — limit ${limit} (${clause})`
        });
      });
    } else if (chk.id === 'CHK-02') {
      limit = `≥ ${m.stdRatio.toFixed(1)} (EN & GB)`;
      name = isFa
        ? 'نسبت قطر فلکه هرزگرد به کابل (<span class="sym"><i>D</i><sub>ret</sub> / <i>d</i></span>)'
        : 'Return Sheave Ratio (<span class="sym"><i>D</i><sub>ret</sub> / <i>d</i></span>)';
      if (!m.hasReturnSheave) {
        actual = '—';
        desc = isFa
          ? 'در حالت حلقه باز، کابل تعادل و فلکه هرزگرد ایستگاه پایین وجود ندارد (غیرکاربردی).'
          : 'Not applicable in Open Loop — no counter rope or lower return sheave exists.';
      } else {
        actual = `${m.ratioRet.toFixed(1)}`;
        desc = isFa
          ? `مقدار فعلی: ${m.ratioRet.toFixed(1)} — حداقل مجاز استاندارد EN/GB برای فلکه برگشت کابل کشنده/تعادل: <bdi dir="ltr">≥ ${m.stdRatio.toFixed(1)}</bdi>`
          : `Actual: ${m.ratioRet.toFixed(1)} — Minimum EN/GB haulage/counter-rope return sheave ratio: ≥ ${m.stdRatio.toFixed(1)}`;
        chk.alerts.forEach(a => {
          inlineAlerts.push({
            ownerKey: a.ownerKey,
            severity: a.severity,
            html: isFa
              ? `<bdi dir="ltr"><span class="sym"><i>D</i><sub>ret</sub>/<i>d</i></span> = ${m.ratioRet.toFixed(1)}</bdi> — حد مجاز ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`
              : `<bdi dir="ltr"><span class="sym"><i>D</i><sub>ret</sub>/<i>d</i></span> = ${m.ratioRet.toFixed(1)}</bdi> — limit ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`,
            text: isFa
              ? `D_ret/d = ${m.ratioRet.toFixed(1)} — حد مجاز ${limit} (${clause})`
              : `D_ret/d = ${m.ratioRet.toFixed(1)} — limit ${limit} (${clause})`
          });
        });
      }
    } else if (chk.id === 'CHK-03') {
      const enMinTxt = `≥ ${m.enMin.toFixed(2)}`;
      const gbMinTxt = `> ${m.gbMin.toFixed(2)}`;
      const spliceMaxTxt = `≤ ${m.spliceMax.toFixed(1)}`;
      name = isFa
        ? 'ضریب ایمنی کششی کابل (<span class="sym"><i>S</i><sub>t</sub> = <span class="rm">MBL</span> / <i>T</i><sub>max</sub></span>)'
        : 'Rope Tensile Safety Factor (<span class="sym"><i>S</i><sub>t</sub> = <span class="rm">MBL</span> / <i>T</i><sub>max</sub></span>)';
      actual = m.spliceCeilingApplies
        ? `${m.sfCable.toFixed(2)} (<span class="sym"><i>S</i><sub>t,stat</sub></span> = ${m.sfCableStat.toFixed(2)})`
        : `${m.sfCable.toFixed(2)}`;
      limit = m.spliceCeilingApplies
        ? `${enMinTxt} (dyn), ${spliceMaxTxt} (stat, EN) | ${gbMinTxt} (GB)`
        : `${enMinTxt} (EN) | ${gbMinTxt} (GB)`;
      const gbStartTxt = (m.gbStartInertia && m.gbStartInertia.active)
        ? (isFa
          ? ` · اینرسی شروع <bdi dir="ltr">${m.gbStartInertia.clause}</bdi>: <bdi dir="ltr">${m.gbStartInertia.factor.toFixed(1)}× (a_start,eff = ${m.gbStartInertia.aStartInertial.toFixed(2)} m/s²)</bdi>`
          : ` · Start inertia (${m.gbStartInertia.clause}): ${m.gbStartInertia.factor.toFixed(1)}× (a_start,eff = ${m.gbStartInertia.aStartInertial.toFixed(2)} m/s²)`)
        : '';
      const mgTxt = m.multiGrooveScope
        ? (isFa
          ? ` · کنترل فلکه چندشیاره (<bdi dir="ltr">${m.multiGrooveScope.enClause} / ${m.multiGrooveScope.gbClause}</bdi>) خارج از دامنه است و از زاویه پیچش استنتاج نمی‌شود`
          : ` · Multi-groove sheave check (${m.multiGrooveScope.enClause} / ${m.multiGrooveScope.gbClause}) is out of scope and not inferred from wrap angle`)
        : '';
      let mainDesc;
      if (m.spliceCeilingApplies) {
        if (m.overSplice) {
          mainDesc = isFa
            ? `دینامیکی <bdi dir="ltr">S_t = ${m.sfCable.toFixed(2)}</bdi> (<bdi dir="ltr">T_max = ${m.Tmax.toFixed(2)} kN</bdi>) | استاتیکی <bdi dir="ltr">S_t,stat = ${m.sfCableStat.toFixed(2)}</bdi> (<bdi dir="ltr">T_max,stat = ${m.TmaxStat.toFixed(2)} kN</bdi>) — عبور از سقف الزامی کابل اسپلایس‌شده <bdi dir="ltr">${spliceMaxTxt}</bdi> (BS EN 12930 §7.5.2(d) / EN 12927 Table 5)`
            : `Dynamic S_t = ${m.sfCable.toFixed(2)} (T_max = ${m.Tmax.toFixed(2)} kN) | Static S_t,stat = ${m.sfCableStat.toFixed(2)} (T_max,stat = ${m.TmaxStat.toFixed(2)} kN) — exceeds mandatory spliced-rope static ceiling ${spliceMaxTxt} (BS EN 12930 §7.5.2(d) / EN 12927 Table 5)`;
        } else {
          mainDesc = isFa
            ? `دینامیکی <bdi dir="ltr">S_t = ${m.sfCable.toFixed(2)}</bdi> (<bdi dir="ltr">${enMinTxt} EN | &gt; ${m.gbMin.toFixed(2)} GB</bdi>) | استاتیکی اسپلایس <bdi dir="ltr">S_t,stat = ${m.sfCableStat.toFixed(2)} ${spliceMaxTxt}</bdi> (<bdi dir="ltr">T_max,stat = ${m.TmaxStat.toFixed(2)} kN</bdi>)`
            : `Dynamic S_t = ${m.sfCable.toFixed(2)} (${enMinTxt} EN | ${gbMinTxt} GB) | Spliced static S_t,stat = ${m.sfCableStat.toFixed(2)} ${spliceMaxTxt} (T_max,stat = ${m.TmaxStat.toFixed(2)} kN)`;
        }
      } else {
        mainDesc = isFa
          ? `دینامیکی <bdi dir="ltr">S_t = ${m.sfCable.toFixed(2)}</bdi> (<bdi dir="ltr">${enMinTxt} EN | &gt; ${m.gbMin.toFixed(2)} GB</bdi>) — حلقه باز بدون اسپلایس طولانی (سقف <bdi dir="ltr">${spliceMaxTxt}</bdi> اعمال نمی‌شود)`
          : `Dynamic S_t = ${m.sfCable.toFixed(2)} (${enMinTxt} EN | ${gbMinTxt} GB) — Open Loop (unspliced; ${spliceMaxTxt} splice ceiling not applicable)`;
      }
      desc = mainDesc + gbStartTxt + mgTxt + comboBadgeTxt;
    } else if (chk.id === 'CHK-04' || chk.id === 'CHK-05') {
      const isNorm = chk.id === 'CHK-04';
      const factorTxt = m.factor.toFixed(2);
      const slackTxt = m.slackLim.toFixed(2);
      const op = m.passed ? '≤' : '>';
      name = isNorm
        ? (isFa ? 'عدم لغزش کابل روی فلکه (شرایط عادی)' : 'Euler Non-Slip Check (Normal Operation)')
        : (isFa ? 'عدم لغزش کابل روی فلکه (ترمز اضطراری)' : 'Euler Non-Slip Check (Emergency Braking)');
      actual = m.hasSlack ? (isFa ? 'شل‌شدگی' : 'SLACK') : `<span class="sym"><i>μ</i><sub>erf</sub></span> = ${m.muErf.toFixed(3)}`;
      limit = `≤ ${m.muZul.toFixed(3)} (${factorTxt}<span class="sym"><i>μ</i></span>)`;
      const slackFa = isNorm
        ? `شل‌شدگی کابل (<bdi dir="ltr">T_min ≤ ${slackTxt} kN</bdi>) — کشش کافی برای چسبندگی وجود ندارد`
        : `شل‌شدگی کابل (<bdi dir="ltr">T_min ≤ ${slackTxt} kN</bdi>) — کشش کافی برای ترمزگیری وجود ندارد`;
      const slackEn = isNorm
        ? `Slack rope (T_min ≤ ${slackTxt} kN) — Euler traction lost`
        : `Slack rope (T_min ≤ ${slackTxt} kN) — emergency traction lost`;
      const govNormLabels = {
        startFwd: isFa ? 'راه‌اندازی رفت' : 'Forward Start',
        cruiseFwd: isFa ? 'سیر یکنواخت رفت' : 'Forward Cruise',
        servFwd: isFa ? 'ترمز سرویس رفت' : 'Forward Service Brake',
        startRev: isFa ? 'راه‌اندازی برگشت' : 'Reverse Start',
        cruiseRev: isFa ? 'سیر یکنواخت برگشت' : 'Reverse Cruise',
        servRev: isFa ? 'ترمز سرویس برگشت' : 'Reverse Service Brake'
      };
      const govNormTxt = (isNorm && !m.hasSlack && m.govNormKey && govNormLabels[m.govNormKey])
        ? (isFa ? ` · رژیم حاکم: ${govNormLabels[m.govNormKey]}` : ` · Governing: ${govNormLabels[m.govNormKey]}`)
        : '';
      const gbStartEuTxt = (isNorm && m.gbStartInertia && m.gbStartInertia.active)
        ? (isFa
          ? ` · اینرسی شروع <bdi dir="ltr">${m.gbStartInertia.clause}</bdi>: <bdi dir="ltr">${m.gbStartInertia.factor.toFixed(1)}×</bdi>`
          : ` · Start inertia (${m.gbStartInertia.clause}): ${m.gbStartInertia.factor.toFixed(1)}×`)
        : '';
      desc = (m.hasSlack
        ? (isFa ? slackFa : slackEn)
        : `<bdi dir="ltr"><span class="sym"><i>μ</i><sub>erf</sub></span> = ${m.muErf.toFixed(3)} ${op} <span class="sym"><i>μ</i><sub>zul</sub></span> = ${m.muZul.toFixed(3)} (${factorTxt}<span class="sym"><i>μ</i></span>)</bdi>${govNormTxt}${gbStartEuTxt}`) + comboBadgeTxt;
    } else if (chk.id === 'CHK-06') {
      const tminOp = m.aboveTrip ? '>' : '≤';
      const gbDecelTxt = m.gbBrakeDecel.toFixed(2);
      const carPosLbl = m.carPosition === 'lower'
        ? (isFa ? 'ایستگاه پایین' : 'Lower')
        : (isFa ? 'ایستگاه بالا' : 'Upper');
      const dirLbl = m.dir > 0
        ? (isFa ? 'رفت' : 'Fwd')
        : (isFa ? 'برگشت' : 'Rev');
      const regimeLabels = {
        startFwd: isFa ? 'راه‌اندازی' : 'Start',
        cruiseFwd: isFa ? 'سیر یکنواخت' : 'Cruise',
        servFwd: isFa ? 'ترمز سرویس' : 'Service Brake',
        startRev: isFa ? 'راه‌اندازی' : 'Start',
        cruiseRev: isFa ? 'سیر یکنواخت' : 'Cruise',
        servRev: isFa ? 'ترمز سرویس' : 'Service Brake',
        emergFwd: isFa ? 'ترمز اضطراری محرک' : 'Drive Emerg. Brake',
        emergRev: isFa ? 'ترمز اضطراری محرک' : 'Drive Emerg. Brake',
        gbBrake15Fwd: isFa ? `ترمز محرک GB §4.2.4 (${gbDecelTxt} m/s²)` : `Drive Brake ${gbDecelTxt} m/s² (GB §4.2.4)`,
        gbBrake15Rev: isFa ? `ترمز محرک GB §4.2.4 (${gbDecelTxt} m/s²)` : `Drive Brake ${gbDecelTxt} m/s² (GB §4.2.4)`
      };
      const regimeLbl = regimeLabels[m.regime] || m.regime;
      const govWhereTxt = isFa
        ? `حاکم: واگن ${m.car} (${carPosLbl}) · جهت ${dirLbl} · ${regimeLbl}`
        : `Governing: Car ${m.car} (${carPosLbl}) · ${dirLbl} · ${regimeLbl}`;
      const sens = m.enSensitivity;
      const basisTxt = strict
        ? (isFa
          ? `GB 19402 §8.6.2: <bdi dir="ltr">max(${m.enMinKn.toFixed(1)}, ${m.gbFactor}·T_max,car) = ${m.TtripGB.toFixed(1)} kN</bdi> و §4.2.4 (<bdi dir="ltr">${gbDecelTxt} m/s²</bdi>) | حاشیه هشدار طراحی: <bdi dir="ltr">${m.warnMargin.toFixed(2)}×</bdi>`
          : `GB 19402 §8.6.2: max(${m.enMinKn.toFixed(1)}, ${m.gbFactor}·T_max,car) = ${m.TtripGB.toFixed(1)} kN &amp; §4.2.4 (${gbDecelTxt} m/s²) | Design warn margin: ${m.warnMargin.toFixed(2)}×`)
        : (isFa
          ? `تصمیم طراحی پروژه برای ${m.enClause}: <bdi dir="ltr">${sens.selectedFormula} = ${m.TtripEN.toFixed(1)} kN</bdi>، حاشیه هشدار <bdi dir="ltr">${m.warnMargin.toFixed(2)}×</bdi> | حساسیت تفسیر جایگزین جرم واگن: <bdi dir="ltr">${sens.altCarValue.toFixed(1)} kN (${sens.altCarStatus.toUpperCase()})</bdi>`
          : `Project design formulation of ${m.enClause}: ${sens.selectedFormula} = ${m.TtripEN.toFixed(1)} kN (design warn margin ${m.warnMargin.toFixed(2)}×) | Alt empty-car interpretation: ${sens.altCarValue.toFixed(1)} kN (${sens.altCarStatus.toUpperCase()})`);
      name = isFa ? 'حداقل کشش محل واگن (ممانعت از تحریک ترمز ریل)' : 'Min. Car-End Tension (Prevent Track Brake Trip)';
      actual = `${m.TminCar.toFixed(1)} kN`;
      limit = `> <span class="sym"><i>T</i><sub>trip</sub></span> = ${m.Ttrip.toFixed(1)} kN`;
      desc = (isFa
        ? `<bdi dir="ltr"><span class="sym"><i>T</i><sub>min,car</sub></span> = ${m.TminCar.toFixed(1)} kN ${tminOp} ${m.Ttrip.toFixed(1)} kN</bdi> · ${govWhereTxt} — ${basisTxt}`
        : `<span class="sym"><i>T</i><sub>min,car</sub></span> = ${m.TminCar.toFixed(1)} kN ${tminOp} ${m.Ttrip.toFixed(1)} kN · ${govWhereTxt} — ${basisTxt}`) + comboBadgeTxt;
    } else if (chk.id === 'CHK-07') {
      limit = `≤ ${m.enMax.toFixed(1)} (EN) | ≤ ${m.gbMax.toFixed(1)} (GB)`;
      name = isFa ? 'سقف سرعت مجاز بهره‌برداری خط (<span class="sym"><i>v</i></span>)' : 'Max. Operating Line Speed (<span class="sym"><i>v</i></span>)';
      actual = `${m.v.toFixed(1)} m/s`;
      desc = isFa
        ? `سرعت: <bdi dir="ltr">${m.v.toFixed(1)} m/s</bdi> — سقف EN: <bdi dir="ltr">${m.enMax.toFixed(1)} m/s</bdi> | سقف GB چین: <bdi dir="ltr">${m.gbMax.toFixed(1)} m/s</bdi>`
        : `Speed: ${m.v.toFixed(1)} m/s — EN max: ${m.enMax.toFixed(1)} m/s | GB max: ${m.gbMax.toFixed(1)} m/s`;
      chk.alerts.forEach(a => {
        inlineAlerts.push({
          targetId: a.targetId,
          severity: a.severity,
          html: isFa
            ? `<bdi dir="ltr"><span class="sym"><i>v</i></span> = ${m.v.toFixed(1)} m/s</bdi> — سقف مجاز ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`
            : `<bdi dir="ltr"><span class="sym"><i>v</i></span> = ${m.v.toFixed(1)} m/s</bdi> — limit ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`,
          text: isFa
            ? `v = ${m.v.toFixed(1)} m/s — سقف مجاز ${limit} (${clause})`
            : `v = ${m.v.toFixed(1)} m/s — limit ${limit} (${clause})`
        });
      });
    } else if (chk.id === 'CHK-08') {
      const aStartLim = m.aStartMax !== null && m.aStartMax !== undefined
        ? `≥ ${m.aStartMin.toFixed(2)}, ≤ ${m.aStartMax.toFixed(2)}`
        : `≥ ${m.aStartMin.toFixed(2)}`;
      subLimits = {
        aStart: aStartLim,
        abServ: `≥ ${m.abServMin.toFixed(2)}`,
        abEmerg: strict
          ? `≤ ${m.abEmergMax.toFixed(2)} (GB §5.5.3; TSG ≤ ${m.abEmergTsgWarn.toFixed(2)})`
          : `≤ ${m.abEmergMax.toFixed(2)} (GB §5.5.3)`,
        cap: isFa ? '≤ ظرفیت واگن' : '≤ cap'
      };
      limit = isFa
        ? `${subLimits.aStart} / ${subLimits.abServ} / ${subLimits.abEmerg} | <bdi dir="rtl">${subLimits.cap}</bdi>`
        : `${subLimits.aStart} / ${subLimits.abServ} / ${subLimits.abEmerg} | ${subLimits.cap}`;
      name = isFa ? 'شتاب‌های استاندارد و کنترل ظرفیت واگن' : 'Standard Accelerations & Carriage Capacity';
      actual = isFa
        ? `${m.aStart.toFixed(2)} / ${m.abServ.toFixed(2)} / ${m.abEmerg.toFixed(2)} | <bdi dir="rtl">${m.activeMaxPax}/${m.cap} نفر</bdi>`
        : `${m.aStart.toFixed(2)} / ${m.abServ.toFixed(2)} / ${m.abEmerg.toFixed(2)} | ${m.activeMaxPax}/${m.cap}p`;
      const gb552 = m.gbReducedForce;
      const gb552Note = (strict && gb552)
        ? (isFa
          ? ` | کنترل <bdi dir="ltr">${gb552.clause}</bdi> (−15% نیرو): ${gb552.ok ? `توقف برقرار (<bdi dir="ltr">a_85 = ${gb552.serv.decel85.toFixed(2)} / ${gb552.emerg.decel85.toFixed(2)} m/s²</bdi>)` : `<strong>عدم توقف در 85% نیرو</strong> (<bdi dir="ltr">a_85 = ${gb552.serv.decel85.toFixed(2)} / ${gb552.emerg.decel85.toFixed(2)} m/s²</bdi>)`}`
          : ` | ${gb552.clause} (−15% force): ${gb552.ok ? `stops (a_85 = ${gb552.serv.decel85.toFixed(2)} / ${gb552.emerg.decel85.toFixed(2)} m/s²)` : `<strong>FAILS to stop at 85% force</strong> (a_85 = ${gb552.serv.decel85.toFixed(2)} / ${gb552.emerg.decel85.toFixed(2)} m/s²)`}`)
        : '';
      const emergRefNote = strict
        ? (isFa
          ? `سقف شروع عادی طبق <bdi dir="ltr">${m.clauses.aStartMax}</bdi>، سقف ترمز طبق <bdi dir="ltr">${m.clauses.abEmergMax}</bdi> و آزمون نوعی <bdi dir="ltr">${m.clauses.abEmergTsg}</bdi>${gb552Note}`
          : `Normal start ceiling per ${m.clauses.aStartMax}, braking cap per ${m.clauses.abEmergMax} &amp; type-test ${m.clauses.abEmergTsg}${gb552Note}`)
        : (isFa
          ? `حداقل‌های شروع و سرویس از <bdi dir="ltr">BS EN 12930 §7.2.2(a),(b)(1)</bdi>؛ سقف اضطراری <bdi dir="ltr">≤ ${m.abEmergMax.toFixed(2)} m/s²</bdi> از <bdi dir="ltr">${m.clauses.abEmergMax}</bdi> (در EN 12930 حد عددی نیست؛ EN 13223 در منابع موجود نیست)`
          : `Start/service minima per BS EN 12930 §7.2.2(a),(b)(1); emergency cap ≤ ${m.abEmergMax.toFixed(2)} m/s² adopted from ${m.clauses.abEmergMax} (EN 12930 sets no numeric cap; EN 13223 unavailable in project refs)`);
      desc = isFa
        ? `شروع <bdi dir="ltr">${m.aStart.toFixed(2)} [${subLimits.aStart}]</bdi> | سرویس <bdi dir="ltr">${m.abServ.toFixed(2)} [${subLimits.abServ}]</bdi> | اضطراری <bdi dir="ltr">${m.abEmerg.toFixed(2)} [${subLimits.abEmerg}]</bdi> | مسافر فعال <bdi dir="ltr">${m.activeMaxPax}/${m.cap}</bdi> — ${emergRefNote}`
        : `Start ${m.aStart.toFixed(2)} [${subLimits.aStart}] | Serv ${m.abServ.toFixed(2)} [${subLimits.abServ}] | Emerg ${m.abEmerg.toFixed(2)} [${subLimits.abEmerg}] | Active pax ${m.activeMaxPax}/${m.cap} — ${emergRefNote}`;
      chk.alerts.forEach(a => {
        if (a.kind === 'chk08Astart') {
          inlineAlerts.push({
            targetId: a.targetId, severity: a.severity,
            html: isFa
              ? `<bdi dir="ltr"><span class="sym"><i>a</i><sub>start</sub></span> = ${m.aStart.toFixed(2)} m/s²</bdi> — حد مجاز <bdi dir="ltr">${subLimits.aStart} m/s²</bdi> (<bdi dir="ltr">${clause}</bdi>)`
              : `<bdi dir="ltr"><span class="sym"><i>a</i><sub>start</sub></span> = ${m.aStart.toFixed(2)} m/s²</bdi> — limit <bdi dir="ltr">${subLimits.aStart} m/s²</bdi> (<bdi dir="ltr">${clause}</bdi>)`,
            text: isFa
              ? `a_start = ${m.aStart.toFixed(2)} m/s² — حد مجاز ${subLimits.aStart} m/s² (${clause})`
              : `a_start = ${m.aStart.toFixed(2)} m/s² — limit ${subLimits.aStart} m/s² (${clause})`
          });
        } else if (a.kind === 'chk08AbServ') {
          inlineAlerts.push({
            targetId: a.targetId, severity: a.severity,
            html: isFa
              ? `<bdi dir="ltr"><span class="sym"><i>a</i><sub>b,serv</sub></span> = ${m.abServ.toFixed(2)} m/s²</bdi> — حد مجاز <bdi dir="ltr">${subLimits.abServ} m/s²</bdi> (<bdi dir="ltr">${clause}</bdi>)`
              : `<bdi dir="ltr"><span class="sym"><i>a</i><sub>b,serv</sub></span> = ${m.abServ.toFixed(2)} m/s²</bdi> — limit <bdi dir="ltr">${subLimits.abServ} m/s²</bdi> (<bdi dir="ltr">${clause}</bdi>)`,
            text: isFa
              ? `a_b,serv = ${m.abServ.toFixed(2)} m/s² — حد مجاز ${subLimits.abServ} m/s² (${clause})`
              : `a_b,serv = ${m.abServ.toFixed(2)} m/s² — limit ${subLimits.abServ} m/s² (${clause})`
          });
        } else if (a.kind === 'chk08AbEmerg') {
          inlineAlerts.push({
            targetId: a.targetId, severity: a.severity,
            html: isFa
              ? `<bdi dir="ltr"><span class="sym"><i>a</i><sub>b,emg</sub></span> = ${m.abEmerg.toFixed(2)} m/s²</bdi> — سقف مجاز <bdi dir="ltr">${subLimits.abEmerg} m/s²</bdi> (<bdi dir="ltr">${clause}</bdi>)`
              : `<bdi dir="ltr"><span class="sym"><i>a</i><sub>b,emg</sub></span> = ${m.abEmerg.toFixed(2)} m/s²</bdi> — limit <bdi dir="ltr">${subLimits.abEmerg} m/s²</bdi> (<bdi dir="ltr">${clause}</bdi>)`,
            text: isFa
              ? `a_b,emg = ${m.abEmerg.toFixed(2)} m/s² — سقف مجاز ${subLimits.abEmerg} m/s² (${clause})`
              : `a_b,emg = ${m.abEmerg.toFixed(2)} m/s² — limit ${subLimits.abEmerg} m/s² (${clause})`
          });
        } else if (a.kind === 'chk08Gb552Serv' || a.kind === 'chk08Gb552Emerg') {
          const isServ = a.kind === 'chk08Gb552Serv';
          const ch = isServ ? m.gbReducedForce.serv : m.gbReducedForce.emerg;
          const lblFa = isServ ? 'ترمز سرویس' : 'ترمز ایمنی/اضطراری';
          const lblEn = isServ ? 'Service brake' : 'Safety/emergency brake';
          inlineAlerts.push({
            targetId: a.targetId, severity: a.severity,
            html: isFa
              ? `${lblFa} در کاهش 15% نیرو (<bdi dir="ltr">85% = ${ch.torque85BullKnm.toFixed(2)} kN·m ≤ M_stat</bdi>) قادر به توقف نیست (<bdi dir="ltr">${ch.clause}</bdi>)`
              : `${lblEn} cannot stop at −15% force (<bdi dir="ltr">85% = ${ch.torque85BullKnm.toFixed(2)} kN·m ≤ M_stat</bdi>) (<bdi dir="ltr">${ch.clause}</bdi>)`,
            text: isFa
              ? `${lblFa} در کاهش 15% نیرو (85% = ${ch.torque85BullKnm.toFixed(2)} kN·m <= M_stat) قادر به توقف نیست (${ch.clause})`
              : `${lblEn} cannot stop at -15% force (85% = ${ch.torque85BullKnm.toFixed(2)} kN·m <= M_stat) (${ch.clause})`
          });
        } else if (a.kind === 'chk08PaxUp' || a.kind === 'chk08PaxDown') {
          const isCar1 = a.kind === 'chk08PaxUp';
          const paxVal = isCar1 ? m.paxUp : m.paxDown;
          const carNum = isCar1 ? 1 : 2;
          inlineAlerts.push({
            ownerKey: a.ownerKey, severity: a.severity,
            html: isFa
              ? `مسافر واگن ${carNum} (<bdi dir="ltr">${paxVal}</bdi>) بیش از ظرفیت واگن (<bdi dir="rtl">${subLimits.cap}</bdi>: <bdi dir="ltr">${m.cap}</bdi>) (<bdi dir="ltr">${clause}</bdi>)`
              : `Car ${carNum} pax (<bdi dir="ltr">${paxVal}</bdi>) exceeds capacity (<bdi dir="ltr">${subLimits.cap}: ${m.cap}</bdi>) (<bdi dir="ltr">${clause}</bdi>)`,
            text: isFa
              ? `مسافر واگن ${carNum} (${paxVal}) بیش از ظرفیت واگن (${subLimits.cap}: ${m.cap}) (${clause})`
              : `Car ${carNum} pax (${paxVal}) exceeds capacity (${subLimits.cap}: ${m.cap}) (${clause})`
          });
        }
      });
    } else if (chk.id === 'CHK-09') {
      const req = m.requirements;
      const cl = m.clauses;
      limit = strict
        ? (isFa
          ? `بدون سقف استاندارد | دامنه مدل ≤ ${m.modelDomainMaxPct}% (${m.modelDomainMaxDeg}°) | > ${m.rigidBedPct}% بستر صلب | محرک کمکی GB §5.2.1`
          : `No std max | Model ≤ ${m.modelDomainMaxPct}% (${m.modelDomainMaxDeg}°) | > ${m.rigidBedPct}% solid | GB §5.2.1 aux`)
        : (isFa
          ? `بدون سقف استاندارد | دامنه مدل ≤ ${m.modelDomainMaxPct}% (${m.modelDomainMaxDeg}°) | > ${m.rigidBedPct}% بستر صلب | L > ${m.enRecoveryMaxL} m بازیابی`
          : `No std max | Model ≤ ${m.modelDomainMaxPct}% (${m.modelDomainMaxDeg}°) | > ${m.rigidBedPct}% solid | L > ${m.enRecoveryMaxL} m recov.`);
      name = isFa ? 'هندسه مسیر، دامنه مدل شیب و الزامات بستر/محرک کمکی (<span class="sym"><i>g</i><sub>%</sub>, <i>α</i></span>)' : 'Track Geometry, Gradient Model Domain & Bed/Drive Requirements (<span class="sym"><i>g</i><sub>%</sub>, <i>α</i></span>)';
      actual = `${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°)`;

      const parts = [];
      if (m.exceedsModelDomain) {
        parts.push(isFa
          ? `محدودیت مدل (نه FAIL استاندارد): شیب <bdi dir="ltr">${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°)</bdi> خارج از دامنه معتبر مدل تک‌بعدی شیب ثابت (<bdi dir="ltr">≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°</bdi>) است؛ استاندارد EN/GB سقف ممنوعیت شیب برای فونیکولار وضع نکرده است`
          : `Model Limitation (NOT a standards FAIL): grade ${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°) exceeds the 1D constant-gradient model validity domain (≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°); EN/GB standards set no maximum gradient prohibition for funiculars`);
      } else {
        parts.push(isFa
          ? `شیب <bdi dir="ltr">${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°)</bdi> درون دامنه معتبر مدل (<bdi dir="ltr">≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°</bdi>)`
          : `Track grade ${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°) within 1D model validity domain (≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°)`);
      }

      if (req.rigidBedRequired) {
        parts.push(isFa
          ? `بستر صلب الزامی (<bdi dir="ltr">> ${m.rigidBedPct}%</bdi> طبق <bdi dir="ltr">${strict ? `${cl.enRigid} & ${cl.gbRigid}` : cl.enRigid}</bdi>)`
          : `Solid/rigid track mandatory (> ${m.rigidBedPct}% per ${strict ? `${cl.enRigid} &amp; ${cl.gbRigid}` : cl.enRigid})`);
      } else if (req.gbBallastExcludedBySpeedOrEqual30) {
        parts.push(isFa
          ? `در EN بستر بالاستی مجاز (<bdi dir="ltr">≤ ${m.rigidBedPct}%</bdi>، <bdi dir="ltr">${cl.enRigid}</bdi>)، اما شرط بالاست <bdi dir="ltr">${cl.gbRigid}</bdi> (<bdi dir="ltr">< ${m.rigidBedPct}%</bdi> و <bdi dir="ltr">v < ${m.gbBallastMaxV.toFixed(0)} m/s</bdi>) برقرار نیست`
          : `EN permits ballast (≤ ${m.rigidBedPct}%, ${cl.enRigid}), but ${cl.gbRigid} crushed-stone ballast condition (< ${m.rigidBedPct}% &amp; v < ${m.gbBallastMaxV.toFixed(0)} m/s) is not met`);
      } else {
        parts.push(isFa
          ? `بستر بالاستی مجاز (${strict ? `<bdi dir="ltr">< ${m.rigidBedPct}%</bdi> و <bdi dir="ltr">v < ${m.gbBallastMaxV.toFixed(0)} m/s</bdi>، <bdi dir="ltr">${cl.enRigid} & ${cl.gbRigid}</bdi>` : `<bdi dir="ltr">≤ ${m.rigidBedPct}%</bdi>، <bdi dir="ltr">${cl.enRigid}</bdi>`})`
          : `Ballast track permitted (${strict ? `< ${m.rigidBedPct}% &amp; v < ${m.gbBallastMaxV.toFixed(0)} m/s, ${cl.enRigid} &amp; ${cl.gbRigid}` : `≤ ${m.rigidBedPct}%, ${cl.enRigid}`})`);
      }

      if (req.enRecoveryMandatory) {
        parts.push(isFa
          ? `محرک بازیابی الزامی (<bdi dir="ltr">L = ${m.L} m > ${m.enRecoveryMaxL} m</bdi>، <bdi dir="ltr">${cl.enRecovery}</bdi>)`
          : `Recovery drive mandatory (L = ${m.L} m > ${m.enRecoveryMaxL} m, ${cl.enRecovery})`);
      } else {
        parts.push(isFa
          ? `حذف محرک بازیابی فقط مشروط به بازیابی ثقلی یا تخلیه خط <bdi dir="ltr">§13.2</bdi> (<bdi dir="ltr">L = ${m.L} m ≤ ${m.enRecoveryMaxL} m</bdi>، <bdi dir="ltr">${cl.enRecovery}</bdi>)`
          : `Recovery drive omission conditional on gravity recovery or §13.2 evacuation (L = ${m.L} m ≤ ${m.enRecoveryMaxL} m, ${cl.enRecovery})`);
      }

      if (req.gbAuxActiveInMode) {
        if (req.gbAuxRequired) {
          const trigMap = {
            grade: isFa ? `شیب ≥ ${m.gbAuxMinGrade}%` : `grade ≥ ${m.gbAuxMinGrade}%`,
            H: isFa ? `H = ${m.H} m ≥ ${m.gbAuxMinH} m` : `H = ${m.H} m ≥ ${m.gbAuxMinH} m`,
            L: isFa ? `L = ${m.L} m > ${m.gbAuxMaxL} m` : `L = ${m.L} m > ${m.gbAuxMaxL} m`,
            linePax: isFa ? `ظرفیت خط 2n = ${m.linePax} ≥ ${m.gbAuxMinLinePax}` : `line load 2n = ${m.linePax} ≥ ${m.gbAuxMinLinePax}`
          };
          const trigTxt = req.gbAuxTriggers.map(k => trigMap[k]).join(isFa ? '، ' : ', ');
          parts.push(isFa
            ? `محرک کمکی/اضطراری و تغذیه دوگانه الزامی (<bdi dir="ltr">${cl.gbAux} & ${cl.gbDualPower}</bdi>: ${trigTxt}؛ شرط تونل >500/200 m مدل نشده)`
            : `Auxiliary/emergency drive &amp; dual power mandatory (${cl.gbAux} &amp; ${cl.gbDualPower}: ${trigTxt}; tunnel >500/200 m not modeled)`);
        } else {
          parts.push(isFa
            ? `هیچ‌یک از شروط مدل‌شده <bdi dir="ltr">${cl.gbAux}</bdi> (<bdi dir="ltr">g ≥ ${m.gbAuxMinGrade}%</bdi>، <bdi dir="ltr">H ≥ ${m.gbAuxMinH} m</bdi>، <bdi dir="ltr">L > ${m.gbAuxMaxL} m</bdi>، <bdi dir="ltr">2n ≥ ${m.gbAuxMinLinePax}</bdi>) فعال نیست (شرط تونل >500/200 m جداگانه بررسی شود)`
            : `No modeled ${cl.gbAux} aux-drive trigger active (grade ≥ ${m.gbAuxMinGrade}%, H ≥ ${m.gbAuxMinH} m, L > ${m.gbAuxMaxL} m, 2n ≥ ${m.gbAuxMinLinePax}; verify tunnel >500/200 m separately)`);
        }
      }

      desc = parts.join(' · ') + (isFa ? ` — مرجع: ${formatLimitHtml(limit, isFa)}` : ` — Basis: ${limit}`);
      chk.alerts.forEach(a => {
        inlineAlerts.push({
          ownerKey: a.ownerKey, severity: a.severity,
          html: isFa
            ? `محدودیت مدل: شیب <bdi dir="ltr">${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°)</bdi> خارج از دامنه مدل (<bdi dir="ltr">≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°</bdi>) — ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`
            : `Model Limitation: slope <bdi dir="ltr">${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°)</bdi> outside model domain (<bdi dir="ltr">≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°</bdi>) — ${formatLimitHtml(limit, isFa)} <bdi dir="ltr">(${clause})</bdi>`,
          text: isFa
            ? `محدودیت مدل: شیب ${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°) خارج از دامنه مدل (≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°) — ${limit} (${clause})`
            : `Model Limitation: slope ${m.gradePct.toFixed(1)}% (${m.alphaDeg.toFixed(1)}°) outside model domain (≤ ${m.modelDomainMaxPct}% / ${m.modelDomainMaxDeg}°) — ${limit} (${clause})`
        });
      });
    } else if (chk.id === 'CHK-10') {
      name = isFa ? 'محدوده استاندارد الکتروموتور (<span class="sym"><i>P</i><sub>IEC</sub></span>)' : 'Standard IEC Motor Frame Range (<span class="sym"><i>P</i><sub>IEC</sub></span>)';
      actual = m.motorOutOfRange ? `> ${m.maxIEC} kW (${m.reqIEC.toFixed(1)} kW)` : `IEC ${m.motorIEC} kW`;
      limit = `≤ ${m.maxIEC} kW (IEC 60034-1)`;
      desc = (isFa
        ? (m.motorOutOfRange
          ? `توان مورد نیاز <bdi dir="ltr">${m.reqIEC.toFixed(1)} kW</bdi> خارج از کاتالوگ استاندارد تک‌موتور (<bdi dir="ltr">≤ ${m.maxIEC} kW</bdi>) — نیاز به محرکه دوگانه یا سفارشی`
          : `توان مبنا <bdi dir="ltr">${m.reqIEC.toFixed(1)} kW</bdi> → موتور استاندارد انتخابی <bdi dir="ltr">IEC ${m.motorIEC} kW</bdi>`)
        : (m.motorOutOfRange
          ? `Required power ${m.reqIEC.toFixed(1)} kW exceeds single-motor IEC catalog (≤ ${m.maxIEC} kW) — custom/twin drive required`
          : `Required rating ${m.reqIEC.toFixed(1)} kW → selected IEC ${m.motorIEC} kW`)) + comboBadgeTxt;
    } else if (chk.id === 'CHK-11') {
      name = isFa
        ? 'پایداری واگن در برابر واژگونی باد جانبی (<span class="sym"><i>S</i><sub>ot</sub> = <i>M</i><sub>rest</sub> / <i>M</i><sub>ot</sub></span>)'
        : 'Lateral Wind Overturning Stability (<span class="sym"><i>S</i><sub>ot</sub> = <i>M</i><sub>rest</sub> / <i>M</i><sub>ot</sub></span>)';
      actual = Number.isFinite(m.Sot) ? m.Sot.toFixed(2) : '∞';
      limit = `≥ ${m.otSfMin.toFixed(2)} (EN & GB)`;
      desc = (isFa
        ? `<bdi dir="ltr"><span class="sym"><i>M</i><sub>rest</sub></span> = ${m.MrestKnm.toFixed(2)} kN·m</bdi> (واگن خالی، بدون مسافر/برف) / <bdi dir="ltr"><span class="sym"><i>M</i><sub>ot</sub></span> = ${m.MotKnm.toFixed(2)} kN·m</bdi> (<bdi dir="ltr"><span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${m.FwKn.toFixed(2)} kN, <span class="sym"><i>c</i><sub>f</sub></span> = ${m.cf.toFixed(1)}</bdi> طبق ${m.cfSrc}) — فرض هندسی طراح: <bdi dir="ltr"><span class="sym"><i>b</i><sub>g</sub></span> = ${m.trackGauge.toFixed(3)} m, <span class="sym"><i>h</i><sub>w</sub></span> = ${m.windHeight.toFixed(2)} m</bdi>`
        : `M_rest = ${m.MrestKnm.toFixed(2)} kN·m (empty car, excl. pax/snow) / M_ot = ${m.MotKnm.toFixed(2)} kN·m (F_w,⊥ = ${m.FwKn.toFixed(2)} kN, c_f = ${m.cf.toFixed(1)} per ${m.cfSrc}) — designer assumptions: b_g = ${m.trackGauge.toFixed(3)} m, h_w = ${m.windHeight.toFixed(2)} m`) + comboBadgeTxt;
    }

    if (govLoadTxt) desc += govLoadTxt;

    return {
      id: chk.id, status: chk.status, name, actual, limit, subLimits, util: chk.util, desc, clause, inlineAlerts,
      loadDependent: !!chk.loadDependent,
      governingCase,
      governingCaseLabel
    };
  }

  function evaluateValidation(s, r, lang) {
    const useLang = resolveLang(lang);
    return evaluateChecksModel(s, r).map(c => formatCheckForView(c, useLang));
  }

  function formatCustomPaxForView(res, lang) {
    const isFa = lang === 'fa';
    let reason = null;
    if (!res.valid) {
      if (res.reasonCode === 'empty' || res.reasonCode === 'nonNumeric') {
        reason = isFa ? 'ورودی خالی یا غیرعددی' : 'Empty or non-numeric input';
      } else if (res.reasonCode === 'nonInteger') {
        reason = isFa ? 'عدد صحیح نامنفی الزامی است' : 'Non-negative integer required';
      } else if (res.reasonCode === 'exceedsCap') {
        reason = isFa ? `خارج از ظرفیت فعلی (≤ ${res.cap})` : `Exceeds current capacity (≤ ${res.cap})`;
      }
    }
    return Object.assign({}, res, { reason });
  }

  function evaluateCustomPaxValidity(customPax, cap, lang) {
    const useLang = resolveLang(lang);
    return formatCustomPaxForView(evaluateCustomPaxModel(customPax, cap), useLang);
  }

  function computeAllLoadScenarios(s, customPax, lang) {
    const useLang = resolveLang(lang);
    const raw = computeAllLoadScenariosModel(s, customPax);
    const fmtSc = sc => {
      if (!sc.valid) return formatCustomPaxForView(sc, useLang);
      return Object.assign({}, sc, {
        reason: null,
        checks: sc.checks.map(c => formatCheckForView(c, useLang))
      });
    };
    const designEnvelope = Object.assign({}, raw.designEnvelope, {
      checks: raw.designEnvelope.checks.map(c => formatCheckForView(c, useLang))
    });
    return {
      activeKey: raw.activeKey,
      scenarios: {
        asym: fmtSc(raw.scenarios.asym),
        sym: fmtSc(raw.scenarios.sym),
        custom: fmtSc(raw.scenarios.custom)
      },
      designEnvelope,
      envelope: raw.envelope
    };
  }

  function formatValidationIssue(issue, lang) {
    const isFa = lang === 'fa';
    const lblOf = key => {
      const pair = FIELD_LABELS[key];
      return pair ? (isFa ? pair.fa : pair.en) : String(key || '');
    };
    const sep = isFa ? '، ' : ', ';
    switch (issue.code) {
      case 'malformed':
        return { text: I18N[lang] ? I18N[lang].invalidJsonErr : 'Invalid JSON configuration file.' };
      case 'invalidSelect':
        return {
          text: isFa
            ? `${lblOf(issue.fieldKey)}: گزینه نامعتبر (مقادیر مجاز: ${issue.allowed.join(sep)})`
            : `${lblOf(issue.fieldKey)}: invalid option (allowed: ${issue.allowed.join(sep)})`
        };
      case 'invalidSelectVal':
        return {
          text: isFa
            ? `${lblOf(issue.fieldKey)}: گزینه نامعتبر (${issue.rawVal}) — مجاز: ${issue.allowed.join(sep)}`
            : `${lblOf(issue.fieldKey)}: invalid option (${issue.rawVal}) — allowed: ${issue.allowed.join(sep)}`
        };
      case 'emptyOrInvalid':
        return { text: isFa ? `${lblOf(issue.fieldKey)}: خالی یا نامعتبر` : `${lblOf(issue.fieldKey)}: empty or invalid` };
      case 'missingRequired':
        return { text: isFa ? `${lblOf(issue.fieldKey)}: فیلد الزامی موجود نیست` : `${lblOf(issue.fieldKey)}: missing required field` };
      case 'notFiniteNumber':
        return { text: isFa ? `${lblOf(issue.fieldKey)}: باید عدد معتبر باشد` : `${lblOf(issue.fieldKey)}: must be a finite number` };
      case 'negative':
        return { text: isFa ? `${lblOf(issue.fieldKey)}: مقدار منفی مجاز نیست` : `${lblOf(issue.fieldKey)}: negative value not allowed` };
      case 'outOfRange':
        return {
          text: isFa
            ? `${lblOf(issue.fieldKey)}: باید در بازه [${issue.min} تا ${issue.max}] باشد`
            : `${lblOf(issue.fieldKey)}: must be within [${issue.min}, ${issue.max}]`
        };
      case 'notInteger':
        return { text: isFa ? `${lblOf(issue.fieldKey)}: باید عدد صحیح باشد` : `${lblOf(issue.fieldKey)}: must be an integer` };
      case 'paxOutOfRange':
        return {
          text: isFa
            ? `${lblOf(issue.fieldKey)}: باید عدد صحیح در بازه [${issue.min} تا ${issue.max}] باشد`
            : `${lblOf(issue.fieldKey)}: must be an integer within [${issue.min}, ${issue.max}]`
        };
      case 'htmlValidity':
        return {
          text: isFa
            ? `${lblOf(issue.fieldKey)}: با گام یا بازه مجاز فیلد هم‌خوانی ندارد`
            : `${lblOf(issue.fieldKey)}: does not match allowed field step or range`
        };
      case 'geomHgeL':
        return {
          text: isFa
            ? `خطای هندسی: اختلاف ارتفاع (H = ${issue.H} m) نمی‌تواند بزرگ‌تر یا مساوی طول مایل خط (L = ${issue.L} m) باشد`
            : `Geometry Error: Elevation rise (H = ${issue.H} m) must be strictly less than inclined length (L = ${issue.L} m)`
        };
      case 'alphaOutOfRange':
        return {
          text: isFa
            ? `زاویه شیب (α): باید در بازه [${issue.min} تا ${issue.max}] درجه باشد`
            : `Slope angle (α): must be within [${issue.min}, ${issue.max}] deg`
        };
      case 'alphaStep':
        return {
          text: isFa
            ? `زاویه شیب (α): حداکثر دقت مجاز ${issue.step} درجه است`
            : `Slope angle (α): step precision is ${issue.step} deg`
        };
      case 'paxExceedsCap': {
        const text = isFa
          ? `مسافر واگن ${issue.carNum} (${issue.pax}) نمی‌تواند بیش از ظرفیت واگن (${issue.cap}) باشد`
          : `Car ${issue.carNum} passengers (${issue.pax}) cannot exceed carriage capacity (${issue.cap})`;
        if (!issue.inline) return { text };
        const html = isFa
          ? `مسافر واگن ${issue.carNum} (<bdi dir="ltr">${issue.pax}</bdi>) بیش از ظرفیت واگن (<bdi dir="ltr">≤ ${issue.cap}</bdi>) است`
          : `Car ${issue.carNum} passengers (<bdi dir="ltr">${issue.pax}</bdi>) exceed carriage capacity (<bdi dir="ltr">≤ ${issue.cap}</bdi>)`;
        return { text, inline: { fieldId: issue.fieldId, severity: 'fail', html, text } };
      }
      case 'unknownRootField':
        return { text: isFa ? `فیلد ناشناخته در ریشه JSON: ${issue.key}` : `Unknown root field: ${issue.key}` };
      case 'unknownField':
        return { text: isFa ? `فیلد ناشناخته: ${issue.key}` : `Unknown field: ${issue.key}` };
      case 'invalidPreset':
        return { text: isFa ? `فیلد preset نامعتبر است (${issue.rawVal})` : `Invalid preset value (${issue.rawVal})` };
      case 'invalidRopeCore':
        return { text: isFa ? `نوع مغزی کابل (ropeCore): گزینه نامعتبر (${issue.rawVal})` : `Rope Core (ropeCore): invalid option (${issue.rawVal})` };
      case 'invalidRopeCatalog':
        return { text: isFa ? `فیلد ropeCatalog نامعتبر است (${issue.rawVal})` : `Invalid ropeCatalog value (${issue.rawVal})` };
      case 'invalidTimestamp':
        return { text: isFa ? 'فیلد timestamp باید رشته باشد' : 'timestamp must be a string' };
      case 'invalidBoolean':
        return { text: isFa ? `فیلد ${issue.key}: باید مقدار بولی (true/false) باشد` : `${issue.key}: must be a boolean (true/false)` };
      default:
        return { text: String(issue.code || 'Validation error') };
    }
  }

  function formatEnvDossierSummary(s, r, lang) {
    const isFa = lang === 'fa';
    const strict = s.stdMode === 'EN_GB';
    const cfClause = strict ? 'GB 19402 Table 2' : 'BS EN 13796-1 §6.2.3(b)(1)';
    const comboLabel = cid => {
      if (r.envCombos && r.envCombos.active && cid !== 'BASE') {
        const cm = cid === r.envCombos.combo1.id ? r.envCombos.combo1 : r.envCombos.combo2;
        const num = cid === r.envCombos.combo1.id ? '1' : '2';
        return isFa
          ? `ترکیب ${num} — ${cm.clause} (${cm.windPct}% باد + ${cm.icePct}% یخ)`
          : `Combo ${num} — ${cm.clause} (${cm.windPct}% Wind + ${cm.icePct}% Ice)`;
      }
      return isFa ? 'حالت پایه بدون یخ (100% باد)' : 'Baseline without ice (100% Wind)';
    };

    const otMinTxt = ENV_STD.OT_SF_MIN.toFixed(2);
    const snowFormulaTxt = `${ENV_STD.SNOW_DEPTH_M} m × ${ENV_STD.SNOW_UNIT_WT_KN_M3} kN/m³ = ${ENV_STD.SNOW_PRESSURE_KN_M2.toFixed(2)} kN/m²`;
    const activeSummary = isFa
      ? `<strong>1. خلاصه بارهای محیطی فعال و پایداری واژگونی:</strong> فشار باد کارکرد <bdi class="mono">q_w = ${s.windQ.toFixed(2)} kN/m²</bdi>، ضریب شکل <bdi class="mono">c_f = ${r.cf.toFixed(1)}</bdi> (<bdi class="mono">${cfClause}</bdi>)، نیروی باد عرضی عمود بر محور ریل <bdi class="mono">F_w,⊥ = ${r.FwKn.toFixed(2)} kN</bdi> (<bdi class="mono">BS EN 13107 §7.3.3.7</bdi>) و ضریب ایمنی واژگونی <bdi class="mono">S_ot = ${r.Sot.toFixed(2)} (≥ ${otMinTxt})</bdi> با <bdi class="mono">M_rest = ${r.MrestKnm.toFixed(2)} kN·m</bdi> (واگن خالی) و <bdi class="mono">M_ot = ${r.MotKnm.toFixed(2)} kN·m</bdi> (فرض‌های هندسی طراح: <bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>، <bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>).`
        + (r.iceEnabled
          ? ` <strong>بار یخ کابل فعال:</strong> <bdi class="mono">w_ice = ${r.wIceNm.toFixed(2)} N/m (q_ice = ${r.qIceKgM.toFixed(2)} kg/m)</bdi> مطابق <bdi class="mono">${ENV_STD.ICE_LOAD_CLAUSE}</bdi> با ارزیابی جداگانه هر دو ترکیب <bdi class="mono">${ENV_STD.ICE_COMBO_CLAUSE}</bdi> (بدون ترکیب مصنوعی 100%+100%): حاکم واژگونی = <strong>${comboLabel(r.envCombos.governing.wind)}</strong> | حاکم کشش/موتور/ترمز = <strong>${comboLabel(r.envCombos.governing.tension)}</strong> / <strong>${comboLabel(r.envCombos.governing.motor)}</strong>.`
          : '')
        + (r.snowEnabled
          ? ` <strong>بار برف سقف واگن فعال:</strong> <bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi> با فشار <bdi class="mono">${snowFormulaTxt}</bdi> (<bdi class="mono">GB 19402 §3.6.8.3</bdi>) ← جرم افزوده <bdi class="mono">m_snow = ${r.mSnow.toFixed(1)} kg</bdi> بر هر واگن (بدون اثر پایدارکننده در <bdi class="mono">M_rest</bdi>). <em>یادداشت EN 13796-1 §6.2.16(a)(2):</em> کلید برف سقف صرفاً افزایش جرم را مدل می‌کند و افزایش خودکار سطح بادگیر (<bdi class="mono">A_ref</bdi>) لحاظ نشده است؛ در صورت نیاز مستقیماً در <bdi class="mono">A_ref</bdi> وارد شود.`
          : '')
      : `<strong>1. Active Environmental Loads & Overturning Stability:</strong> Operating wind pressure <bdi class="mono">q_w = ${s.windQ.toFixed(2)} kN/m²</bdi>, shape factor <bdi class="mono">c_f = ${r.cf.toFixed(1)}</bdi> (${cfClause}), lateral wind perpendicular to rail <bdi class="mono">F_w,⊥ = ${r.FwKn.toFixed(2)} kN</bdi> (BS EN 13107 §7.3.3.7), and overturning safety factor <bdi class="mono">S_ot = ${r.Sot.toFixed(2)} (≥ ${otMinTxt})</bdi> with <bdi class="mono">M_rest = ${r.MrestKnm.toFixed(2)} kN·m</bdi> (empty car) and <bdi class="mono">M_ot = ${r.MotKnm.toFixed(2)} kN·m</bdi> (designer assumptions: <bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>, <bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>).`
        + (r.iceEnabled
          ? ` <strong>Rope Ice Active:</strong> <bdi class="mono">w_ice = ${r.wIceNm.toFixed(2)} N/m (q_ice = ${r.qIceKgM.toFixed(2)} kg/m)</bdi> per ${ENV_STD.ICE_LOAD_CLAUSE} with separate evaluation of both ${ENV_STD.ICE_COMBO_CLAUSE} combinations (no artificial 100%+100%): Overturning governing = <strong>${comboLabel(r.envCombos.governing.wind)}</strong> | Tension/Drive/Brake governing = <strong>${comboLabel(r.envCombos.governing.tension)}</strong> / <strong>${comboLabel(r.envCombos.governing.motor)}</strong>.`
          : '')
        + (r.snowEnabled
          ? ` <strong>Carriage Roof Snow Active:</strong> <bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi> at <bdi class="mono">${snowFormulaTxt}</bdi> (GB 19402 §3.6.8.3) → added mass <bdi class="mono">m_snow = ${r.mSnow.toFixed(1)} kg</bdi> per carriage (excluded from stabilizing <bdi class="mono">M_rest</bdi>). <em>Note (EN 13796-1 §6.2.16(a)(2)):</em> Roof snow models mass addition only and does NOT auto-enlarge wind area <bdi class="mono">A_ref</bdi>; add directly to <bdi class="mono">A_ref</bdi> if required.`
          : '');

    let omissionNote = null;
    if (!r.iceEnabled || !r.snowEnabled) {
      const missingFa = [!r.iceEnabled ? 'بار یخ روی کابل (EN 12930 §6.5.5.2)' : '', !r.snowEnabled ? 'بار برف سقف واگن (EN 13796-1 §6.2.16(b))' : ''].filter(Boolean).join(' و ');
      const missingEn = [!r.iceEnabled ? 'rope ice curtain (BS EN 12930 §6.5.5.2)' : '', !r.snowEnabled ? 'carriage roof snow load (BS EN 13796-1 §6.2.16(b))' : ''].filter(Boolean).join(' and ');
      omissionNote = isFa
        ? `<strong>2. یادداشت الزامی عدم لحاظ یخ/برف (<bdi class="mono">BS EN 13796-1 §6.2.16(b)</bdi> / <bdi class="mono">BS EN 12930 §6.5.5.2</bdi>):</strong> در این محاسبه ${missingFa} لحاظ نشده است. در صورت احتمال بهره‌برداری در شرایط برفی یا یخبندان، این عدم لحاظ باید صریحاً در دستورالعمل بهره‌برداری و روش‌اجرایی یخ‌زدایی و برف‌روبی قید شود.`
        : `<strong>2. Mandatory Omission Notice (BS EN 13796-1 §6.2.16(b) / BS EN 12930 §6.5.5.2):</strong> ${missingEn} are not included in this calculation. If operation in snowy or icing conditions is possible, this omission must be explicitly stated in the operating manual along with de-icing and snow-removal procedures.`;
    }

    const tbSens = r.trackBrake && r.trackBrake.enSensitivity;
    const tbWarnMarginTxt = r.trackBrake ? r.trackBrake.warnMargin.toFixed(2) : '';
    const tbNoteFa = tbSens
      ? ` <strong>تصمیم طراحی پروژه برای آستانه ترمز ریلی (<bdi class="mono">CHK-06</bdi>):</strong> کشش در محل اتصال کابل به هر دو واگن/شاسی (<bdi class="mono">T_min,car = ${r.TminCar.toFixed(1)} kN</bdi>) سنجیده می‌شود. از آنجا که <bdi class="mono">BS EN 13796-1 §10.1(a)</bdi> فرمول جبری صریح درج نکرده، فرمول‌بندی <bdi class="mono">${tbSens.selectedFormula} = ${tbSens.selectedValue.toFixed(1)} kN</bdi> همراه با حاشیه هشدار <bdi class="mono">${tbWarnMarginTxt}×</bdi> به‌عنوان تصمیم طراحی پروژه لحاظ شده است (حساسیت تفسیر جایگزین جرم واگن خالی: <bdi class="mono">${tbSens.altCarFormula} = ${tbSens.altCarValue.toFixed(1)} kN → ${tbSens.altCarStatus.toUpperCase()}</bdi>${tbSens.verdictDiffers ? ' — نتیجه متفاوت است' : ''}).`
      : '';
    const tbNoteEn = tbSens
      ? ` <strong>Project Design Decision for Track-Brake Threshold (<bdi class="mono">CHK-06</bdi>):</strong> Haul-rope tension is checked at both carrier trucks/running gears (<bdi class="mono">T_min,car = ${r.TminCar.toFixed(1)} kN</bdi>). Because <bdi class="mono">BS EN 13796-1 §10.1(a)</bdi> specifies the altitude-difference criterion in prose without an algebraic formula, <bdi class="mono">${tbSens.selectedFormula} = ${tbSens.selectedValue.toFixed(1)} kN</bdi> and the <bdi class="mono">${tbWarnMarginTxt}×</bdi> warning margin are explicitly labeled as project design decisions (sensitivity to alternative empty-car interpretation: <bdi class="mono">${tbSens.altCarFormula} = ${tbSens.altCarValue.toFixed(1)} kN → ${tbSens.altCarStatus.toUpperCase()}</bdi>${tbSens.verdictDiffers ? ' — verdict differs' : ''}).`
      : '';

    const gbStartNoteFa = (r.gbStartInertia && r.gbStartInertia.active)
      ? ` <strong>قید اینرسی شروع GB (<bdi class="mono">${r.gbStartInertia.clause}</bdi>):</strong> در حالت <bdi class="mono">EN + GB 19402</bdi> ضریب <bdi class="mono">${r.gbStartInertia.factor.toFixed(1)}×</bdi> با حداقل شتاب <bdi class="mono">${r.gbStartInertia.minAccel.toFixed(2)} m/s²</bdi> (<bdi class="mono">a_start,eff = ${r.gbStartInertia.aStartInertial.toFixed(2)} m/s²</bdi>) روی نیروی اینرسی راه‌اندازی اعمال می‌شود.`
      : '';
    const gbStartNoteEn = (r.gbStartInertia && r.gbStartInertia.active)
      ? ` <strong>GB Starting Inertia Rule (<bdi class="mono">${r.gbStartInertia.clause}</bdi>):</strong> In <bdi class="mono">EN + GB 19402</bdi> mode, the <bdi class="mono">${r.gbStartInertia.factor.toFixed(1)}×</bdi> full-load starting inertia factor with minimum <bdi class="mono">${r.gbStartInertia.minAccel.toFixed(2)} m/s²</bdi> (<bdi class="mono">a_start,eff = ${r.gbStartInertia.aStartInertial.toFixed(2)} m/s²</bdi>) is applied to starting inertial forces.`
      : '';
    const spliceNoteFa = r.isSplicedRope
      ? ` <strong>سقف ایمنی کابل اسپلایس‌شده (<bdi class="mono">CHK-03</bdi>):</strong> در حلقه بسته (کابل دارای اسپلایس طولانی)، ضریب ایمنی استاتیکی <bdi class="mono">S_t,stat = ${r.sfCableStat.toFixed(2)}</bdi> (<bdi class="mono">T_max,stat = ${r.TmaxStat.toFixed(2)} kN</bdi> بدون اثر دینامیکی) مطابق <bdi class="mono">BS EN 12930 §7.5.2(d)</bdi> و <bdi class="mono">BS EN 12927 Table 5</bdi> باید کوچکتر یا مساوی سقف مجاز باشد (عبور از آن <bdi class="mono">FAIL</bdi> است).`
      : ` <strong>کابل حلقه باز بدون اسپلایس (<bdi class="mono">CHK-03</bdi>):</strong> در حلقه باز، کابل سرکابل‌دار و بدون اسپلایس طولانی است و سقف استاتیکی کابل اسپلایس‌شده اعمال نمی‌شود.`;
    const spliceNoteEn = r.isSplicedRope
      ? ` <strong>Spliced-Rope Static Ceiling (<bdi class="mono">CHK-03</bdi>):</strong> In Closed Loop (long-spliced haul rope), static tensile safety <bdi class="mono">S_t,stat = ${r.sfCableStat.toFixed(2)}</bdi> (<bdi class="mono">T_max,stat = ${r.TmaxStat.toFixed(2)} kN</bdi>, excluding dynamic effects) is enforced as a mandatory failure ceiling per <bdi class="mono">BS EN 12930 §7.5.2(d)</bdi> and <bdi class="mono">BS EN 12927 Table 5</bdi>.`
      : ` <strong>Open-Loop Unspliced Rope (<bdi class="mono">CHK-03</bdi>):</strong> In Open Loop, the haul rope is end-fixed without a long splice, so the spliced-rope static ceiling does not apply.`;

    const accelSlopeNoteFa = ` <strong>مبنای سقف ترمز اضطراری و دامنه مدل شیب (<bdi class="mono">CHK-08 / CHK-09</bdi>):</strong> در <bdi class="mono">BS EN 12930 §7.2.2</bdi> سقف عددی برای شتاب ترمز اضطراری درج نشده و <bdi class="mono">BS EN 12929-1 §10.2.4</bdi> به <bdi class="mono">EN 13223</bdi> ارجاع می‌دهد (در منابع پروژه موجود نیست)؛ بنابراین سقف <bdi class="mono">≤ ${DESIGN_STD.ACCEL.EMERG_MAX.toFixed(2)} m/s²</bdi> در حالت EN به‌عنوان فرض طراحی برگرفته از <bdi class="mono">GB 19402 §5.5.3</bdi> لحاظ شده است و در حالت <bdi class="mono">EN + GB 19402</bdi> علاوه بر آن سقف شروع عادی <bdi class="mono">a_start ≤ ${DESIGN_STD.ACCEL.START_GB_MAX.toFixed(2)} m/s²</bdi> (<bdi class="mono">GB 19402 §3.1.5</bdi>) و هشدار آزمون نوعی <bdi class="mono">TSG S7005 ≤ ${DESIGN_STD.ACCEL.EMERG_TSG_WARN.toFixed(2)} m/s²</bdi> اعمال می‌شود. استانداردهای EN/GB هیچ سقف ممنوعیت شیبی برای فونیکولار ندارند؛ آستانه <bdi class="mono">${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_PCT}% (${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_DEG}°)</bdi> صرفاً <strong>محدودیت مدل</strong> تک‌بعدی (هشدار) است، نه FAIL استاندارد.`;
    const accelSlopeNoteEn = ` <strong>Emergency Braking Cap Attribution &amp; Gradient Model Domain (<bdi class="mono">CHK-08 / CHK-09</bdi>):</strong> <bdi class="mono">BS EN 12930 §7.2.2</bdi> defines no numeric emergency braking ceiling (<bdi class="mono">BS EN 12929-1 §10.2.4</bdi> defers to <bdi class="mono">EN 13223</bdi>, unavailable in project references); therefore the <bdi class="mono">≤ ${DESIGN_STD.ACCEL.EMERG_MAX.toFixed(2)} m/s²</bdi> ceiling in EN mode is explicitly adopted from <bdi class="mono">GB 19402 §5.5.3</bdi> as a design cap, while <bdi class="mono">EN + GB 19402</bdi> also enforces <bdi class="mono">a_start ≤ ${DESIGN_STD.ACCEL.START_GB_MAX.toFixed(2)} m/s²</bdi> (<bdi class="mono">GB 19402 §3.1.5</bdi>) and <bdi class="mono">TSG S7005 ≤ ${DESIGN_STD.ACCEL.EMERG_TSG_WARN.toFixed(2)} m/s²</bdi> type-test warning. Neither EN nor GB sets a maximum funicular gradient prohibition; <bdi class="mono">${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_PCT}% (${DESIGN_STD.SLOPE_GRADE_PCT.MODEL_DOMAIN_MAX_DEG}°)</bdi> is an explicit 1D <strong>Model Limitation</strong> warning, NOT a standards FAIL.`;

    const br = r.braking;
    const brNoteFa = br
      ? ` <strong>مدل ترمز ایستگاه، جهت بازده گیربکس و محل نصب ترمز ایمنی:</strong> گشتاور اعمال‌شده/کنترل‌شده روی فلکه محرک (<bdi class="mono">T_apply = M_stat + M_dyn</bdi>: سرویس <bdi class="mono">${r.TbrakeServBullKnm.toFixed(2)} kN·m</bdi>، ایمنی <bdi class="mono">${r.TbrakeEmergBullKnm.toFixed(2)} kN·m</bdi>) شتاب کاهنده طراحی را تولید می‌کند و از ظرفیت نگهداری استاتیکی (<bdi class="mono">T_hold = S_b·M_stat = ${r.TbrakeHoldCapBullKnm.toFixed(2)} kN·m</bdi>) جداست. ضریب <bdi class="mono">S_b = ${s.Sb.toFixed(2)}</bdi> صرفاً <strong>فرض طراحی نگهداری استاتیکی</strong> است (الزام عمومی EN/GB نیست؛ ضریب <bdi class="mono">1.5×</bdi> در <bdi class="mono">${br.staticHold.railBrake15NoteClause}</bdi> ویژه ترمز ریلی روی واگن است) و روی <bdi class="mono">M_dyn</bdi> اعمال نمی‌شود؛ افزایش ظرفیت ترمز به‌تنهایی به معنی اعمال همان گشتاور یا شتاب بیش‌ازحد نیست. در تبدیل به شفت سریع، توان ترمز از فلکه به شفت سریع جریان دارد (<bdi class="mono">${br.gearboxPowerFlow.formulaWithLoss}</bdi> ← سرویس <bdi class="mono">${r.TbrakeServHigh.toFixed(1)} N·m</bdi> و مرجع بدون اتلاف <bdi class="mono">${r.TbrakeServHighNoLoss.toFixed(1)} N·m</bdi>). طبق <bdi class="mono">${br.location.enClause}</bdi> و <bdi class="mono">${br.location.gbClause}</bdi> حداقل دو سامانه ترمز مستقل الزامی است و <strong>ترمز نهایی/ایمنی باید مستقیماً روی فلکه محرک نصب شود</strong> (ترمز روی شفت سریع به‌تنهایی کافی نیست؛ اعمال هم‌زمان دو ترمز طبق <bdi class="mono">${br.location.gbNoSimultaneousClause}</bdi> مجاز نیست). شرط <bdi class="mono">${br.serv.gbReducedForce.clause}</bdi> (کاهش 15% نیروی ترمز، جدا از <bdi class="mono">S_b</bdi>): شتاب باقی‌مانده سرویس <bdi class="mono">${br.serv.gbReducedForce.decel85.toFixed(2)} m/s²</bdi> (${br.serv.gbReducedForce.canStop ? 'توقف برقرار' : 'عدم توقف'}) و ایمنی <bdi class="mono">${br.emerg.gbReducedForce.decel85.toFixed(2)} m/s²</bdi> (${br.emerg.gbReducedForce.canStop ? 'توقف برقرار' : 'عدم توقف'}).`
      : '';
    const brNoteEn = br
      ? ` <strong>Station Brake Model, Gearbox Power-Flow Direction &amp; Mandatory Safety Brake Location:</strong> Applied/controlled bullwheel braking torque (<bdi class="mono">T_apply = M_stat + M_dyn</bdi>: Service <bdi class="mono">${r.TbrakeServBullKnm.toFixed(2)} kN·m</bdi>, Safety <bdi class="mono">${r.TbrakeEmergBullKnm.toFixed(2)} kN·m</bdi>) produces the design deceleration and is separated from static holding capacity (<bdi class="mono">T_hold = S_b·M_stat = ${r.TbrakeHoldCapBullKnm.toFixed(2)} kN·m</bdi>) and minimum rated capacity (<bdi class="mono">max(T_apply, S_b·M_stat)</bdi>). Factor <bdi class="mono">S_b = ${s.Sb.toFixed(2)}</bdi> is strictly a <strong>static-holding design assumption</strong> (NOT a general EN/GB mandate; the <bdi class="mono">1.5×</bdi> factor in <bdi class="mono">${br.staticHold.railBrake15NoteClause}</bdi> applies only to on-board rail brakes) and is NEVER multiplied onto <bdi class="mono">M_dyn</bdi>; higher rated brake capacity alone does not imply applying full capacity or excessive deceleration. During braking, power flows bullwheel → gearbox → high-speed shaft (<bdi class="mono">${br.gearboxPowerFlow.formulaWithLoss}</bdi> → Service <bdi class="mono">${r.TbrakeServHigh.toFixed(1)} N·m</bdi>, lossless reference <bdi class="mono">${r.TbrakeServHighNoLoss.toFixed(1)} N·m</bdi>). Per <bdi class="mono">${br.location.enClause}</bdi> and <bdi class="mono">${br.location.gbClause}</bdi>, at least two independent braking systems are mandatory and the <strong>final/safety brake must act directly on the drive sheave (bullwheel)</strong> — a high-speed-shaft brake alone is NOT sufficient (non-simultaneous application per <bdi class="mono">${br.location.gbNoSimultaneousClause}</bdi>). Separate <bdi class="mono">${br.serv.gbReducedForce.clause}</bdi> (−15% brake force, unmixed with <bdi class="mono">S_b</bdi>): degraded decel Service <bdi class="mono">${br.serv.gbReducedForce.decel85.toFixed(2)} m/s²</bdi> (${br.serv.gbReducedForce.canStop ? 'stops' : 'FAILS to stop'}), Safety <bdi class="mono">${br.emerg.gbReducedForce.decel85.toFixed(2)} m/s²</bdi> (${br.emerg.gbReducedForce.canStop ? 'stops' : 'FAILS to stop'}).`
      : '';

    const assumptionNote = isFa
      ? `<strong>${omissionNote ? '3' : '2'}. شفافیت فرض‌های هندسی طراح (<bdi class="mono">b_g</bdi>، <bdi class="mono">h_w</bdi>${r.snowEnabled ? '، <bdi class="mono">A_roof</bdi>' : ''}) و تصمیم‌های طراحی پروژه:</strong> عرض ریل (<bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>) و ارتفاع مرکز فشار باد جانبی از روی ریل (<bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>)${r.snowEnabled ? ` و مساحت سقف واگن (<bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi>)` : ''} از استاندارد استخراج نشده‌اند و صرفاً فرض هندسی طراح (Design Assumption) هستند؛ نتیجه چک واژگونی (<bdi class="mono">CHK-11</bdi>) وابسته به این مقادیر بوده و باید از نقشه واقعی شاسی و بدنه واگن تأمین شوند.${tbNoteFa}${spliceNoteFa}${gbStartNoteFa}${accelSlopeNoteFa}${brNoteFa}`
      : `<strong>${omissionNote ? '3' : '2'}. Designer Geometric Assumptions (<bdi class="mono">b_g</bdi>, <bdi class="mono">h_w</bdi>${r.snowEnabled ? ', <bdi class="mono">A_roof</bdi>' : ''}) &amp; Project Design Decisions:</strong> Track gauge (<bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>) and lateral wind pressure-center height above railhead (<bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>)${r.snowEnabled ? ` plus roof area (<bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi>)` : ''} are NOT prescribed by EN/GB standards — they are designer geometric assumptions. Overturning check <bdi class="mono">CHK-11</bdi> depends directly on these values and must be verified against actual chassis and carriage drawings.${tbNoteEn}${spliceNoteEn}${gbStartNoteEn}${accelSlopeNoteEn}${brNoteEn}`;

    const mgEn = r.multiGrooveScope ? r.multiGrooveScope.enClause : 'BS EN 12930 §7.5.2(h)';
    const mgGb = r.multiGrooveScope ? r.multiGrooveScope.gbClause : 'GB 19402 §5.7.2';
    const scopeNote = isFa
      ? `<strong>${omissionNote ? '4' : '3'}. موارد خارج از محدوده این نسخه (Out of Scope):</strong> (الف) نیروی باد طولی (روبه‌رو/پشت در امتداد ریل)، (ب) افزایش خودکار سطح بادگیر ناشی از تجمع برف/یخ روی واگن (<bdi class="mono">BS EN 13796-1 §6.2.16(a)(2)</bdi>)، (ج) بار برف سازه‌ای سایت و ساختمان ایستگاه‌ها (<bdi class="mono">GB 19402 §3.6.8.1 Eq. 2</bdi> / <bdi class="mono">BS EN 13107 §7.3.3.8</bdi>)، (د) کنترل تنش اضافی و کشش بین‌فلکه‌ای در فلکه‌های محرک چندشیاره (<bdi class="mono">${mgEn}</bdi> و <bdi class="mono">${mgGb}</bdi>) که از زاویه پیچش کابل (<bdi class="mono">α_wrap</bdi>) به‌تنهایی استنتاج نمی‌شود، و (هـ) جداول شتاب ترمز <bdi class="mono">EN 13223</bdi> (ناموجود در منابع پروژه)، شرط طول تونل <bdi class="mono">GB 19402 §5.2.1</bdi> (<bdi class="mono">&gt; 500 m</bdi> تجمعی یا <bdi class="mono">&gt; 200 m</bdi> منفرد)، طراحی مکانیکی کف تراز‌شونده واگن (<bdi class="mono">BS EN 12929-1 §5.2.3</bdi>) و سایزینگ محرک کمکی/بازیابی در این نسخه مدل نشده‌اند.`
      : `<strong>${omissionNote ? '4' : '3'}. Explicit Out-of-Scope Boundary (This Version):</strong> (a) Longitudinal (head/tail) wind actions along track axis, (b) automatic wind-area enlargement from snow/ice accumulation (BS EN 13796-1 §6.2.16(a)(2)), (c) structural site/station snow loads (GB 19402 §3.6.8.1 Eq. 2 / BS EN 13107 §7.3.3.8), (d) multi-groove drive sheave additional differential-groove / inter-sheave rope tension verification (<bdi class="mono">${mgEn}</bdi> &amp; <bdi class="mono">${mgGb}</bdi>, NOT inferred from wrap angle <bdi class="mono">α_wrap</bdi> alone), and (e) <bdi class="mono">EN 13223</bdi> braking deceleration tables (unavailable in project references), <bdi class="mono">GB 19402 §5.2.1</bdi> tunnel-length triggers (&gt; 500 m cumulative / &gt; 200 m single), tilting car-floor leveling (<bdi class="mono">BS EN 12929-1 §5.2.3</bdi>), and auxiliary/recovery drive sizing are outside this version.`;

    return { activeSummary, omissionNote, assumptionNote, scopeNote };
  }

  function buildEnvDossierSummary(s, r, lang) {
    return formatEnvDossierSummary(s, r, resolveLang(lang));
  }
  /* ==VIEW_FORMATTERS_END== */
