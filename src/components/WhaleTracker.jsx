import React, { useState } from 'react';
import { Fish, ArrowDownLeft, ArrowUpRight, Repeat2, ExternalLink, Filter } from 'lucide-react';

const ACTION_CONFIG = {
  DEPOSIT: { icon: ArrowDownLeft, color: 'text-green-400', bg: 'bg-green-500/10', label: 'ADD' },
  WITHDRAW: { icon: ArrowUpRight, color: 'text-red-400', bg: 'bg-red-500/10', label: 'REMOVE' },
  SWAP: { icon: Repeat2, color: 'text-cyan-400', bg: 'bg-cyan-500/10', label: 'SWAP' },
};

const IMPACT_MAP = {
  CRITICAL: 'badge-critical',
  HIGH: 'badge-high',
  MEDIUM: 'badge-medium',
  LOW: 'badge-low',
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatBTC(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(2)}K BTC`;
  return `${n.toFixed(2)} BTC`;
}

function formatUSD(n) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n.toLocaleString()}`;
}

export default function WhaleTracker({ events }) {
  const [filterAction, setFilterAction] = useState('ALL');
  const [filterImpact, setFilterImpact] = useState('ALL');

  const filtered = events.filter(e => {
    const actionMatch = filterAction === 'ALL' || e.action === filterAction;
    const impactMatch = filterImpact === 'ALL' || e.impact === filterImpact;
    return actionMatch && impactMatch;
  });

  return (
    <div className="card flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <Fish size={15} className="text-whale-400" />
          <h2 className="text-sm font-semibold text-white">Whale Activity</h2>
          <span className="badge-whale">{filtered.length}</span>
          <span className="dot-live" />
        </div>

        <div className="flex items-center gap-1.5 sm:ml-auto flex-wrap">
          {/* Action filter */}
          {['ALL', 'DEPOSIT', 'WITHDRAW', 'SWAP'].map(a => (
            <button
              key={a}
              onClick={() => setFilterAction(a)}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-semibold transition-all border
                ${filterAction === a
                  ? 'bg-whale-500/20 text-whale-300 border-whale-500/30'
                  : 'bg-white/5 text-white/30 border-transparent hover:text-white/50'}`}
            >
              {a}
            </button>
          ))}
          <div className="w-px h-4 bg-white/10 mx-1" />
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map(i => (
            <button
              key={i}
              onClick={() => setFilterImpact(i)}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-semibold transition-all border
                ${filterImpact === i
                  ? 'bg-white/10 text-white border-white/20'
                  : 'bg-white/5 text-white/30 border-transparent hover:text-white/50'}`}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      {/* Events list */}
      <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px] pr-1">
        {filtered.map((ev, idx) => {
          const cfg = ACTION_CONFIG[ev.action] || ACTION_CONFIG.SWAP;
          const Icon = cfg.icon;
          return (
            <div key={ev.id} className="whale-event animate-slide-in" style={{ animationDelay: `${idx * 30}ms` }}>
              {/* Action icon */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.bg}`}>
                <Icon size={14} className={cfg.color} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono text-white/70">{ev.address}</span>
                  <span className={`badge ${cfg.color.replace('text-', 'bg-').replace('400', '500/15')} border ${cfg.color.replace('text-', 'border-').replace('400', '500/25')} text-[10px] font-mono`}>
                    {cfg.label}
                  </span>
                  <span className="text-[10px] text-white/30 font-mono">{ev.poolName}</span>
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs font-mono font-semibold text-white">{formatBTC(ev.amountBTC)}</span>
                  <span className="text-xs font-mono text-white/40">{formatUSD(ev.amountUSD)}</span>
                  {ev.sharePercent > 0 && (
                    <span className="text-[10px] font-mono text-whale-400">+{ev.sharePercent}% share</span>
                  )}
                </div>
              </div>

              {/* Right side */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={IMPACT_MAP[ev.impact] || 'badge-info'}>{ev.impact}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-white/25 font-mono">{timeAgo(ev.timestamp)}</span>
                  <a
                    href={`https://opscan.org/tx/${ev.txid}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="text-white/20 hover:text-cyan-400 transition-colors"
                  >
                    <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-8 text-center text-white/25 text-sm font-mono">
            No whale events match filters
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
        {[
          { label: 'DEPOSITS', count: events.filter(e => e.action === 'DEPOSIT').length, color: 'text-green-400' },
          { label: 'WITHDRAWALS', count: events.filter(e => e.action === 'WITHDRAW').length, color: 'text-red-400' },
          { label: 'LARGE SWAPS', count: events.filter(e => e.action === 'SWAP').length, color: 'text-cyan-400' },
        ].map(s => (
          <div key={s.label} className="text-center">
            <div className="text-[10px] text-white/25 font-mono">{s.label}</div>
            <div className={`text-base font-mono font-bold ${s.color}`}>{s.count}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
