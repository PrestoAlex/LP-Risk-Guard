import React from 'react';
import { Database, AlertTriangle, Fish, TrendingDown, DollarSign, Activity } from 'lucide-react';

function StatItem({ icon: Icon, label, value, sub, color = 'text-white', accent = 'text-cyan-400' }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-r border-white/5 last:border-r-0 flex-1 min-w-0">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${accent.replace('text-', 'bg-').replace('400', '500/10')}`}>
        <Icon size={15} className={accent} />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wider text-white/30 font-mono mb-0.5">{label}</div>
        <div className={`text-sm font-bold font-mono ${color} truncate`}>{value}</div>
        {sub && <div className="text-[10px] text-white/25 font-mono">{sub}</div>}
      </div>
    </div>
  );
}

export default function StatsBar({ stats }) {
  // Debug: Log received stats
  console.log('[StatsBar] Received stats:', stats);
  
  // Use live contract data or fallback to mock
  const totalTVL = stats?.totalTVL ? Number(stats.totalTVL) : 282_600_000;
  const totalTVLBTC = totalTVL / 68000; // Convert to BTC (approximate price)
  const trackedPools = stats?.totalPools ? Number(stats.totalPools) : 6;
  const activeAlerts = stats?.activeAlerts ?? 5;
  const whalesTracked = stats?.whalesTracked ?? 48;
  const avgIL = stats?.ilBps ? Number(stats.ilBps) / 100 : -5.86; // Convert BPS to percentage
  const volume24h = stats?.totalVolume24h ?? 24_200_000;
  const criticalPools = stats?.criticalPools ?? 1;
  
  console.log('[StatsBar] Parsed values:', { totalTVL, totalTVLBTC, trackedPools, avgIL });

  const formatUSD = (n) => {
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    return `$${n.toLocaleString()}`;
  };

  return (
    <div className="border-b border-white/5 bg-surface-900/60">
      <div className="max-w-[1600px] mx-auto">
        <div className="flex overflow-x-auto">
          <StatItem
            icon={Database}
            label="Total TVL Tracked"
            value={formatUSD(totalTVL)}
            sub={`${totalTVLBTC.toLocaleString()} BTC`}
            accent="text-cyan-400"
          />
          <StatItem
            icon={Activity}
            label="Active Pools"
            value={`${trackedPools} pools`}
            sub={`${criticalPools} critical`}
            accent="text-blue-400"
          />
          <StatItem
            icon={AlertTriangle}
            label="Active Alerts"
            value={activeAlerts.toString()}
            sub="monitoring"
            color={activeAlerts > 3 ? 'text-orange-400' : 'text-white'}
            accent="text-orange-400"
          />
          <StatItem
            icon={Fish}
            label="Whales Tracked"
            value={`${whalesTracked} wallets`}
            sub="last 24h"
            accent="text-whale-400"
          />
          <StatItem
            icon={TrendingDown}
            label="Avg IL (All Pools)"
            value={`${avgIL.toFixed(2)}%`}
            sub="impermanent loss"
            color="text-red-400"
            accent="text-red-400"
          />
          <StatItem
            icon={DollarSign}
            label="24h Volume"
            value={formatUSD(volume24h)}
            sub="all tracked pools"
            accent="text-green-400"
          />
        </div>
      </div>
    </div>
  );
}
