# داشبورد محاسبات و شبیه‌سازی مهندسی قطار فونیکولار | Funicular Railway Engineering Dashboard

یک سامانهٔ محاسباتی و راستی‌آزمایی مهندسی (دوزبانه `FA/EN`، کاملاً آفلاین و بدون وابستگی شبکه‌ای) برای طراحی سیستم محرکه، تحلیل کشش کابل، شبیه‌سازی دوراهی ابت و اجرای **۱۲ کنترل محاسباتی منتخب (`CHK-01` تا `CHK-12`)** بر پایهٔ بندهای مشخصی از `BS EN 12929-1`، `BS EN 12930`، `BS EN 12927`، `BS EN 13796-1`، `BS EN 13107` و `GB 19402-2012`. این نرم‌افزار اثبات انطباق کامل با همهٔ بندهای استانداردهای یادشده نیست و هیچ کنترلی از `EN 1908` در این نسخه پیاده‌سازی نشده است.

- **نسخهٔ زنده (GitHub Pages):** [https://yousefi-abolfazl.github.io/funicular-railway-dashboard/](https://yousefi-abolfazl.github.io/funicular-railway-dashboard/)
- **به‌روزرسانی خودکار:** با هر `push` روی شاخهٔ `main`، نسخهٔ زندهٔ GitHub Pages از فایل `index.html` در ریشهٔ مخزن به‌روزرسانی می‌شود.

## ساختار سورس و تست‌ها

- **فایل `index.html`:** خروجی نهایی تک‌فایل و کاملاً آفلاین برای اجرا و انتشار در GitHub Pages
- **اسکریپت `src/build_dashboard.py`:** ساخت خروجی تک‌فایل آفلاین با تعبیهٔ چهار وزن محلی فونت `Vazirmatn` در قالب `WOFF`
- **فایل‌های `src/template.html` و `src/styles.css`:** ساختار شش‌تبهٔ HTML و شیوه‌نامهٔ نمایشی و چاپی A4
- **ماژول‌های `src/js/model.js` و `src/js/validation.js`:** مدل خالص محاسبات مهندسی، پوش طراحی چهارحالته، کنترل‌های منتخب استاندارد، ثبت یکتای مراجع `STANDARD_REFS` و اعتبارسنجی (مستقل از زبان و DOM)
- **ماژول‌های `src/js/i18n.js` و `src/js/formatters.js`:** فرهنگ دوزبانه و قالب‌بندی خروجی‌ها بدون تکرار ثابت‌ها و قواعد مهندسی
- **ماژول‌های `src/js/views.js`، `src/js/charts.js`، `src/js/simulator.js` و `src/js/controller.js`:** نمایشگر تب‌ها، نمودارهای کشش و توان، شبیه‌ساز دوراهی ابت و کنترل‌ها
- **پوشهٔ `tests/`:** ممیزی ایستا و بهداشت مخزن (`audit_dashboard.py`)، ۶۵ مجموعه تست واحد تحلیلی و استاندارد (`test_dashboard_standards.js`)، مبنای طلایی ۱۱ حالته (`baseline_presets.json`) و ۳۶ آزمون واقعی مرورگر (`test_browser_e2e.js`)

## پیش‌نیازها و تکرارپذیری ساخت

- **مفسر `Python >= 3.10`** (آزموده‌شده با `Python 3.14.6`).
- **بستهٔ `fontTools` با نسخهٔ قفل‌شدهٔ `4.63.0`** برای تولید دقیقاً یکسان بایت‌های فونت تعبیه‌شدهٔ `WOFF`:
  ```bash
  pip install "fonttools==4.63.0"
  ```
- **موتور `Node.js >= 22.0.0`** (آزموده‌شده با `Node.js v26.5.1`)؛ نسخهٔ ۲۲ به بالا برای `fetch` و `WebSocket` توکار در `tests/test_browser_e2e.js` لازم است و هیچ بستهٔ `npm` خارجی مورد نیاز نیست.
- **مرورگر محلی Chromium / Google Chrome / Microsoft Edge** برای اجرای `tests/test_browser_e2e.js` (در صورت نصب در مسیر دلخواه، متغیر محیطی `CHROME_PATH` را تنظیم کنید).
- **تفاوت بایتی `WOFF` در محیط‌های دیگر:** ساخت در یک محیط ثابت (`Python` + `fontTools` + `zlib` یکسان) کاملاً قطعی است. در محیطی با نسخهٔ متفاوت `fontTools` یا `zlib`، فقط بایت‌های فشردهٔ `data:font/woff;base64,...` ممکن است متفاوت باشند در حالی که کل `HTML`، `CSS`، `JavaScript`، `SVG` و `MathML` دقیقاً یکسان است. برای بررسی همگامی کانونی بدون ادعای نادرست بازتولیدپذیری بایتی میان نسخه‌ها، از دستور `python tests/audit_dashboard.py --ignore-font-bytes` استفاده کنید.

## Prerequisites, Build & Test (EN)

### Prerequisites

- **Python `>= 3.10`** (verified on `Python 3.14.6`)
- **`fontTools == 4.63.0`** (pinned for exact embedded `WOFF` byte parity with committed `index.html`):
  ```bash
  pip install "fonttools==4.63.0"
  ```
- **Node.js `>= 22.0.0`** (verified on `Node.js v26.5.1`; built-in `fetch` and `WebSocket` are required by `tests/test_browser_e2e.js`, with zero external `npm` dependencies)
- **Local Chromium / Google Chrome / Microsoft Edge** for real-browser E2E tests (override auto-detection via the `CHROME_PATH` environment variable)

### Commands

```bash
# Build offline single-file index.html from modular src/
python src/build_dashboard.py

# Static audit, build determinism, byte-for-byte sync & repo hygiene
python tests/audit_dashboard.py

# Cross-environment canonical HTML/CSS/JS sync check (tolerates WOFF binary diffs across fontTools/zlib versions)
python tests/audit_dashboard.py --ignore-font-bytes

# 65 independent analytical, standards, validation & UI unit test suites
node tests/test_dashboard_standards.js

# 36 real headless Chromium E2E test suites (requires local Chrome/Edge or CHROME_PATH)
node tests/test_browser_e2e.js
```

### Cross-Environment Build Reproducibility Note

`src/build_dashboard.py` is deterministic within the same Python / `fontTools` / `zlib` toolchain (verified by consecutive double-build comparison in `tests/audit_dashboard.py`). Because `WOFF` subsetting compresses font tables through `fontTools` and the platform `zlib` library, a different `fontTools` or `zlib` version may produce slightly different `data:font/woff;base64,...` bytes even when all assembled `HTML`, `CSS`, `JavaScript`, `SVG`, and `MathML` are identical. To match the committed `index.html` byte-for-byte, install `fonttools==4.63.0`; to verify source/build parity on any other `fontTools` version without assuming cross-version WOFF byte identity, run `python tests/audit_dashboard.py --ignore-font-bytes`.
