# FootyApp AI — Europe Top 5 & Champions League Prediction & Trend Model

Self-contained Next.js 16 + Python ML soccer analytics dashboard covering **UEFA Champions League, Premier League, La Liga, Serie A, Bundesliga, and Ligue 1**.

## Features
- **1X2, BTTS, O/U & Exact Goal Distributions:** Win/Draw/Loss %, BTTS %, O/U 1.5 / 2.5 / 3.5, exact total-goals probability distribution (`0, 1, 2, 3, 4, 5+` goals), and top 5 exact scorelines.
- **Model Tournament & Walk-Forward Backtest Lab (`/backtest`):** Chronological out-of-sample evaluation (`2023–25` train → `2025–27` test, 6,000+ matches) comparing Decision Tree (with readable IF/THEN rules), Random Forest, HistGB Boost, Gradient Boosting, Logistic Regression, Dixon-Coles Bivariate Poisson, and Blended Ensembles vs. Vegas Closing Lines — plus pure-stats Feature Importance ("what stats matter most").
- **Formations & Starting XI Pitch Boards (`/matches/[id]`):** Visual soccer pitch rendering both teams' formation and 11-player confirmed/projected lineups.
- **Records, Trends & Stakes/Rotation Risk (`/trends`, `/standings`):** Overall/Home/Away W-D-L splits, Points, GD, Last 5 W/D/L, rolling O/U & BTTS trends, qualification stakes (Title, Top 4, Relegation, UCL Top 8 / Top 24), starter-rotation alerts, and live tables for all 6 competitions.
- **Vegas Lines & EV+ Recommended Plays (`/`):** Compares best-model probabilities against live DraftKings odds with Quarter-Kelly unit sizing.

## 1-Click Vercel Deployment (Zero Backend Server Needed)
1. Go to [vercel.com/new](https://vercel.com/new) and import `lgdsbrand/footyapp`.
2. Leave **Root Directory** as default (`.`) and **Environment Variables** empty — click **Deploy**.
3. Data refreshes automatically every 6 hours via GitHub Actions (`.github/workflows/refresh-data.yml`), which updates `data/snapshot.json` and triggers an automatic Vercel redeploy. You can also trigger an instant refresh anytime under **GitHub → Actions → Refresh Soccer Model Data → Run workflow**.

## Local Development
```bash
# Refresh data snapshot locally (Python 3.11+)
pip install -r ml/requirements.txt
python -m ml.run_pipeline --force

# Run Next.js dashboard locally
npm install
npm run dev
```
