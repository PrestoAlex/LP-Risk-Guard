import React, { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Search, Filter, ChevronRight, TrendingDown } from 'lucide-react';

const RISK_ORDER = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 };

function RiskBadge({ level }) {
  const map = {
    LOW:      'badge-low',
    MEDIUM:   'badge-medium',
    HIGH:     'badge-high',
    CRITICAL: 'badge-critical',
  };
  return <span className={map[level] || 'badge-info'}>{level}</span>;
}

function MiniBar({ value, max = 100, level }) {
  const colorMap = {
    LOW:      'bg-green-500',
    MEDIUM:   'bg-amber-500',
    HIGH:     'bg-orange-500',
    CRITICAL: 'bg-red-500',
  };
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 rounded-full bg-white/8 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorMap[level] || 'bg-cyan-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-white/60 w-8 text-right">{value}</span>
    </div>
  );
}

function SortHeader({ label, field, sortField, sortDir, onSort }) {
  const active = sortField === field;
  return (
    <th
      className="py-3 px-4 text-left border-b border-white/5 cursor-pointer hover:text-white/60 transition-colors select-none"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1 text-white/35 text-xs uppercase tracking-wider font-normal">
        {label}
        {active ? (
          sortDir === 'asc' ? <ArrowUp size={10} className="text-cyan-400" /> : <ArrowDown size={10} className="text-cyan-400" />
        ) : (
          <ArrowUpDown size={10} className="opacity-30" />
        )}
      </div>
    </th>
  );
}

export default function PoolsTable({ pools, selectedPoolId, onSelectPool, wallet, contract }) {
  const [search, setSearch] = useState('');
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [sortField, setSortField] = useState('riskLevel');
  const [sortDir, setSortDir] = useState('desc');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filtered = useMemo(() => {
    let list = [...pools];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.token0.symbol.toLowerCase().includes(q) ||
        p.token1.symbol.toLowerCase().includes(q)
      );
    }

    if (filterRisk !== 'ALL') {
      list = list.filter(p => p.riskLevel === filterRisk);
    }

    list.sort((a, b) => {
      let av, bv;
      switch (sortField) {
        case 'tvlUSD':       av = a.tvlUSD;          bv = b.tvlUSD; break;
        case 'volume24hUSD': av = a.volume24hUSD;    bv = b.volume24hUSD; break;
        case 'currentIL':   av = a.currentIL;       bv = b.currentIL; break;
        case 'whaleRiskScore': av = a.whaleRiskScore; bv = b.whaleRiskScore; break;
        case 'concentrationScore': av = a.concentrationScore; bv = b.concentrationScore; break;
        case 'depegProbability': av = a.depegProbability; bv = b.depegProbability; break;
        case 'riskLevel':   av = RISK_ORDER[a.riskLevel]; bv = RISK_ORDER[b.riskLevel]; break;
        default:            av = 0; bv = 0;
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });

    return list;
  }, [pools, search, filterRisk, sortField, sortDir]);

  const formatUSD = (n) => {
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    return `$${n.toLocaleString()}`;
  };

  const riskColor = (level) => {
    const m = { LOW: 'text-green-400', MEDIUM: 'text-amber-400', HIGH: 'text-orange-400', CRITICAL: 'text-red-400' };
    return m[level] || 'text-white';
  };

  return (
    <div className="card">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <TrendingDown size={16} className="text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">Liquidity Pools</h2>
          <span className="badge-info">{filtered.length}</span>
          {wallet?.connected && contract?.recordPoolState && (
            <button
              onClick={async () => {
                try {
                  console.log('[PoolsTable] Recording sample pool state');
                  // Sample data: poolId=1, ilBps=500 (5%), tvl=100000000 (1 BTC)
                  const result = await contract.recordPoolState(1, 500, 100000000);
                  if (result.ok) {
                    console.log('[PoolsTable] Pool state recorded:', result.txid);
                    // Refresh data after recording
                    setTimeout(() => window.location.reload(), 2000);
                  }
                } catch (err) {
                  console.error('[PoolsTable] Error recording pool state:', err);
                }
              }}
              className="ml-2 px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 rounded-lg text-xs font-mono text-cyan-400 transition-all duration-200"
            >
              Record Pool State
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:ml-auto flex-wrap">
          {/* Search */}
          <div className="relative">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search pools..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 bg-surface-900 border border-white/8 rounded-xl text-xs text-white placeholder-white/25
                         focus:outline-none focus:border-cyan-500/40 w-44 font-mono"
            />
          </div>

          {/* Risk filter */}
          <div className="flex items-center gap-1">
            {['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(r => (
              <button
                key={r}
                onClick={() => setFilterRisk(r)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all duration-150
                  ${filterRisk === r
                    ? r === 'ALL' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : r === 'LOW' ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : r === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : r === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-white/5 text-white/30 border border-transparent hover:border-white/10 hover:text-white/50'
                  }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th className="py-3 px-4 text-left border-b border-white/5 text-white/35 text-xs uppercase tracking-wider font-normal">Pool</th>
              <SortHeader label="TVL"     field="tvlUSD"           sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="24h Vol" field="volume24hUSD"     sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <th className="py-3 px-4 text-left border-b border-white/5 text-white/35 text-xs uppercase tracking-wider font-normal">Fee</th>
              <SortHeader label="IL%"     field="currentIL"        sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Whale Risk" field="whaleRiskScore" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Concentration" field="concentrationScore" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="De-peg%" field="depegProbability" sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Risk"    field="riskLevel"        sortField={sortField} sortDir={sortDir} onSort={handleSort} />
              <th className="py-3 px-4 border-b border-white/5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(pool => {
              const isSelected = pool.id === selectedPoolId;
              return (
                <tr
                  key={pool.id}
                  onClick={() => onSelectPool(pool)}
                  className={`border-b border-white/4 transition-all duration-150 cursor-pointer
                    ${isSelected ? 'bg-cyan-500/8 border-l-2 border-l-cyan-500' : 'hover:bg-cyan-500/4'}`}
                >
                  {/* Pool name */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex -space-x-1">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border border-surface-800"
                          style={{ background: `${pool.token0.color}20`, color: pool.token0.color }}>
                          {pool.token0.emoji}
                        </div>
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border border-surface-800"
                          style={{ background: `${pool.token1.color}20`, color: pool.token1.color }}>
                          {pool.token1.emoji}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white font-mono">{pool.name}</div>
                        <div className="text-[10px] text-white/30 font-mono">{pool.totalLPs} LPs</div>
                      </div>
                    </div>
                  </td>

                  {/* TVL */}
                  <td className="py-3.5 px-4">
                    <div className="text-sm font-mono text-white">{formatUSD(pool.tvlUSD)}</div>
                    <div className={`text-[10px] font-mono ${pool.tvlChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {pool.tvlChange24h >= 0 ? '+' : ''}{pool.tvlChange24h}%
                    </div>
                  </td>

                  {/* Volume */}
                  <td className="py-3.5 px-4">
                    <div className="text-sm font-mono text-white/80">{formatUSD(pool.volume24hUSD)}</div>
                    <div className={`text-[10px] font-mono ${pool.volChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {pool.volChange24h >= 0 ? '+' : ''}{pool.volChange24h}%
                    </div>
                  </td>

                  {/* Fee */}
                  <td className="py-3.5 px-4">
                    <span className="text-sm font-mono text-white/60">{pool.fee}%</span>
                  </td>

                  {/* IL */}
                  <td className="py-3.5 px-4">
                    <span className={`text-sm font-mono font-semibold ${
                      pool.currentIL > -3 ? 'text-green-400' :
                      pool.currentIL > -6 ? 'text-amber-400' :
                      pool.currentIL > -10 ? 'text-orange-400' : 'text-red-400'
                    }`}>
                      {pool.currentIL.toFixed(2)}%
                    </span>
                  </td>

                  {/* Whale Risk */}
                  <td className="py-3.5 px-4">
                    <MiniBar value={pool.whaleRiskScore} level={pool.riskLevel} />
                  </td>

                  {/* Concentration */}
                  <td className="py-3.5 px-4">
                    <MiniBar value={pool.concentrationScore} level={pool.riskLevel} />
                  </td>

                  {/* De-peg */}
                  <td className="py-3.5 px-4">
                    <span className={`text-sm font-mono ${
                      pool.depegProbability < 2 ? 'text-green-400' :
                      pool.depegProbability < 5 ? 'text-amber-400' : 'text-red-400'
                    }`}>
                      {pool.depegProbability.toFixed(1)}%
                    </span>
                  </td>

                  {/* Risk badge */}
                  <td className="py-3.5 px-4">
                    <RiskBadge level={pool.riskLevel} />
                  </td>

                  {/* Action */}
                  <td className="py-3.5 px-4">
                    <ChevronRight size={14} className={`transition-colors ${isSelected ? 'text-cyan-400' : 'text-white/20'}`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-white/30 text-sm font-mono">
            No pools match your filters
          </div>
        )}
      </div>
    </div>
  );
}
