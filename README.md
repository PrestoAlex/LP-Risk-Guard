# LP Risk Guard

**LP Risk Guard** is a professional liquidity provider analytics dashboard for Bitcoin L1 on [OP_NET](https://opnet.org). Monitor impermanent loss, whale activity, pool concentration, de-peg risk, and run stress simulations — fully integrated with OP_NET wallets and optional on-chain alert contracts.

---

## Features

- **Pool Analytics** — Track 6 pools with live TVL, 24h volume, IL%, whale risk score, concentration, and de-peg probability
- **IL History Chart** — 7/14/30-day impermanent loss history per pool, with compare mode
- **Whale Tracker** — Real-time whale deposits/withdrawals/swaps with impact badges and on-chain TX links
- **Alerts Panel** — Create and manage on-chain IL, whale, concentration, and de-peg alerts
- **Stress Simulator** — Simulate scenarios (LUNA collapse, FTX crisis, bull runs, custom) using the IL formula: `IL = 2√k/(1+k) − 1`
- **My Positions** — Per-wallet LP position tracking with net P&L, fees earned, and IL breakdown
- **OP_NET Wallet Integration** — Connect/disconnect wallet, live on-chain mode vs demo mode
- **Demo Mode** — Fully functional with rich mock data when no wallet is connected

---

## Tech Stack

| Layer     | Technology                           |
|-----------|--------------------------------------|
| Frontend  | React 18 + Vite 5                    |
| Styling   | Tailwind CSS 3.4 + custom dark theme |
| Charts    | Chart.js 4 + react-chartjs-2         |
| Animation | Framer Motion                        |
| Icons     | Lucide React                         |
| Wallet    | OP_NET Wallet Extension API          |
| Contracts | AssemblyScript + opnet-transform     |
| Network   | Bitcoin L1 via OP_NET                |

---

## Project Structure

```
WhaleWatch/
├── src/
│   ├── App.jsx                     # Root — 4-tab layout
│   ├── main.jsx                    # Entry point
│   ├── index.css                   # Tailwind + custom dark theme
│   ├── components/
│   │   ├── Header.jsx              # Logo, wallet connect, BTC price
│   │   ├── StatsBar.jsx            # Protocol stats banner
│   │   ├── PoolsTable.jsx          # Sortable/filterable pools table
│   │   ├── ILChart.jsx             # IL history line chart
│   │   ├── WhaleTracker.jsx        # Whale event feed
│   │   ├── AlertsPanel.jsx         # Alert management + creation modal
│   │   ├── StressSimulator.jsx     # Scenario stress tester
│   │   ├── MyPositions.jsx         # User LP positions
│   │   └── Footer.jsx              # Footer
│   ├── data/
│   │   └── mockData.js             # Rich mock pools, whale events, alerts
│   ├── hooks/
│   │   ├── useOPNetWallet.js       # Wallet state hook
│   │   └── useLPGuardContract.js   # Contract interaction hook
│   └── services/
│       ├── opnetWallet.js          # OP_NET wallet extension API
│       └── contractService.js      # SDK + ABI + RPC layer
├── contracts/
│   ├── src/
│   │   ├── analytics/              # PoolAnalyticsContract (IL + whale scoring)
│   │   ├── alerts/                 # AlertsContract (on-chain thresholds)
│   │   ├── hedge/                  # HedgeContract (IL trigger strategies)
│   │   └── vault/                  # VaultContract (fee collection + rewards)
│   ├── deploy.ts                   # Universal deployment script
│   ├── asconfig-analytics.json
│   ├── asconfig-alerts.json
│   ├── asconfig-hedge.json
│   ├── asconfig-vault.json
│   ├── package.json
│   └── .env.example
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Quick Start (Frontend)

```bash
# In project root
npm install
npm run dev
# → http://localhost:3000
```

Frontend works immediately in **demo mode** — no wallet or contracts needed.

---

## Smart Contract Deployment

### 1. Setup

```bash
cd contracts
npm install
cp .env.example .env
# Edit .env: add MNEMONIC, RPC_URL, NETWORK
```

### 2. Build

```bash
npm run build:all
# Builds all 4 contracts to ./build/*.wasm
```

### 3. Deploy each contract

```bash
WASM_PATH=./build/PoolAnalytics.wasm npm run deploy:ts
WASM_PATH=./build/AlertsContract.wasm npm run deploy:ts
WASM_PATH=./build/HedgeContract.wasm npm run deploy:ts
WASM_PATH=./build/VaultContract.wasm npm run deploy:ts
```

### 4. Update `index.html`

After each deployment, update the contract addresses in `index.html`:

```html
<script>
  window.LP_GUARD_ANALYTICS_CONTRACT = 'opt1sq...your_analytics_address';
  window.LP_GUARD_ALERTS_CONTRACT    = 'opt1sq...your_alerts_address';
  window.LP_GUARD_HEDGE_CONTRACT     = 'opt1sq...your_hedge_address';
  window.LP_GUARD_VAULT_CONTRACT     = 'opt1sq...your_vault_address';
</script>
```

---

## Smart Contracts

### PoolAnalyticsContract
- `recordPoolState(poolId, price0, price1, tvl, volume)` — Store pool snapshot
- `calculateIL(poolId)` → `ilBps` — IL in basis points
- `getPoolAnalytics(poolId)` → `currentILBps, whaleScore, concentrationScore, depegBps, tvl, lastUpdate`
- `recordWhaleEvent(poolId, amountSats, eventType)` — Record whale activity
- `getProtocolStats()` → `totalTVL, totalPools, totalWhaleEvents`

### AlertsContract
- `setAlertThreshold(alertType, poolId, thresholdBps)` — Store alert threshold
- `checkAlerts(poolId)` → `triggered, alertType, currentValue`
- `getAlertThreshold(alertType, poolId)` → `thresholdBps, isActive`
- `dismissAlert(alertId)` — Clear triggered alert

Alert types: `1=IL_THRESHOLD  2=WHALE_EXIT  3=CONCENTRATION  4=DEPEG_RISK  5=WHALE_SWAP`

### HedgeContract
- `setHedgeStrategy(poolId, ilTriggerBps, hedgeAmount)` — Configure auto-hedge
- `executeHedge(poolId)` → `success, amount` — Trigger hedge execution
- `getHedgeStatus(poolId)` → `isActive, ilTrigger, hedgedAmount, lastHedgeBlock`
- `withdrawHedge(poolId, amount)` — Cancel hedge strategy

### VaultContract
- `depositFees(amount)` — Accumulate protocol fees
- `claimRewards()` → `amount` — Claim pending rewards
- `getVaultStats()` → `totalDeposited, totalClaimed, pendingRewards, feeBps`
- `getUserRewards(address)` → `pending, claimed`

---

## IL Formula

```
IL = 2√k / (1 + k) − 1
where k = currentPrice / entryPrice
```

Integer math implementation uses Newton's method for `√k` with `SCALE = 1,000,000`.

---

## Color Palette

| Name    | Hex       | Usage                     |
|---------|-----------|---------------------------|
| Surface | `#0D0D1E` | Background                |
| Cyan    | `#22D3EE` | Primary / active / brand  |
| Whale   | `#8B5CF6` | Whale activity highlights |
| BTC     | `#F7931A` | Bitcoin / WBTC accents    |
| Green   | `#4ADE80` | Low risk / positive       |
| Orange  | `#FB923C` | High risk                 |
| Red     | `#F87171` | Critical / loss           |

---

## OP_NET Contract Rules

- **Constructor**: pointer declarations ONLY (`new StoredU256`) — 20M gas hard limit
- **`onDeployment()`**: all initialization logic — up to 150B gas
- **Build**: must use `--transform @btc-vision/opnet-transform`
- **Network**: Bitcoin L1 native — no EVM, no bridges

---

## Roadmap

- [ ] Multi-pool storage per contract (mapping by poolId)
- [ ] Real-time on-chain price feeds from OP_NET oracles
- [ ] Cross-pool IL comparison from live contract state
- [ ] Auto-rebalance hedging via pool LP contracts
- [ ] Mobile PWA with push notification support
- [ ] TestNet → Mainnet migration guide
