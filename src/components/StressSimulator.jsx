import React, { useState, useMemo } from 'react';
import { Zap, TrendingDown, AlertTriangle, BarChart2, RefreshCw } from 'lucide-react';
import { stressScenarios } from '../data/mockData.js';

function calcIL(priceRatioChange) {
  // IL = 2*sqrt(k)/(1+k) - 1 where k = new_price / old_price
  const k = 1 + priceRatioChange / 100;
  if (k <= 0) return -100;
  return (2 * Math.sqrt(k) / (1 + k) - 1) * 100;
}

function calcLiquidationRisk(il, concentrationScore) {
  const base = Math.abs(il) * 0.4 + concentrationScore * 0.006;
  return Math.min(100, Math.max(0, base));
}

function calcDepegRisk(priceChange, baseDepeg) {
  const stress = Math.abs(priceChange) > 50 ? 3 : Math.abs(priceChange) > 20 ? 1.5 : 1;
  return Math.min(100, baseDepeg * stress + Math.abs(priceChange) * 0.02);
}

function GaugeBar({ label, value, color, suffix = '%' }) {
  const colors = {
    green:  'from-green-600 to-green-400',
    amber:  'from-amber-600 to-amber-400',
    orange: 'from-orange-600 to-orange-400',
    red:    'from-red-600 to-red-400',
    cyan:   'from-cyan-600 to-cyan-400',
  };
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs text-white/40 font-mono">{label}</span>
        <span className={`text-sm font-mono font-bold text-${color}-400`}>
          {value.toFixed(2)}{suffix}
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/8 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colors[color]} transition-all duration-700 ease-out`}
          style={{ width: `${Math.min(100, Math.abs(value))}%` }}
        />
      </div>
    </div>
  );
}

export default function StressSimulator({ pools, contract }) {
  const [selectedPoolId, setSelectedPoolId] = useState(pools[0]?.id || '');
  const [priceChange, setPriceChange] = useState(-30);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [hedgeStatus, setHedgeStatus] = useState(null);

  const pool = pools.find(p => p.id === selectedPoolId) || pools[0];

  // Fetch hedge status from contract
  React.useEffect(() => {
    async function fetchHedgeStatus() {
      if (!contract?.contracts?.hedge) return;
      
      try {
        const result = await contract.contracts.hedge.getHedgeStatus();
        if (result && !result.revert) {
          console.log('[StressSimulator] Hedge status:', result.properties);
          setHedgeStatus(result.properties);
        }
      } catch (err) {
        console.warn('[StressSimulator] Failed to fetch hedge status:', err);
      }
    }
    
    fetchHedgeStatus();
  }, [contract?.contracts?.hedge]);

  const applyScenario = (scenario) => {
    if (scenario.id === 'custom') {
      setSelectedScenario('custom');
      return;
    }
    setPriceChange(scenario.priceChange);
    setSelectedScenario(scenario.id);
  };

  const results = useMemo(() => {
    if (!pool) return null;
    const il = calcIL(priceChange);
    const liqRisk = calcLiquidationRisk(il, pool.concentrationScore);
    const depegRisk = calcDepegRisk(priceChange, pool.depegProbability);
    const newTVL = pool.tvlUSD * (1 + priceChange / 200);
    const feeLoss = Math.abs(il) * pool.volume24hUSD / 100;

    const riskLevel =
      Math.abs(il) > 15 || liqRisk > 60 ? 'CRITICAL' :
      Math.abs(il) > 8 || liqRisk > 40 ? 'HIGH' :
      Math.abs(il) > 4 || liqRisk > 20 ? 'MEDIUM' : 'LOW';

    return { il, liqRisk, depegRisk, newTVL, feeLoss, riskLevel };
  }, [pool, priceChange]);

  const riskColors = { LOW: 'green', MEDIUM: 'amber', HIGH: 'orange', CRITICAL: 'red' };
  const riskColor = riskColors[results?.riskLevel] || 'cyan';

  const formatUSD = (n) => {
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
    return `$${n.toLocaleString()}`;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="card border border-cyan-500/10 bg-cyan-500/3">
        <div className="flex items-center gap-2 mb-1">
          <Zap size={16} className="text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">Stress Simulator</h2>
          <span className="badge-info">Offline Model</span>
        </div>
        <p className="text-xs text-white/40 leading-relaxed">
          Simulate how a price deviation affects impermanent loss, liquidation risk, and de-peg probability 
          for any tracked pool. Uses the standard IL formula: IL = 2√k/(1+k) − 1
        </p>
      </div>

      {/* Hedge Status from contract */}
      {hedgeStatus && (
        <div className="card border border-purple-500/20 bg-purple-500/5">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={14} className="text-purple-400" />
            <h3 className="text-sm font-semibold text-white">Active Hedge Status (On-Chain)</h3>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="label-text mb-1">STATUS</div>
              <div className={`text-sm font-mono font-bold ${Number(hedgeStatus.isActive) > 0 ? 'text-green-400' : 'text-white/40'}`}>
                {Number(hedgeStatus.isActive) > 0 ? 'ACTIVE' : 'INACTIVE'}
              </div>
            </div>
            <div>
              <div className="label-text mb-1">IL TRIGGER</div>
              <div className="text-sm font-mono font-bold text-orange-400">
                {(Number(hedgeStatus.ilTrigger) / 100).toFixed(2)}%
              </div>
            </div>
            <div>
              <div className="label-text mb-1">HEDGED AMOUNT</div>
              <div className="text-sm font-mono font-bold text-cyan-400">
                {(Number(hedgeStatus.hedgedAmount) / 1e8).toFixed(8)} BTC
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Inputs */}
        <div className="card flex flex-col gap-5">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <BarChart2 size={14} className="text-cyan-400" />
            Scenario Configuration
          </h3>

          {/* Pool selector */}
          <div>
            <label className="label-text block mb-2">Target Pool</label>
            <select
              value={selectedPoolId}
              onChange={e => setSelectedPoolId(e.target.value)}
              className="select-field"
            >
              {pools.map(p => (
                <option key={p.id} value={p.id} style={{ background: '#12122b' }}>
                  {p.name} — {p.riskLevel}
                </option>
              ))}
            </select>
            {pool && (
              <div className="flex items-center gap-3 mt-2">
                <span className="text-[10px] text-white/30 font-mono">TVL: {formatUSD(pool.tvlUSD)}</span>
                <span className="text-[10px] text-white/30 font-mono">IL: {pool.currentIL.toFixed(2)}%</span>
                <span className="text-[10px] text-white/30 font-mono">Whale: {pool.whaleRiskScore}/100</span>
              </div>
            )}
          </div>

          {/* Scenario presets */}
          <div>
            <label className="label-text block mb-2">Quick Scenarios</label>
            <div className="grid grid-cols-2 gap-2">
              {stressScenarios.map(s => (
                <button
                  key={s.id}
                  onClick={() => applyScenario(s)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono text-left transition-all border
                    ${selectedScenario === s.id
                      ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                      : 'bg-surface-900 text-white/50 border-white/5 hover:border-white/15 hover:text-white/70'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Manual price change slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="label-text">Token0 Price Change</label>
              <span className={`text-sm font-mono font-bold ${priceChange < 0 ? 'text-red-400' : 'text-green-400'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange}%
              </span>
            </div>
            <input
              type="range"
              min={-95}
              max={300}
              step={1}
              value={priceChange}
              onChange={e => { setPriceChange(Number(e.target.value)); setSelectedScenario('custom'); }}
              className="w-full accent-cyan-500"
            />
            <div className="flex justify-between text-[10px] text-white/20 font-mono mt-1">
              <span>−95%</span>
              <span>0</span>
              <span>+300%</span>
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={() => { setPriceChange(-30); setSelectedScenario(null); }}
            className="btn-secondary flex items-center justify-center gap-2 w-full"
          >
            <RefreshCw size={13} />
            Reset to Default
          </button>
        </div>

        {/* Right: Results */}
        <div className="card flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingDown size={14} className="text-cyan-400" />
              Simulation Results
            </h3>
            {results && (
              <span className={`badge-${results.riskLevel.toLowerCase()}`}>
                {results.riskLevel} RISK
              </span>
            )}
          </div>

          {results ? (
            <>
              {/* Key metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-surface-900 border border-white/5">
                  <div className="label-text mb-1">Impermanent Loss</div>
                  <div className={`text-xl font-mono font-bold text-${riskColor}-400`}>
                    {results.il.toFixed(2)}%
                  </div>
                  <div className="text-[10px] text-white/30 font-mono mt-0.5">vs HODL</div>
                </div>
                <div className="p-3 rounded-xl bg-surface-900 border border-white/5">
                  <div className="label-text mb-1">Projected TVL</div>
                  <div className="text-xl font-mono font-bold text-white">
                    {formatUSD(results.newTVL)}
                  </div>
                  <div className={`text-[10px] font-mono mt-0.5 ${priceChange < 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {priceChange >= 0 ? '+' : ''}{(priceChange / 2).toFixed(1)}% est
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-surface-900 border border-white/5">
                  <div className="label-text mb-1">Fee Loss Estimate</div>
                  <div className="text-xl font-mono font-bold text-orange-400">
                    {formatUSD(results.feeLoss)}
                  </div>
                  <div className="text-[10px] text-white/30 font-mono mt-0.5">24h fees at risk</div>
                </div>
                <div className="p-3 rounded-xl bg-surface-900 border border-white/5">
                  <div className="label-text mb-1">De-peg Risk</div>
                  <div className={`text-xl font-mono font-bold ${results.depegRisk > 10 ? 'text-red-400' : results.depegRisk > 4 ? 'text-amber-400' : 'text-green-400'}`}>
                    {results.depegRisk.toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-white/30 font-mono mt-0.5">stressed scenario</div>
                </div>
              </div>

              {/* Gauge bars */}
              <div className="flex flex-col gap-3 p-4 rounded-xl bg-surface-900 border border-white/5">
                <GaugeBar label="Impermanent Loss" value={Math.abs(results.il)} color={riskColor} />
                <GaugeBar label="Liquidation Risk" value={results.liqRisk} color={results.liqRisk > 60 ? 'red' : results.liqRisk > 30 ? 'orange' : 'amber'} />
                <GaugeBar label="De-peg Probability" value={results.depegRisk} color={results.depegRisk > 10 ? 'red' : results.depegRisk > 4 ? 'amber' : 'green'} />
              </div>

              {/* Recommendation */}
              <div className={`p-3 rounded-xl border flex items-start gap-2
                ${results.riskLevel === 'CRITICAL' ? 'bg-red-500/8 border-red-500/20' :
                  results.riskLevel === 'HIGH' ? 'bg-orange-500/8 border-orange-500/20' :
                  results.riskLevel === 'MEDIUM' ? 'bg-amber-500/8 border-amber-500/20' :
                  'bg-green-500/8 border-green-500/20'}`}>
                <AlertTriangle size={13} className={`text-${riskColor}-400 mt-0.5 shrink-0`} />
                <div className="flex-1">
                  <div className="text-xs text-white/60 leading-relaxed">
                    {results.riskLevel === 'CRITICAL'
                      ? 'Extreme risk scenario. Immediate position closure or hedging recommended. IL exceeds sustainable thresholds.'
                      : results.riskLevel === 'HIGH'
                      ? 'High risk detected. Consider partial withdrawal or setting an automated hedge trigger.'
                      : results.riskLevel === 'MEDIUM'
                      ? 'Moderate risk. Monitor closely. Consider setting IL alert thresholds in the Alerts panel.'
                      : 'Low risk scenario. Position should remain stable under these conditions.'}
                  </div>
                  {(results.riskLevel === 'CRITICAL' || results.riskLevel === 'HIGH') && (
                    <button
                      onClick={() => window.executeHedge?.(1000000)} // 0.01 BTC hedge amount
                      className="mt-2 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-xs font-mono text-red-400 transition-all duration-200 flex items-center gap-1.5"
                    >
                      <Zap size={11} />
                      Execute Hedge
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/25 text-sm font-mono">
              Configure a scenario to see results
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
