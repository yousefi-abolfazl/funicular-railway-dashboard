# داشبورد محاسبات و شبیه‌سازی مهندسی قطار فونیکولار | Funicular Railway Engineering Dashboard

یک سامانهٔ محاسباتی و راستی‌آزمایی مهندسی (دوزبانه FA/EN، کاملاً مستقل و بدون وابستگی خارجی) برای طراحی سیستم محرکه، تحلیل کشش کابل و کنترل استانداردهای قطار فونیکولار مطابق استانداردهای **BS EN 12929-1**، **BS EN 12930**، **BS EN 12927**، **BS EN 13796-1** و **GB 19402-2012**.

- **نسخهٔ زنده (GitHub Pages):** [https://yousefi-abolfazl.github.io/funicular-railway-dashboard/](https://yousefi-abolfazl.github.io/funicular-railway-dashboard/)
- **به‌روزرسانی خودکار:** با هر `push` روی شاخهٔ `main`، نسخهٔ زندهٔ GitHub Pages به‌صورت خودکار به‌روزرسانی می‌شود.

## ساختار بخش‌های داشبورد
1. **ورودی‌های کارفرما: مسیر و ناوگان** (`Client Inputs: Line & Fleet`)
2. **مشخصات کابل و فلکه‌ها** (`Rope & Sheave Specs`)
3. **خروجی‌ها: توان، GR و ترمز** (`Key Outputs: Power, GR & Brake`)
4. **کنترل ایمنی و انطباق استاندارد** (`Safety & Standards Check`)
5. **شماتیک سیستم و دوراهی ابت** (`System Layout & Abt Loop`)
6. **کاربرگ محاسبات و گزارش چاپی** (`Calculation Sheet & Report` — خروجی چاپی `A4 PDF`)

---

## About (EN)

Standalone bilingual (FA/EN) engineering calculation & verification workbench for funicular railway drive sizing, quasi-dynamic rope tension analysis, Euler non-slip checks, interactive Abt Passing Loop schematic simulation, and 4-page A4 calculation dossier printing.

- **Live Deployment:** https://yousefi-abolfazl.github.io/funicular-railway-dashboard/
- **Auto-Deploy:** Every `push` to the `main` branch automatically updates the live GitHub Pages site from `index.html` at the repository root.
