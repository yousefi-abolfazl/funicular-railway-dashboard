# -*- coding: utf-8 -*-
"""
Modular Build Script for Funicular Railway Engineering Dashboard
(Industrial/Academic 6-Tab CAE Workbench, 100% Offline Single HTML File).

Assembles modular source files under src/:
  - src/template.html       (semantic 6-tab HTML structure & SVG layout)
  - src/styles.css          (OKLCH light/dark screen-only theme & A4 print CSS)
  - src/js/model.js         (pure language-free, DOM-free engineering & standards model)
  - src/js/validation.js    (pure input & JSON configuration schema validators)
  - src/js/i18n.js          (FA/EN dictionary & field labels)
  - src/js/formatters.js    (bilingual view formatters — zero engineering constants)
  - src/js/views.js         (appState, MathML equations, inline alerts & Tab 01-06 renderers)
  - src/js/charts.js        (high-DPI Canvas tension & power/velocity charts)
  - src/js/simulator.js     (CAD SVG Abt Passing Loop kinematics & animation loop)
  - src/js/controller.js    (navigation, presets, T0 optimizer, JSON I/O, print & boot)
  - src/assets/fonts/*.ttf  (bundled Vazirmatn 400/500/600/700 weights)

Outputs:
  - Workspace mode: deliverables/Funicular_Engineering_Dashboard.html
  - Standalone GitHub repo mode (no deliverables/ dir): index.html
  - Optional `--sync-site`: also syncs site/index.html, site/src/, and site/tests/

Build Prerequisites & Reproducibility:
  - Python >= 3.10 (verified on Python 3.14.6)
  - fontTools == 4.63.0 (pinned for exact WOFF byte parity: `pip install "fonttools==4.63.0"`)
  - Determinism: identical within the same Python / fontTools / zlib toolchain. Different
    fontTools or zlib versions may produce slightly different WOFF binary streams while
    keeping HTML/CSS/JS identical; verify canonical sync with:
      python tests/audit_dashboard.py --ignore-font-bytes
"""

import argparse
import base64
import io
import os
import re
import shutil
import sys

try:
    from fontTools.subset import Options, Subsetter
    from fontTools.ttLib import TTFont
except ImportError as exc:
    raise SystemExit(
        'Missing required build dependency "fontTools".\n'
        'Install the pinned toolchain for exact WOFF byte parity:\n'
        '    pip install "fonttools==4.63.0"\n'
        'Or install any current fontTools release and verify canonical HTML/CSS/JS parity with:\n'
        '    python tests/audit_dashboard.py --ignore-font-bytes'
    ) from exc

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..'))
DELIV_DIR = os.path.join(REPO_ROOT, 'deliverables')
OUT_HTML = (
    os.path.join(DELIV_DIR, 'Funicular_Engineering_Dashboard.html')
    if os.path.isdir(DELIV_DIR)
    else os.path.join(REPO_ROOT, 'index.html')
)
SITE_DIR = os.path.join(REPO_ROOT, 'site')
FONT_SRC_DIR = os.path.join(SCRIPT_DIR, 'assets', 'fonts')
TEMPLATE_PATH = os.path.join(SCRIPT_DIR, 'template.html')
STYLES_PATH = os.path.join(SCRIPT_DIR, 'styles.css')
JS_DIR = os.path.join(SCRIPT_DIR, 'js')

PURE_MODEL_MODULES = ('model.js', 'validation.js')
APP_JS_MODULES = ('i18n.js', 'formatters.js', 'views.js', 'charts.js', 'simulator.js', 'controller.js')


def read_text(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()


def assemble_js_bundle():
    """Assemble modular JS files into a single strict-mode IIFE preserving pure-model boundaries."""
    pure_parts = [read_text(os.path.join(JS_DIR, name)).rstrip() for name in PURE_MODEL_MODULES]
    app_parts = [read_text(os.path.join(JS_DIR, name)).rstrip() for name in APP_JS_MODULES]
    lines = [
        '(function () {',
        "  'use strict';",
        '',
        '  /* ==PURE_MODEL_START== */',
        '\n\n'.join(pure_parts),
        '  /* ==PURE_MODEL_END== */',
        '',
        '\n\n'.join(app_parts),
        '})();',
    ]
    return '\n'.join(lines)


def assemble_source_template():
    """Assemble template.html + styles.css + modular JS into a pre-hydration HTML template."""
    template = read_text(TEMPLATE_PATH)
    css_src = read_text(STYLES_PATH).rstrip()
    js_src = assemble_js_bundle()
    assert '__INLINE_CSS__' in template, 'Missing __INLINE_CSS__ placeholder in src/template.html'
    assert '__INLINE_JS__' in template, 'Missing __INLINE_JS__ placeholder in src/template.html'
    return template.replace('__INLINE_CSS__', css_src, 1).replace('__INLINE_JS__', js_src, 1)


def build_embedded_font_css(quiet=False):
    """Subset Vazirmatn 4 weights to compact deterministic WOFF and emit @font-face rules."""
    unicodes = (
        list(range(0x0020, 0x007F)) +   # Basic Latin
        list(range(0x00A0, 0x0100)) +   # Latin-1 Supplement (° ± × ÷ ·)
        list(range(0x0390, 0x03CE)) +   # Greek (α μ η Δ Φ φ λ Ω)
        list(range(0x0600, 0x06FF)) +   # Persian & Arabic
        [0x200C, 0x200D, 0x200E, 0x200F, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026, 0x2030] +
        list(range(0x2070, 0x209F)) +   # Sub/Superscripts
        list(range(0x2190, 0x21FF)) +   # Technical Arrows
        list(range(0x2200, 0x22FF))     # Math operators (≤ ≥ ∞ −)
    )
    weights = [
        ('Vazirmatn-Regular.ttf', 400),
        ('Vazirmatn-Medium.ttf', 500),
        ('Vazirmatn-SemiBold.ttf', 600),
        ('Vazirmatn-Bold.ttf', 700),
    ]
    blocks = []
    total_bytes = 0
    for fname, weight in weights:
        fpath = os.path.join(FONT_SRC_DIR, fname)
        font = TTFont(fpath, recalcTimestamp=False)
        opts = Options()
        opts.layout_features = ['*']
        opts.flavor = 'woff'
        opts.recalc_timestamp = False
        sub = Subsetter(options=opts)
        sub.populate(unicodes=unicodes)
        sub.subset(font)
        buf = io.BytesIO()
        font.save(buf)
        raw = buf.getvalue()
        total_bytes += len(raw)
        b64 = base64.b64encode(raw).decode('ascii')
        blocks.append(
            f"@font-face {{ font-family: 'VazirmatnEmbedded'; font-style: normal; font-weight: {weight}; "
            f"font-display: swap; src: url('data:font/woff;base64,{b64}') format('woff'); }}"
        )
    if not quiet:
        print(f'Embedded 4 Vazirmatn WOFF weights ({total_bytes:,} raw bytes)')
    return '\n'.join(blocks)


def hydrate_i18n_html_elements(html_str, en_dict):
    """Hydrate balanced elements carrying data-i18n-html (including nested same-tag elements like <span>)."""
    open_pat = re.compile(r'<([a-zA-Z0-9]+)([^>]*\bdata-i18n-html="([^"]+)"[^>]*)>')
    out = []
    pos = 0
    while True:
        m = open_pat.search(html_str, pos)
        if not m:
            out.append(html_str[pos:])
            break
        tag, attrs, key = m.group(1), m.group(2), m.group(3)
        out.append(html_str[pos:m.start()])
        tag_pat = re.compile(rf'<(/?){re.escape(tag)}(?=[\s/>])[^>]*>', re.I)
        depth = 1
        close_end = None
        for tm in tag_pat.finditer(html_str, m.end()):
            is_close = tm.group(1) == '/'
            is_self_closing = tm.group(0).endswith('/>')
            if is_close:
                depth -= 1
                if depth == 0:
                    close_end = tm.end()
                    break
            elif not is_self_closing:
                depth += 1
        assert close_end is not None, f'Unclosed <{tag} data-i18n-html="{key}">'
        if key in en_dict:
            out.append(f'<{tag}{attrs}>{en_dict[key]}</{tag}>')
        else:
            out.append(html_str[m.start():close_end])
        pos = close_end
    return ''.join(out)


def extract_model_constants(template_str):
    """Parse single-source engineering constants directly from JS model registries."""
    iec_m = re.search(r'const IEC_MOTORS = \[([^\]]+)\];', template_str)
    assert iec_m, 'Could not locate IEC_MOTORS'
    iec_vals = [float(x.strip()) for x in iec_m.group(1).split(',') if x.strip()]
    iec_max = int(iec_vals[-1]) if iec_vals[-1].is_integer() else iec_vals[-1]

    def grab_num(block_name, key):
        bm = re.search(rf'const {block_name} = \{{([\s\S]*?)\n  \}};', template_str)
        assert bm, f'Could not locate {block_name}'
        km = re.search(rf'\b{re.escape(key)}:\s*([0-9]+(?:\.[0-9]+)?)', bm.group(1))
        assert km, f'Could not locate {block_name}.{key}'
        return float(km.group(1))

    def grab_str(block_name, key):
        bm = re.search(rf'const {block_name} = \{{([\s\S]*?)\n  \}};', template_str)
        assert bm, f'Could not locate {block_name}'
        km = re.search(rf"\b{re.escape(key)}:\s*'([^']*)'", bm.group(1))
        assert km, f'Could not locate {block_name}.{key}'
        return km.group(1)

    rc_m = re.search(r'const ROPE_CATALOG = \{[\s\S]*?FC:\s*\{([\s\S]*?)\n    \},', template_str)
    assert rc_m, 'Could not locate ROPE_CATALOG.FC'
    fc_rows = []
    for rm in re.finditer(r'(\d+):\s*\{\s*d:\s*(\d+),\s*mbl:\s*(\d+),\s*q:\s*([0-9.]+)\s*\}', rc_m.group(1)):
        fc_rows.append((rm.group(1), int(rm.group(2)), int(rm.group(3)), float(rm.group(4))))
    assert len(fc_rows) >= 10, f'Expected >= 10 FC catalog rows, found {len(fc_rows)}'

    preset_cat_m = re.search(r"urban12:\s*\{[\s\S]*?ropeCatalog:\s*'(\d+)'", template_str)
    default_rope_cat = preset_cat_m.group(1) if preset_cat_m else '24'

    wf_steel_m = re.search(r"steel:\s*\{\s*straight:\s*([0-9.]+),\s*bend:\s*([0-9.]+)", template_str)
    wf_pneum_m = re.search(r"pneumatic:\s*\{\s*straight:\s*([0-9.]+),\s*bend:\s*([0-9.]+)", template_str)
    sb_roll_m = re.search(r"roller:\s*\{\s*coeff:\s*([0-9.]+)", template_str)
    sb_jour_m = re.search(r"journal:\s*\{\s*coeff:\s*([0-9.]+)", template_str)
    assert wf_steel_m and wf_pneum_m and sb_roll_m and sb_jour_m, 'Could not locate WHEEL_FRICTION or SHEAVE_BEARING constants'

    sw_name_m = re.search(r"const SOFTWARE_META = Object\.freeze\(\{[\s\S]*?name:\s*'([^']+)'", template_str)
    sw_tag_m = re.search(r"const SOFTWARE_META = Object\.freeze\(\{[\s\S]*?releaseTag:\s*'([^']+)'", template_str)
    sw_clause_m = re.search(r"const SOFTWARE_META = Object\.freeze\(\{[\s\S]*?stdClause:\s*'([^']+)'", template_str)
    assert sw_name_m and sw_tag_m and sw_clause_m, 'Could not locate SOFTWARE_META constants'

    chk_arr_m = re.search(r'const CHECK_IDS = \[([\s\S]*?)\];', template_str)
    assert chk_arr_m, 'Could not locate CHECK_IDS'
    check_count = len(re.findall(r"'(CHK-\d+)'", chk_arr_m.group(1)))

    fc_tag_m = re.search(r"FC:\s*\{[\s\S]*?dropdownTagTable:\s*'([^']+)'", template_str)
    assert fc_tag_m, 'Could not locate ROPE_STD.FC.dropdownTagTable'

    return {
        'check_count': check_count,
        'sw_name': sw_name_m.group(1),
        'sw_tag': sw_tag_m.group(1),
        'sw_clause': sw_clause_m.group(1),
        'fc_dropdown_tag': fc_tag_m.group(1),
        'iec_max': iec_max,
        'iec_peak_divisor': grab_num('DESIGN_STD', 'IEC_PEAK_DIVISOR'),
        'sf_en_min': grab_num('DESIGN_STD', 'EN_MIN'),
        'sf_gb_min': grab_num('DESIGN_STD', 'GB_STRICT_MIN'),
        'sf_splice_max': grab_num('DESIGN_STD', 'SPLICE_MAX'),
        'bull_std': int(grab_num('DESIGN_STD', 'BULL_STD')),
        'start_gb_max': grab_num('DESIGN_STD', 'START_GB_MAX'),
        'emerg_max': grab_num('DESIGN_STD', 'EMERG_MAX'),
        'serv_gb_min': grab_num('DESIGN_STD', 'SERV_GB_MIN'),
        'gb_start_factor': grab_num('DESIGN_STD', 'GB_START_INERTIA_FACTOR'),
        'gb_start_min': grab_num('DESIGN_STD', 'GB_START_MIN_ACCEL'),
        'gb_brake_decel': grab_num('DESIGN_STD', 'GB_BRAKE_DECEL'),
        'wheel_steel_straight': float(wf_steel_m.group(1)),
        'wheel_steel_bend': float(wf_steel_m.group(2)),
        'wheel_pneum_straight': float(wf_pneum_m.group(1)),
        'wheel_pneum_bend': float(wf_pneum_m.group(2)),
        'roller_plastic_min': grab_num('DESIGN_STD', 'PLASTIC_LINED_MIN'),
        'bearing_roller': float(sb_roll_m.group(1)),
        'bearing_journal': float(sb_jour_m.group(1)),
        'slope_model_max_pct': int(grab_num('DESIGN_STD', 'MODEL_DOMAIN_MAX_PCT')),
        'slope_model_max_deg': int(grab_num('DESIGN_STD', 'MODEL_DOMAIN_MAX_DEG')),
        'speed_gb_max': grab_num('DESIGN_STD', 'GB'),
        'wind_area_min': grab_num('ENV_STD', 'WIND_AREA_MIN'),
        'wind_q_min': grab_num('ENV_STD', 'WIND_Q_MIN'),
        'wind_q_oos_en': grab_num('ENV_STD', 'WIND_Q_OOS_EN'),
        'wind_q_oos_gb': grab_num('ENV_STD', 'WIND_Q_OOS_GB'),
        'ot_sf_oos_min': grab_num('ENV_STD', 'OT_SF_OOS_MIN'),
        'snow_depth': grab_num('ENV_STD', 'SNOW_DEPTH_M'),
        'snow_unit_wt': grab_num('ENV_STD', 'SNOW_UNIT_WT_KN_M3'),
        'snow_pressure': grab_num('ENV_STD', 'SNOW_PRESSURE_KN_M2'),
        'rope_class': grab_str('ROPE_STD', 'CLASS_LABEL'),
        'rope_grade': int(grab_num('ROPE_STD', 'GRADE_RR')),
        'rope_std_ref': grab_str('ROPE_STD', 'badgeRef'),
        'fc_rows': fc_rows,
        'default_rope_cat': default_rope_cat,
    }


def hydrate_default_en_html(template_str):
    """Hydrate static HTML body [data-i18n] and [data-i18n-html] defaults from I18N.en for zero-FOUC EN load."""
    en_block_m = re.search(r'    en:\s*\{([\s\S]*?)\n    \}\n  \};', template_str)
    assert en_block_m, 'Could not locate I18N.en block'
    en_dict = {}
    for m in re.finditer(r"^\s*([A-Za-z0-9_]+):\s*'((?:\\'|[^'])*)'", en_block_m.group(1), re.M):
        en_dict[m.group(1)] = m.group(2).replace("\\'", "'")

    mc = extract_model_constants(template_str)
    en_dict['motorOutOfRange'] = f"> {mc['iec_max']} kW — Out of IEC Range"
    en_dict['hintWindAreaMin'] = f"Strictly positive (min {mc['wind_area_min']:g} m²)"
    en_dict['hintWindQMin'] = f"Standard min {mc['wind_q_min']:.2f} kN/m² (EN 12930 §6.5.4 / GB 3.6.6.1)"
    en_dict['hintRoofArea'] = (
        f"Designer assumption — GB 19402 §3.6.8.3 "
        f"({mc['snow_depth']:g} m × {mc['snow_unit_wt']:g} kN/m³ = {mc['snow_pressure']:.2f} kN/m²)"
    )
    en_dict['stdBasisNote'] = (
        f'Audit Basis: This software executes only {mc["check_count"]} selected computational checks (CHK-01 to CHK-12) from '
        f'BS EN 12929-1:2015, BS EN 12930:2015, BS EN 12927:2019, BS EN 13796-1:2017, BS EN 13107:2015, '
        f'and GB 19402-2012; it is NOT proof of full compliance with all clauses of those standards, and zero checks from '
        f'EN 1908 (INSO 11353) are implemented in this version. Bullwheel and closed-loop return sheave ratios '
        f"(≥ {mc['bull_std']}) and the closed-loop spliced-rope static ceiling "
        f"(S_t,stat ≤ {mc['sf_splice_max']:.1f} per EN 12930 §7.5.2(d)) act as failure criteria in both EN and EN + GB modes, "
        f'steel-core (IWRC) selection fails in EN + GB (GB 19402 §4.1.2) and in EN spliced Closed Loop '
        f'(EN 12927 Table 3 & EN 12385-8 §5.5) and is only conditionally usable in EN unspliced Open Loop '
        f'with Table 4 end fixings and manufacturer certification, built-in FC/IWRC catalogs are unverified/general-lifting '
        f'references (not verified against full EN 12385-8), '
        f'Abt passing-loop horizontal-bend friction follows BS EN 12930 §7.2.3 per explicit wheel type '
        f'(steel {mc["wheel_steel_bend"] * 100:.1f}% / pneumatic {mc["wheel_pneum_bend"] * 100:.1f}%) '
        f'where the carriage physically enters the loop and closed-loop return-sheave bearing friction '
        f'(roller {mc["bearing_roller"] * 100:.1f}% / journal {mc["bearing_journal"] * 100:.1f}% '
        f'per EN 12930 §7.1.2(d) & §7.2.3 / GB §3.6.5) is applied separately without double-counting, '
        f'rolling/roller resistances below BS EN 12930 §7.2.3 / GB 19402 §3.6.5 minima '
        f'(steel {mc["wheel_steel_straight"] * 100:.1f}% / pneumatic {mc["wheel_pneum_straight"] * 100:.1f}% '
        f'& lined rollers {mc["roller_plastic_min"] * 100:.1f}%) never produce a clean PASS, '
        f'service braking deceleration cannot exceed emergency braking deceleration (a_b,serv ≤ a_b,emg), '
        f'and J_rot = 0 without explicit declaration that rotating inertia is accounted for elsewhere triggers a Model Limitation warning '
        f'(EN 12930 §9.4 / GB 19402 §5.3.2), '
        f'peak power P_peak is evaluated on the actual speed/force profile in both directions while motor service factor K_s '
        f'and peak divisor {mc["iec_peak_divisor"]:.1f} are design assumptions (not EN/GB mandates), '
        f'when roof snow is enabled one-sided snow on both cars/directions is also checked in the Design Envelope, '
        f'track-brake minimum tension is evaluated at both carrier trucks/running gears, '
        f'the final/safety brake must act directly on the drive sheave per EN 12929-1 §10.2.1 & GB 19402 §5.1.4 '
        f'(S_b is a static-holding design assumption only), '
        f"the emergency braking ceiling (≤ {mc['emerg_max']:.2f} m/s²) is attributed to GB 19402 §5.5.3 "
        f'(EN 13223 unavailable in project refs), track grade > {mc["slope_model_max_pct"]}% '
        f'({mc["slope_model_max_deg"]}°) is flagged as a Model Limitation warning (not a standards FAIL), '
        f'and out-of-service wind overturning (CHK-12: {mc["wind_q_oos_en"]:.2f} kN/m² EN & {mc["wind_q_oos_gb"]:.2f} kN/m² GB '
        f'with S_ot,oos ≥ {mc["ot_sf_oos_min"]:.2f}) is checked separately from operating wind (CHK-11) based on explicit '
        f'station wind-shelter status (conservative default: unsheltered). '
        f'In "EN + GB 19402 (Strict)" mode, stricter GB limits on '
        f"rope safety factor (> {mc['sf_gb_min']:.1f}), "
        f'GB 19402 §4.1.2 fibre-core mandate, '
        f"GB 19402 §3.1.5 normal starting acceleration ceiling (≤ {mc['start_gb_max']:.2f} m/s²), "
        f"GB 19402 §3.6.3 starting inertia ({mc['gb_start_factor']:.1f}× with min {mc['gb_start_min']:.2f} m/s²), "
        f"service deceleration (≥ {mc['serv_gb_min']:.2f} m/s²), GB 19402 §5.5.2 −15% brake force stopping condition, "
        f"operating speed (≤ {mc['speed_gb_max']:.1f} m/s), "
        f"and GB 19402 §8.6.2 & §4.2.4 ({mc['gb_brake_decel']:.1f} m/s²) track-brake trip criteria also act as failure criteria."
    )

    body_idx = template_str.index('<body>')
    script_idx = template_str.index('<script>')
    head_part = template_str[:body_idx]
    body_part = template_str[body_idx:script_idx]
    script_part = template_str[script_idx:]

    def repl_i18n(m):
        tag, attrs, key = m.group(1), m.group(2), m.group(3)
        if key in en_dict:
            txt = en_dict[key].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            return f'<{tag}{attrs}>{txt}</{tag}>'
        return m.group(0)

    body_part = re.sub(
        r'<([a-zA-Z0-9]+)([^>]*\bdata-i18n="([^"]+)"[^>]*)>[^<]*</\1>',
        repl_i18n,
        body_part
    )
    body_part = hydrate_i18n_html_elements(body_part, en_dict)
    leaked_fa = re.findall(r'[\u0600-\u06FF]+', body_part)
    assert len(leaked_fa) == 0, f'Static EN HTML body still contains Persian text: {leaked_fa[:10]}'
    return head_part + body_part + script_part


def build_html(quiet=False):
    """Build the complete offline dashboard HTML string deterministically in memory from modular sources."""
    template = assemble_source_template()
    font_css = build_embedded_font_css(quiet=quiet)

    chk_arr_m = re.search(r'const CHECK_IDS = \[([\s\S]*?)\];', template)
    assert chk_arr_m, 'Could not locate model CHECK_IDS registry'
    chk_ids = re.findall(r"'(CHK-\d+)'", chk_arr_m.group(1))
    eval_ids = sorted(set(re.findall(r"id:\s*'(CHK-\d+)'", template)))
    assert sorted(chk_ids) == eval_ids and len(chk_ids) == len(eval_ids), (
        f'CHECK_IDS ({chk_ids}) does not match evaluateChecksModel ({eval_ids})'
    )
    total_checks_str = str(len(chk_ids))

    mc = extract_model_constants(template)
    rope_opts_html = '\n'.join(
        f'                    <option value="{k}"{" selected" if k == mc["default_rope_cat"] else ""}>'
        f'd = {d} mm | MBL = {mbl} kN | q = {q:.2f} kg/m [{mc["fc_dropdown_tag"]}]</option>'
        for k, d, mbl, q in mc['fc_rows']
    )
    rope_badge_txt = f"{mc['rope_class']} · FC · {mc['rope_grade']} MPa"
    init_sf_min_txt = f"≥ {mc['sf_en_min']:.2f}"
    prog_ver_meta = f"PROGRAM: {mc['sw_name']} {mc['sw_tag']} ({mc['sw_clause']})"

    digit_map = str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789')
    clean_template = (
        hydrate_default_en_html(template)
        .replace('__TOTAL_CHECKS__', total_checks_str)
        .replace('__ROPE_CATALOG_OPTIONS__', rope_opts_html)
        .replace('__ROPE_CLASS_BADGE__', rope_badge_txt)
        .replace('__ROPE_STD_REF__', mc['rope_std_ref'])
        .replace('__INIT_SF_MIN_EN__', init_sf_min_txt)
        .replace('__PROGRAM_VERSION_META__', prog_ver_meta)
        .translate(digit_map)
    )
    out_html = clean_template.replace('__EMBEDDED_FONTS__', font_css)
    for tok in (
        '__INLINE_CSS__', '__INLINE_JS__', '__EMBEDDED_FONTS__',
        '__TOTAL_CHECKS__', '__ROPE_CATALOG_OPTIONS__', '__ROPE_CLASS_BADGE__', '__ROPE_STD_REF__',
        '__INIT_SF_MIN_EN__', '__PROGRAM_VERSION_META__'
    ):
        assert tok not in out_html, f'Unreplaced template token: {tok}'
    return out_html


def sync_site_repo(out_html, quiet=False):
    """Sync GitHub Pages index.html plus software-only src/ and tests/ into site/."""
    assert os.path.isdir(SITE_DIR), f'site/ directory not found at {SITE_DIR}'
    site_index = os.path.join(SITE_DIR, 'index.html')
    with open(site_index, 'w', encoding='utf-8', newline='\n') as f:
        f.write(out_html)

    ignore_pat = shutil.ignore_patterns('__pycache__', '*.pyc', '*.pyo', '.DS_Store')
    for sub in ('src', 'tests'):
        src_sub = os.path.join(REPO_ROOT, sub)
        dst_sub = os.path.join(SITE_DIR, sub)
        if os.path.isdir(dst_sub):
            shutil.rmtree(dst_sub)
        shutil.copytree(src_sub, dst_sub, ignore=ignore_pat)

    if not quiet:
        print(f'Synced GitHub release repo in {SITE_DIR} (index.html, src/, tests/)')


def main():
    parser = argparse.ArgumentParser(description='Build single-file offline Funicular Engineering Dashboard.')
    parser.add_argument('--sync-site', action='store_true', help='Also sync site/index.html, site/src/, and site/tests/')
    args = parser.parse_args()

    out_html = build_html(quiet=False)
    with open(OUT_HTML, 'w', encoding='utf-8', newline='\n') as f:
        f.write(out_html)
    print(f'Built single offline dashboard: {OUT_HTML} ({os.path.getsize(OUT_HTML):,} bytes)')
    if args.sync_site:
        sync_site_repo(out_html, quiet=False)


if __name__ == '__main__':
    main()
