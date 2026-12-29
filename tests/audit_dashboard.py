# -*- coding: utf-8 -*-
"""
Static Quality, Build Determinism, Modular Source, Source/Site Sync,
GitHub Release Hygiene & Offline Audit for Funicular_Engineering_Dashboard.html
"""
import argparse
import hashlib
import importlib.util
import os
import re
import subprocess
import sys

try:
    import fontTools
    FONTTOOLS_VERSION = getattr(fontTools, '__version__', 'unknown')
except ImportError:
    FONTTOOLS_VERSION = 'missing'

_parser = argparse.ArgumentParser(
    description='Static audit, determinism, canonical/byte sync & GitHub hygiene check for Funicular Dashboard.'
)
_parser.add_argument(
    '--ignore-font-bytes',
    action='store_true',
    help='Verify canonical HTML/CSS/JS/SVG/MathML sync while tolerating WOFF binary diffs across fontTools/zlib versions.'
)
_cli_args = _parser.parse_args()

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..'))
SRC_DIR = os.path.join(REPO_ROOT, 'src')
SRC_BUILD_PATH = os.path.join(SRC_DIR, 'build_dashboard.py')
DELIV_HTML_PATH = os.path.join(REPO_ROOT, 'deliverables', 'Funicular_Engineering_Dashboard.html')
ROOT_INDEX_PATH = os.path.join(REPO_ROOT, 'index.html')
IS_STANDALONE_GITHUB_REPO = (not os.path.isfile(DELIV_HTML_PATH)) and os.path.isfile(ROOT_INDEX_PATH)
HTML_PATH = ROOT_INDEX_PATH if IS_STANDALONE_GITHUB_REPO else DELIV_HTML_PATH
SITE_DIR = os.path.join(REPO_ROOT, 'site')
SITE_HTML_PATH = os.path.join(SITE_DIR, 'index.html')

EXPECTED_SRC_MODULES = [
    'src/build_dashboard.py',
    'src/template.html',
    'src/styles.css',
    'src/js/model.js',
    'src/js/validation.js',
    'src/js/i18n.js',
    'src/js/formatters.js',
    'src/js/views.js',
    'src/js/charts.js',
    'src/js/simulator.js',
    'src/js/controller.js',
    'src/assets/fonts/Vazirmatn-Regular.ttf',
    'src/assets/fonts/Vazirmatn-Medium.ttf',
    'src/assets/fonts/Vazirmatn-SemiBold.ttf',
    'src/assets/fonts/Vazirmatn-Bold.ttf',
]

GITHUB_ALLOWED_ROOT_FILES = {'index.html', 'README.md', '.gitignore', '.nojekyll'}
GITHUB_ALLOWED_PREFIXES = ('src/', 'tests/')
GITHUB_FORBIDDEN_EXTS = {'.pdf', '.docx', '.doc', '.pptx', '.xlsx', '.xls', '.vbs', '.png', '.gif', '.jpg', '.jpeg', '.txt', '.csv'}
GITHUB_FORBIDDEN_TOKENS = ('lugano', 'standard', 'translation', 'docs/', 'references/', 'case_studies/', 'archive/', 'audit_report', 'deliverables/', 'scripts/')


def sha256_text(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()


def load_build_module():
    spec = importlib.util.spec_from_file_location('build_dashboard', SRC_BUILD_PATH)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def list_repo_files(root_dir):
    found = []
    for dirpath, dirnames, filenames in os.walk(root_dir):
        dirnames[:] = sorted(d for d in dirnames if d not in ('.git', '__pycache__', 'node_modules'))
        for fn in sorted(filenames):
            if fn.endswith(('.pyc', '.pyo')):
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root_dir).replace('\\', '/')
            found.append(rel)
    return sorted(found)


def check_github_hygiene(repo_dir):
    files = list_repo_files(repo_dir)
    violations = []
    for rel in files:
        low = rel.lower()
        ext = os.path.splitext(low)[1]
        in_allow = (rel in GITHUB_ALLOWED_ROOT_FILES) or any(rel.startswith(p) for p in GITHUB_ALLOWED_PREFIXES)
        if not in_allow:
            violations.append(f'Outside allowed software/tests paths: {rel}')
        if ext in GITHUB_FORBIDDEN_EXTS:
            violations.append(f'Forbidden non-software extension ({ext}): {rel}')
        for tok in GITHUB_FORBIDDEN_TOKENS:
            if tok in low and rel != 'tests/test_dashboard_standards.js':
                violations.append(f'Forbidden documentation/standards token ({tok}): {rel}')
        if ext == '.md' and rel not in ('README.md', 'src/assets/fonts/README.md'):
            violations.append(f'Unexpected Markdown document in GitHub repo: {rel}')
    return files, violations


def find_git_exe():
    for cand in (r'C:\Program Files\Git\cmd\git.exe', 'git'):
        try:
            r = subprocess.run([cand, '--version'], capture_output=True, text=True, check=False)
            if r.returncode == 0:
                return cand
        except OSError:
            continue
    return None


def strip_embedded_fonts(text):
    """Replace embedded base64 WOFF payloads with a deterministic placeholder for canonical HTML/CSS/JS comparison."""
    return re.sub(r'data:font/woff;base64,[A-Za-z0-9+/=]+', 'DATA_FONT_WOFF', text)


build_mod = load_build_module()
html = open(HTML_PATH, encoding='utf-8').read()
no_fonts = strip_embedded_fonts(html)

emojis = re.findall(r'[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50]', no_fonts)
gradients = re.findall(r'(linear-gradient|radial-gradient|conic-gradient)\s*\(', no_fonts, re.I)
shadows = re.findall(r'box-shadow\s*:', no_fonts, re.I)
blurs = re.findall(r'backdrop-filter\s*:', no_fonts, re.I)
radii = [int(m) for m in re.findall(r'border-radius\s*:\s*(\d+)px', no_fonts, re.I)]
big_radii = [r for r in radii if r > 3]
urls = [u for u in re.findall(r'https?://[^\s"\'<>)]+', no_fonts, re.I) if 'w3.org/2000/svg' not in u]
arabic_yk = re.findall(r'[\u064A\u0643]', no_fonts)
persian_digits = re.findall(r'[\u06F0-\u06F9\u0660-\u0669]', no_fonts)
mathml_count = len(re.findall(r'<math\b', no_fonts))
num_inputs_all = len(re.findall(r'<input[^>]*type="number"', no_fonts))
num_inputs_lang = len(re.findall(r'<input[^>]*type="number" lang="en" inputmode="decimal"', no_fonts))
legacy_version_refs = re.findall(r'\bv1\b|\bv2\b|v1_archive|Dashboard_v2|Rev\.\s*2|Version 2|نسخه 2|نسخه ۲', no_fonts, re.I)

# Modular source verification (Phase 12)
missing_modules = [rel for rel in EXPECTED_SRC_MODULES if not os.path.isfile(os.path.join(REPO_ROOT, rel))]
build_script_src = open(SRC_BUILD_PATH, encoding='utf-8').read()
has_monolithic_template = 'HTML_TEMPLATE = ' in build_script_src

# Build portability, nested data-i18n-html hydration & source/deliverable/site sync checks
font_dir_abs = os.path.abspath(build_mod.FONT_SRC_DIR)
font_dir_in_repo = os.path.commonpath([REPO_ROOT, font_dir_abs]) == REPO_ROOT

assembled_source = build_mod.assemble_source_template() if hasattr(build_mod, 'assemble_source_template') else build_mod.HTML_TEMPLATE
probe_template = assembled_source.replace(
    'Critical Alert: Minimum rope tension (<span class="sym"><i>T</i><sub>min</sub></span>) is zero or negative (slack rope detected). Increase lower pretension (<span class="sym"><i>T</i><sub>0</sub></span>) or click "Auto-Optimize".',
    'متن فارسی آزمایشی (<span class="sym"><i>T</i><sub>min</sub></span>) و (<span class="sym"><i>T</i><sub>0</sub></span>) تودرتو.',
    1
)
probe_hydrated = build_mod.hydrate_default_en_html(probe_template)
slack_hydrated_ok = (
    'id="slackAlertText" data-i18n-html="slackAlert">Critical Alert: Minimum rope tension '
    '(<span class="sym"><i>T</i><sub>min</sub></span>) is zero or negative (slack rope detected). '
    'Increase lower pretension (<span class="sym"><i>T</i><sub>0</sub></span>) or click "Auto-Optimize".</span>'
) in probe_hydrated and 'متن فارسی آزمایشی' not in probe_hydrated

built_html = build_mod.build_html(quiet=True)
built_html_2 = build_mod.build_html(quiet=True)
deterministic_ok = built_html == built_html_2
built_sha = sha256_text(built_html)
deliv_sha = sha256_text(html)
src_deliv_match = built_html == html
canonical_built = strip_embedded_fonts(built_html)
canonical_html = no_fonts
canonical_built_sha = sha256_text(canonical_built)
canonical_deliv_sha = sha256_text(canonical_html)
canonical_src_deliv_match = canonical_built == canonical_html

site_exists = (not IS_STANDALONE_GITHUB_REPO) and os.path.isdir(SITE_DIR) and os.path.isfile(SITE_HTML_PATH)
site_deliv_match = None
site_sha = None
site_sync_mismatches = []
github_files = []
github_violations = []
root_remotes = []

if site_exists:
    site_html = open(SITE_HTML_PATH, encoding='utf-8').read()
    site_sha = sha256_text(site_html)
    site_deliv_match = site_html == html
    github_files, github_violations = check_github_hygiene(SITE_DIR)
    # Verify site/src and site/tests stay byte-for-byte synced with root src/ and tests/
    for sub in ('src', 'tests'):
        root_sub_files = list_repo_files(os.path.join(REPO_ROOT, sub))
        for rel_sub in root_sub_files:
            rel_path = f'{sub}/{rel_sub}'
            src_f = os.path.join(REPO_ROOT, rel_path)
            site_f = os.path.join(SITE_DIR, rel_path)
            if not os.path.isfile(site_f):
                site_sync_mismatches.append(f'Missing in site/: {rel_path}')
            elif sha256_file(src_f) != sha256_file(site_f):
                site_sync_mismatches.append(f'Out-of-sync in site/: {rel_path}')
elif IS_STANDALONE_GITHUB_REPO:
    github_files, github_violations = check_github_hygiene(REPO_ROOT)

if not IS_STANDALONE_GITHUB_REPO:
    git_exe = find_git_exe()
    if git_exe and os.path.isdir(os.path.join(REPO_ROOT, '.git')):
        res = subprocess.run([git_exe, '-C', REPO_ROOT, 'remote'], capture_output=True, text=True, check=False)
        root_remotes = [ln.strip() for ln in res.stdout.splitlines() if ln.strip()]

print('=== DASHBOARD STATIC AUDIT ===')
print('Target file             :', HTML_PATH)
print('Standalone GitHub mode  :', IS_STANDALONE_GITHUB_REPO)
print('Toolchain (Python/FT)   :', f'Python {sys.version.split()[0]} / fontTools {FONTTOOLS_VERSION}')
print('Emojis found            :', len(emojis))
print('CSS Gradients found     :', len(gradients))
print('box-shadow found        :', len(shadows))
print('backdrop-filter found   :', len(blurs))
print('border-radius > 3px     :', len(big_radii))
print('External network URLs   :', len(urls))
print('Arabic Yeh/Kaf errors   :', len(arabic_yk))
print('Persian/Arabic digits   :', len(persian_digits))
print('Native MathML <math>    :', mathml_count)
print('Numeric inputs lang="en":', f'{num_inputs_lang} / {num_inputs_all}')
print('Embedded WOFF @font-face:', html.count('data:font/woff;base64,'))
print('Legacy v1/v2 references :', len(legacy_version_refs), legacy_version_refs)
print('Modular src files ready :', len(missing_modules) == 0, f'(missing={len(missing_modules)})')
print('Monolithic HTML_TEMPLATE:', has_monolithic_template)
print('Fonts bundled in repo   :', font_dir_in_repo, f'({os.path.relpath(font_dir_abs, REPO_ROOT)})')
print('Nested span hydration   :', slack_hydrated_ok)
print('Deterministic double bld:', deterministic_ok)
print('Canonical Source == Target (excl. WOFF):', canonical_src_deliv_match, f'(sha256={canonical_deliv_sha[:12]})')
print('Source == Deliverable   :', src_deliv_match, f'(sha256={deliv_sha[:12]}{", ignored via --ignore-font-bytes" if (_cli_args.ignore_font_bytes and not src_deliv_match) else ""})')
if site_exists:
    print('Deliverable == site     :', site_deliv_match, f'(sha256={site_sha[:12]})')
    print('site/ src+tests synced  :', len(site_sync_mismatches) == 0, f'(mismatches={len(site_sync_mismatches)})')
if site_exists or IS_STANDALONE_GITHUB_REPO:
    print('GitHub hygiene clean    :', len(github_violations) == 0, f'(files={len(github_files)}, violations={len(github_violations)})')
if not IS_STANDALONE_GITHUB_REPO:
    print('Root .git remotes       :', len(root_remotes), root_remotes)

assert len(emojis) == 0, f'Emojis found: {emojis}'
assert len(gradients) == 0, f'Gradients found: {gradients}'
assert len(shadows) == 0, f'box-shadow found: {shadows}'
assert len(blurs) == 0, f'backdrop-filter found: {blurs}'
assert len(big_radii) == 0, f'Large radii found: {big_radii}'
assert len(urls) == 0, f'External URLs found: {urls}'
assert len(arabic_yk) == 0, f'Arabic Yeh/Kaf found: {arabic_yk}'
assert len(persian_digits) == 0, f'Persian/Arabic digits found: {persian_digits[:10]}'
assert mathml_count >= 18, f'Expected >= 18 MathML equations, found {mathml_count}'
assert num_inputs_all >= 30 and num_inputs_lang == num_inputs_all, (
    f'Every numeric input must carry lang="en" inputmode="decimal": {num_inputs_lang}/{num_inputs_all}'
)
assert html.count('data:font/woff;base64,') == 4, 'Expected 4 embedded Vazirmatn weights'
assert len(legacy_version_refs) == 0, f'Legacy v1/v2 references found: {legacy_version_refs}'
assert len(missing_modules) == 0, f'Missing modular source files: {missing_modules}'
assert not has_monolithic_template, 'src/build_dashboard.py must assemble modular files instead of holding monolithic HTML_TEMPLATE'
assert font_dir_in_repo, f'FONT_SRC_DIR must be inside repository, got: {font_dir_abs}'
assert slack_hydrated_ok, 'hydrate_default_en_html failed to hydrate nested <span data-i18n-html="slackAlert">'
assert deterministic_ok, 'Consecutive build_html() calls produced different outputs'
assert canonical_src_deliv_match, (
    f'Canonical HTML/CSS/JS source ({canonical_built_sha[:12]}) is out of sync with target ({canonical_deliv_sha[:12]})'
)
if not _cli_args.ignore_font_bytes:
    assert src_deliv_match, (
        f'src/build_dashboard.py ({built_sha[:12]}) is out of sync with target ({deliv_sha[:12]}). '
        f'If only embedded WOFF bytes differ across fontTools/zlib versions, re-run with --ignore-font-bytes '
        f'or install pinned fonttools==4.63.0.'
    )
if site_exists:
    assert site_deliv_match, f'site/index.html ({site_sha[:12]}) is out of sync with deliverables ({deliv_sha[:12]})'
    assert len(site_sync_mismatches) == 0, f'site/ software sync mismatches: {site_sync_mismatches[:10]}'
if site_exists or IS_STANDALONE_GITHUB_REPO:
    assert len(github_violations) == 0, f'GitHub repo hygiene violations: {github_violations[:10]}'
if not IS_STANDALONE_GITHUB_REPO:
    assert len(root_remotes) == 0, f'Root local repository must NOT have any GitHub remote: {root_remotes}'
print('ALL STATIC AUDIT CHECKS PASSED!')
