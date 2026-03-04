import React, { useState } from 'react';
import { LayoutDashboard, Wallet, Bell, Zap, ChevronRight, BookOpen } from 'lucide-react';

import Header from './components/Header.jsx';
import StatsBar from './components/StatsBar.jsx';
import PoolsTable from './components/PoolsTable.jsx';
import ILChart from './components/ILChart.jsx';
import WhaleTracker from './components/WhaleTracker.jsx';
import AlertsPanel from './components/AlertsPanel.jsx';
import StressSimulator from './components/StressSimulator.jsx';
import MyPositions from './components/MyPositions.jsx';
import GuidePanel from './components/GuidePanel.jsx';
import BackgroundMusic from './components/BackgroundMusic.jsx';
import CustomBackground from './components/CustomBackground.jsx';
import Footer from './components/Footer.jsx';

import { useOPNetWallet } from './hooks/useOPNetWallet.js';
import { useLPGuardContract } from './hooks/useLPGuardContract.js';
import { mockPools, mockWhaleEvents, mockAlerts, mockStats } from './data/mockData.js';

const TABS = [
  { id: 'dashboard',   label: 'Dashboard',    icon: LayoutDashboard },
  { id: 'positions',   label: 'My Positions',  icon: Wallet },
  { id: 'alerts',      label: 'Alerts',        icon: Bell },
  { id: 'simulator',   label: 'Stress Test',   icon: Zap },
  { id: 'guide',       label: 'Guide',         icon: BookOpen },
];

function TxToast({ status, onClose }) {
  if (!status) return null;
  const colors = {
    pending: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
    success: 'bg-green-500/15 border-green-500/30 text-green-400',
    error:   'bg-red-500/15 border-red-500/30 text-red-400',
  };
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl
      ${colors[status.state] || colors.pending} animate-fade-in max-w-sm`}>
      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <span className="text-xs font-semibold font-mono">{status.message}</span>
        {status.txid && (
          <a
            href={status.explorerUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[10px] font-mono underline opacity-70 hover:opacity-100 truncate"
          >
            TX: {status.txid.slice(0, 20)}...
          </a>
        )}
      </div>
      <button onClick={onClose} className="shrink-0 opacity-60 hover:opacity-100 transition-opacity text-lg leading-none">×</button>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPool, setSelectedPool] = useState(null);

  const wallet = useOPNetWallet();
  const contract = useLPGuardContract(wallet);

  // Prefer live data; fall back to mock
  const pools       = contract.pools.length > 0 ? contract.pools : mockPools;
  const whaleEvents = mockWhaleEvents;
  const alerts      = mockAlerts;
  const stats       = contract.liveStats || mockStats;

  const activeAlertCount = alerts.filter(a => a.isActive).length;

  // Expose executeHedge to global scope for StressSimulator
  React.useEffect(() => {
    window.executeHedge = contract.executeHedge;
    return () => { delete window.executeHedge; };
  }, [contract.executeHedge]);

  return (
    <div 
      className="min-h-screen bg-surface-950 text-white flex flex-col"
      style={{
        background: 'url("/assets/custom-bg-new.png"), radial-gradient(ellipse at 20% 0%, rgba(0, 255, 136, 0.15) 0%, transparent 50%), radial-gradient(ellipse at 80% 100%, rgba(139, 92, 246, 0.12) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(6, 182, 212, 0.06) 0%, transparent 70%), linear-gradient(180deg, #0a0a0f 0%, #0f0f1e 50%, #0a0a0f 100%)',
        backgroundSize: 'cover, auto',
        backgroundPosition: 'center, center',
        backgroundAttachment: 'fixed, fixed',
      }}
    >
      {/* Custom Background */}
      <CustomBackground />
      
      {/* Subtle scan line */}
      <div className="scan-line pointer-events-none" />

      <Header wallet={wallet} stats={stats} />
      <StatsBar stats={stats} />

      {/* Tab navigation */}
      <nav className="sticky top-16 z-40 border-b border-white/5 bg-surface-950/90 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 px-4 py-3.5 text-sm font-medium whitespace-nowrap transition-all duration-200
                    ${isActive
                      ? 'text-cyan-400'
                      : 'text-white/35 hover:text-white/60'}`}
                >
                  <Icon size={14} />
                  {tab.label}
                  {tab.id === 'alerts' && activeAlertCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {activeAlertCount}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-6">

        {/* ── Dashboard ─────────────────────────────────────────────────── */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Demo mode notice */}
            {!wallet.connected && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-800/60 border border-white/5">
                <span className="badge-info">DEMO MODE</span>
                <span className="text-xs text-white/40 font-mono">
                  Showing mock data. Connect your OP_NET wallet + deploy contracts for live on-chain analytics.
                </span>
                <button
                  onClick={wallet.connect}
                  className="ml-auto shrink-0 flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-mono transition-colors"
                >
                  Connect <ChevronRight size={12} />
                </button>
              </div>
            )}

            {/* Pools table — full width */}
            <PoolsTable
              pools={pools}
              selectedPoolId={selectedPool?.id}
              onSelectPool={setSelectedPool}
              wallet={wallet}
              contract={contract}
            />

            {/* IL Chart + Whale Tracker — 60/40 split */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
              <div className="xl:col-span-3">
                <ILChart
                  selectedPool={selectedPool || pools[0]}
                  allPools={pools}
                />
              </div>
              <div className="xl:col-span-2">
                <WhaleTracker events={whaleEvents} />
              </div>
            </div>

            {/* Selected pool detail bar */}
            {selectedPool && (
              <div className="card border border-cyan-500/15 bg-cyan-500/3 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-1">
                      <div className="w-7 h-7 rounded-full border border-surface-800 flex items-center justify-center text-sm"
                        style={{ background: `${selectedPool.token0.color}20`, color: selectedPool.token0.color }}>
                        {selectedPool.token0.emoji}
                      </div>
                      <div className="w-7 h-7 rounded-full border border-surface-800 flex items-center justify-center text-sm"
                        style={{ background: `${selectedPool.token1.color}20`, color: selectedPool.token1.color }}>
                        {selectedPool.token1.emoji}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-white font-mono">{selectedPool.name}</span>
                      <span className={`ml-2 badge-${selectedPool.riskLevel.toLowerCase()}`}>{selectedPool.riskLevel}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 sm:ml-auto text-xs font-mono">
                    <span className="text-white/40">IL: <span className="text-red-400 font-semibold">{selectedPool.currentIL.toFixed(2)}%</span></span>
                    <span className="text-white/40">Whale: <span className="text-whale-400 font-semibold">{selectedPool.whaleRiskScore}/100</span></span>
                    <span className="text-white/40">Top LP: <span className="text-amber-400 font-semibold">{selectedPool.topLPShare}%</span></span>
                    <span className="text-white/40">De-peg: <span className="text-orange-400 font-semibold">{selectedPool.depegProbability.toFixed(1)}%</span></span>
                    <button
                      onClick={() => { setActiveTab('simulator'); }}
                      className="btn-primary py-1.5 text-xs"
                    >
                      Stress Test ↗
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── My Positions ──────────────────────────────────────────────── */}
        {activeTab === 'positions' && (
          <div className="animate-fade-in">
            <MyPositions wallet={wallet} contract={contract} />
          </div>
        )}

        {/* ── Alerts ────────────────────────────────────────────────────── */}
        {activeTab === 'alerts' && (
          <div className="animate-fade-in">
            <AlertsPanel
              alerts={alerts}
              pools={pools}
              wallet={wallet}
              contract={contract}
            />
          </div>
        )}

        {/* ── Stress Simulator ──────────────────────────────────────────── */}
        {activeTab === 'simulator' && (
          <div className="animate-fade-in">
            <StressSimulator pools={pools} contract={contract} />
          </div>
        )}

        {/* ── Guide ──────────────────────────────────────────────────── */}
        {activeTab === 'guide' && (
          <div className="animate-fade-in">
            <GuidePanel />
          </div>
        )}
      </main>

      <Footer />

      {/* Background Music */}
      <BackgroundMusic />

      {/* TX status toast */}
      <TxToast status={contract.txStatus} onClose={contract.clearTxStatus} />
    </div>
  );
}
