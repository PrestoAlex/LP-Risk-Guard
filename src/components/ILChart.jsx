import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingDown, Calendar } from 'lucide-react';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
);

const RANGE_OPTIONS = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30 },
];

function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function getRiskColor(level) {
  switch (level) {
    case 'LOW':      return { line: 'rgba(74,222,128,1)',  fill: 'rgba(74,222,128,0.08)' };
    case 'MEDIUM':   return { line: 'rgba(251,191,36,1)',  fill: 'rgba(251,191,36,0.08)' };
    case 'HIGH':     return { line: 'rgba(251,146,60,1)',  fill: 'rgba(251,146,60,0.08)' };
    case 'CRITICAL': return { line: 'rgba(248,113,113,1)', fill: 'rgba(248,113,113,0.08)' };
    default:         return { line: 'rgba(34,211,238,1)',  fill: 'rgba(34,211,238,0.08)' };
  }
}

export default function ILChart({ selectedPool, allPools }) {
  const [range, setRange] = useState(14);
  const [compareMode, setCompareMode] = useState(false);

  const pool = selectedPool || allPools?.[0];

  const chartData = useMemo(() => {
    if (!pool) return null;

    const history = pool.ilHistory || [];
    const sliced = history.slice(-range - 1);

    if (!compareMode) {
      const color = getRiskColor(pool.riskLevel);
      return {
        labels: sliced.map(h => formatDate(h.date)),
        datasets: [
          {
            label: `${pool.name} IL %`,
            data: sliced.map(h => h.il),
            borderColor: color.line,
            backgroundColor: color.fill,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 5,
            pointBackgroundColor: color.line,
            pointBorderColor: 'transparent',
          },
        ],
      };
    }

    // Compare all pools
    const datasets = (allPools || []).slice(0, 4).map(p => {
      const color = getRiskColor(p.riskLevel);
      const hist = (p.ilHistory || []).slice(-range - 1);
      return {
        label: p.name,
        data: hist.map(h => h.il),
        borderColor: color.line,
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        fill: false,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 4,
        pointBackgroundColor: color.line,
        pointBorderColor: 'transparent',
      };
    });

    const labels = (allPools?.[0]?.ilHistory || []).slice(-range - 1).map(h => formatDate(h.date));
    return { labels, datasets };
  }, [pool, range, compareMode, allPools]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 600, easing: 'easeInOutQuart' },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: compareMode,
        labels: {
          color: 'rgba(255,255,255,0.5)',
          font: { family: 'JetBrains Mono, monospace', size: 10 },
          boxWidth: 12,
          padding: 12,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(18,18,43,0.95)',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
        titleColor: 'rgba(255,255,255,0.7)',
        bodyColor: 'rgba(255,255,255,0.9)',
        titleFont: { family: 'JetBrains Mono, monospace', size: 10 },
        bodyFont: { family: 'JetBrains Mono, monospace', size: 11 },
        padding: 10,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(3)}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
        ticks: {
          color: 'rgba(255,255,255,0.3)',
          font: { family: 'JetBrains Mono, monospace', size: 9 },
          maxTicksLimit: 8,
        },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
        ticks: {
          color: 'rgba(255,255,255,0.3)',
          font: { family: 'JetBrains Mono, monospace', size: 9 },
          callback: (v) => `${v.toFixed(1)}%`,
        },
        border: { display: false },
      },
    },
  };

  const currentIL = pool?.currentIL ?? 0;
  const ilChange = pool?.ilHistory
    ? pool.ilHistory[pool.ilHistory.length - 1]?.il - pool.ilHistory[pool.ilHistory.length - 8]?.il
    : 0;

  return (
    <div className="card flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <TrendingDown size={15} className="text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">
            {compareMode ? 'IL Comparison' : `IL History — ${pool?.name || 'Select Pool'}`}
          </h2>
        </div>

        <div className="flex items-center gap-2 sm:ml-auto flex-wrap">
          {/* IL summary */}
          {!compareMode && (
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-surface-900 border border-white/5">
              <div>
                <div className="text-[10px] text-white/30 font-mono">CURRENT IL</div>
                <div className={`text-sm font-mono font-bold ${
                  currentIL > -3 ? 'text-green-400' :
                  currentIL > -6 ? 'text-amber-400' :
                  currentIL > -10 ? 'text-orange-400' : 'text-red-400'
                }`}>{currentIL.toFixed(2)}%</div>
              </div>
              <div>
                <div className="text-[10px] text-white/30 font-mono">7D CHANGE</div>
                <div className={`text-sm font-mono font-bold ${ilChange <= 0 ? 'text-red-400' : 'text-green-400'}`}>
                  {ilChange >= 0 ? '+' : ''}{ilChange.toFixed(3)}%
                </div>
              </div>
            </div>
          )}

          {/* Compare toggle */}
          <button
            onClick={() => setCompareMode(m => !m)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all border
              ${compareMode
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                : 'bg-white/5 text-white/30 border-transparent hover:border-white/10 hover:text-white/50'}`}
          >
            Compare
          </button>

          {/* Range buttons */}
          <div className="flex items-center gap-1">
            {RANGE_OPTIONS.map(r => (
              <button
                key={r.label}
                onClick={() => setRange(r.days)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all border
                  ${range === r.days
                    ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                    : 'bg-white/5 text-white/30 border-transparent hover:border-white/10 hover:text-white/50'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="relative h-56">
        {chartData ? (
          <Line data={chartData} options={options} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white/25 text-sm font-mono">
            Select a pool to view IL history
          </div>
        )}
      </div>

      {/* Pool risk summary (single pool mode) */}
      {!compareMode && pool && (
        <div className="grid grid-cols-3 gap-3 pt-1 border-t border-white/5">
          <div className="text-center">
            <div className="text-[10px] text-white/30 font-mono mb-1">WHALE RISK</div>
            <div className="flex items-center justify-center gap-1.5">
              <div className="w-12 h-1 rounded-full bg-white/8 overflow-hidden">
                <div className="h-full rounded-full bg-whale-500 transition-all" style={{ width: `${pool.whaleRiskScore}%` }} />
              </div>
              <span className="text-xs font-mono text-whale-400">{pool.whaleRiskScore}</span>
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] text-white/30 font-mono mb-1">CONCENTRATION</div>
            <div className="flex items-center justify-center gap-1.5">
              <div className="w-12 h-1 rounded-full bg-white/8 overflow-hidden">
                <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${pool.concentrationScore}%` }} />
              </div>
              <span className="text-xs font-mono text-amber-400">{pool.concentrationScore}</span>
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] text-white/30 font-mono mb-1">DE-PEG PROB</div>
            <span className={`text-sm font-mono font-bold ${
              pool.depegProbability < 2 ? 'text-green-400' :
              pool.depegProbability < 5 ? 'text-amber-400' : 'text-red-400'
            }`}>{pool.depegProbability.toFixed(1)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
