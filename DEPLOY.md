# WASH Simulation Tool — GitHub Pages Deployment

## One-time setup (do this once)

### 1. Create GitHub repository
- Go to github.com → New repository
- Name it: `wash-sim`
- Set to **Public**
- Do NOT initialise with README

### 2. Update your username in package.json
Open `package.json` and change the homepage field:
```
"homepage": "https://YOUR-ACTUAL-GITHUB-USERNAME.github.io/wash-sim"
```
Replace `YOUR-ACTUAL-GITHUB-USERNAME` with your real GitHub username.

### 3. Push the code to GitHub
From inside the `wash-sim` folder, run:
```bash
git init
git add .
git commit -m "Initial WASH simulation tool"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/wash-sim.git
git push -u origin main
```

### 4. Deploy to GitHub Pages
```bash
npm run deploy
```
This builds the app and pushes it to a `gh-pages` branch automatically.

### 5. Enable GitHub Pages
- Go to your repository on GitHub
- Settings → Pages
- Source: Deploy from branch → `gh-pages` → `/ (root)`
- Click Save

### 6. Access your app
After 1-2 minutes your app is live at:
```
https://YOUR-USERNAME.github.io/wash-sim
```
Share this URL with senior management — no login, no installation needed.

---

## Updating the app

To make changes and redeploy:
```bash
# edit your files, then:
git add .
git commit -m "Update description here"
git push
npm run deploy
```

---

## What the app contains

**4 tabs:**
- **Overview** — Headline stats, financing waterfall chart, cost breakdown donut, cross-scenario bar chart, and Table 1 (AFE baseline spending)
- **Full Tables** — All 7 tables (Required investment, Financing gap, Remaining gap, ODA requirement) across all programmes × scenarios × splits
- **Sensitivity** — How total cost changes as the urban share slides from 0-100%, with programme comparison lines
- **Interventions** — Editable sliders for all three intervention parameters; live recalculation of the cumulative financing table

**Left sidebar controls:**
- Population scenario selector (A / B / C)
- Investment programme selector (3 programmes)
- Urban-rural split slider with preset buttons (80/20, 50/50, 70/30)
- Quick result summary (required, gap, ODA)

**All calculations run in the browser** — no server, no database, no login required.
