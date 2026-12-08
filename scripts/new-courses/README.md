# Red Arrow College Bridge and Certification: course pipeline


**Certification.** The EU AI Act (cb-euact), NIST AI RMF (cb-nist) and ISO/IEC 42001 (cb-iso) are not part of College Bridge. They live in their own top-level module, `learn.html?course=certification`: `plan.js` has them under `certification` (not under `groups`), `build.js` writes `bridge/certification.js` (window.RA2Cert) and the CERT totals in learn.js/home.js, and their course ids and file names keep the `cb-` prefix so saved progress keeps working.
College-level courses for strong Grade 12 and first-year college students. English only for now (Filipino fields stay empty and fall back to English; no machine translation).

## Files

- `bridge/plan.js`: every group and course, with status `planned` or `built`.
- `bridge/helpers.js`: `Q()` for questions, `S()` for sim steps, the Lesson 1 program note and the objectives note.
- `bridge/<id>.js`: one course source (6 lessons by default; set `lessons` in `plan.js` for another count, e.g. 9 for cb-iso; plus capstone, unit test, sim). Write the right answer first and keep it short; the build moves it.
- `bridge/checks/check_<id>.py`: recomputes every number with real code and writes `<id>.numbers.json`, the only numbers the course may show. Shared helpers live in `checks/common.py` (standard library only). `check_cb_linalg.py` and `check_cb_calc.py` also need numpy. `check_cb_py.py` runs every `<pre class="code">`/`<pre class="out">` pair, each question's code and each sim panel's code with the local Python; error wording can differ slightly between Python versions. `check_cb_algo.py` reuses `checks/pyrun.py` and recounts every comparison and call. `check_cb_sql.py` runs every query in SQLite against the made-up database in `checks/sqlrun.py`. `check_cb_iso.py` recomputes the risk scores, fairness ratios and sim verdicts, and asserts the safety lines, the not-affiliated-with-ISO/IEC line and that no real AI product or iso.org link appears.
- `demos/<name>.js`: optional tiny ES5 demos (tap only, offline, aria-live, under about 1.5 KB gzipped).
- `build.js`: writes `bridge/` at the site root (lesson pages in the deep.js format, the sim, teacher notes, demos), `bridge/out/<id>.json` and the catalog in `learn.js`.
- `bridge/qc.js`: quality rules (right answer never the longest choice, a lettered reason for every wrong choice, balanced answer positions, size limits, ES5 demos, safety lines, number coverage, no repeated content).
- `course-map.js`: writes `COURSE-MAP.md` and `guides/<id>-teacher.md`.
- `test-bridge.js`: headless browser test (needs `jsdom`).

## Build and check, in order

```
node scripts/new-courses/build.js
python3 scripts/new-courses/bridge/checks/check_cb_prob.py   # and check_cb_stats.py, check_cb_linalg.py, check_cb_calc.py, check_cb_py.py, check_cb_algo.py, check_cb_sql.py, check_cb_iso.py
node scripts/learn-meta.js
node validate-sims.js
node scripts/new-courses/bridge/qc.js cb-prob cb-stats cb-linalg cb-calc cb-py cb-algo cb-sql cb-iso
node scripts/new-courses/course-map.js
NODE_PATH=<folder with jsdom> node scripts/new-courses/test-bridge.js cb-prob
```

Each demo needs a row in the `DEMOS` table in `test-bridge.js` (taps, expected output, matching course text). Install `acorn` (or put it on `NODE_PATH`) so qc.js also parses demos as strict ES5. After changing any site file, bump `CACHE` in `sw.js`.

## Site hooks

- `lesson.html?id=cb-<course>-l<n>`, `practice.html?id=cb-<course>-cap|unit`, `sim.html?id=cb-<course>-sim` load files from `bridge/` on demand (v2.js).
- deep.js renders Bridge lessons and adds a tap-to-load demo, tap-to-load teacher notes and the next link.
- sim-ui.js has the reusable `lab-panel` board; the sim runner shows each wrong choice's `why`.
