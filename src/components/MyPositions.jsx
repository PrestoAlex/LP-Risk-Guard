import React from 'react';
import { Wallet, TrendingDown, TrendingUp, Clock, ExternalLink, AlertTriangle, RefreshCw } from 'lucide-react';
import { mockMyPositions } from '../data/mockData.js';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return 'today';
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

function formatUSD(n) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(3)}M`;
  return `$${Math.abs(n).toLocaleString()}`;
}

function formatBTC(n) {
  return `${n >= 0 ? '+' : ''}${n.toFixed(5)} BTC`;
}

function PositionCard({ pos }) {
  const pnlPositive = pos.netPnlBTC >= 0;
  const riskColors = { LOW: 'border-green-500/20', MEDIUM: 'border-amber-500/20', HIGH: 'border-orange-500/20', CRITICAL: 'border-red-500/30' };
  const ilColor =
    pos.currentIL > -3 ? 'text-green-400' :
    pos.currentIL > -6 ? 'text-amber-400' :
    pos.currentIL > -10 ? 'text-orange-400' : 'text-red-400';

  return (
    <div className={`card border ${riskColors[pos.riskLevel] || 'border-white/8'} hover:border-cyan-500/20 transition-all duration-300`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-1.5">
            <div className="w-8 h-8 rounded-full bg-btc-500/20 border border-surface-800 flex items-center justify-center text-sm font-bold text-btc-400">
              {pos.token0.emoji}
            </div>
            <div className="w-8 h-8 rounded-full bg-green-500/20 border border-surface-800 flex items-center justify-center text-sm font-bold text-green-400">
              {pos.token1.emoji}
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold text-white font-mono">{pos.poolName}</div>
            <div className="text-[10px] text-white/30 font-mono">Entered {timeAgo(pos.entryDate)}</div>
          </div>
        </div>
        <span className={`badge-${pos.riskLevel.toLowerCase()}`}>{pos.riskLevel}</span>
      </div>

      {/* Main metrics grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="p-3 rounded-xl bg-surface-900 border border-white/5 text-center">
          <div className="label-text mb-1">DEPOSITED</div>
          <div className="text-sm font-mono font-bold text-white">{pos.depositedBTC.toFixed(4)} BTC</div>
          <div className="text-[10px] text-white/30 font-mono">{formatUSD(pos.depositedUSD)}</div>
        </div>
        <div className="p-3 rounded-xl bg-surface-900 border border-white/5 text-center">
          <div className="label-text mb-1">CURRENT VALUE</div>
          <div className="text-sm font-mono font-bold text-white">{pos.currentValueBTC.toFixed(4)} BTC</div>
          <div className="text-[10px] text-white/30 font-mono">{formatUSD(pos.currentValueUSD)}</div>
        </div>
        <div className="p-3 rounded-xl bg-surface-900 border border-white/5 text-center">
          <div className="label-text mb-1">IL LOSS</div>
          <div className={`text-sm font-mono font-bold ${ilColor}`}>{pos.currentIL.toFixed(2)}%</div>
          <div className={`text-[10px] font-mono ${ilColor}`}>
            {((pos.currentIL / 100) * pos.depositedBTC).toFixed(5)} BTC
          </div>
        </div>
        <div className="p-3 rounded-xl bg-surface-900 border border-white/5 text-center">
          <div className="label-text mb-1">FEES EARNED</div>
          <div className="text-sm font-mono font-bold text-green-400">+{pos.feesEarnedBTC.toFixed(5)} BTC</div>
          <div className="text-[10px] text-green-400/60 font-mono">+{formatUSD(pos.feesEarnedUSD)}</div>
        </div>
      </div>

      {/* IL progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-[10px] font-mono text-white/30 mb-1.5">
          <span>IL Progress</span>
          <span>0% breakeven ← {pos.currentIL.toFixed(2)}% → -25% exit</span>
        </div>
        <div className="h-2 rounded-full bg-white/8 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              pos.currentIL > -3 ? 'bg-green-500' :
              pos.currentIL > -6 ? 'bg-amber-500' :
              pos.currentIL > -10 ? 'bg-orange-500' : 'bg-red-500'
            }`}
            style={{ width: `${Math.min(100, (Math.abs(pos.currentIL) / 25) * 100)}%` }}
          />
        </div>
      </div>

      {/* Net P&L */}
      <div className={`flex items-center justify-between p-3 rounded-xl border ${pnlPositive ? 'bg-green-500/8 border-green-500/15' : 'bg-red-500/8 border-red-500/15'}`}>
        <div className="flex items-center gap-2">
          {pnlPositive ? (
            <TrendingUp size={14} className="text-green-400" />
          ) : (
            <TrendingDown size={14} className="text-red-400" />
          )}
          <span className="text-xs text-white/50 font-mono">Net P&L (IL + Fees)</span>
        </div>
        <div className="text-right">
          <div className={`text-sm font-mono font-bold ${pnlPositive ? 'text-green-400' : 'text-red-400'}`}>
            {formatBTC(pos.netPnlBTC)}
          </div>
          <div className={`text-[10px] font-mono ${pnlPositive ? 'text-green-400/60' : 'text-red-400/60'}`}>
            {pos.netPnlUSD >= 0 ? '+' : '-'}{formatUSD(pos.netPnlUSD)}
          </div>
        </div>
      </div>

      {/* LP Tokens */}
      <div className="mt-3 flex items-center justify-between">
        <div className="text-[10px] text-white/25 font-mono">LP Tokens: {pos.lpTokens}</div>
        <div className="flex items-center gap-2">
          <a
            href={`https://opscan.org/address/${pos.poolId}`}
            target="_blank"
            rel="noreferrer"
            className="text-[10px] text-cyan-400/50 hover:text-cyan-400 flex items-center gap-1 font-mono transition-colors"
          >
            View Pool <ExternalLink size={9} />
          </a>
        </div>
      </div>
    </div>
  );
}

function ConnectPrompt({ onConnect, loading }) {
  return (
    <div className="card text-center py-16 border border-white/8">
      <div className="w-16 h-16 rounded-2xl bg-surface-800 border border-white/8 flex items-center justify-center mx-auto mb-4">
        <Wallet size={28} className="text-white/25" />
      </div>
      <h3 className="text-base font-semibold text-white mb-2">Connect Your Wallet</h3>
      <p className="text-sm text-white/40 mb-6 max-w-sm mx-auto leading-relaxed">
        Connect your OP_NET wallet to view your on-chain liquidity positions and track IL in real time.
        Demo positions are shown below for preview.
      </p>
      <button onClick={onConnect} disabled={loading} className="btn-primary mx-auto">
        {loading ? 'Connecting...' : 'Connect OP_NET Wallet'}
      </button>
    </div>
  );
}

export default function MyPositions({ wallet, contract }) {
  const positions = wallet.connected ? [] : mockMyPositions;
  const isDemo = !wallet.connected;

  const totalDepositedBTC = positions.reduce((s, p) => s + p.depositedBTC, 0);
  const totalCurrentBTC = positions.reduce((s, p) => s + p.currentValueBTC, 0);
  const totalFeeBTC = positions.reduce((s, p) => s + p.feesEarnedBTC, 0);
  const avgIL = positions.length > 0
    ? positions.reduce((s, p) => s + p.currentIL, 0) / positions.length
    : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Wallet prompt if not connected */}
      {!wallet.connected && (
        <ConnectPrompt onConnect={wallet.connect} loading={wallet.loading} />
      )}

      {/* Demo badge */}
      {isDemo && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/8 border border-amber-500/20">
          <AlertTriangle size={13} className="text-amber-400" />
          <span className="text-xs text-amber-400/80 font-mono">
            Showing demo positions. Connect wallet to see real LP data.
          </span>
        </div>
      )}

      {/* Portfolio summary */}
      {positions.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'DEPOSITED', value: `${totalDepositedBTC.toFixed(4)} BTC`, sub: null, color: 'text-white' },
            { label: 'CURRENT VALUE', value: `${totalCurrentBTC.toFixed(4)} BTC`, sub: `${((totalCurrentBTC / totalDepositedBTC - 1) * 100).toFixed(2)}%`, color: totalCurrentBTC >= totalDepositedBTC ? 'text-green-400' : 'text-red-400' },
            { label: 'FEES EARNED', value: `+${totalFeeBTC.toFixed(5)} BTC`, sub: null, color: 'text-green-400' },
            { label: 'AVG IL', value: `${avgIL.toFixed(2)}%`, sub: null, color: avgIL > -5 ? 'text-amber-400' : 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <div className="label-text mb-1">{s.label}</div>
              <div className={`text-lg font-mono font-bold ${s.color}`}>{s.value}</div>
              {s.sub && <div className={`text-xs font-mono ${s.color} opacity-60`}>{s.sub}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Position cards */}
      {positions.length > 0 ? (
        <div className="flex flex-col gap-4">
          {positions.map(pos => <PositionCard key={pos.id} pos={pos} />)}
        </div>
      ) : wallet.connected ? (
        <div className="card text-center py-12 border border-white/5">
          <Clock size={28} className="text-white/15 mx-auto mb-3" />
          <div className="text-sm text-white/30 font-mono">No LP positions found for this wallet</div>
          <div className="text-xs text-white/20 font-mono mt-1">Provide liquidity in a tracked pool to see it here</div>
        </div>
      ) : null}

      {/* Vault Rewards Section */}
      {wallet.connected && contract?.claimRewards && (
        <div className="card border border-cyan-500/20">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">Vault Rewards</h3>
              <p className="text-xs text-white/40 font-mono">Claim accumulated protocol fees</p>
            </div>
            <Wallet size={20} className="text-cyan-400" />
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-surface-900 border border-white/5 text-center">
              <div className="label-text mb-1">PENDING</div>
              <div className="text-sm font-mono font-bold text-cyan-400">0.00000 BTC</div>
            </div>
            <div className="p-3 rounded-xl bg-surface-900 border border-white/5 text-center">
              <div className="label-text mb-1">CLAIMED</div>
              <div className="text-sm font-mono font-bold text-green-400">0.00000 BTC</div>
            </div>
          </div>
          
          <button
            onClick={async () => {
              try {
                console.log('[MyPositions] Calling claimRewards');
                const result = await contract.claimRewards();
                if (result.ok) {
                  console.log('[MyPositions] Rewards claimed:', result.txid);
                } else {
                  console.error('[MyPositions] Failed to claim:', result.error);
                }
              } catch (err) {
                console.error('[MyPositions] Error claiming rewards:', err);
              }
            }}
            className="btn-primary w-full"
          >
            Claim Rewards
          </button>
        </div>
      )}

      {/* Refresh hint */}
      {wallet.connected && (
        <button
          onClick={wallet.refresh}
          className="btn-secondary flex items-center gap-2 mx-auto"
        >
          <RefreshCw size={13} />
          Refresh Positions
        </button>
      )}
    </div>
  );
}
