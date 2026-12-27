# داشبورد محاسبات و شبیه‌سازی مهندسی قطار فونیکولار | Funicular Railway Engineering Dashboard

یک سامانهٔ محاسباتی و راستی‌آزمایی مهندسی (دوزبانه FA/EN، کاملاً مستقل و بدون وابستگی خارجی) برای طراحی سیستم محرکه، تحلیل کشش کابل و کنترل استانداردهای قطار فونیکولار مطابق استانداردهای **BS EN 12929-1**، **BS EN 12930**، **BS EN 12927**، **BS EN 13796-1**، **BS EN 13107** و **GB 19402-2012**.

- **نسخهٔ زنده (GitHub Pages):** [https://yousefi-abolfazl.github.io/funicular-railway-dashboard/](https://yousefi-abolfazl.github.io/funicular-railway-dashboard/)
- **به‌روزرسانی خودکار:** با هر `push` روی شاخهٔ `main`، نسخهٔ زندهٔ GitHub Pages از فایل `index.html` در ریشهٔ مخزن به‌روزرسانی می‌شود.

## ساختار سورس و تست‌ها
- `index.html` — خروجی نهایی تک‌فایل و کاملاً آفلاین برای اجرا و انتشار در GitHub Pages
- `src/build_dashboard.py` — اسکریپت ساخت قطعی خروجی تک‌فایل آفلاین (با تعبیهٔ فونت‌های محلی Vazirmatn)
- `src/template.html` و `src/styles.css` — ساختار HTML شش‌تب و شیوه‌نامهٔ نمایشی و چاپی A4
- `src/js/model.js` و `src/js/validation.js` — مدل خالص محاسبات مهندسی، چک‌های استاندارد و اعتبارسنجی (مستقل از زبان و DOM)
- `src/js/i18n.js` و `src/js/formatters.js` — فرهنگ دوزبانه و قالب‌بندی خروجی‌ها بدون تکرار ثابت‌های مهندسی
- `src/js/views.js`، `src/js/charts.js`، `src/js/simulator.js` و `src/js/controller.js` — نمایشگر تب‌ها، نمودارها، شبیه‌ساز دوراهی ابت و کنترل‌ها
- `tests/` — ممیزی ایستا و بهداشت مخزن (`audit_dashboard.py`)، تست‌های تحلیلی و استاندارد (`test_dashboard_standards.js`)، مبنای طلایی (`baseline_presets.json`) و آزمون واقعی مرورگر (`test_browser_e2e.js`)

## Build & Test (EN)

```bash
# Build offline single-file index.html from modular src/
python src/build_dashboard.py

# Static audit, build determinism & repo hygiene
python tests/audit_dashboard.py

# Analytical, standards, validation & model/view unit tests
node tests/test_dashboard_standards.js

# Real headless Chromium E2E tests (requires local Chrome/Edge)
node tests/test_browser_e2e.js
```
