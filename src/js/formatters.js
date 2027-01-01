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
    if (govCase.id === 'asym_up_snow1') {
      return isFa ? `برف یک‌طرفه واگن 1 (${govCase.code} · ${pair})` : `One-Sided Snow Car 1 (${govCase.code} · ${pair})`;
    }
    if (govCase.id === 'asym_down_snow2') {
      return isFa ? `برف یک‌طرفه واگن 2 (${govCase.code} · ${pair})` : `One-Sided Snow Car 2 (${govCase.code} · ${pair})`;
    }
    if (govCase.id === 'sym_full_snow1') {
      return isFa ? `متقارن پُر + برف واگن 1 (${govCase.code} · ${pair})` : `Sym. Full + Snow Car 1 (${govCase.code} · ${pair})`;
    }
    if (govCase.id === 'sym_full_snow2') {
      return isFa ? `متقارن پُر + برف واگن 2 (${govCase.code} · ${pair})` : `Sym. Full + Snow Car 2 (${govCase.code} · ${pair})`;
    }
    if (govCase.id === 'sym_empty_snow1') {
      return isFa ? `خالی + برف واگن 1 (${govCase.code} · ${pair})` : `Empty + Snow Car 1 (${govCase.code} · ${pair})`;
    }
    if (govCase.id === 'sym_empty_snow2') {
      return isFa ? `خالی + برف واگن 2 (${govCase.code} · ${pair})` : `Empty + Snow Car 2 (${govCase.code} · ${pair})`;
    }
    return `${govCase.code} (${pair})`;
  }

  function formatRopeProvenanceHtml(ropeProv, corePolicy, lang) {
    if (!ropeProv) return '';
    const isFa = lang === 'fa';
    const kSub = ropeProv.core === 'IWRC' ? 'K₂' : 'K₁';
    const wSub = ropeProv.core === 'IWRC' ? 'W₂' : 'W₁';
    const kVal = Number.isFinite(ropeProv.K) ? ropeProv.K.toFixed(3) : '';
    const wVal = Number.isFinite(ropeProv.W) ? ropeProv.W.toFixed(3) : '';
    const rrVal = ropeProv.gradeRr || ROPE_STD.GRADE_RR;

    let provText;
    let colorVar = 'var(--ink-muted)';
    if (ropeProv.source === 'custom') {
      colorVar = 'var(--warn-fg)';
      provText = isFa
        ? `<bdi dir="rtl">مقادیر سفارشی کاربر (User Custom — تأییدنشده):</bdi> <bdi dir="ltr">نیازمند تطبیق با گواهی سازنده کابل و استاندارد حاکم (${ROPE_STD.CLAUSES.EN_TABLE3})</bdi>`
        : `User Custom Values (Unverified) — verify against manufacturer rope certificate &amp; governing standard (${ROPE_STD.CLAUSES.EN_TABLE3})`;
    } else if (ropeProv.core === 'IWRC') {
      colorVar = 'var(--warn-fg)';
      if (ropeProv.source === 'table') {
        provText = isFa
          ? `<bdi dir="rtl">جدول مرجع بالابری عمومی (تأییدنشده برای کابل کشنده EN 12385-8):</bdi> <bdi dir="ltr">${ROPE_STD.CLAUSES.EN_12385_4_T9} (6×36-IWRC)</bdi> — <bdi dir="rtl">با گواهی سازنده راستی‌آزمایی شود</bdi>`
          : `General-Lifting Reference Table (NOT EN 12385-8 cableway-certified): ${ROPE_STD.CLAUSES.EN_12385_4_T9} (6×36-IWRC) — confirm w/ manufacturer certificate`;
      } else {
        provText = isFa
          ? `<bdi dir="rtl">فرمول مرجع بالابری عمومی (خارج از ردیف‌های جدول 9 و غیرمستند به EN 12385-8):</bdi> <bdi dir="ltr">BS EN 12385-4 Annex A/B (${kSub}=${kVal}, ${wSub}=${wVal}, R_r=${rrVal})</bdi> — <bdi dir="rtl">با گواهی سازنده راستی‌آزمایی شود</bdi>`
          : `General-Lifting Reference Formula (not a Table 9 row &amp; NOT EN 12385-8 certified): BS EN 12385-4 Annex A/B (${kSub}=${kVal}, ${wSub}=${wVal}, R_r=${rrVal}) — confirm w/ manufacturer certificate`;
      }
    } else {
      if (ropeProv.source === 'table') {
        provText = isFa
          ? `<bdi dir="rtl">جدول مرجع موقت (تأییدنشده با متن کامل استاندارد):</bdi> <bdi dir="ltr">6×36-FC</bdi> — <bdi dir="rtl">فایل EN 12385-8 در منابع فقط پیش‌نمایش 11 صفحه‌ای تا جدول 3 است؛ جدول 4 با متن کامل استاندارد یا گواهی سازنده راستی‌آزمایی شود</bdi>`
          : `Provisional Reference Table (Unverified — project refs contain only 11-page EN 12385-8 preview stopping at Table 3; Table 4 absent — confirm w/ full standard or manufacturer certificate)`;
      } else {
        provText = isFa
          ? `<bdi dir="rtl">فرمول مرجع موقت (تأییدنشده):</bdi> <bdi dir="ltr">6×36-FC (${kSub}=${kVal}, ${wSub}=${wVal}, R_r=${rrVal})</bdi> — <bdi dir="rtl">پیوست C استاندارد EN 12385-8 در منابع موجود نیست؛ با متن کامل یا گواهی سازنده راستی‌آزمایی شود</bdi>`
          : `Provisional Reference Formula (Unverified — 6×36-FC, ${kSub}=${kVal}, ${wSub}=${wVal}, R_r=${rrVal}; EN 12385-8 Annex C absent from project refs; confirm w/ full standard or manufacturer certificate)`;
      }
    }

    let policyLine = '';
    if (corePolicy && corePolicy.status !== 'pass') {
      const pColor = corePolicy.status === 'fail' ? 'var(--fail-fg)' : 'var(--warn-fg)';
      if (corePolicy.reasonCode === 'gb_requires_fc') {
        policyLine = isFa
          ? `<div style="font-size:9.2px; color:${pColor}; font-weight:700; direction:rtl;"><bdi dir="rtl">محدودیت مغزی (غیرمجاز در EN + GB):</bdi> <bdi dir="ltr">${corePolicy.clause}</bdi> — <bdi dir="rtl">کابل کشنده و تعادل باید مغزی الیافی (FC) داشته باشد</bdi></div>`
          : `<div style="font-size:9.2px; color:${pColor}; font-weight:700;">Core Restriction (Prohibited in EN + GB): ${corePolicy.clause} — haul &amp; counter ropes require fibre cores (FC)</div>`;
      } else if (corePolicy.reasonCode === 'en_spliced_iwrc_full_mbl_prohibited') {
        policyLine = isFa
          ? `<div style="font-size:9.2px; color:${pColor}; font-weight:700; direction:rtl;"><bdi dir="rtl">محدودیت مغزی در حلقه بسته اسپلایس‌شده:</bdi> <bdi dir="ltr">${corePolicy.clause}</bdi> — <bdi dir="rtl">مفتول‌های مغزی فولادی غیرباربرند و سهم کامل MBL مغزی فولادی مجاز نیست</bdi></div>`
          : `<div style="font-size:9.2px; color:${pColor}; font-weight:700;">Spliced Closed-Loop Core Restriction: ${corePolicy.clause} — steel-core wires are non-load-bearing; full steel-core MBL not permitted</div>`;
      } else if (corePolicy.reasonCode === 'en_open_iwrc_conditional') {
        policyLine = isFa
          ? `<div style="font-size:9.2px; color:${pColor}; font-weight:700; direction:rtl;"><bdi dir="rtl">شرط استفاده در حلقه باز بدون اسپلایس:</bdi> <bdi dir="ltr">${corePolicy.clause}</bdi> — <bdi dir="rtl">فقط با مغزی فولادی هم‌تاب، سرکابل مجاز (سوکت ریختگی/کلمپی/گوه‌ای یا درام) و اعمال راندمان پایان‌بندی روی F_min</bdi></div>`
          : `<div style="font-size:9.2px; color:${pColor}; font-weight:700;">Unspliced Open-Loop Condition: ${corePolicy.clause} — requires parallel-laid steel core, approved end fixing (filled/clamp/wedge socket or drum) &amp; end-fixing efficiency verification on F_min</div>`;
      }
    }

    return `<div style="font-size:9.2px; color:${colorVar}; font-weight:500; direction:${isFa ? 'rtl' : 'ltr'};">${provText}</div>${policyLine}`;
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
    let tableActual = null;
    let tableLimit = null;
    let shortReason = null;
    let desc = '';
    let subLimits = null;
    const inlineAlerts = [];

    if (chk.id === 'CHK-01') {
      limit = `≥ ${m.stdRatio.toFixed(1)} (EN & GB)`;
      tableLimit = `≥ ${m.stdRatio.toFixed(1)}`;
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
      tableLimit = `≥ ${m.stdRatio.toFixed(1)}`;
      name = isFa
        ? 'نسبت قطر فلکه هرزگرد به کابل (<span class="sym"><i>D</i><sub>ret</sub> / <i>d</i></span>)'
        : 'Return Sheave Ratio (<span class="sym"><i>D</i><sub>ret</sub> / <i>d</i></span>)';
      if (!m.hasReturnSheave) {
        actual = '—';
        shortReason = isFa ? 'حلقهٔ باز (بدون فلکهٔ برگشت)' : 'Open Loop (no return sheave)';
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
      const activeSfMinTxt = strict ? gbMinTxt : enMinTxt;
      tableLimit = m.spliceCeilingApplies
        ? `${activeSfMinTxt} · <span class="sym"><i>S</i><sub>t,stat</sub></span> ${spliceMaxTxt}`
        : activeSfMinTxt;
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
      const cp = m.ropeCorePolicy;
      let coreTxt = '';
      if (cp) {
        if (cp.reasonCode === 'gb_requires_fc') {
          coreTxt = isFa
            ? ` · <strong>مغزی IWRC غیرمجاز در EN + GB (<bdi dir="ltr">${cp.clause}</bdi>):</strong> کابل کشنده و تعادل الزاماً باید مغزی الیافی (<bdi dir="ltr">FC</bdi>) داشته باشد`
            : ` · <strong>IWRC core prohibited in EN + GB (${cp.clause}):</strong> haul and counter ropes shall have fibre cores (FC)`;
        } else if (cp.reasonCode === 'en_spliced_iwrc_full_mbl_prohibited') {
          coreTxt = isFa
            ? ` · <strong>مغزی IWRC با MBL کامل در حلقه بسته اسپلایس‌شده غیرمجاز است (<bdi dir="ltr">${cp.clause}</bdi>):</strong> مفتول‌های مغزی فولادی در کابل اسپلایس‌شده غیرباربرند و فقط کابل بدون اسپلایس مجاز به احتساب سهم مغزی فولادی است`
            : ` · <strong>Full steel-core IWRC MBL prohibited in spliced Closed Loop (${cp.clause}):</strong> steel-core wires are non-load-bearing in spliced haulage ropes (use FC or manufacturer-certified reduced MBL excluding steel core)`;
        } else if (cp.reasonCode === 'en_open_iwrc_conditional') {
          coreTxt = isFa
            ? ` · <strong>استفاده مشروط IWRC در حلقه باز بدون اسپلایس (<bdi dir="ltr">${cp.clause}</bdi>):</strong> مجاز تنها برای کابل بدون اسپلایس با مغزی فولادی هم‌تاب (گواهی سازنده)، اتصال انتهایی مجاز <bdi dir="ltr">Table 4</bdi> (سوکت ریختگی، سوکت کلمپی، درام یا سوکت گوه‌ای) و اعمال راندمان اتصال انتهایی روی <bdi dir="ltr">F_min</bdi> (در مدل به‌صورت خودکار کسر نشده است)`
            : ` · <strong>Conditional IWRC in unspliced Open Loop (${cp.clause}):</strong> permitted only for unspliced haulage rope with parallel-laid steel core (manufacturer cert), approved Table 4 end fixing (filled socket, clamp socket, drum, or wedge socket) &amp; end-fixing efficiency applied to F_min (not auto-derated here)`;
        }
      }
      const rp = m.ropeProvenance;
      const provShortTxt = rp
        ? (rp.verificationStatus === 'unverified_preview_only'
          ? (isFa
            ? ` · منشأ جدول <bdi dir="ltr">FC</bdi>: مرجع موقت تأییدنشده (فقط پیش‌نمایش 11 صفحه‌ای <bdi dir="ltr">EN 12385-8</bdi> موجود است؛ گواهی سازنده الزامی)`
            : ` · FC catalog provenance: provisional unverified reference (EN 12385-8 preview only; verify w/ manufacturer cert)`)
          : (rp.verificationStatus === 'general_lifting_ref_only'
            ? (isFa
              ? ` · منشأ جدول <bdi dir="ltr">IWRC</bdi>: مرجع بالابری <bdi dir="ltr">BS EN 12385-4</bdi>${rp.source === 'formula' ? ' (فرمولی، خارج از ردیف جدول 9)' : ''} (غیرمستند به <bdi dir="ltr">EN 12385-8</bdi>؛ گواهی سازنده الزامی)`
              : ` · IWRC catalog provenance: general-lifting ref BS EN 12385-4${rp.source === 'formula' ? ' (formula-derived, not a Table 9 row)' : ''} (NOT EN 12385-8 certified; verify w/ manufacturer cert)`)
            : (isFa
              ? ` · منشأ مشخصات کابل: سفارشی کاربر (نیازمند گواهی سازنده)`
              : ` · Rope specs provenance: user custom (verify w/ manufacturer cert)`)))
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
      desc = mainDesc + coreTxt + gbStartTxt + provShortTxt + mgTxt + comboBadgeTxt;
      if (chk.status === 'fail') {
        if (cp && cp.status === 'fail') {
          shortReason = cp.reasonCode === 'gb_requires_fc'
            ? (isFa ? 'مغزی فولادی غیرمجاز (نیاز به FC)' : 'Steel core prohibited (FC required)')
            : (isFa ? 'مغزی فولادی در حلقهٔ بسته اسپلایس‌شده غیرمجاز' : 'Full IWRC prohibited in spliced loop');
        } else if (m.overSplice) {
          shortReason = isFa ? 'عبور از سقف استاتیکی کابل اسپلایس‌شده' : 'Exceeds spliced static ceiling';
        }
      } else if (chk.status === 'warn') {
        if (cp && cp.status === 'warn') {
          shortReason = isFa ? 'مغزی فولادی مشروط به سرکابل و گواهی' : 'Conditional IWRC (end-fixing & cert req.)';
        } else if (m.belowGbMin) {
          shortReason = isFa ? 'حاشیهٔ نزدیک به حداقل کششی' : 'Near lower safety margin';
        }
      }
      chk.alerts.forEach(a => {
        if (a.kind === 'chk03RopeCore' && cp) {
          let htmlMsg, txtMsg;
          if (cp.reasonCode === 'gb_requires_fc') {
            htmlMsg = isFa
              ? `مغزی فولادی (<bdi dir="ltr">IWRC</bdi>) در معیار <bdi dir="ltr">EN + GB</bdi> غیرمجاز است — کابل کشنده و تعادل باید مغزی الیافی (<bdi dir="ltr">FC</bdi>) باشد (<bdi dir="ltr">${cp.clause}</bdi>)`
              : `Steel core (<bdi dir="ltr">IWRC</bdi>) is prohibited under <bdi dir="ltr">EN + GB</bdi> — haul &amp; counter ropes require fibre cores (<bdi dir="ltr">FC</bdi>) (<bdi dir="ltr">${cp.clause}</bdi>)`;
            txtMsg = isFa
              ? `مغزی فولادی (IWRC) در معیار EN + GB غیرمجاز است — کابل کشنده و تعادل باید مغزی الیافی (FC) باشد (${cp.clause})`
              : `Steel core (IWRC) is prohibited under EN + GB — haul & counter ropes require fibre cores (FC) (${cp.clause})`;
          } else if (cp.reasonCode === 'en_spliced_iwrc_full_mbl_prohibited') {
            htmlMsg = isFa
              ? `مغزی فولادی (<bdi dir="ltr">IWRC</bdi>) با کل سهم <bdi dir="ltr">MBL</bdi> مغزی در حلقه بسته اسپلایس‌شده غیرمجاز است (<bdi dir="ltr">${cp.clause}</bdi>)`
              : `Full steel-core <bdi dir="ltr">IWRC</bdi> breaking load is not permitted in spliced Closed Loop (<bdi dir="ltr">${cp.clause}</bdi>)`;
            txtMsg = isFa
              ? `مغزی فولادی (IWRC) با کل سهم MBL مغزی در حلقه بسته اسپلایس‌شده غیرمجاز است (${cp.clause})`
              : `Full steel-core IWRC breaking load is not permitted in spliced Closed Loop (${cp.clause})`;
          } else {
            htmlMsg = isFa
              ? `استفاده مشروط <bdi dir="ltr">IWRC</bdi> در حلقه باز بدون اسپلایس (<bdi dir="ltr">${cp.clause}</bdi>): نیازمند مغزی فولادی هم‌تاب، سرکابل مجاز <bdi dir="ltr">Table 4</bdi> و اعمال راندمان پایان‌بندی روی <bdi dir="ltr">F_min</bdi>`
              : `Conditionally permitted <bdi dir="ltr">IWRC</bdi> in unspliced Open Loop (<bdi dir="ltr">${cp.clause}</bdi>): requires parallel-laid steel core cert, approved <bdi dir="ltr">Table 4</bdi> end fixing &amp; end-fixing efficiency on <bdi dir="ltr">F_min</bdi>`;
            txtMsg = isFa
              ? `استفاده مشروط IWRC در حلقه باز بدون اسپلایس (${cp.clause}): نیازمند مغزی فولادی هم‌تاب، سرکابل مجاز Table 4 و اعمال راندمان پایان‌بندی روی F_min`
              : `Conditionally permitted IWRC in unspliced Open Loop (${cp.clause}): requires parallel-laid steel core cert, approved Table 4 end fixing & end-fixing efficiency on F_min`;
          }
          inlineAlerts.push({ targetId: a.targetId, severity: a.severity, html: htmlMsg, text: txtMsg });
        }
      });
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
      tableLimit = limit;
      const tMinRegime = isNorm ? m.TminNorm : m.TminEmerg;
      const tMinSub = isNorm ? 'T_min,norm' : 'T_min,emg';
      const tMinValTxt = Number.isFinite(tMinRegime) ? `${tMinSub} = ${tMinRegime.toFixed(2)} kN ≤ ${slackTxt} kN` : `${tMinSub} ≤ ${slackTxt} kN`;
      const slackFa = isNorm
        ? `شل‌شدگی کابل در رژیم عادی (<bdi dir="ltr">${tMinValTxt}</bdi>) — کشش کافی برای چسبندگی عادی وجود ندارد`
        : `شل‌شدگی کابل در ترمز اضطراری (<bdi dir="ltr">${tMinValTxt}</bdi>) — کشش کافی برای ترمزگیری اضطراری وجود ندارد`;
      const slackEn = isNorm
        ? `Normal-regime slack rope (${tMinValTxt}) — normal Euler traction lost`
        : `Emergency-braking slack rope (${tMinValTxt}) — emergency traction lost`;
      const govNormLabels = {
        startFwd: isFa ? 'راه‌اندازی رفت' : 'Forward Start',
        cruiseFwd: isFa ? 'سیر یکنواخت رفت' : 'Forward Cruise',
        servFwd: isFa ? 'ترمز سرویس رفت' : 'Forward Service Brake',
        startRev: isFa ? 'راه‌اندازی برگشت' : 'Reverse Start',
        cruiseRev: isFa ? 'سیر یکنواخت برگشت' : 'Reverse Cruise',
        servRev: isFa ? 'ترمز سرویس برگشت' : 'Reverse Service Brake'
      };
      const govEmergLabels = {
        emergDown: isFa ? 'ترمز اضطراری سرازیری پُر (n/0)' : 'Emergency Brake — Loaded Downhill (n/0)',
        emergUp: isFa ? 'ترمز اضطراری سرازیری معکوس (0/n)' : 'Emergency Brake — Rev. Loaded Downhill (0/n)',
        emergSym: isFa ? 'ترمز اضطراری متقارن پُر (n/n)' : 'Emergency Brake — Symmetric Full (n/n)',
        emergAsc: isFa ? 'ترمز اضطراری سربالایی پُر (n/0)' : 'Emergency Brake — Loaded Ascending (n/0)'
      };
      const govRegimeLabel = isNorm
        ? (m.govNormKey && govNormLabels[m.govNormKey])
        : (m.govEmergKey && govEmergLabels[m.govEmergKey]);
      const govRegimeTxt = govRegimeLabel
        ? (isFa ? ` · رژیم حاکم: ${govRegimeLabel}` : ` · Governing: ${govRegimeLabel}`)
        : '';
      const gbStartEuTxt = (isNorm && m.gbStartInertia && m.gbStartInertia.active)
        ? (isFa
          ? ` · اینرسی شروع <bdi dir="ltr">${m.gbStartInertia.clause}</bdi>: <bdi dir="ltr">${m.gbStartInertia.factor.toFixed(1)}×</bdi>`
          : ` · Start inertia (${m.gbStartInertia.clause}): ${m.gbStartInertia.factor.toFixed(1)}×`)
        : '';
      let fricFailTxt = '';
      if (isNorm && m.frictionFailed) {
        const fp = [];
        if (m.frCheck && m.frCheck.belowStdMin) {
          fp.push(isFa
            ? `مقاومت غلتش چرخ (<bdi dir="ltr">f_r = ${m.frCheck.val.toFixed(3)} &lt; ${m.frCheck.stdMin.toFixed(3)}</bdi>، ${m.frCheck.isZero ? 'صفر ایدئال غیرواقعی' : 'کمتر از حداقل استاندارد'} طبق <bdi dir="ltr">${m.frCheck.clause}</bdi>)`
            : `wheel rolling resistance (f_r = ${m.frCheck.val.toFixed(3)} &lt; ${m.frCheck.stdMin.toFixed(3)}, ${m.frCheck.isZero ? 'unphysical frictionless zero' : 'below standard minimum'} per ${m.frCheck.clause})`);
        }
        if (m.frollerCheck && m.frollerCheck.belowStdMin) {
          fp.push(isFa
            ? `مقاومت رولر کابل (<bdi dir="ltr">f_rol = ${m.frollerCheck.val.toFixed(3)} &lt; ${m.frollerCheck.stdMin.toFixed(3)}</bdi>، ${m.frollerCheck.isZero ? 'صفر ایدئال غیرواقعی' : 'کمتر از حداقل رولر لاینردار'} طبق <bdi dir="ltr">${m.frollerCheck.clause}</bdi>)`
            : `line roller friction (f_rol = ${m.frollerCheck.val.toFixed(3)} &lt; ${m.frollerCheck.stdMin.toFixed(3)}, ${m.frollerCheck.isZero ? 'unphysical frictionless zero' : 'below lined-roller standard minimum'} per ${m.frollerCheck.clause})`);
        }
        fricFailTxt = isFa
          ? ` · <strong>عدم انطباق حداقل اصطکاک خط:</strong> ${fp.join(' و ')} — توان محرکه، کشش بیشینه و تقاضای اویلر کم‌برآورد می‌شوند (PASS مجاز نیست)`
          : ` · <strong>Line friction minimum non-compliance:</strong> ${fp.join(' &amp; ')} — underestimates drive power, peak tension &amp; Euler traction demand (PASS blocked)`;
        limit += isFa
          ? ` | <bdi dir="ltr">f_r ≥ ${m.frCheck.stdMin.toFixed(3)}, f_rol ≥ ${m.frollerCheck.stdMin.toFixed(3)}</bdi>`
          : ` | f_r ≥ ${m.frCheck.stdMin.toFixed(3)}, f_rol ≥ ${m.frollerCheck.stdMin.toFixed(3)}`;
        tableLimit = limit;
      }
      if (chk.status === 'fail') {
        if (isNorm && m.frictionFailed) {
          shortReason = isFa ? 'مقاومت غلتش کمتر از حداقل مجاز' : 'Rolling/roller friction below minimum';
        } else if (m.hasSlack) {
          shortReason = isNorm
            ? (isFa ? 'شل‌شدگی کابل در بهره‌برداری عادی' : 'Slack rope in normal operation')
            : (isFa ? 'شل‌شدگی کابل در ترمز اضطراری' : 'Slack rope in emergency braking');
        }
      }
      desc = (m.hasSlack
        ? `${isFa ? slackFa : slackEn}${govRegimeTxt}`
        : `<bdi dir="ltr"><span class="sym"><i>μ</i><sub>erf</sub></span> = ${m.muErf.toFixed(3)} ${op} <span class="sym"><i>μ</i><sub>zul</sub></span> = ${m.muZul.toFixed(3)} (${factorTxt}<span class="sym"><i>μ</i></span>)</bdi>${govRegimeTxt}${gbStartEuTxt}`) + fricFailTxt + comboBadgeTxt;
      if (isNorm && Array.isArray(chk.alerts)) {
        chk.alerts.forEach(a => {
          if (a.kind === 'chk04Fr' && m.frCheck) {
            inlineAlerts.push({
              targetId: a.targetId, severity: a.severity,
              html: isFa
                ? `<bdi dir="ltr"><span class="sym"><i>f</i><sub>r</sub></span> = ${m.frCheck.val.toFixed(3)}</bdi> — کمتر از حداقل استاندارد <bdi dir="ltr">≥ ${m.frCheck.stdMin.toFixed(3)}</bdi> (<bdi dir="ltr">${m.frCheck.clause}</bdi>)؛ اصطکاک صفر/کم توان و کشش را کم‌برآورد می‌کند`
                : `<bdi dir="ltr"><span class="sym"><i>f</i><sub>r</sub></span> = ${m.frCheck.val.toFixed(3)}</bdi> — below standard minimum <bdi dir="ltr">≥ ${m.frCheck.stdMin.toFixed(3)}</bdi> (<bdi dir="ltr">${m.frCheck.clause}</bdi>); underestimates power &amp; tension`,
              text: isFa
                ? `f_r = ${m.frCheck.val.toFixed(3)} — کمتر از حداقل استاندارد >= ${m.frCheck.stdMin.toFixed(3)} (${m.frCheck.clause})`
                : `f_r = ${m.frCheck.val.toFixed(3)} — below standard minimum >= ${m.frCheck.stdMin.toFixed(3)} (${m.frCheck.clause})`
            });
          } else if (a.kind === 'chk04Froller' && m.frollerCheck) {
            inlineAlerts.push({
              targetId: a.targetId, severity: a.severity,
              html: isFa
                ? `<bdi dir="ltr"><span class="sym"><i>f</i><sub>rol</sub></span> = ${m.frollerCheck.val.toFixed(3)}</bdi> — کمتر از حداقل رولر لاینردار <bdi dir="ltr">≥ ${m.frollerCheck.stdMin.toFixed(3)}</bdi> (<bdi dir="ltr">${m.frollerCheck.clause}</bdi>)؛ اصطکاک صفر/کم توان و کشش را کم‌برآورد می‌کند`
                : `<bdi dir="ltr"><span class="sym"><i>f</i><sub>rol</sub></span> = ${m.frollerCheck.val.toFixed(3)}</bdi> — below lined-roller minimum <bdi dir="ltr">≥ ${m.frollerCheck.stdMin.toFixed(3)}</bdi> (<bdi dir="ltr">${m.frollerCheck.clause}</bdi>); underestimates power &amp; tension`,
              text: isFa
                ? `f_rol = ${m.frollerCheck.val.toFixed(3)} — کمتر از حداقل رولر لاینردار >= ${m.frollerCheck.stdMin.toFixed(3)} (${m.frollerCheck.clause})`
                : `f_rol = ${m.frollerCheck.val.toFixed(3)} — below lined-roller minimum >= ${m.frollerCheck.stdMin.toFixed(3)} (${m.frollerCheck.clause})`
            });
          }
        });
      }
    } else if (chk.id === 'CHK-06') {
      const tminOp = m.aboveTrip ? '>' : '≤';
      const gbDecelTxt = m.gbBrakeDecel.toFixed(2);
      const carPosLbl = m.carPosition === 'lower'
        ? (isFa ? 'ایستگاه پایین' : 'Lower')
        : (m.carPosition === 'abt'
          ? (isFa ? 'دوراهی ابت' : 'Abt Loop')
          : (m.carPosition === 'line'
            ? (isFa ? 'میانه مسیر' : 'On Line')
            : (isFa ? 'ایستگاه بالا' : 'Upper')));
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
      tableLimit = `> ${m.Ttrip.toFixed(1)} kN`;
      desc = (isFa
        ? `<bdi dir="ltr"><span class="sym"><i>T</i><sub>min,car</sub></span> = ${m.TminCar.toFixed(1)} kN ${tminOp} ${m.Ttrip.toFixed(1)} kN</bdi> · ${govWhereTxt} — ${basisTxt}`
        : `<span class="sym"><i>T</i><sub>min,car</sub></span> = ${m.TminCar.toFixed(1)} kN ${tminOp} ${m.Ttrip.toFixed(1)} kN · ${govWhereTxt} — ${basisTxt}`) + comboBadgeTxt;
    } else if (chk.id === 'CHK-07') {
      limit = `≤ ${m.enMax.toFixed(1)} (EN) | ≤ ${m.gbMax.toFixed(1)} (GB)`;
      tableLimit = strict ? `≤ ${m.gbMax.toFixed(1)} m/s` : `≤ ${m.enMax.toFixed(1)} m/s`;
      if (chk.status === 'warn') {
        shortReason = isFa ? 'نزدیک به سقف سرعت' : 'Near upper speed range';
      }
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
      tableLimit = `${subLimits.aStart} / ${subLimits.abServ} / ≤ ${m.abEmergMax.toFixed(2)} m/s² | ≤ ${m.cap}`;
      if (chk.status === 'fail') {
        if (m.abOrderOk === false) {
          shortReason = isFa ? 'شتاب ترمز سرویس بیشتر از اضطراری' : 'Service decel exceeds emergency decel';
        } else if (strict && m.gbReducedForce && !m.gbReducedForce.ok) {
          shortReason = isFa ? 'عدم توقف در کاهش 15% نیروی ترمز' : 'Cannot stop at −15% brake force';
        }
      } else if (chk.status === 'warn') {
        shortReason = isFa
          ? `بیشتر از سقف آزمون نوعی ${m.abEmergTsgWarn.toFixed(2)} m/s²`
          : `Exceeds ${m.abEmergTsgWarn.toFixed(2)} m/s² type-test cap`;
      }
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
      const abOrderNote = m.abOrderOk === false
        ? (isFa
          ? ` | <strong>ناسازگاری فیزیکی ترمزها:</strong> شتاب ترمز سرویس (<bdi dir="ltr">${m.abServ.toFixed(2)} m/s²</bdi>) بزرگ‌تر از ترمز اضطراری (<bdi dir="ltr">${m.abEmerg.toFixed(2)} m/s²</bdi>) است — باید <bdi dir="ltr">a_b,serv ≤ a_b,emg</bdi> باشد`
          : ` | <strong>Braking Hierarchy Conflict:</strong> service brake decel (${m.abServ.toFixed(2)} m/s²) exceeds emergency brake decel (${m.abEmerg.toFixed(2)} m/s²) — must satisfy a_b,serv ≤ a_b,emg`)
        : '';
      desc = isFa
        ? `شروع <bdi dir="ltr">${m.aStart.toFixed(2)} [${subLimits.aStart}]</bdi> | سرویس <bdi dir="ltr">${m.abServ.toFixed(2)} [${subLimits.abServ}]</bdi> | اضطراری <bdi dir="ltr">${m.abEmerg.toFixed(2)} [${subLimits.abEmerg}]</bdi> | مسافر فعال <bdi dir="ltr">${m.activeMaxPax}/${m.cap}</bdi> — ${emergRefNote}${abOrderNote}`
        : `Start ${m.aStart.toFixed(2)} [${subLimits.aStart}] | Serv ${m.abServ.toFixed(2)} [${subLimits.abServ}] | Emerg ${m.abEmerg.toFixed(2)} [${subLimits.abEmerg}] | Active pax ${m.activeMaxPax}/${m.cap} — ${emergRefNote}${abOrderNote}`;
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
        } else if (a.kind === 'chk08BrakeOrder') {
          inlineAlerts.push({
            ownerKey: a.ownerKey, severity: a.severity,
            html: isFa
              ? `شتاب ترمز سرویس (<bdi dir="ltr">${m.abServ.toFixed(2)} m/s²</bdi>) نمی‌تواند بزرگ‌تر از ترمز اضطراری (<bdi dir="ltr">${m.abEmerg.toFixed(2)} m/s²</bdi>) باشد`
              : `Service brake decel (<bdi dir="ltr">${m.abServ.toFixed(2)} m/s²</bdi>) cannot exceed emergency brake decel (<bdi dir="ltr">${m.abEmerg.toFixed(2)} m/s²</bdi>)`,
            text: isFa
              ? `شتاب ترمز سرویس (${m.abServ.toFixed(2)} m/s²) نمی‌تواند بزرگ‌تر از ترمز اضطراری (${m.abEmerg.toFixed(2)} m/s²) باشد`
              : `Service brake decel (${m.abServ.toFixed(2)} m/s²) cannot exceed emergency brake decel (${m.abEmerg.toFixed(2)} m/s²)`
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
      tableLimit = isFa
        ? `دامنهٔ مدل ≤ ${m.modelDomainMaxPct}% (${m.modelDomainMaxDeg}°)`
        : `Model ≤ ${m.modelDomainMaxPct}% (${m.modelDomainMaxDeg}°)`;
      if (chk.status === 'warn' && m.exceedsModelDomain) {
        shortReason = isFa
          ? `محدودیت مدل (خارج از دامنهٔ ${m.modelDomainMaxPct}%)`
          : `Model Limitation (outside ${m.modelDomainMaxPct}% domain)`;
      }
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
      tableLimit = `≤ ${m.maxIEC} kW`;
      if (chk.status === 'warn' && m.jrotCheck && m.jrotCheck.unacknowledgedZero) {
        shortReason = isFa ? 'محدودیت مدل (J_rot = 0 اعلام‌نشده)' : 'Model Limitation (unacknowledged J_rot = 0)';
      }
      const ms = m.motorSelection;
      let msTxt = '';
      if (ms) {
        const divVal = ms.assumptions.peakDivisor.value.toFixed(1);
        const ksVal = ms.assumptions.Ks.value.toFixed(2);
        const rawLbl = ms.rawOutOfRange ? `> ${m.maxIEC} kW` : `IEC ${ms.rawIecMotor} kW`;
        const effLbl = ms.assumptionsUpgradedIec
          ? (isFa
            ? ` (اثر فرض‌های طراحی <bdi dir="ltr">K_s=${ksVal}</bdi> و <bdi dir="ltr">P_peak/${divVal}</bdi>: ارتقا از <bdi dir="ltr">${rawLbl}</bdi> بدون ضریب)`
            : ` (design assumptions K_s=${ksVal} &amp; P_peak/${divVal} upgraded frame from unfactored ${rawLbl})`)
          : (isFa
            ? ` (فرض‌های طراحی <bdi dir="ltr">K_s=${ksVal}</bdi> و <bdi dir="ltr">P_peak/${divVal}</bdi>؛ بدون تغییر رده نسبت به <bdi dir="ltr">${rawLbl}</bdi> بدون ضریب)`
            : ` (design assumptions K_s=${ksVal} &amp; P_peak/${divVal}; same frame as unfactored ${rawLbl})`);
        msTxt = effLbl;
      }
      const jc = m.jrotCheck;
      let jrotTxt = '';
      if (jc && jc.unacknowledgedZero) {
        jrotTxt = isFa
          ? ` · <strong>محدودیت مدل (<bdi dir="ltr">J_rot = 0 kg·m²</bdi>):</strong> اینرسی قطعات دوار (<bdi dir="ltr">m_eq,rot = 0</bdi>) حذف شده است (<bdi dir="ltr">${jc.clause}</bdi>) — گشتاور دینامیکی ترمز (<bdi dir="ltr">M_dyn</bdi>)، توان اوج (<bdi dir="ltr">P_peak</bdi>) و <bdi dir="ltr">P_RMS</bdi> کم‌برآورد می‌شوند (برای پذیرش، مقدار واقعی <bdi dir="ltr">J_rot</bdi> را وارد کنید یا محاسبه آن در جای دیگر را صریحاً اعلام کنید)`
          : ` · <strong>Model Limitation (J_rot = 0 kg·m²):</strong> rotating-component inertia is omitted (m_eq,rot = 0 per ${jc.clause}) — dynamic braking torque (M_dyn), peak power (P_peak) &amp; P_RMS are underestimated (enter bullwheel-referred J_rot or explicitly declare it is accounted for elsewhere)`;
      } else if (jc && jc.accountedElsewhere) {
        jrotTxt = isFa
          ? ` · <strong>فرض طراحی اعلام‌شده (<bdi dir="ltr">J_rot = 0 kg·m²</bdi>):</strong> کاربر صریحاً اعلام کرده اینرسی چرخان در جای دیگری حساب شده است (<bdi dir="ltr">${jc.clause}</bdi>)؛ در این کاربرگ <bdi dir="ltr">m_eq,rot = 0</bdi> بوده و سهم قطعات دوار از <bdi dir="ltr">M_dyn</bdi>، <bdi dir="ltr">P_peak</bdi> و <bdi dir="ltr">P_RMS</bdi> کسر شده است`
          : ` · <strong>Declared Design Assumption (J_rot = 0 kg·m²):</strong> user explicitly declared rotating inertia is accounted for elsewhere (${jc.clause}); m_eq,rot = 0 here so M_dyn, P_peak &amp; P_RMS exclude rotating components`;
      }
      desc = (isFa
        ? (m.motorOutOfRange
          ? `توان مورد نیاز <bdi dir="ltr">${m.reqIEC.toFixed(1)} kW</bdi> خارج از کاتالوگ استاندارد تک‌موتور (<bdi dir="ltr">≤ ${m.maxIEC} kW</bdi>) — نیاز به محرکه دوگانه یا سفارشی`
          : `توان مبنا <bdi dir="ltr">${m.reqIEC.toFixed(1)} kW</bdi> → موتور استاندارد انتخابی <bdi dir="ltr">IEC ${m.motorIEC} kW</bdi>`)
        : (m.motorOutOfRange
          ? `Required power ${m.reqIEC.toFixed(1)} kW exceeds single-motor IEC catalog (≤ ${m.maxIEC} kW) — custom/twin drive required`
          : `Required rating ${m.reqIEC.toFixed(1)} kW → selected IEC ${m.motorIEC} kW`)) + msTxt + jrotTxt + comboBadgeTxt;
      if (Array.isArray(chk.alerts)) {
        chk.alerts.forEach(a => {
          if (a.kind === 'chk10JrotZero' && jc) {
            inlineAlerts.push({
              targetId: a.targetId, severity: a.severity,
              html: isFa
                ? `محدودیت مدل: <bdi dir="ltr"><span class="sym"><i>J</i><sub>rot</sub></span> = 0 kg·m²</bdi> اینرسی چرخان را حذف می‌کند (<bdi dir="ltr">${jc.clause}</bdi>) — مقدار واقعی یا تیک «حساب‌شده در جای دیگر» را مشخص کنید`
                : `Model Limitation: <bdi dir="ltr"><span class="sym"><i>J</i><sub>rot</sub></span> = 0 kg·m²</bdi> omits rotating inertia (<bdi dir="ltr">${jc.clause}</bdi>) — enter J_rot or declare it accounted for elsewhere`,
              text: isFa
                ? `محدودیت مدل: J_rot = 0 kg·m² اینرسی چرخان را حذف می‌کند (${jc.clause})`
                : `Model Limitation: J_rot = 0 kg·m² omits rotating inertia (${jc.clause})`
            });
          }
        });
      }
    } else if (chk.id === 'CHK-11') {
      name = isFa
        ? 'پایداری واگن در برابر واژگونی باد جانبی — در حال بهره‌برداری (<span class="sym"><i>S</i><sub>ot</sub> = <i>M</i><sub>rest</sub> / <i>M</i><sub>ot</sub></span>)'
        : 'Lateral Wind Overturning Stability — In Operation (<span class="sym"><i>S</i><sub>ot</sub> = <i>M</i><sub>rest</sub> / <i>M</i><sub>ot</sub></span>)';
      actual = Number.isFinite(m.Sot) ? m.Sot.toFixed(2) : '∞';
      limit = `≥ ${m.otSfMin.toFixed(2)} (EN & GB)`;
      tableLimit = `≥ ${m.otSfMin.toFixed(2)}`;
      desc = (isFa
        ? `<bdi dir="ltr"><span class="sym"><i>M</i><sub>rest</sub></span> = ${m.MrestKnm.toFixed(2)} kN·m</bdi> (واگن خالی، بدون مسافر/برف) / <bdi dir="ltr"><span class="sym"><i>M</i><sub>ot</sub></span> = ${m.MotKnm.toFixed(2)} kN·m</bdi> (<bdi dir="ltr"><span class="sym"><i>F</i><sub>w,⊥</sub></span> = ${m.FwKn.toFixed(2)} kN, <span class="sym"><i>c</i><sub>f</sub></span> = ${m.cf.toFixed(1)}</bdi> طبق ${m.cfSrc}) — فرض هندسی طراح: <bdi dir="ltr"><span class="sym"><i>b</i><sub>g</sub></span> = ${m.trackGauge.toFixed(3)} m, <span class="sym"><i>h</i><sub>w</sub></span> = ${m.windHeight.toFixed(2)} m</bdi>`
        : `M_rest = ${m.MrestKnm.toFixed(2)} kN·m (empty car, excl. pax/snow) / M_ot = ${m.MotKnm.toFixed(2)} kN·m (F_w,⊥ = ${m.FwKn.toFixed(2)} kN, c_f = ${m.cf.toFixed(1)} per ${m.cfSrc}) — designer assumptions: b_g = ${m.trackGauge.toFixed(3)} m, h_w = ${m.windHeight.toFixed(2)} m`) + comboBadgeTxt;
    } else if (chk.id === 'CHK-12') {
      name = isFa
        ? 'پایداری واژگونی باد خارج از بهره‌برداری و وضعیت پناهگاه ایستگاه (<span class="sym"><i>S</i><sub>ot,oos</sub></span>)'
        : 'Out-of-Service Wind Overturning &amp; Station Shelter (<span class="sym"><i>S</i><sub>ot,oos</sub></span>)';
      limit = `≥ ${m.otSfMin.toFixed(2)} (EN & GB)`;
      tableLimit = `≥ ${m.otSfMin.toFixed(2)}`;
      const enSotTxt = Number.isFinite(m.en.Sot) ? m.en.Sot.toFixed(2) : '∞';
      const gbSotTxt = Number.isFinite(m.gb.Sot) ? m.gb.Sot.toFixed(2) : '∞';
      if (m.sheltered) {
        actual = isFa ? 'معاف (دارای پناهگاه)' : 'Exempt (Sheltered)';
        tableActual = '—';
        shortReason = isFa ? 'ایستگاه دارای پناهگاه باد (معاف)' : 'Wind-sheltered station (exempt)';
        desc = isFa
          ? `واگن‌ها در ایستگاه دارای پناهگاه باد اعلام شده‌اند — چک واژگونی خارج از بهره‌برداری طبق <bdi dir="ltr">${m.en.clause}</bdi> و <bdi dir="ltr">${m.gb.clause}</bdi> معاف/غیرکاربردی است (مرجع در نبود پناهگاه: <bdi dir="ltr">EN: ${enSotTxt}</bdi> در <bdi dir="ltr">${m.en.q.toFixed(2)} kN/m²</bdi>${strict ? ` | <bdi dir="ltr">GB: ${gbSotTxt}</bdi> در <bdi dir="ltr">${m.gb.q.toFixed(2)} kN/m²</bdi>` : ''}). کفایت سازه‌ای پناهگاه باد ایستگاه و الزام پارک واگن داخل ایستگاه سرپوشیده باید در دستورالعمل بهره‌برداری تثبیت شود.`
          : `Carriages declared wind-sheltered inside station buildings — out-of-service overturning check omitted/exempt per ${m.en.clause} &amp; ${m.gb.clause} (unsheltered ref.: EN ${enSotTxt} at ${m.en.q.toFixed(2)} kN/m²${strict ? ` | GB ${gbSotTxt} at ${m.gb.q.toFixed(2)} kN/m²` : ''}). Verify station wind-protection structure and require sheltered parking in operating manual.`;
      } else {
        actual = strict ? `${enSotTxt} (EN) | ${gbSotTxt} (GB)` : enSotTxt;
        tableActual = strict ? `${enSotTxt} / ${gbSotTxt}` : enSotTxt;
        const gbPartFa = strict
          ? ` | معیار GB: <bdi dir="ltr"><span class="sym"><i>S</i><sub>ot,oos</sub></span> = ${gbSotTxt}</bdi> (<bdi dir="ltr">q = ${m.gb.q.toFixed(2)} kN/m², c_f = ${m.gb.cf.toFixed(1)}, F_w,oos = ${m.gb.FwKn.toFixed(2)} kN, M_ot = ${m.gb.MotKnm.toFixed(2)} kN·m</bdi>؛ حاکم: <bdi dir="ltr">${m.governingStd}</bdi>)`
          : '';
        const gbPartEn = strict
          ? ` | GB: S_ot,oos = ${gbSotTxt} (q = ${m.gb.q.toFixed(2)} kN/m², c_f = ${m.gb.cf.toFixed(1)}, F_w,oos = ${m.gb.FwKn.toFixed(2)} kN, M_ot = ${m.gb.MotKnm.toFixed(2)} kN·m; governing: ${m.governingStd})`
          : '';
        desc = isFa
          ? `ایستگاه بدون پناهگاه باد — معیار EN: <bdi dir="ltr"><span class="sym"><i>S</i><sub>ot,oos</sub></span> = ${enSotTxt}</bdi> (<bdi dir="ltr">q = ${m.en.q.toFixed(2)} kN/m², c_f = ${m.en.cf.toFixed(1)}, F_w,oos = ${m.en.FwKn.toFixed(2)} kN, M_ot = ${m.en.MotKnm.toFixed(2)} kN·m</bdi>)${gbPartFa} — <bdi dir="ltr"><span class="sym"><i>M</i><sub>rest</sub></span> = ${m.MrestKnm.toFixed(2)} kN·m</bdi> (واگن خالی، بدون مسافر/برف؛ کاملاً جدا از باد کارکرد و ترکیب‌های باد/یخ بهره‌برداری)`
          : `Unsheltered station — EN: S_ot,oos = ${enSotTxt} (q = ${m.en.q.toFixed(2)} kN/m², c_f = ${m.en.cf.toFixed(1)}, F_w,oos = ${m.en.FwKn.toFixed(2)} kN, M_ot = ${m.en.MotKnm.toFixed(2)} kN·m)${gbPartEn} — M_rest = ${m.MrestKnm.toFixed(2)} kN·m (empty car, excl. pax/snow; independent of operating wind &amp; operating wind/ice combos)`;
      }
    }

    if (govLoadTxt) desc += govLoadTxt;

    return {
      id: chk.id, status: chk.status, name, actual, limit,
      tableActual: tableActual !== null ? tableActual : actual,
      tableLimit: tableLimit !== null ? tableLimit : limit,
      shortReason,
      govComboId: chk.govCombo ? chk.govCombo.id : null,
      subLimits, util: chk.util, desc, clause,
      clauseParts: Array.isArray(chk.clauseParts) ? chk.clauseParts : [],
      refIds: Array.isArray(chk.refIds) ? chk.refIds : [],
      inlineAlerts,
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
      case 'stepMismatch':
        return {
          text: isFa
            ? `${lblOf(issue.fieldKey)}: مقدار ${issue.val} با گام مجاز فیلد (${issue.step}) هم‌خوانی ندارد`
            : `${lblOf(issue.fieldKey)}: value ${issue.val} does not align with allowed field step (${issue.step})`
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
      case 'brakeDecelOrder': {
        const text = isFa
          ? `ناسازگاری فیزیکی ترمزها: شتاب ترمز سرویس (a_b,serv = ${Number(issue.abServ).toFixed(2)} m/s²) نمی‌تواند بزرگ‌تر از ترمز اضطراری (a_b,emg = ${Number(issue.abEmerg).toFixed(2)} m/s²) باشد (الزام a_b,serv ≤ a_b,emg)`
          : `Braking Hierarchy Error: Service brake deceleration (a_b,serv = ${Number(issue.abServ).toFixed(2)} m/s²) cannot exceed emergency brake deceleration (a_b,emg = ${Number(issue.abEmerg).toFixed(2)} m/s²) (requires a_b,serv ≤ a_b,emg)`;
        if (!issue.inline) return { text };
        const html = isFa
          ? `شتاب ترمز سرویس (<bdi dir="ltr">${Number(issue.abServ).toFixed(2)} m/s²</bdi>) نمی‌تواند بزرگ‌تر از ترمز اضطراری (<bdi dir="ltr">${Number(issue.abEmerg).toFixed(2)} m/s²</bdi>) باشد (<bdi dir="ltr">a_b,serv ≤ a_b,emg</bdi>)`
          : `Service brake decel (<bdi dir="ltr">${Number(issue.abServ).toFixed(2)} m/s²</bdi>) cannot exceed emergency brake decel (<bdi dir="ltr">${Number(issue.abEmerg).toFixed(2)} m/s²</bdi>) (<bdi dir="ltr">a_b,serv ≤ a_b,emg</bdi>)`;
        return { text, inline: { fieldId: issue.fieldId, severity: 'fail', html, text } };
      }
      case 'jrotElsewhereConflict':
        return {
          text: isFa
            ? `تعارض اینرسی چرخان: وقتی J_rot = ${issue.Jrot} kg·m² بزرگ‌تر از صفر است، گزینه jrotAccountedElsewhere نمی‌تواند true باشد`
            : `Rotary inertia conflict: jrotAccountedElsewhere cannot be true when J_rot = ${issue.Jrot} kg·m² > 0`
        };
      case 'legacyMissingJrotBasis':
        return {
          text: isFa
            ? 'فایل JSON قدیمی با J_rot = 0 فاقد اعلام صریح jrotAccountedElsewhere بود؛ روی false تنظیم شد و هشدار محدودیت مدل (EN 12930 §9.4 / GB 19402 §5.3.2) فعال است'
            : 'Legacy JSON with J_rot = 0 omitted jrotAccountedElsewhere — defaulted to false with Model Limitation warning active (EN 12930 §9.4 / GB 19402 §5.3.2)'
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
        const keyPrefix = issue.fieldKey && !issue.inline ? `${lblOf(issue.fieldKey)}: ` : '';
        const text = isFa
          ? `${keyPrefix}مسافر واگن ${issue.carNum} (${issue.pax}) نمی‌تواند بیش از ظرفیت واگن (${issue.cap}) باشد`
          : `${keyPrefix}Car ${issue.carNum} passengers (${issue.pax}) cannot exceed carriage capacity (${issue.cap})`;
        if (!issue.inline) return { text };
        const html = isFa
          ? `مسافر واگن ${issue.carNum} (<bdi dir="ltr">${issue.pax}</bdi>) بیش از ظرفیت واگن (<bdi dir="ltr">≤ ${issue.cap}</bdi>) است`
          : `Car ${issue.carNum} passengers (<bdi dir="ltr">${issue.pax}</bdi>) exceed carriage capacity (<bdi dir="ltr">≤ ${issue.cap}</bdi>)`;
        return { text, inline: { fieldId: issue.fieldId, severity: 'fail', html, text } };
      }
      case 'loadModePaxConflict':
        return {
          text: isFa
            ? `تعارض حالت بارگذاری و تعداد مسافر (${lblOf(issue.fieldKey)}): در حالت loadMode=${issue.loadMode} مقدار مورد انتظار ${issue.expected} است اما ${issue.actual} وارد شده`
            : `Loading mode / passenger conflict (${lblOf(issue.fieldKey)}): loadMode=${issue.loadMode} requires ${issue.expected}, but got ${issue.actual}`
        };
      case 'customLoadPaxConflict':
        return {
          text: isFa
            ? `تعارض مسافر دستی و مسافر فعال (${lblOf(issue.fieldKey)} / ${issue.customKey}): در حالت custom مقدار ${issue.customKey}=${issue.customVal} با مقدار ${issue.paxVal} هم‌خوانی ندارد`
            : `Custom/active passenger conflict (${lblOf(issue.fieldKey)} / ${issue.customKey}): in custom mode ${issue.customKey}=${issue.customVal} disagrees with ${issue.paxVal}`
        };
      case 'customPaxConflict':
        return {
          text: isFa
            ? `تعارض فیلد تکراری (${lblOf(issue.fieldKey)}): مقدار ریشه (${issue.rootVal}) با داخل inputs (${issue.inputVal}) هم‌خوانی ندارد`
            : `Duplicate field conflict (${lblOf(issue.fieldKey)}): root value (${issue.rootVal}) disagrees with inputs.${issue.fieldKey} (${issue.inputVal})`
        };
      case 'invalidProjectNote':
        return {
          text: isFa
            ? 'فیلد فراداده projectNote باید رشته متنی (string) باشد'
            : 'Metadata field projectNote must be a string'
        };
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
      case 'ropeCoreConflict':
        return {
          text: isFa
            ? `تعارض نوع مغزی کابل (ropeCore): مقدار ریشه (${issue.rootVal}) با داخل inputs (${issue.inputVal}) هم‌خوانی ندارد`
            : `Rope core conflict (ropeCore): root value (${issue.rootVal}) disagrees with inputs.ropeCore (${issue.inputVal})`
        };
      case 'ropeCatalogConflict':
        return {
          text: isFa
            ? `تعارض کاتالوگ کابل (ropeCatalog): مقدار ریشه (${issue.rootVal}) با داخل inputs (${issue.inputVal}) هم‌خوانی ندارد`
            : `Rope catalog conflict (ropeCatalog): root value (${issue.rootVal}) disagrees with inputs.ropeCatalog (${issue.inputVal})`
        };
      case 'ropeCatalogMismatch': {
        const expTxt = issue.expMbl !== null && issue.expQ !== null
          ? `d=${issue.expD} mm, MBL=${issue.expMbl} kN, q=${issue.expQ} kg/m`
          : `d=${issue.expD} mm`;
        return {
          text: isFa
            ? `ناسازگاری کاتالوگ کابل (ropeCatalog=${issue.catalogKey}، مغزی ${issue.core}): مقادیر ورودی (d=${issue.d}, MBL=${issue.mbl}, q=${issue.q}) با ردیف کاتالوگ (${expTxt}) هم‌خوانی ندارد — برای مقادیر سفارشی ropeCatalog را روی custom قرار دهید`
            : `Rope catalog mismatch (ropeCatalog=${issue.catalogKey}, core ${issue.core}): values (d=${issue.d}, MBL=${issue.mbl}, q=${issue.q}) do not match catalog row (${expTxt}) — set ropeCatalog="custom" for custom values`
        };
      }
      case 'ropeCorePropsMismatch':
        return {
          text: isFa
            ? `ناسازگاری نوع مغزی با مشخصات کابل: ropeCore=${issue.core} انتخاب شده اما مقادیر (d=${issue.d}, MBL=${issue.mbl}, q=${issue.q}) دقیقاً متعلق به کاتالوگ ${issue.matchedCore} است`
            : `Rope core/property mismatch: ropeCore=${issue.core} declared, but (d=${issue.d}, MBL=${issue.mbl}, q=${issue.q}) exactly matches the ${issue.matchedCore} catalog`
        };
      case 'invalidTimestamp':
        return { text: isFa ? 'فیلد timestamp باید رشته باشد' : 'timestamp must be a string' };
      case 'invalidBoolean':
        return { text: isFa ? `فیلد ${issue.key}: باید مقدار بولی (true/false) باشد` : `${issue.key}: must be a boolean (true/false)` };
      case 'legacyMissingWheelType':
        return {
          text: isFa
            ? `فیلد نوع چرخ واگن (wheelType) در فایل JSON قدیمی وجود نداشت و روی پیش‌فرض «چرخ فولادی (${issue.defaultValue})» مطابق EN 12930 §7.2.3 تنظیم شد (مقدار f_r فایل حفظ شد)`
            : `wheelType was missing in legacy JSON — defaulted to "${issue.defaultValue}" per BS EN 12930 §7.2.3 (explicit f_r preserved)`
        };
      case 'legacyMissingSheaveBearing':
        return {
          text: isFa
            ? `فیلد نوع یاتاقان فلکه برگشت (sheaveBearing) در فایل JSON قدیمی وجود نداشت و روی پیش‌فرض «یاتاقان غلتشی (${issue.defaultValue})» مطابق EN 12930 §7.2.3 و GB §3.6.5 تنظیم شد`
            : `sheaveBearing was missing in legacy JSON — defaulted to "${issue.defaultValue}" per BS EN 12930 §7.2.3 & GB 19402 §3.6.5`
        };
      case 'legacyMissingStationShelter':
        return {
          text: isFa
            ? `فیلد وضعیت پناهگاه باد ایستگاه (stationWindShelter) در فایل JSON قدیمی وجود نداشت و روی پیش‌فرض محافظه‌کارانه «بدون پناهگاه (${issue.defaultValue})» تنظیم شد — چک واژگونی خارج از بهره‌برداری CHK-12 فعال است و نتیجه قبلی بی‌صدا حفظ نمی‌شود`
            : `stationWindShelter was missing in legacy JSON — defaulted conservatively to "${issue.defaultValue}" (out-of-service overturning CHK-12 is now active; prior PASS results are not silently preserved)`
        };
      default:
        return { text: String(issue.code || 'Validation error') };
    }
  }

  function formatPresetCustomAdjustNotice(adj, presetKey, lang) {
    if (!adj || !adj.adjusted) return null;
    const useLang = resolveLang(lang);
    const isFa = useLang === 'fa';
    const presetNameKeys = {
      urban12: 'presetUrban',
      mountain12: 'presetMountain',
      short10: 'presetShort',
      boundary: 'presetBoundary'
    };
    const pDict = I18N[useLang] || I18N.en;
    const presetTitle = (presetNameKeys[presetKey] && pDict[presetNameKeys[presetKey]]) || presetKey;
    const prevPair = `${adj.prevUpDisplay}/${adj.prevDownDisplay}`;
    const nextPair = `${adj.nextUp}/${adj.nextDown}`;
    if (adj.reason === 'resetInvalid') {
      const text = isFa
        ? `با تغییر سناریو به «${presetTitle}» (ظرفیت ${adj.cap} نفر)، مقادیر نامعتبر دستی Custom از ${prevPair} به ${nextPair} در بازه معتبر تنظیم شد.`
        : `Preset switched to "${presetTitle}" (cap = ${adj.cap}): invalid Custom passengers were reset from ${prevPair} to ${nextPair}.`;
      const inlineText = isFa
        ? `تنظیم خودکار پس از تغییر سناریو: Custom از ${prevPair} به ${nextPair} (ظرفیت ${adj.cap} نفر)`
        : `Adjusted on preset switch: Custom ${prevPair} → ${nextPair} (cap = ${adj.cap})`;
      return { text, inlineText };
    }
    const text = isFa
      ? `با تغییر سناریو به «${presetTitle}» (ظرفیت ${adj.cap} نفر)، مقادیر دستی Custom از ${prevPair} به ${nextPair} محدود شد تا در بازه معتبر ظرفیت جدید باشد.`
      : `Preset switched to "${presetTitle}" (cap = ${adj.cap}): Custom passengers were clamped from ${prevPair} to ${nextPair} to fit the new carriage capacity.`;
    const inlineText = isFa
      ? `تنظیم پس از تغییر سناریو: Custom از ${prevPair} به ${nextPair} محدود شد (ظرفیت جدید: ${adj.cap} نفر)`
      : `Clamped on preset switch: Custom ${prevPair} → ${nextPair} (new cap = ${adj.cap})`;
    return { text, inlineText };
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
    const oos = r.outOfServiceOverturning;
    const oosMinTxt = oos ? oos.otSfMin.toFixed(2) : ENV_STD.OT_SF_OOS_MIN.toFixed(2);
    const oosSummaryFa = oos
      ? (oos.sheltered
        ? ` <strong>واژگونی خارج از بهره‌برداری (<bdi class="mono">CHK-12</bdi>):</strong> وضعیت ایستگاه «دارای پناهگاه باد» اعلام شده و چک خارج از بهره‌برداری طبق <bdi class="mono">${oos.en.clause}</bdi> و <bdi class="mono">${oos.gb.clause}</bdi> معاف (<bdi class="mono">N/A</bdi>) است (مرجع در نبود پناهگاه: <bdi class="mono">EN S_ot,oos = ${oos.en.Sot.toFixed(2)}</bdi> در <bdi class="mono">${oos.en.q.toFixed(2)} kN/m²</bdi>، <bdi class="mono">GB S_ot,oos = ${oos.gb.Sot.toFixed(2)}</bdi> در <bdi class="mono">${oos.gb.q.toFixed(2)} kN/m²</bdi>)؛ کفایت سازه‌ای پناهگاه ایستگاه و الزام پارک در پناهگاه باید در دستورالعمل بهره‌برداری قید شود.`
        : ` <strong>واژگونی خارج از بهره‌برداری (<bdi class="mono">CHK-12</bdi> — ایستگاه بدون پناهگاه باد):</strong> به‌صورت کاملاً جدا از باد کارکرد و ترکیب‌های باد/یخ بهره‌برداری بررسی می‌شود — <bdi class="mono">EN: q = ${oos.en.q.toFixed(2)} kN/m², c_f = ${oos.en.cf.toFixed(1)}, F_w,oos = ${oos.en.FwKn.toFixed(2)} kN, S_ot,oos = ${oos.en.Sot.toFixed(2)} (≥ ${oosMinTxt})</bdi>${strict ? ` | <bdi class="mono">GB: q = ${oos.gb.q.toFixed(2)} kN/m², c_f = ${oos.gb.cf.toFixed(1)}, F_w,oos = ${oos.gb.FwKn.toFixed(2)} kN, S_ot,oos = ${oos.gb.Sot.toFixed(2)} (≥ ${oosMinTxt})</bdi> (حاکم: <bdi class="mono">${oos.governingStd}</bdi>)` : ''} (<bdi class="mono">${oos.en.clause}</bdi>${strict ? ` / <bdi class="mono">${oos.gb.clause}</bdi>` : ''}).`)
      : '';
    const oosSummaryEn = oos
      ? (oos.sheltered
        ? ` <strong>Out-of-Service Overturning (<bdi class="mono">CHK-12</bdi>):</strong> Station declared wind-sheltered — out-of-service overturning check omitted/exempt (<bdi class="mono">N/A</bdi>) per <bdi class="mono">${oos.en.clause}</bdi> &amp; <bdi class="mono">${oos.gb.clause}</bdi> (unsheltered ref.: <bdi class="mono">EN S_ot,oos = ${oos.en.Sot.toFixed(2)}</bdi> at <bdi class="mono">${oos.en.q.toFixed(2)} kN/m²</bdi>, <bdi class="mono">GB S_ot,oos = ${oos.gb.Sot.toFixed(2)}</bdi> at <bdi class="mono">${oos.gb.q.toFixed(2)} kN/m²</bdi>); station wind-protection structure and sheltered-parking rule must be verified in the operating manual.`
        : ` <strong>Out-of-Service Overturning (<bdi class="mono">CHK-12</bdi> — Unsheltered Station):</strong> Evaluated separately from operating wind &amp; operating wind/ice combos — <bdi class="mono">EN: q = ${oos.en.q.toFixed(2)} kN/m², c_f = ${oos.en.cf.toFixed(1)}, F_w,oos = ${oos.en.FwKn.toFixed(2)} kN, S_ot,oos = ${oos.en.Sot.toFixed(2)} (≥ ${oosMinTxt})</bdi>${strict ? ` | <bdi class="mono">GB: q = ${oos.gb.q.toFixed(2)} kN/m², c_f = ${oos.gb.cf.toFixed(1)}, F_w,oos = ${oos.gb.FwKn.toFixed(2)} kN, S_ot,oos = ${oos.gb.Sot.toFixed(2)} (≥ ${oosMinTxt})</bdi> (governing: <bdi class="mono">${oos.governingStd}</bdi>)` : ''} (<bdi class="mono">${oos.en.clause}</bdi>${strict ? ` / <bdi class="mono">${oos.gb.clause}</bdi>` : ''}).`)
      : '';
    const snowFormulaTxt = `${ENV_STD.SNOW_DEPTH_M} m × ${ENV_STD.SNOW_UNIT_WT_KN_M3} kN/m³ = ${ENV_STD.SNOW_PRESSURE_KN_M2.toFixed(2)} kN/m²`;
    const activeSummary = isFa
      ? `<strong>1. خلاصه بارهای محیطی فعال و پایداری واژگونی:</strong> فشار باد کارکرد <bdi class="mono">q_w = ${s.windQ.toFixed(2)} kN/m²</bdi>، ضریب شکل <bdi class="mono">c_f = ${r.cf.toFixed(1)}</bdi> (<bdi class="mono">${cfClause}</bdi>)، نیروی باد عرضی عمود بر محور ریل <bdi class="mono">F_w,⊥ = ${r.FwKn.toFixed(2)} kN</bdi> (<bdi class="mono">BS EN 13107 §7.3.3.7</bdi>) و ضریب ایمنی واژگونی در حال بهره‌برداری <bdi class="mono">S_ot = ${r.Sot.toFixed(2)} (≥ ${otMinTxt})</bdi> با <bdi class="mono">M_rest = ${r.MrestKnm.toFixed(2)} kN·m</bdi> (واگن خالی) و <bdi class="mono">M_ot = ${r.MotKnm.toFixed(2)} kN·m</bdi> (فرض‌های هندسی طراح: <bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>، <bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>).`
        + oosSummaryFa
        + (r.iceEnabled
          ? ` <strong>بار یخ کابل فعال:</strong> <bdi class="mono">w_ice = ${r.wIceNm.toFixed(2)} N/m (q_ice = ${r.qIceKgM.toFixed(2)} kg/m)</bdi> مطابق <bdi class="mono">${ENV_STD.ICE_LOAD_CLAUSE}</bdi> با ارزیابی جداگانه هر دو ترکیب <bdi class="mono">${ENV_STD.ICE_COMBO_CLAUSE}</bdi> (بدون ترکیب مصنوعی 100%+100%): حاکم واژگونی = <strong>${comboLabel(r.envCombos.governing.wind)}</strong> | حاکم کشش/موتور/ترمز = <strong>${comboLabel(r.envCombos.governing.tension)}</strong> / <strong>${comboLabel(r.envCombos.governing.motor)}</strong>.`
          : '')
        + (r.snowEnabled
          ? ` <strong>بار برف سقف واگن فعال:</strong> <bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi> با فشار <bdi class="mono">${snowFormulaTxt}</bdi> (<bdi class="mono">GB 19402 §3.6.8.3</bdi>) ← جرم افزوده <bdi class="mono">m_snow = ${r.mSnow.toFixed(1)} kg</bdi>؛ علاوه بر برف متقارن روی هر دو واگن، <strong>برف یک‌طرفه روی هر دو واگن و جهت</strong> (<bdi class="mono">n+snow/0</bdi>، <bdi class="mono">0/n+snow</bdi> و ترکیبات نامتقارن) نیز طبق <bdi class="mono">EN 12930 §7.5.1 &amp; §8.1</bdi> در پوش طراحی، گشتاور نگهداری استاتیکی (<bdi class="mono">M_stat</bdi>)، ترمز و اویلر بررسی می‌شود (بدون اثر پایدارکننده در <bdi class="mono">M_rest</bdi>). <em>یادداشت EN 13796-1 §6.2.16(a)(2):</em> کلید برف سقف صرفاً افزایش جرم را مدل می‌کند و افزایش خودکار سطح بادگیر (<bdi class="mono">A_ref</bdi>) لحاظ نشده است؛ در صورت نیاز مستقیماً در <bdi class="mono">A_ref</bdi> وارد شود.`
          : '')
      : `<strong>1. Active Environmental Loads & Overturning Stability:</strong> Operating wind pressure <bdi class="mono">q_w = ${s.windQ.toFixed(2)} kN/m²</bdi>, shape factor <bdi class="mono">c_f = ${r.cf.toFixed(1)}</bdi> (${cfClause}), lateral wind perpendicular to rail <bdi class="mono">F_w,⊥ = ${r.FwKn.toFixed(2)} kN</bdi> (BS EN 13107 §7.3.3.7), and in-operation overturning safety factor <bdi class="mono">S_ot = ${r.Sot.toFixed(2)} (≥ ${otMinTxt})</bdi> with <bdi class="mono">M_rest = ${r.MrestKnm.toFixed(2)} kN·m</bdi> (empty car) and <bdi class="mono">M_ot = ${r.MotKnm.toFixed(2)} kN·m</bdi> (designer assumptions: <bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>, <bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>).`
        + oosSummaryEn
        + (r.iceEnabled
          ? ` <strong>Rope Ice Active:</strong> <bdi class="mono">w_ice = ${r.wIceNm.toFixed(2)} N/m (q_ice = ${r.qIceKgM.toFixed(2)} kg/m)</bdi> per ${ENV_STD.ICE_LOAD_CLAUSE} with separate evaluation of both ${ENV_STD.ICE_COMBO_CLAUSE} combinations (no artificial 100%+100%): Overturning governing = <strong>${comboLabel(r.envCombos.governing.wind)}</strong> | Tension/Drive/Brake governing = <strong>${comboLabel(r.envCombos.governing.tension)}</strong> / <strong>${comboLabel(r.envCombos.governing.motor)}</strong>.`
          : '')
        + (r.snowEnabled
          ? ` <strong>Carriage Roof Snow Active:</strong> <bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi> at <bdi class="mono">${snowFormulaTxt}</bdi> (GB 19402 §3.6.8.3) → added mass <bdi class="mono">m_snow = ${r.mSnow.toFixed(1)} kg</bdi>; in addition to symmetric snow on both cars, <strong>one-sided roof snow across both cars/directions</strong> (<bdi class="mono">n+snow/0</bdi>, <bdi class="mono">0/n+snow</bdi>, etc.) is evaluated in the Design Envelope, static holding torque (<bdi class="mono">M_stat</bdi>), braking, and Euler traction per <bdi class="mono">EN 12930 §7.5.1 &amp; §8.1</bdi> (excluded from stabilizing <bdi class="mono">M_rest</bdi>). <em>Note (EN 13796-1 §6.2.16(a)(2)):</em> Roof snow models mass addition only and does NOT auto-enlarge wind area <bdi class="mono">A_ref</bdi>; add directly to <bdi class="mono">A_ref</bdi> if required.`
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

    const ropeFcSpec = ROPE_STD.FC;
    const ropeIwSpec = ROPE_STD.IWRC;
    const ropeCl = ROPE_STD.CLAUSES;
    const ropeProvNoteFa = ` <strong>منشأ کاتالوگ کابل و محدودیت مغزی فولادی (<bdi class="mono">F-07 / CHK-03</bdi>):</strong> جداول داخلی <bdi class="mono">6×36-FC</bdi> (<bdi class="mono">K₁=${ropeFcSpec.K.toFixed(3)}, W₁=${ropeFcSpec.W.toFixed(3)}</bdi>) <strong>تأییدشده با متن کامل استاندارد نیستند</strong> زیرا فایل <bdi class="mono">EN 12385-8:2002</bdi> موجود در منابع پروژه فقط پیش‌نمایش 11 صفحه‌ای تا جدول 3 است و جدول 4 و پیوست C در آن وجود ندارد؛ بنابراین مقادیر <bdi class="mono">FC</bdi> مرجع موقت بوده و مستلزم راستی‌آزمایی با متن کامل استاندارد یا گواهی سازنده‌اند. جدول <bdi class="mono">6×36-IWRC</bdi> (<bdi class="mono">K₂=${ropeIwSpec.K.toFixed(3)}, W₂=${ropeIwSpec.W.toFixed(3)}</bdi>) از <bdi class="mono">${ropeCl.EN_12385_4_T9}</bdi> (کابل بالابری عمومی؛ و قطر <bdi class="mono">30 mm</bdi> فرمولی خارج از ردیف جدول 9) استخراج شده و مطابق <bdi class="mono">${ropeCl.EN_TABLE3}</bdi> استاندارد حاکم بر کابل کشنده فونیکولار (<bdi class="mono">EN 12385-8</bdi>) نیست. در معیار <bdi class="mono">EN + GB 19402</bdi> مغزی الیافی (<bdi class="mono">FC</bdi>) برای کابل کشنده و تعادل الزامی (<bdi class="mono">${ropeCl.GB_CORE_MANDATE}</bdi>) و <bdi class="mono">IWRC</bdi> مردود است؛ در حلقه بسته اسپلایس‌شده <bdi class="mono">EN</bdi> نیز احتساب سهم <bdi class="mono">MBL</bdi> مغزی فولادی غیرمجاز است (<bdi class="mono">${ropeCl.EN_12385_8_S55}</bdi> و <bdi class="mono">${ropeCl.EN_TABLE3}</bdi>)؛ و در حلقه باز بدون اسپلایس <bdi class="mono">EN</bdi> استفاده از <bdi class="mono">IWRC</bdi> صرفاً به‌صورت مشروط با مغزی فولادی هم‌تاب دارای گواهی سازنده، اتصال انتهایی مجاز <bdi class="mono">${ropeCl.EN_TABLE4_ENDFIX}</bdi> (سوکت ریختگی، کلمپی، درام یا گوه‌ای) و اعمال راندمان اتصال انتهایی روی <bdi class="mono">F_min</bdi> مجاز است.`;
    const ropeProvNoteEn = ` <strong>Wire-Rope Catalog Provenance &amp; IWRC Core Policy (<bdi class="mono">F-07 / CHK-03</bdi>):</strong> Built-in <bdi class="mono">6×36-FC</bdi> values (<bdi class="mono">K₁=${ropeFcSpec.K.toFixed(3)}, W₁=${ropeFcSpec.W.toFixed(3)}</bdi>) are <strong>NOT verified against full standard text</strong> because the project reference holds only an 11-page <bdi class="mono">EN 12385-8:2002</bdi> preview stopping at Table 3 (Table 4 &amp; Annex C are absent); FC entries are provisional reference values requiring confirmation from full <bdi class="mono">EN 12385-8</bdi> or a manufacturer certificate. Built-in <bdi class="mono">6×36-IWRC</bdi> values (<bdi class="mono">K₂=${ropeIwSpec.K.toFixed(3)}, W₂=${ropeIwSpec.W.toFixed(3)}</bdi>) come from general-lifting <bdi class="mono">${ropeCl.EN_12385_4_T9}</bdi> (with <bdi class="mono">d = 30 mm</bdi> formula-derived outside Table 9) and are NOT <bdi class="mono">EN 12385-8</bdi> cableway-certified per <bdi class="mono">${ropeCl.EN_TABLE3}</bdi>. Under <bdi class="mono">EN + GB 19402</bdi>, fibre core (<bdi class="mono">FC</bdi>) is mandatory for haul and counter ropes (<bdi class="mono">${ropeCl.GB_CORE_MANDATE}</bdi>) so <bdi class="mono">IWRC</bdi> fails; in EN spliced Closed Loop, full steel-core <bdi class="mono">MBL</bdi> is prohibited (<bdi class="mono">${ropeCl.EN_12385_8_S55}</bdi> &amp; <bdi class="mono">${ropeCl.EN_TABLE3}</bdi>); in EN unspliced Open Loop, <bdi class="mono">IWRC</bdi> is conditionally permitted only with a certified parallel-laid steel core, approved <bdi class="mono">${ropeCl.EN_TABLE4_ENDFIX}</bdi> end fixing (filled/clamp/wedge socket or drum), and end-fixing efficiency verification on <bdi class="mono">F_min</bdi>.`;

    const abtInfo = r.abtLoop;
    const shInfo = r.sheaveBearing;
    const wheelLblFa = abtInfo && abtInfo.wheelType === 'pneumatic' ? 'تایر لاستیکی بادی' : 'چرخ فولادی روی ریل';
    const wheelLblEn = abtInfo && abtInfo.wheelType === 'pneumatic' ? 'Pneumatic tyres' : 'Steel wheels on rail';
    const bearLblFa = shInfo && shInfo.type === 'journal' ? 'یاتاقان لغزشی' : 'یاتاقان غلتشی';
    const bearLblEn = shInfo && shInfo.type === 'journal' ? 'Journal/plain bearings' : 'Roller bearings';
    const abtBearNoteFa = (abtInfo && shInfo)
      ? ` <strong>اصطکاک حلقه ابت، نوع چرخ و یاتاقان فلکه برگشت (<bdi class="mono">${abtInfo.clause}</bdi> / <bdi class="mono">${shInfo.clauseGb}</bdi>):</strong> نوع چرخ انتخابی «${wheelLblFa}» با ضریب غلتش خط مستقیم <bdi class="mono">f_r = ${s.fr.toFixed(3)}</bdi> (مرجع استاندارد <bdi class="mono">${abtInfo.straightStdFr.toFixed(3)}</bdi>) و ضریب قوس افقی دوراهی ابت <bdi class="mono">f_r,Abt = ${abtInfo.effectiveFr.toFixed(3)}</bdi> (حداقل بند <bdi class="mono">${abtInfo.minFr.toFixed(3)}</bdi>) در محدوده <bdi class="mono">[${abtInfo.startFrac.toFixed(2)}L, ${abtInfo.endFrac.toFixed(2)}L] = [${abtInfo.xStart.toFixed(1)} m, ${abtInfo.xEnd.toFixed(1)} m]</bdi> است و صرفاً روی رژیم‌هایی اعمال می‌شود که موقعیت واگن واقعاً وارد حلقه ابت شود (بدون اثر ساختگی روی شتاب‌گیری یا ترمز سرویس خارج از حلقه). اصطکاک یاتاقان فلکه برگشت (${bearLblFa}، <bdi class="mono">f_sheave = ${shInfo.coeff.toFixed(3)}</bdi>): ${shInfo.appliedToReturnSheave ? `جدا از اصطکاک چرخ و رولر روی بار یاتاقان فلکه برگشت (<bdi class="mono">2·T₀ = ${shInfo.returnSheaveBearingLoadKn.toFixed(1)} kN → ΔF = ${shInfo.returnSheaveFrictionKn.toFixed(2)} kN</bdi>) اعمال می‌شود` : 'در حلقه باز بدون فلکه برگشت برابر صفر است'}؛ تلفات یاتاقان فلکه محرک در راندمان گیربکس (<bdi class="mono">η</bdi>) لحاظ شده و دوباره شمرده نمی‌شود.`
      : '';
    const abtBearNoteEn = (abtInfo && shInfo)
      ? ` <strong>Abt Passing-Loop Friction, Wheel Type &amp; Return-Sheave Bearing (<bdi class="mono">${abtInfo.clause}</bdi> / <bdi class="mono">${shInfo.clauseGb}</bdi>):</strong> Explicit wheel type is "${wheelLblEn}" with straight-track <bdi class="mono">f_r = ${s.fr.toFixed(3)}</bdi> (standard ref. <bdi class="mono">${abtInfo.straightStdFr.toFixed(3)}</bdi>) and Abt horizontal-bend <bdi class="mono">f_r,Abt = ${abtInfo.effectiveFr.toFixed(3)}</bdi> (clause min <bdi class="mono">${abtInfo.minFr.toFixed(3)}</bdi>) strictly across <bdi class="mono">[${abtInfo.startFrac.toFixed(2)}L, ${abtInfo.endFrac.toFixed(2)}L] = [${abtInfo.xStart.toFixed(1)} m, ${abtInfo.xEnd.toFixed(1)} m]</bdi>, applied only where each phase physically enters the loop (no artificial Abt drag on acceleration/service braking outside the loop). Return-sheave bearing friction (${bearLblEn}, <bdi class="mono">f_sheave = ${shInfo.coeff.toFixed(3)}</bdi>): ${shInfo.appliedToReturnSheave ? `applied separately on closed-loop return-sheave bearing load (<bdi class="mono">2·T₀ = ${shInfo.returnSheaveBearingLoadKn.toFixed(1)} kN → ΔF = ${shInfo.returnSheaveFrictionKn.toFixed(2)} kN</bdi>)` : 'zero in Open Loop (no return sheave)'}; drive-sheave shaft bearing losses are included in drivetrain efficiency (<bdi class="mono">η</bdi>) with zero double-counting.`
      : '';

    const ms = r.motorSelection;
    const dt = r.driveTorque;
    const driveAssumpFa = ms
      ? ` <strong>زنجیره توان، گشتاور موتور و فرض‌های طراحی انتخاب IEC (<bdi class="mono">F-17</bdi>):</strong> توان اوج <bdi class="mono">P_peak = ${r.Ppeak.toFixed(2)} kW</bdi> از پروفیل واقعی سرعت و نیرو در هر دو جهت استخراج می‌شود (نه ضرب نیروی شروع در سرعت صفر در <bdi class="mono">v_peak</bdi>) و دور فلکه (<bdi class="mono">N_bull = ${r.Nbull.toFixed(2)} RPM</bdi>)، نسبت گیربکس (<bdi class="mono">GR = ${r.GR.toFixed(2)}:1</bdi>)، سرعت موتور (<bdi class="mono">${s.Nmotor} RPM</bdi>) و گشتاور شفت در یک نقطه کاری سازگار (${dt && dt.referencedToTriangularPeak ? `پروفیل مثلثی با <bdi class="mono">v_peak = ${r.vPeak.toFixed(2)} m/s</bdi>` : `سرعت نامی <bdi class="mono">v = ${s.v.toFixed(1)} m/s</bdi>`}) محاسبه می‌شوند. ضریب سرویس <bdi class="mono">K_s = ${ms.assumptions.Ks.value.toFixed(2)}</bdi> و تقسیم توان اوج بر <bdi class="mono">${ms.assumptions.peakDivisor.value.toFixed(1)}</bdi> <strong>فرض طراحی</strong> هستند (الزام <bdi class="mono">BS EN 12930 §9</bdi> یا <bdi class="mono">GB 19402 §5.3</bdi> نیستند؛ مراجع <bdi class="mono">IEC 60034-1</bdi>، <bdi class="mono">EN 13223</bdi> و <bdi class="mono">EN 13243</bdi> در منابع پروژه موجود نیستند) — توان بدون ضریب <bdi class="mono">${ms.rawContinuousReq.toFixed(2)} kW → ${ms.rawOutOfRange ? `>${r.maxIEC} kW` : `IEC ${ms.rawIecMotor} kW`}</bdi>، با <bdi class="mono">K_s</bdi>: <bdi class="mono">${ms.ksOnlyReq.toFixed(2)} kW → ${ms.ksOnlyOutOfRange ? `>${r.maxIEC} kW` : `IEC ${ms.ksOnlyIecMotor} kW`}</bdi> و انتخاب نهایی با <bdi class="mono">P_peak/${ms.assumptions.peakDivisor.value.toFixed(1)}</bdi>: <bdi class="mono">${ms.reqIEC.toFixed(2)} kW → ${ms.motorOutOfRange ? `>${r.maxIEC} kW` : `IEC ${ms.motorIEC} kW`}</bdi>.`
      : '';
    const driveAssumpEn = ms
      ? ` <strong>Drive Power Chain, Consistent Operating-Point Torque &amp; IEC Design Assumptions (<bdi class="mono">F-17</bdi>):</strong> Peak power <bdi class="mono">P_peak = ${r.Ppeak.toFixed(2)} kW</bdi> is evaluated along the actual velocity/force profile in both directions (never breakaway force at zero speed multiplied by <bdi class="mono">v_peak</bdi>), and bullwheel speed (<bdi class="mono">N_bull = ${r.Nbull.toFixed(2)} RPM</bdi>), gearbox ratio (<bdi class="mono">GR = ${r.GR.toFixed(2)}:1</bdi>), motor speed (<bdi class="mono">${s.Nmotor} RPM</bdi>), and shaft torque all reference one consistent operating point (${dt && dt.referencedToTriangularPeak ? `triangular peak <bdi class="mono">v_peak = ${r.vPeak.toFixed(2)} m/s</bdi>` : `nominal speed <bdi class="mono">v = ${s.v.toFixed(1)} m/s</bdi>`}). Service factor <bdi class="mono">K_s = ${ms.assumptions.Ks.value.toFixed(2)}</bdi> and peak divisor <bdi class="mono">${ms.assumptions.peakDivisor.value.toFixed(1)}</bdi> are explicitly <strong>design assumptions</strong> (not <bdi class="mono">BS EN 12930 §9</bdi> or <bdi class="mono">GB 19402 §5.3</bdi> mandates; <bdi class="mono">IEC 60034-1</bdi>, <bdi class="mono">EN 13223</bdi> &amp; <bdi class="mono">EN 13243</bdi> are absent from project refs) — unfactored continuous/RMS: <bdi class="mono">${ms.rawContinuousReq.toFixed(2)} kW → ${ms.rawOutOfRange ? `>${r.maxIEC} kW` : `IEC ${ms.rawIecMotor} kW`}</bdi>, with <bdi class="mono">K_s</bdi>: <bdi class="mono">${ms.ksOnlyReq.toFixed(2)} kW → ${ms.ksOnlyOutOfRange ? `>${r.maxIEC} kW` : `IEC ${ms.ksOnlyIecMotor} kW`}</bdi>, final with <bdi class="mono">P_peak/${ms.assumptions.peakDivisor.value.toFixed(1)}</bdi>: <bdi class="mono">${ms.reqIEC.toFixed(2)} kW → ${ms.motorOutOfRange ? `>${r.maxIEC} kW` : `IEC ${ms.motorIEC} kW`}</bdi>.`
      : '';

    const pc = r.physicalConsistency;
    let physConsFa = '';
    let physConsEn = '';
    if (pc) {
      const pcPartsFa = [];
      const pcPartsEn = [];
      if (pc.fr.belowStdMin) {
        pcPartsFa.push(`ضریب مقاومت غلتش چرخ (<bdi class="mono">f_r = ${pc.fr.val.toFixed(3)}</bdi>) کمتر از حداقل استاندارد <bdi class="mono">${pc.fr.stdMin.toFixed(3)}</bdi> (<bdi class="mono">${pc.fr.clause}</bdi>) است؛ این مقدار نیرو، توان محرکه و تقاضای اویلر را کم‌برآورد می‌کند و در <bdi class="mono">CHK-04</bdi> مردود است.`);
        pcPartsEn.push(`Wheel rolling resistance (<bdi class="mono">f_r = ${pc.fr.val.toFixed(3)}</bdi>) is below the standard minimum <bdi class="mono">${pc.fr.stdMin.toFixed(3)}</bdi> (<bdi class="mono">${pc.fr.clause}</bdi>); this underestimates drive power, peak tension, and Euler demand and fails <bdi class="mono">CHK-04</bdi>.`);
      }
      if (pc.froller.belowStdMin) {
        pcPartsFa.push(`ضریب مقاومت رولر کابل (<bdi class="mono">f_rol = ${pc.froller.val.toFixed(3)}</bdi>) کمتر از حداقل رولر لاینردار <bdi class="mono">${pc.froller.stdMin.toFixed(3)}</bdi> (<bdi class="mono">${pc.froller.clause}</bdi>) است؛ این مقدار توان و کشش را کم‌برآورد می‌کند و در <bdi class="mono">CHK-04</bdi> مردود است.`);
        pcPartsEn.push(`Line roller friction (<bdi class="mono">f_rol = ${pc.froller.val.toFixed(3)}</bdi>) is below the lined-roller standard minimum <bdi class="mono">${pc.froller.stdMin.toFixed(3)}</bdi> (<bdi class="mono">${pc.froller.clause}</bdi>); this underestimates drive power and rope tension and fails <bdi class="mono">CHK-04</bdi>.`);
      }
      if (pc.jrot.unacknowledgedZero) {
        pcPartsFa.push(`محدودیت مدل (<bdi class="mono">J_rot = 0 kg·m²</bdi> بدون اعلام محاسبه در جای دیگر): اینرسی چرخان قطعات دوار حذف شده (<bdi class="mono">m_eq,rot = 0</bdi>؛ <bdi class="mono">${pc.jrot.clause}</bdi>) و گشتاور دینامیکی ترمز (<bdi class="mono">M_dyn</bdi>)، <bdi class="mono">P_peak</bdi> و <bdi class="mono">P_RMS</bdi> کم‌برآورد می‌شوند (<bdi class="mono">CHK-10 WARN</bdi>).`);
        pcPartsEn.push(`Model Limitation (<bdi class="mono">J_rot = 0 kg·m²</bdi> without accounted-elsewhere declaration): rotating-component inertia is omitted (<bdi class="mono">m_eq,rot = 0</bdi>; <bdi class="mono">${pc.jrot.clause}</bdi>), underestimating dynamic braking torque (<bdi class="mono">M_dyn</bdi>), <bdi class="mono">P_peak</bdi>, and <bdi class="mono">P_RMS</bdi> (<bdi class="mono">CHK-10 WARN</bdi>).`);
      } else if (pc.jrot.accountedElsewhere) {
        pcPartsFa.push(`فرض طراحی اعلام‌شده (<bdi class="mono">J_rot = 0 kg·m²</bdi>): کاربر اعلام کرده اینرسی چرخان در جای دیگری حساب شده است (<bdi class="mono">${pc.jrot.clause}</bdi>)؛ در این محاسبه <bdi class="mono">m_eq,rot = 0</bdi> است و اثر قطعات دوار در <bdi class="mono">M_dyn</bdi>، <bdi class="mono">P_peak</bdi> و <bdi class="mono">P_RMS</bdi> منظور نشده است.`);
        pcPartsEn.push(`Declared Design Assumption (<bdi class="mono">J_rot = 0 kg·m²</bdi>): user declared rotating inertia is accounted for elsewhere (<bdi class="mono">${pc.jrot.clause}</bdi>); <bdi class="mono">m_eq,rot = 0</bdi> here so <bdi class="mono">M_dyn</bdi>, <bdi class="mono">P_peak</bdi>, and <bdi class="mono">P_RMS</bdi> exclude rotating components.`);
      } else {
        pcPartsFa.push(`اینرسی چرخان <bdi class="mono">J_rot = ${s.Jrot} kg·m²</bdi> ارجاع‌شده به محور فلکه محرک (<bdi class="mono">m_eq,rot = ${r.mEqRot.toFixed(0)} kg</bdi>) در شتاب‌گیری و ترمزگیری لحاظ شده است (<bdi class="mono">${pc.jrot.clause}</bdi>).`);
        pcPartsEn.push(`Equivalent rotary inertia <bdi class="mono">J_rot = ${s.Jrot} kg·m²</bdi> referred to the bullwheel shaft (<bdi class="mono">m_eq,rot = ${r.mEqRot.toFixed(0)} kg</bdi>) is included in acceleration and braking dynamics (<bdi class="mono">${pc.jrot.clause}</bdi>).`);
      }
      physConsFa = ` <strong>سازگاری فیزیکی ورودی‌ها (اصطکاک، اینرسی چرخان و ترتیب ترمزها — <bdi class="mono">F-18</bdi>):</strong> ${pcPartsFa.join(' ')}`;
      physConsEn = ` <strong>Physical Input Consistency (Friction, Rotary Inertia &amp; Braking Hierarchy — <bdi class="mono">F-18</bdi>):</strong> ${pcPartsEn.join(' ')}`;
    }

    const assumptionNote = isFa
      ? `<strong>${omissionNote ? '3' : '2'}. شفافیت فرض‌های هندسی طراح (<bdi class="mono">b_g</bdi>، <bdi class="mono">h_w</bdi>${r.snowEnabled ? '، <bdi class="mono">A_roof</bdi>' : ''}) و تصمیم‌های طراحی پروژه:</strong> عرض ریل (<bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>) و ارتفاع مرکز فشار باد جانبی از روی ریل (<bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>)${r.snowEnabled ? ` و مساحت سقف واگن (<bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi>)` : ''} از استاندارد استخراج نشده‌اند و صرفاً فرض هندسی طراح (Design Assumption) هستند؛ نتیجه چک واژگونی (<bdi class="mono">CHK-11</bdi>) وابسته به این مقادیر بوده و باید از نقشه واقعی شاسی و بدنه واگن تأمین شوند.${physConsFa}${driveAssumpFa}${abtBearNoteFa}${tbNoteFa}${spliceNoteFa}${ropeProvNoteFa}${gbStartNoteFa}${accelSlopeNoteFa}${brNoteFa}`
      : `<strong>${omissionNote ? '3' : '2'}. Designer Geometric Assumptions (<bdi class="mono">b_g</bdi>, <bdi class="mono">h_w</bdi>${r.snowEnabled ? ', <bdi class="mono">A_roof</bdi>' : ''}) &amp; Project Design Decisions:</strong> Track gauge (<bdi class="mono">b_g = ${r.trackGauge.toFixed(3)} m</bdi>) and lateral wind pressure-center height above railhead (<bdi class="mono">h_w = ${r.windHeight.toFixed(2)} m</bdi>)${r.snowEnabled ? ` plus roof area (<bdi class="mono">A_roof = ${r.roofArea.toFixed(1)} m²</bdi>)` : ''} are NOT prescribed by EN/GB standards — they are designer geometric assumptions. Overturning check <bdi class="mono">CHK-11</bdi> depends directly on these values and must be verified against actual chassis and carriage drawings.${physConsEn}${driveAssumpEn}${abtBearNoteEn}${tbNoteEn}${spliceNoteEn}${ropeProvNoteEn}${gbStartNoteEn}${accelSlopeNoteEn}${brNoteEn}`;

    const mgEn = r.multiGrooveScope ? r.multiGrooveScope.enClause : 'BS EN 12930 §7.5.2(h)';
    const mgGb = r.multiGrooveScope ? r.multiGrooveScope.gbClause : 'GB 19402 §5.7.2';
    const scopeNote = isFa
      ? `<strong>${omissionNote ? '4' : '3'}. موارد خارج از محدوده این نسخه (Out of Scope):</strong> (الف) نیروی باد طولی (روبه‌رو/پشت در امتداد ریل)، (ب) افزایش خودکار سطح بادگیر ناشی از تجمع برف/یخ روی واگن (<bdi class="mono">BS EN 13796-1 §6.2.16(a)(2)</bdi>)، (ج) بار برف سازه‌ای سایت و ساختمان ایستگاه‌ها (<bdi class="mono">GB 19402 §3.6.8.1 Eq. 2</bdi> / <bdi class="mono">BS EN 13107 §7.3.3.8</bdi>)، (د) کنترل تنش اضافی و کشش بین‌فلکه‌ای در فلکه‌های محرک چندشیاره (<bdi class="mono">${mgEn}</bdi> و <bdi class="mono">${mgGb}</bdi>) که از زاویه پیچش کابل (<bdi class="mono">α_wrap</bdi>) به‌تنهایی استنتاج نمی‌شود، (هـ) ضریب راندمان اتصال انتهایی/سرکابل (<bdi class="mono">${ropeCl.EN_TABLE3}</bdi> و <bdi class="mono">${ropeCl.EN_TABLE4_ENDFIX}</bdi>) و تأیید گواهی سازنده یا متن کامل <bdi class="mono">EN 12385-8 Table 4 / Annex C</bdi>، (و) جداول شتاب ترمز <bdi class="mono">EN 13223</bdi> (ناموجود در منابع پروژه)، شرط طول تونل <bdi class="mono">GB 19402 §5.2.1</bdi> (<bdi class="mono">&gt; 500 m</bdi> تجمعی یا <bdi class="mono">&gt; 200 m</bdi> منفرد)، طراحی مکانیکی کف تراز‌شونده واگن (<bdi class="mono">BS EN 12929-1 §5.2.3</bdi>) و سایزینگ محرک کمکی/بازیابی، و (ز) ترکیب‌های باد و یخ کابل خارج از بهره‌برداری (<bdi class="mono">BS EN 12930 §7.2.4(b)</bdi> و <bdi class="mono">§7.5.2(g)</bdi>)، بادهای استثنایی محلی بیش از فشار پایه (<bdi class="mono">EN 13796-1 §6.2.3</bdi> / <bdi class="mono">GB 19402 §3.6.6.1</bdi>)، شتاب عرضی <bdi class="mono">0.10g</bdi> (<bdi class="mono">EN 13796-1 §6.2.19</bdi>)، تجمع نامتقارن مسافران در یک سمت و کنترل حداقل 20% بار چرخ در ترمز ریل (<bdi class="mono">EN 13796-1 §9.3</bdi> / <bdi class="mono">GB 19402 §8.2.5.1</bdi>) در این نسخه مدل نشده‌اند.`
      : `<strong>${omissionNote ? '4' : '3'}. Explicit Out-of-Scope Boundary (This Version):</strong> (a) Longitudinal (head/tail) wind actions along track axis, (b) automatic wind-area enlargement from snow/ice accumulation (BS EN 13796-1 §6.2.16(a)(2)), (c) structural site/station snow loads (GB 19402 §3.6.8.1 Eq. 2 / BS EN 13107 §7.3.3.8), (d) multi-groove drive sheave additional differential-groove / inter-sheave rope tension verification (<bdi class="mono">${mgEn}</bdi> &amp; <bdi class="mono">${mgGb}</bdi>, NOT inferred from wrap angle <bdi class="mono">α_wrap</bdi> alone), (e) end-fixing efficiency derating (<bdi class="mono">${ropeCl.EN_TABLE3}</bdi> &amp; <bdi class="mono">${ropeCl.EN_TABLE4_ENDFIX}</bdi>) and independent verification against full <bdi class="mono">EN 12385-8 Table 4 / Annex C</bdi> or manufacturer rope certificates, (f) <bdi class="mono">EN 13223</bdi> braking deceleration tables (unavailable in project references), <bdi class="mono">GB 19402 §5.2.1</bdi> tunnel-length triggers (&gt; 500 m cumulative / &gt; 200 m single), tilting car-floor leveling (<bdi class="mono">BS EN 12929-1 §5.2.3</bdi>), and auxiliary/recovery drive sizing, and (g) out-of-service rope wind/ice combinations (<bdi class="mono">BS EN 12930 §7.2.4(b)</bdi> &amp; <bdi class="mono">§7.5.2(g)</bdi>), exceptional site-specific storm winds exceeding default basic pressures (<bdi class="mono">EN 13796-1 §6.2.3</bdi> / <bdi class="mono">GB 19402 §3.6.6.1</bdi>), lateral <bdi class="mono">0.10g</bdi> acceleration (<bdi class="mono">EN 13796-1 §6.2.19</bdi>), asymmetric single-side passenger crowding, and minimum 20% wheel-load verification under rail braking (<bdi class="mono">EN 13796-1 §9.3</bdi> / <bdi class="mono">GB 19402 §8.2.5.1</bdi>) are outside this version.`;

    return { activeSummary, omissionNote, assumptionNote, scopeNote };
  }

  function buildEnvDossierSummary(s, r, lang) {
    return formatEnvDossierSummary(s, r, resolveLang(lang));
  }

  /* ==DESIGN_BASIS_FORMATTER_START== */
  // Shared Design Basis view formatter (ZERO hardcoded numeric limits or standard clause strings)
  function formatDesignBasisForView(basisModel, lang) {
    if (!basisModel) return null;
    const useLang = resolveLang(lang);
    const isFa = useLang === 'fa';
    const dict = I18N[useLang] || I18N.en;
    const esc = val => String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const getFieldLabel = k => (FIELD_LABELS[k] && FIELD_LABELS[k][useLang]) || k;

    const presetNameKeys = {
      urban12: 'presetUrban',
      mountain12: 'presetMountain',
      short10: 'presetShort',
      boundary: 'presetBoundary',
      custom: 'presetCustom'
    };

    const formatOptionValue = (key, val) => {
      if (typeof val === 'boolean') return val ? dict.dbOptBoolTrue : dict.dbOptBoolFalse;
      if (key === 'ropeLoop') return val === 'open' ? dict.dbValLoopOpen : dict.dbValLoopClosed;
      if (key === 'ropeCore') return val === 'IWRC' ? dict.dbValCoreIWRC : dict.dbValCoreFC;
      if (key === 'wheelType') return val === 'pneumatic' ? dict.dbValWheelPneumatic : dict.dbValWheelSteel;
      if (key === 'sheaveBearing') return val === 'journal' ? dict.dbValBearJournal : dict.dbValBearRoller;
      if (key === 'stationWindShelter') return val === 'sheltered' ? dict.dbValShelterSheltered : dict.dbValShelterUnsheltered;
      if (key === 'stdMode') return val === 'EN_GB' ? dict.optStdENGB : dict.optStdEN;
      if (key === 'loadMode') {
        if (val === 'sym') return dict.dbValLoadSym;
        if (val === 'custom') return dict.dbValLoadCustom;
        return dict.dbValLoadAsym;
      }
      return String(val);
    };

    const formatInputValue = inp => {
      if (inp.status === 'out_of_range') {
        return inp.rawDisplay !== '' ? inp.rawDisplay : '—';
      }
      if (inp.status === 'not_used') {
        if (inp.key === 'Dret' || inp.key === 'T0') return dict.dbValOpenLoopNa;
        if (inp.key === 'sheaveBearing') return `${formatOptionValue(inp.key, inp.value)} (${dict.dbBearInactiveOpen})`;
        if (inp.value === null || inp.value === undefined || inp.value === '') return '—';
        if (typeof inp.value === 'boolean' || inp.options) return formatOptionValue(inp.key, inp.value);
        return String(inp.value);
      }
      if (typeof inp.value === 'boolean') return formatOptionValue(inp.key, inp.value);
      if (inp.options && !inp.range) return formatOptionValue(inp.key, inp.value);
      if (typeof inp.value === 'number' && Number.isFinite(inp.value)) {
        if (inp.range && inp.range.step && inp.range.step < 1) {
          const stepStr = String(inp.range.step);
          const dec = stepStr.includes('.') ? stepStr.split('.')[1].length : 0;
          if (dec >= 3) return inp.value.toFixed(3);
          if (inp.key === 'L' || inp.key === 'H') return Number.isInteger(inp.value) ? String(inp.value) : inp.value.toFixed(2);
          if (dec === 2) return inp.value.toFixed(2);
          if (dec === 1) return inp.value.toFixed(1);
        }
        return String(inp.value);
      }
      return inp.rawDisplay !== '' ? inp.rawDisplay : '—';
    };

    const formatRangeText = inp => {
      if (inp.range) {
        const stepPart = inp.range.step ? ` (Δ=${inp.range.step})` : '';
        return `${inp.range.min} .. ${inp.range.max}${stepPart}`;
      }
      if (Array.isArray(inp.options)) {
        return inp.options.map(v => formatOptionValue(inp.key, v)).join(' / ');
      }
      return '—';
    };

    const formatSourceSubHtml = inp => {
      const sd = inp.sourceDetail;
      if (!sd) return '';
      if (sd.kind === 'rope_catalog' || sd.kind === 'rope_custom') {
        return formatRopeProvenanceHtml(sd, null, useLang);
      }
      return '';
    };

    const formatExtraDetailHtml = inp => {
      const ex = inp.extraDetail;
      if (!ex) return '';
      if (ex.kind === 'rope_core_policy') {
        return `<div class="db-sub-note"><bdi dir="ltr" class="mono">${esc(ex.clause)}</bdi></div>`;
      }
      if (ex.kind === 'rope_q_eff') {
        return `<div class="db-sub-note">${esc(dict.dbQEffPrefix)} <bdi dir="ltr" class="mono"><span class="sym"><i>q</i><sub>eff</sub></span> = ${ex.c1QEff.toFixed(2)} (${esc(ex.c1Id)}) / ${ex.c2QEff.toFixed(2)} (${esc(ex.c2Id)}) ${esc(inp.unit)}</bdi></div>`;
      }
      if (ex.kind === 'wheel_abt_fr') {
        return `<div class="db-sub-note">${esc(dict.dbAbtSubPrefix)} <bdi dir="ltr" class="mono">${ex.abtEffectiveFr.toFixed(3)}</bdi></div>`;
      }
      if (ex.kind === 'sheave_bearing_coeff') {
        return `<div class="db-sub-note">${esc(dict.dbBearSubPrefix)} <bdi dir="ltr" class="mono">${ex.coeff.toFixed(3)}</bdi></div>`;
      }
      return '';
    };

    const reasonText = code => dict['dbReason_' + code] || code;

    const formatAssumption = a => {
      const p = a.params || {};
      if (a.code === 'drive_design_assumptions') {
        const ksTxt = Number.isFinite(p.Ks) ? `K_s=${p.Ks.toFixed(2)}` : 'K_s=—';
        const pdTxt = Number.isFinite(p.peakDivisor) ? `P_peak/${p.peakDivisor.toFixed(1)}` : '';
        const sbTxt = Number.isFinite(p.Sb) ? `S_b=${p.Sb.toFixed(2)}` : 'S_b=—';
        return {
          code: a.code,
          text: `${dict.dbAssump_drive_design_assumptions} (${ksTxt}, ${pdTxt}, ${sbTxt})`,
          html: `${esc(dict.dbAssump_drive_design_assumptions)} <bdi dir="ltr" class="mono">(${esc(ksTxt)}, ${esc(pdTxt)}, ${esc(sbTxt)})</bdi>`
        };
      }
      if (a.code === 'rope_provenance_status') {
        let key = 'dbAssump_rope_provenance_custom';
        if (p.ropeSource === 'table') key = p.core === 'IWRC' ? 'dbAssump_rope_provenance_table_iwrc' : 'dbAssump_rope_provenance_table_fc';
        else if (p.ropeSource === 'formula') key = p.core === 'IWRC' ? 'dbAssump_rope_provenance_formula_iwrc' : 'dbAssump_rope_provenance_formula_fc';
        const txt = dict[key] || a.code;
        return { code: a.code, text: txt, html: esc(txt) };
      }
      if (a.code === 'custom_what_if_only') {
        const casesTxt = Array.isArray(p.caseCodes) ? p.caseCodes.join(' · ') : '';
        return {
          code: a.code,
          text: `${dict.dbAssump_custom_what_if_only}${casesTxt ? ` (${casesTxt})` : ''}`,
          html: `${esc(dict.dbAssump_custom_what_if_only)}${casesTxt ? ` <bdi dir="ltr" class="mono">(${esc(casesTxt)})</bdi>` : ''}`
        };
      }
      if (a.code === 'env_loads_shelter_status') {
        const iceTxt = `${getFieldLabel('iceEnabled')}: ${p.iceEnabled ? dict.dbOptBoolTrue : dict.dbOptBoolFalse}`;
        const snowTxt = `${getFieldLabel('snowEnabled')}: ${p.snowEnabled ? dict.dbOptBoolTrue : dict.dbOptBoolFalse}`;
        const shTxt = `${getFieldLabel('stationWindShelter')}: ${formatOptionValue('stationWindShelter', p.stationWindShelter)}`;
        const txt = `${dict.dbAssump_env_loads_shelter_status} ${iceTxt} | ${snowTxt} | ${shTxt}`;
        return { code: a.code, text: txt, html: esc(txt) };
      }
      if (a.code === 'en1908_not_implemented') {
        const stdTxt = p.std ? String(p.std) : '';
        return {
          code: a.code,
          text: `${dict.dbAssump_en1908_not_implemented} ${stdTxt}`.trim(),
          html: `${esc(dict.dbAssump_en1908_not_implemented)} <bdi dir="ltr" class="mono">${esc(stdTxt)}</bdi>`
        };
      }
      return { code: a.code, text: a.code, html: esc(a.code) };
    };

    const h = basisModel.header;
    const isBlocked = basisModel.calcStatus === 'blocked';
    const stdLabel = h.stdMode === 'EN_GB' ? dict.optStdENGB : dict.optStdEN;
    const presetLabel = dict[presetNameKeys[h.presetKey] || 'presetCustom'] || h.presetKey;

    let activeCaseLabel = null;
    if (h.activeCase) {
      const ac = h.activeCase;
      const modeLbl = formatOptionValue('loadMode', ac.key);
      const pair = (Number.isFinite(ac.paxUp) && Number.isFinite(ac.paxDown)) ? `${ac.paxUp}/${ac.paxDown}` : '—';
      activeCaseLabel = `${modeLbl} (${pair})`;
    }

    const inputByKey = {};
    const groups = basisModel.groups.map(grp => ({
      key: grp.key,
      title: dict['dbGrp_' + grp.key] || grp.key,
      inputs: grp.inputs.map(inp => {
        const label = getFieldLabel(inp.key);
        const valueText = formatInputValue(inp);
        const unitText = inp.unit || '—';
        const sourceLabel = dict['dbSrc_' + inp.source] || inp.source;
        const statusLabel = dict['dbSt_' + inp.status] || inp.status;
        const rangeText = formatRangeText(inp);
        const reasons = (inp.statusReasons || []).map(reasonText);
        const row = {
          key: inp.key,
          code: inp.code,
          symbol: inp.symbol,
          label,
          value: inp.value,
          valueText,
          unit: inp.unit,
          unitText,
          source: inp.source,
          sourceLabel,
          sourceSubHtml: formatSourceSubHtml(inp),
          extraDetailHtml: formatExtraDetailHtml(inp),
          rangeText,
          status: inp.status,
          statusLabel,
          reasons,
          usedBy: inp.usedBy.slice()
        };
        inputByKey[inp.key] = row;
        return row;
      })
    }));

    const checksById = {};
    const checks = basisModel.checks.map(chk => {
      const govCaseText = chk.governingCase ? formatGoverningLoadCase(chk.governingCase, useLang) : null;
      const govComboText = chk.govCombo
        ? `${chk.govCombo.id} (${chk.govCombo.clause}: ${chk.govCombo.windPct}%W / ${chk.govCombo.icePct}%I)`
        : null;
      const naReasonText = chk.naReasonCode ? (dict['dbNa_' + chk.naReasonCode] || chk.naReasonCode) : null;
      const basisInputs = chk.basisInputs.map(b => {
        const row = inputByKey[b.key];
        return {
          key: b.key,
          code: b.code,
          symbol: b.symbol,
          primary: !!b.primary,
          valueText: row ? row.valueText : '',
          unit: row ? row.unit : ''
        };
      });
      const rec = {
        id: chk.id,
        refs: chk.refs.map(rObj => ({ refId: rObj.refId, std: rObj.std, clause: rObj.clause })),
        clauseParts: Array.isArray(chk.clauseParts) ? chk.clauseParts.slice() : [],
        refIds: Array.isArray(chk.refIds) ? chk.refIds.slice() : [],
        governingCaseText: govCaseText,
        govComboText,
        basisInputs,
        naReasonCode: chk.naReasonCode,
        naReasonText
      };
      checksById[chk.id] = rec;
      return rec;
    });

    return {
      lang: useLang,
      isFa,
      calcStatus: basisModel.calcStatus,
      isBlocked,
      labels: {
        headerTitle: dict.dbHeaderTitle,
        scopeText: dict.dbScopeSelectedChecks,
        haltedTitle: dict.dbCalcHalted,
        haltedSub: dict.dbCalcHaltedSub,
        lblStd: dict.dbLblStd,
        lblPreset: dict.dbLblPreset,
        lblEnvelope: dict.dbLblEnvelope,
        lblActiveCase: dict.dbLblActiveCase,
        lblVerdict: dict.dbLblVerdict,
        lblAssumptions: dict.dbLblAssumptions,
        thCode: dict.dbThCode,
        thParam: dict.dbThParam,
        thValue: dict.dbThValue,
        thUnit: dict.dbThUnit,
        thSource: dict.dbThSource,
        thRange: dict.dbThRange,
        thStatus: dict.dbThStatus,
        footnote: dict.dbRangeFootnote,
        basisRefsLbl: dict.dbBasisRefsLbl,
        basisCaseLbl: dict.dbBasisCaseLbl,
        basisComboLbl: dict.dbBasisComboLbl,
        basisInputsLbl: dict.dbBasisInputsLbl,
        basisNaLbl: dict.dbBasisNaLbl,
        invalidBannerNote: dict.dbInvalidBannerNote
      },
      header: {
        stdMode: h.stdMode,
        stdLabel,
        presetKey: h.presetKey,
        presetLabel,
        isCustom: h.isCustom,
        envelopeCasesText: h.envelope ? h.envelope.caseCodes.join(' · ') : null,
        summary: h.summary,
        summaryText: h.summary
          ? `${h.summary.overallState.toUpperCase()} [${h.summary.nPass} / ${h.summary.nActive}]`
          : null,
        activeCaseLabel,
        assumptions: h.assumptions.map(formatAssumption)
      },
      groups,
      checks,
      checksById
    };
  }

  function formatStdRefLimitExpr(lim) {
    if (!lim) return '';
    const opMap = { '>=': '≥', '<=': '≤', '>': '>', '<': '<', '=': '=' };
    const opTxt = opMap[lim.op] || String(lim.op || '');
    const valTxt = lim.displayValue !== undefined && lim.displayValue !== null
      ? String(lim.displayValue)
      : (typeof lim.value === 'number' && Number.isFinite(lim.value) ? String(lim.value) : String(lim.value || ''));
    const unitTxt = lim.unit ? ` ${lim.unit}` : '';
    return `${lim.symbol} ${opTxt} ${valTxt}${unitTxt}`;
  }

  function formatStdRefCardHtml(refId, usedByChecks, lang, context) {
    const useLang = resolveLang(lang);
    const dict = I18N[useLang] || I18N.en;
    const ref = STANDARD_REFS[refId];
    if (!ref) return '';
    const esc = val => String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const stripTags = val => String(val === null || val === undefined ? '' : val).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    const ctx = context || {};
    const usedArr = Array.isArray(usedByChecks) ? usedByChecks : [];
    const usedIds = usedArr.map(u => (typeof u === 'string' ? u : (u && u.id ? u.id : ''))).filter(Boolean);
    const limCtx = {
      checkIds: ctx.checkId ? [ctx.checkId] : (usedIds.length > 0 ? usedIds : null),
      loopMode: ctx.loopMode || null,
      stdMode: ctx.stdMode || null,
      wheelType: ctx.wheelType || null
    };

    const renderLimitsSection = (targetId) => {
      const targetRef = STANDARD_REFS[targetId];
      if (!targetRef || targetRef.summaryStatus === 'outsideProjectRefs') return '';
      const activeLims = getApplicableRefLimits(targetId, limCtx);
      if (!activeLims.length) return '';
      const itemsHtml = activeLims.map(lim => {
        const lbl = lim.labelKey ? (dict['stdRefLim_' + lim.labelKey] || '') : '';
        const expr = formatStdRefLimitExpr(lim);
        return `<li class="std-ref-limit-item">`
          + (lbl ? `<span class="std-ref-limit-lbl">${esc(lbl)}:</span> ` : '')
          + `<bdi dir="ltr" class="mono std-ref-limit-expr">${esc(expr)}</bdi>`
          + `</li>`;
      }).join('');
      return `<div class="std-ref-section std-ref-limits">`
        + `<div class="std-ref-sec-lbl">${esc(dict.stdRefLblLimits)}</div>`
        + `<ul class="std-ref-limit-list">${itemsHtml}</ul>`
        + `</div>`;
    };

    const renderEquationsSection = (rec) => {
      if (!rec || !Array.isArray(rec.equations) || rec.equations.length === 0) return '';
      const rows = rec.equations.map(eq => {
        const expr = eq && eq.expr ? String(eq.expr) : '';
        const num = eq && eq.num ? String(eq.num) : '';
        return `<div class="std-ref-eq-row">`
          + `<span class="std-ref-eq-pad" aria-hidden="true"></span>`
          + `<span class="std-ref-eq-expr"><bdi dir="ltr">${esc(expr)}</bdi></span>`
          + `<span class="std-ref-eq-num"><bdi dir="ltr">${esc(num)}</bdi></span>`
          + `</div>`;
      }).join('');
      return `<div class="std-ref-equations">${rows}</div>`;
    };

    const renderSymbolsSection = (rec) => {
      if (!rec || !Array.isArray(rec.symbols) || rec.symbols.length === 0) return '';
      const rows = rec.symbols.map(s => `<tr>`
        + `<td class="std-ref-sym-col"><bdi dir="ltr" class="mono">${esc(s.sym)}</bdi></td>`
        + `<td class="std-ref-def-col">${esc(s.def)}</td>`
        + `<td class="std-ref-unit-col"><bdi dir="ltr" class="mono">${esc(s.unit || '—')}</bdi></td>`
        + `</tr>`).join('');
      return `<div class="std-ref-section std-ref-symbols">`
        + `<div class="std-ref-sec-lbl">${esc(dict.stdRefLblSymbols)}</div>`
        + `<table class="std-ref-sym-table"><thead><tr>`
        + `<th>${esc(dict.stdRefThSym)}</th><th>${esc(dict.stdRefThDef)}</th><th>${esc(dict.stdRefThUnit)}</th>`
        + `</tr></thead><tbody>${rows}</tbody></table>`
        + `</div>`;
    };

    const renderTablesSection = (rec) => {
      if (!rec || !Array.isArray(rec.tables) || rec.tables.length === 0) return '';
      return rec.tables.map(tbl => {
        const capHtml = tbl.caption ? `<div class="std-ref-tbl-cap">${esc(tbl.caption)}</div>` : '';
        const headHtml = Array.isArray(tbl.headers)
          ? `<thead><tr>${tbl.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>`
          : '';
        const bodyHtml = Array.isArray(tbl.rows)
          ? `<tbody>${tbl.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>`
          : '';
        return `<div class="std-ref-table-wrap">${capHtml}<table class="std-ref-data-table">${headHtml}${bodyHtml}</table></div>`;
      }).join('');
    };

    const renderConditionsSection = (rec) => {
      if (!rec || !Array.isArray(rec.conditions) || rec.conditions.length === 0) return '';
      const items = rec.conditions.map(c => `<li class="std-ref-cond-item">${esc(c)}</li>`).join('');
      return `<div class="std-ref-section std-ref-conditions">`
        + `<div class="std-ref-sec-lbl">${esc(dict.stdRefLblConditions)}</div>`
        + `<ul class="std-ref-cond-list">${items}</ul>`
        + `</div>`;
    };

    const renderClauseContent = (targetId, isMember) => {
      const targetRef = STANDARD_REFS[targetId];
      if (!targetRef) return '';
      const rec = (dict.stdRefs && dict.stdRefs[targetId]) ? dict.stdRefs[targetId] : {};
      const titleTxt = rec.title ? String(rec.title) : '';
      let contentHtml = '';
      if (targetRef.summaryStatus === 'outsideProjectRefs') {
        contentHtml = `<p class="std-ref-status-msg std-ref-status-outside">${esc(dict.stdRefOutsideMsg)}</p>`;
      } else if (targetRef.summaryStatus === 'pending' || (!rec.body && !rec.summary)) {
        contentHtml = `<p class="std-ref-status-msg std-ref-status-pending">${esc(dict.stdRefPendingMsg)}</p>`;
      } else {
        const scopeHtml = rec.scope
          ? `<div class="std-ref-scope"><span class="std-ref-scope-lbl">${esc(dict.stdRefLblScope)}:</span> ${esc(rec.scope)}</div>`
          : '';
        const bodyArr = Array.isArray(rec.body) && rec.body.length > 0 ? rec.body : (rec.summary ? [rec.summary] : []);
        const bodyHtml = bodyArr.map(p => `<p class="std-ref-para">${esc(p)}</p>`).join('');
        const eqHtml = renderEquationsSection(rec);
        const symHtml = renderSymbolsSection(rec);
        const tblHtml = renderTablesSection(rec);
        const condHtml = renderConditionsSection(rec);
        const previewHtml = rec.previewNote
          ? `<p class="std-ref-preview-note">${esc(rec.previewNote)}</p>`
          : '';
        contentHtml = scopeHtml + bodyHtml + eqHtml + symHtml + tblHtml + condHtml + previewHtml;
      }
      const limitsHtml = renderLimitsSection(targetId);
      if (isMember) {
        const memLabel = targetRef.edition
          ? `${targetRef.edition}${targetRef.clauseDisplay ? ' · ' + targetRef.clauseDisplay : ''}`
          : formatStdRefLabel(targetRef);
        return `<div class="std-ref-member" data-member-ref-id="${esc(targetId)}">`
          + `<div class="std-ref-member-head"><bdi dir="ltr" class="mono">${esc(memLabel)}</bdi></div>`
          + (titleTxt ? `<div class="std-ref-title std-ref-member-title">${esc(titleTxt)}</div>` : '')
          + contentHtml
          + limitsHtml
          + `</div>`;
      }
      return (titleTxt ? `<div class="std-ref-title">${esc(titleTxt)}</div>` : '')
        + contentHtml
        + limitsHtml;
    };

    const closeBtnHtml = ctx.isTouch
      ? `<button type="button" class="std-ref-close" data-std-ref-close="1" aria-label="${esc(dict.stdRefBtnClose)}">${esc(dict.stdRefBtnClose)}</button>`
      : '';
    const mastheadCode = ref.edition
      ? `${ref.edition}${ref.clauseDisplay && ref.clauseDisplay !== ref.edition ? ' — ' + ref.clauseDisplay : ''}`
      : formatStdRefLabel(ref);
    const pageTxt = ref.pageRef ? String(ref.pageRef) : '';
    const headHtml = `<div class="std-ref-card-head">`
      + `<div class="std-ref-masthead-meta">`
      + `<bdi dir="ltr" class="mono std-ref-code">${esc(mastheadCode)}</bdi>`
      + (pageTxt ? `<bdi dir="ltr" class="mono std-ref-page">${esc(pageTxt)}</bdi>` : '')
      + `</div>`
      + closeBtnHtml
      + `</div>`;

    let mainHtml = '';
    if (ref.kind === 'range' && Array.isArray(ref.memberRefIds) && ref.memberRefIds.length > 0) {
      const rangeRec = (dict.stdRefs && dict.stdRefs[refId]) ? dict.stdRefs[refId] : {};
      const rangeTitleHtml = rangeRec.title ? `<div class="std-ref-title">${esc(rangeRec.title)}</div>` : '';
      mainHtml = rangeTitleHtml
        + `<div class="std-ref-members">`
        + ref.memberRefIds.map(mId => renderClauseContent(mId, true)).join('')
        + `</div>`;
    } else {
      mainHtml = renderClauseContent(refId, false);
    }

    let usedByHtml = '';
    if (usedArr.length > 0) {
      const usedItems = usedArr.map(u => {
        const cid = typeof u === 'string' ? u : (u && u.id ? u.id : '');
        const cname = (u && typeof u === 'object' && u.name) ? stripTags(u.name) : '';
        return `<li class="std-ref-used-item"><bdi dir="ltr" class="mono">${esc(cid)}</bdi>${cname ? ` — <span>${esc(cname)}</span>` : ''}</li>`;
      }).join('');
      usedByHtml = `<div class="std-ref-section std-ref-usedby">`
        + `<div class="std-ref-sec-lbl">${esc(dict.stdRefLblUsedBy)}</div>`
        + `<ul class="std-ref-used-list">${usedItems}</ul>`
        + `</div>`;
    }

    const footHtml = `<div class="std-ref-footnote">${esc(dict.stdRefCardFootnote)}</div>`;
    return headHtml + mainHtml + usedByHtml + footHtml;
  }

  function formatStdRefAppendixRowsHtml(activeRefs, lang, checksById, limitContext) {
    const useLang = resolveLang(lang);
    const dict = I18N[useLang] || I18N.en;
    const esc = val => String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const stripTags = val => String(val === null || val === undefined ? '' : val).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    const list = Array.isArray(activeRefs) ? activeRefs : [];
    const baseCtx = limitContext || {};
    const checkMap = checksById || {};

    return list.map(entry => {
      const refId = entry && entry.refId;
      const ref = (entry && entry.ref) || STANDARD_REFS[refId];
      if (!ref) return '';
      const rec = (dict.stdRefs && dict.stdRefs[refId]) ? dict.stdRefs[refId] : {};
      const titleTxt = rec.title ? String(rec.title) : '—';
      let summaryTxt = '';
      if (ref.summaryStatus === 'outsideProjectRefs') {
        summaryTxt = dict.stdRefOutsideMsg;
      } else if (ref.summaryStatus === 'pending' || !rec.summary) {
        summaryTxt = dict.stdRefPendingMsg;
      } else {
        summaryTxt = rec.summary;
      }

      const usedIds = Array.isArray(entry.usedBy) ? entry.usedBy : [];
      let limitsHtml = '—';
      if (ref.summaryStatus !== 'outsideProjectRefs') {
        const activeLims = getApplicableRefLimits(refId, {
          checkIds: usedIds.length > 0 ? usedIds : null,
          loopMode: baseCtx.loopMode || null,
          stdMode: baseCtx.stdMode || null,
          wheelType: baseCtx.wheelType || null
        });
        if (activeLims.length > 0) {
          limitsHtml = activeLims.map(lim => {
            const lbl = lim.labelKey ? (dict['stdRefLim_' + lim.labelKey] || '') : '';
            const expr = formatStdRefLimitExpr(lim);
            return `<div class="std-ref-app-lim">`
              + (lbl ? `<span class="std-ref-app-lim-lbl">${esc(lbl)}:</span> ` : '')
              + `<bdi dir="ltr" class="mono">${esc(expr)}</bdi>`
              + `</div>`;
          }).join('');
        }
      }

      const usedHtml = usedIds.length > 0
        ? usedIds.map(cid => {
            const chkObj = checkMap[cid];
            const cname = chkObj && chkObj.name ? stripTags(chkObj.name) : '';
            return `<div class="std-ref-app-used"><bdi dir="ltr" class="mono">${esc(cid)}</bdi>${cname ? ` · <span>${esc(cname)}</span>` : ''}</div>`;
          }).join('')
        : '—';

      const statusKey = 'stdRefStatus_' + ref.summaryStatus;
      const statusLbl = dict[statusKey] || ref.summaryStatus;

      return `<tr data-ref-id="${esc(refId)}" data-ref-status="${esc(ref.summaryStatus)}">`
        + `<td class="std-ref-app-clause"><bdi dir="ltr" class="mono">${esc(formatStdRefLabel(ref))}</bdi></td>`
        + `<td class="std-ref-app-title"><strong>${esc(titleTxt)}</strong></td>`
        + `<td class="std-ref-app-summary">${esc(summaryTxt)}</td>`
        + `<td class="std-ref-app-limits">${limitsHtml}</td>`
        + `<td class="std-ref-app-usedby">${usedHtml}</td>`
        + `<td class="std-ref-app-status"><span class="std-ref-st-tag std-ref-st-${esc(ref.summaryStatus)}">${esc(statusLbl)}</span></td>`
        + `</tr>`;
    }).join('');
  }
  /* ==DESIGN_BASIS_FORMATTER_END== */

  // Ordered citation matcher for activating interactive reference cards across all 6 tabs
  const STD_REF_LINK_RULES = [
    { re: /\b(?:BS\s+)?EN\s+12927\s+Table\s+3\b/g, refId: 'EN12927_T3' },
    { re: /\b(?:BS\s+)?EN\s+12927\s+Table\s+4\b/g, refId: 'EN12927_T4' },
    { re: /\b(?:BS\s+)?EN\s+12927\s+Table\s+5\b/g, refId: 'EN12927_T5' },
    { re: /\b(?:BS\s+)?EN\s+12927\s+Table\s+6\b/g, refId: 'EN12927_T6' },
    { re: /\b(?:BS\s+)?EN\s+12385-8\s+Table\s+4\b/g, refId: 'EN12385_8_T4' },
    { re: /\b(?:BS\s+)?EN\s+12385-8\s+§?5\.5\b/g, refId: 'EN12385_8_5_5' },
    { re: /\b(?:BS\s+)?EN\s+12385-4(?:\s+Table\s+9)?\b/g, refId: 'EN12385_4_T9' },
    { re: /\b(?:BS\s+)?EN\s+12929-1\s+§?5\.2\.3\b/g, refId: 'EN12929_1_5_2_3' },
    { re: /\b(?:BS\s+)?EN\s+12929-1\s+§?5\.2\b/g, refId: 'EN12929_1_5_2' },
    { re: /\b(?:BS\s+)?EN\s+12929-1\s+§?9\.2\.1\b/g, refId: 'EN12929_1_9_2_1' },
    { re: /\b(?:BS\s+)?EN\s+12929-1\s+§?10\.1\.1\b/g, refId: 'EN12929_1_10_1_1' },
    { re: /\b(?:BS\s+)?EN\s+12929-1\s+§?10\.2\.4\b/g, refId: 'EN12929_1_10_2_4' },
    { re: /\b(?:BS\s+)?EN\s+12929-1\s+§?10\.2(?:\.1)?\b/g, refId: 'EN12929_1_10_2_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?6\.3\b/g, refId: 'EN12930_6_3' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?6\.5\.5\.3\b/g, refId: 'EN12930_6_5_5_3' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?6\.5\.5\.2\b/g, refId: 'EN12930_6_5_5_2' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?6\.5\.4\b/g, refId: 'EN12930_6_5_4' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.1\.2(?:\([a-g]\))?/g, refId: 'EN12930_7_1_2' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.2\.4(?:\([ab]\)(?:\([12]\))?)?/g, refId: 'EN12930_7_2_4' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.2\.3\b/g, refId: 'EN12930_7_2_3' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.2\.2(?:\(a\),\(b\)\(1\)|\(b\)\([12]\)|\(a\)|\(b\)|\(c\)(?:\([12]\))?)?/g, refId: 'EN12930_7_2_2' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.2\.1(?:\([ab]\))?/g, refId: 'EN12930_7_2_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.5\.2\(a\),\(d\)/g, refId: 'EN12930_7_5_2_AD' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.5\.2\(d\)/g, refId: 'EN12930_7_5_2_AD' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.5\.2\(e\)/g, refId: 'EN12930_7_5_2_E' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.5\.2\(h\)/g, refId: 'EN12930_7_5_2_H' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.5\.2(?:\(a\))?/g, refId: 'EN12930_7_5_2_A' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.5\.1\b/g, refId: 'EN12930_7_5_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?7\.2\b/g, refId: 'EN12930_7_2_2' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?8\.2\.1\b/g, refId: 'EN12930_8_2_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?8\.1\b/g, refId: 'EN12930_8_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?9\.2\.1\b/g, refId: 'EN12930_9_2_1' },
    { re: /\bEN\s+§9\.2\.1\b/g, refId: 'EN12930_9_2_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?9\.4\b/g, refId: 'EN12930_9_4' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?9\.1(?:–9\.4)?\b/g, refId: 'EN12930_9_1' },
    { re: /\b(?:BS\s+)?EN\s+12930\s+§?9\b/g, refId: 'EN12930_9_1' },
    { re: /\b(?:BS\s+)?EN\s+13107\s+§?11\.6\.1\b/g, refId: 'EN13107_11_6_1' },
    { re: /\b(?:BS\s+)?EN\s+13107\s+§?7\.3\.3\.8\b/g, refId: 'EN13107_7_3_3_8' },
    { re: /\b(?:BS\s+)?EN\s+13107\s+§?7\.3\.3\.7\b/g, refId: 'EN13107_7_3_3_7' },
    { re: /\b(?:BS\s+)?EN\s+13796-1\s+§?6\.2\.19\b/g, refId: 'EN13796_1_6_2_19' },
    { re: /\b(?:BS\s+)?EN\s+13796-1\s+§?6\.2\.16(?:\([ab]\)(?:\([12]\))?)?/g, refId: 'EN13796_1_6_2_16' },
    { re: /\b(?:BS\s+)?EN\s+13796-1\s+§?6\.2\.3(?:\(b\)\(1\)\(i+\)|\(b\)\(1\)|\(a\))?/g, refId: 'EN13796_1_6_2_3_A' },
    { re: /\b(?:BS\s+)?EN\s+13796-1\s+§?9\.3\b/g, refId: 'EN13796_1_9_3' },
    { re: /\b(?:BS\s+)?EN\s+13796-1\s+§?9\.1\b/g, refId: 'EN13796_1_9_1' },
    { re: /\b(?:BS\s+)?EN\s+13796-1\s+§?10\.1(?:\(a\)(?:\([12]\))?)?/g, refId: 'EN13796_1_10_1_A' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.1\.5\b/g, refId: 'GB19402_3_1_5' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.4\.1\b/g, refId: 'GB19402_3_4_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.6\.8\.3\b/g, refId: 'GB19402_3_6_8_3' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.6\.8\.1(?:\s+Eq\.\s*2)?\b/g, refId: 'GB19402_3_6_8_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.6\.6\.1\b/g, refId: 'GB19402_3_6_6_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.6\.5\b/g, refId: 'GB19402_3_6_5' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.6\.4\.1\b/g, refId: 'GB19402_3_6_4_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?3\.6\.3\b/g, refId: 'GB19402_3_6_3' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?Table\s+2\b/g, refId: 'GB19402_T2' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?4\.1\.2\b/g, refId: 'GB19402_4_1_2' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?4\.2\.5\.1\b/g, refId: 'GB19402_4_2_5_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?4\.2\.4\b/g, refId: 'GB19402_4_2_4' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?4\.2\.1\b/g, refId: 'GB19402_4_2_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.11\.1\b/g, refId: 'GB19402_5_11_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.1\.4\b/g, refId: 'GB19402_5_1_4' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.1\.1\b/g, refId: 'GB19402_5_1_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.2\.1\b/g, refId: 'GB19402_5_2_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.3\.4\b/g, refId: 'GB19402_5_3_4' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.3\.2\b/g, refId: 'GB19402_5_3_2' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.5\.1[–-]5\.5\.3\b/g, refId: 'GB19402_5_5_1_TO_5_5_3' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.5\.1\b/g, refId: 'GB19402_5_5_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.5\.2\b/g, refId: 'GB19402_5_5_2' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.5\.3\b/g, refId: 'GB19402_5_5_3' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.5\.4\b/g, refId: 'GB19402_5_5_4' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.5\.8\b/g, refId: 'GB19402_5_5_8' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?5\.7\.2\b/g, refId: 'GB19402_5_7_2' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?7\.5\.3\b/g, refId: 'GB19402_7_5_3' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?8\.2\.5\.1\b/g, refId: 'GB19402_8_2_5_1' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?(?:§?8\.2\.5\s+)?Table\s+7\b/g, refId: 'GB19402_8_2_5_T7' },
    { re: /\bGB\s+(?:19402(?:-2012)?\s+)?§?8\.6\.2\b/g, refId: 'GB19402_8_6_2' },
    { re: /\bTSG\s+S7005\s+§?3\.2\.5\b/g, refId: 'TSG_S7005_3_2_5' },
    { re: /\bTSG\s+S7005\s+§?2\.5\b/g, refId: 'TSG_S7005_2_5' },
    { re: /\bIEC\s+60034-1\b/g, refId: 'IEC_60034_1' },
    { re: /\bEN\s+13223\b/g, refId: 'EN13223' },
    { re: /\bEN\s+13243\b/g, refId: 'EN13243' },
    { re: /\bEN\s+1908\b/g, refId: 'EN1908' }
  ];

  function linkifyStdRefsInTextSegment(txt) {
    if (!txt || typeof txt !== 'string') return txt || '';
    const hits = [];
    for (let i = 0; i < STD_REF_LINK_RULES.length; i++) {
      const rule = STD_REF_LINK_RULES[i];
      if (!STANDARD_REFS[rule.refId]) continue;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(txt)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        let overlap = false;
        for (let k = 0; k < hits.length; k++) {
          if (start < hits[k].end && end > hits[k].start) {
            overlap = true;
            break;
          }
        }
        if (!overlap) {
          hits.push({ start, end, text: m[0], refId: rule.refId });
        }
      }
    }
    if (hits.length === 0) return txt;
    hits.sort((a, b) => a.start - b.start);
    let out = '';
    let pos = 0;
    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      out += txt.slice(pos, h.start);
      out += `<button type="button" class="basis-ref" data-ref-id="${h.refId}"><bdi dir="ltr" class="mono">${h.text}</bdi></button>`;
      pos = h.end;
    }
    out += txt.slice(pos);
    return out;
  }

  function linkifyStdRefsInHtml(html) {
    if (!html || typeof html !== 'string') return html || '';
    if (!/(?:EN\s+\d|GB\s+|TSG\s+S7005|IEC\s+60034)/i.test(html)) return html;
    const tokens = html.split(/(<[^>]+>)/g);
    let skipDepth = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok) continue;
      if (tok.charAt(0) === '<') {
        const closeM = tok.match(/^<\/(button|a|math|svg|script|style|option|select)\b/i);
        if (closeM) {
          if (skipDepth > 0) skipDepth--;
        } else {
          const openM = tok.match(/^<(button|a|math|svg|script|style|option|select)\b/i);
          if (openM && !/\/>$/.test(tok)) skipDepth++;
        }
      } else if (skipDepth === 0) {
        tokens[i] = linkifyStdRefsInTextSegment(tok);
      }
    }
    return tokens.join('');
  }
  /* ==VIEW_FORMATTERS_END== */
