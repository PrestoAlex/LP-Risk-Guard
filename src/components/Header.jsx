import React, { useState } from 'react';
import { Activity, Wifi, WifiOff, ChevronDown, ExternalLink, Copy, LogOut, Shield } from 'lucide-react';

export default function Header({ wallet, stats }) {
  const [showWalletMenu, setShowWalletMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-surface-950/80 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div 
            className="relative w-9 h-9 overflow-visible cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => window.location.reload()}
            title="Click to refresh page"
          >
            <img 
              src="/assets/custom-logo.png" 
              alt="LP Risk Guard Logo" 
              className="absolute inset-0 w-full h-full object-contain"
              style={{ transform: 'scale(3.1625) translate(29%, 1%)' }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center" style={{display: 'none'}}>
              <Shield size={18} className="text-white drop-shadow-lg" />
            </div>
          </div>
          <div className="leading-tight" style={{ transform: 'translateX(50%)' }}>
            <div className="text-base font-bold tracking-tight text-white">
              LP<span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-green to-neon-cyan"> Risk</span>Guard
            </div>
            <div className="text-[12px] text-transparent bg-clip-text bg-gradient-to-r from-premium-gold to-premium-bronze tracking-widest uppercase font-mono">Bitcoin L1</div>
          </div>
        </div>

        {/* Center: network status */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-white/5">
            <span className="dot-live" />
            <span className="text-xs text-white/50 font-mono">OP_NET Testnet</span>
                      </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-white/5">
            <span className="text-xs text-white/40 font-mono">BTC</span>
            <span className="text-xs text-white font-mono font-semibold">
              ${stats?.btcPrice?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '68,234.50'}
            </span>
            <span className={`text-xs font-mono ${(stats?.btcChange24h ?? 2.41) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {(stats?.btcChange24h ?? 2.41) >= 0 ? '+' : ''}{stats?.btcChange24h?.toFixed(2) ?? '2.41'}%
            </span>
          </div>
        </div>

        {/* Right: Live/Demo badge + Wallet */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mode badge */}
          <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border
            ${wallet.connected
              ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400'
              : 'bg-white/5 border-white/10 text-white/30'}`}>
            {wallet.connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {wallet.connected ? 'LIVE' : 'DEMO'}
          </div>

          {/* Wallet button */}
          {wallet.connected ? (
            <div className="relative">
              <button
                onClick={() => setShowWalletMenu(!showWalletMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25 hover:bg-cyan-500/15 transition-all duration-200"
              >
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-xs font-mono text-cyan-300">{wallet.shortAddress}</span>
                <span className="text-xs font-mono text-white/40">{wallet.balanceBTC} BTC</span>
                <ChevronDown size={12} className="text-white/40" />
              </button>

              {showWalletMenu && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-surface-700 border border-white/10 shadow-2xl shadow-black/50 z-50 overflow-hidden animate-fade-in">
                  <div className="p-4 border-b border-white/5">
                    <div className="text-xs text-white/40 mb-1 font-mono">CONNECTED ADDRESS</div>
                    <div className="text-sm font-mono text-white/80 break-all">{wallet.address}</div>
                    <div className="text-xs text-white/40 mt-1.5 font-mono">{wallet.balanceBTC} BTC available</div>
                  </div>
                  <div className="p-2">
                    <button onClick={handleCopy} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-sm text-white/60 hover:text-white">
                      <Copy size={14} />
                      {copied ? 'Copied!' : 'Copy Address'}
                    </button>
                    <a href={`https://opscan.org/address/${wallet.address}`} target="_blank" rel="noreferrer" className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-sm text-white/60 hover:text-white">
                      <ExternalLink size={14} />
                      View on Explorer
                    </a>
                    <button onClick={() => { wallet.disconnect(); setShowWalletMenu(false); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-red-500/10 transition-colors text-sm text-red-400/70 hover:text-red-400">
                      <LogOut size={14} />
                      Disconnect
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={wallet.connect}
              disabled={wallet.loading}
              className="btn-primary flex items-center gap-2"
            >
              <Activity size={14} />
              {wallet.loading ? 'Connecting...' : 'Connect Wallet'}
            </button>
          )}
        </div>
      </div>

      {/* Click-outside overlay for wallet menu */}
      {showWalletMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowWalletMenu(false)} />
      )}
    </header>
  );
}
