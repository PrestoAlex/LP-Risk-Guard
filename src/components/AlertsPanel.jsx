import React, { useState } from 'react';
import { Bell, BellOff, Plus, X, AlertTriangle, AlertCircle, Info, CheckCircle, ExternalLink, Settings } from 'lucide-react';

const SEVERITY_CONFIG = {
  CRITICAL: { icon: AlertCircle, color: 'text-red-400', bg: 'alert-critical', dot: 'bg-red-400', border: 'border-red-500/30' },
  HIGH:     { icon: AlertTriangle, color: 'text-orange-400', bg: 'alert-high', dot: 'bg-orange-400', border: 'border-orange-500/30' },
  MEDIUM:   { icon: AlertTriangle, color: 'text-amber-400', bg: 'alert-medium', dot: 'bg-amber-400', border: 'border-amber-500/30' },
  LOW:      { icon: Info, color: 'text-green-400', bg: 'alert-low', dot: 'bg-green-400', border: 'border-green-500/30' },
};

const ALERT_TYPE_LABELS = {
  IL_THRESHOLD: 'IL Threshold',
  WHALE_EXIT:   'Whale Activity',
  WHALE_SWAP:   'Large Swap',
  CONCENTRATION:'Concentration',
  DEPEG_RISK:   'De-peg Risk',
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

function AlertItem({ alert, onDismiss }) {
  const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.MEDIUM;
  const Icon = cfg.icon;

  return (
    <div className={`${cfg.bg} animate-fade-in`}>
      {/* Indicator dot */}
      <div className="flex flex-col items-center gap-1 pt-0.5">
        <div className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot} ${alert.isActive ? 'animate-pulse' : 'opacity-50'}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold ${cfg.color}`}>{alert.title}</span>
            <span className="badge-info text-[10px] font-mono">{ALERT_TYPE_LABELS[alert.type] || alert.type}</span>
            <span className="text-[10px] text-white/30 font-mono">{alert.poolName}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] text-white/25 font-mono">{timeAgo(alert.timestamp)}</span>
            {!alert.isActive && <CheckCircle size={12} className="text-green-400/50" />}
            <button
              onClick={() => onDismiss(alert.id)}
              className="text-white/20 hover:text-white/50 transition-colors"
            >
              <X size={12} />
            </button>
          </div>
        </div>
        <p className="text-xs text-white/60 leading-relaxed">{alert.message}</p>
        {alert.recommended && (
          <p className="text-[11px] text-cyan-400/70 mt-1.5 italic">💡 {alert.recommended}</p>
        )}
        {/* Threshold bar */}
        {alert.threshold !== undefined && alert.currentValue !== undefined && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-white/30 font-mono">Threshold: {alert.threshold}{alert.unit}</span>
            <span className={`text-[10px] font-mono font-semibold ${cfg.color}`}>Current: {alert.currentValue}{alert.unit}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CreateAlertModal({ pools, onClose, onSave }) {
  const [form, setForm] = useState({
    poolId: pools[0]?.id || '',
    alertType: 'IL_THRESHOLD',
    threshold: -5,
    unit: '%',
  });

  const alertTypes = [
    { value: 'IL_THRESHOLD', label: 'IL Threshold', unit: '%', defaultThreshold: -5 },
    { value: 'WHALE_EXIT', label: 'Whale Exit', unit: '%', defaultThreshold: 10 },
    { value: 'CONCENTRATION', label: 'Concentration', unit: '%', defaultThreshold: 40 },
    { value: 'DEPEG_RISK', label: 'De-peg Risk', unit: '%', defaultThreshold: 3 },
  ];

  const handleTypeChange = (type) => {
    const cfg = alertTypes.find(a => a.value === type);
    setForm(f => ({ ...f, alertType: type, threshold: cfg?.defaultThreshold || 0, unit: cfg?.unit || '%' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-surface-800 border border-white/10 shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">Create Alert</h3>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Pool select */}
          <div>
            <label className="label-text block mb-1.5">Pool</label>
            <select
              value={form.poolId}
              onChange={e => setForm(f => ({ ...f, poolId: e.target.value }))}
              className="select-field"
            >
              {pools.map(p => (
                <option key={p.id} value={p.id} style={{ background: '#12122b' }}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Alert type */}
          <div>
            <label className="label-text block mb-1.5">Alert Type</label>
            <div className="grid grid-cols-2 gap-2">
              {alertTypes.map(a => (
                <button
                  key={a.value}
                  onClick={() => handleTypeChange(a.value)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-mono font-semibold text-left transition-all border
                    ${form.alertType === a.value
                      ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                      : 'bg-surface-900 text-white/40 border-white/5 hover:border-white/15 hover:text-white/60'}`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* Threshold */}
          <div>
            <label className="label-text block mb-1.5">
              Threshold — <span className="text-cyan-400 font-mono">{form.threshold}{form.unit}</span>
            </label>
            <input
              type="range"
              min={form.alertType === 'IL_THRESHOLD' ? -25 : 0}
              max={form.alertType === 'IL_THRESHOLD' ? 0 : 100}
              step={form.alertType === 'IL_THRESHOLD' ? 0.5 : 1}
              value={form.threshold}
              onChange={e => setForm(f => ({ ...f, threshold: parseFloat(e.target.value) }))}
              className="w-full accent-cyan-500"
            />
            <div className="flex justify-between text-[10px] text-white/25 font-mono mt-1">
              <span>{form.alertType === 'IL_THRESHOLD' ? '-25%' : '0'}</span>
              <span>{form.alertType === 'IL_THRESHOLD' ? '0%' : '100%'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-5 border-t border-white/5">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button
            onClick={() => { onSave(form); onClose(); }}
            className="btn-primary flex-1"
          >
            Create Alert
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AlertsPanel({ alerts: initialAlerts, pools, wallet, contract }) {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState('ACTIVE');
  const [creating, setCreating] = useState(false);
  const [liveThreshold, setLiveThreshold] = useState(null);

  // Fetch live alert threshold from contract
  React.useEffect(() => {
    async function fetchThreshold() {
      if (!contract?.contracts?.alerts) return;
      
      try {
        const result = await contract.contracts.alerts.getAlertThreshold();
        if (result && !result.revert) {
          const threshold = result.properties?.threshold;
          console.log('[AlertsPanel] Live threshold from contract:', threshold);
          setLiveThreshold(threshold);
        }
      } catch (err) {
        console.warn('[AlertsPanel] Failed to fetch threshold:', err);
      }
    }
    
    fetchThreshold();
  }, [contract?.contracts?.alerts]);

  const handleDismiss = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, isActive: false } : a));
  };

  const handleCreate = async (form) => {
    // If wallet connected and contract available, call on-chain
    if (wallet?.connected && contract?.setAlertThreshold) {
      setCreating(true);
      try {
        const alertTypeMap = {
          'IL_THRESHOLD': 1,
          'WHALE_EXIT': 2,
          'CONCENTRATION': 3,
          'DEPEG_RISK': 4,
        };
        const alertType = alertTypeMap[form.alertType] || 1;
        
        // Convert threshold to BPS (basis points) - ensure positive
        const thresholdBps = Math.abs(Math.floor(parseFloat(form.threshold) * 100));
        
        console.log('[AlertsPanel] Calling setAlertThreshold:', { alertType, thresholdBps });
        
        const result = await contract.setAlertThreshold(alertType, thresholdBps);
        
        if (result.ok) {
          console.log('[AlertsPanel] Alert threshold set on-chain:', result.txid);
        } else {
          console.error('[AlertsPanel] Failed to set alert:', result.error);
        }
      } catch (err) {
        console.error('[AlertsPanel] Error setting alert:', err);
      } finally {
        setCreating(false);
      }
    }
    
    // Add to local state for UI
    const newAlert = {
      id: `al_${Date.now()}`,
      type: form.alertType,
      severity: 'MEDIUM',
      poolId: form.poolId,
      poolName: pools.find(p => p.id === form.poolId)?.name || form.poolId,
      title: `Custom Alert — ${ALERT_TYPE_LABELS[form.alertType]}`,
      message: `Alert when ${ALERT_TYPE_LABELS[form.alertType]} crosses ${form.threshold}${form.unit}.`,
      isActive: true,
      timestamp: new Date().toISOString(),
      threshold: form.threshold,
      currentValue: null,
      unit: form.unit,
      recommended: null,
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const displayed = filter === 'ACTIVE'
    ? alerts.filter(a => a.isActive)
    : filter === 'RESOLVED'
    ? alerts.filter(a => !a.isActive)
    : alerts;

  const activeCount = alerts.filter(a => a.isActive).length;
  const criticalCount = alerts.filter(a => a.isActive && a.severity === 'CRITICAL').length;

  return (
    <div className="flex flex-col gap-6">
      {/* Alert summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'ACTIVE ALERTS', value: activeCount, color: 'text-orange-400', border: 'border-orange-500/20' },
          { label: 'CRITICAL', value: criticalCount, color: 'text-red-400', border: 'border-red-500/20' },
          { label: 'TOTAL ALL TIME', value: alerts.length, color: 'text-white', border: 'border-white/8' },
          { label: 'RESOLVED', value: alerts.filter(a => !a.isActive).length, color: 'text-green-400', border: 'border-green-500/20' },
        ].map(s => (
          <div key={s.label} className={`card text-center border ${s.border}`}>
            <div className="label-text mb-1">{s.label}</div>
            <div className={`text-2xl font-mono font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Live threshold from contract */}
      {liveThreshold && (
        <div className="card border border-cyan-500/20 bg-cyan-500/5">
          <div className="flex items-center justify-between">
            <div>
              <div className="label-text mb-1">LIVE THRESHOLD (ON-CHAIN)</div>
              <div className="text-sm text-white/60 font-mono">Current alert threshold from contract</div>
            </div>
            <div className="text-2xl font-mono font-bold text-cyan-400">
              {(Number(liveThreshold) / 100).toFixed(2)}%
            </div>
          </div>
        </div>
      )}

      {/* Alert list */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Bell size={15} className="text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Alert Feed</h2>
          </div>

          <div className="flex items-center gap-2 sm:ml-auto flex-wrap">
            {/* Filter tabs */}
            {['ACTIVE', 'RESOLVED', 'ALL'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all border
                  ${filter === f
                    ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                    : 'bg-white/5 text-white/30 border-transparent hover:text-white/50'}`}
              >
                {f}
              </button>
            ))}

            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary flex items-center gap-1.5"
            >
              <Plus size={13} />
              New Alert
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {displayed.map(alert => (
            <AlertItem key={alert.id} alert={alert} onDismiss={handleDismiss} />
          ))}

          {displayed.length === 0 && (
            <div className="py-10 text-center">
              <BellOff size={32} className="text-white/15 mx-auto mb-3" />
              <div className="text-sm text-white/30 font-mono">
                {filter === 'ACTIVE' ? 'No active alerts — all clear!' : 'No alerts in this category'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Alert settings hint */}
      <div className="card border border-cyan-500/10 bg-cyan-500/5">
        <div className="flex items-start gap-3">
          <Settings size={15} className="text-cyan-400 mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white mb-1">On-Chain Alerts</div>
            <p className="text-xs text-white/50 leading-relaxed">
              After deploying the AlertsContract, your thresholds will be stored on Bitcoin L1. 
              Connect your OP_NET wallet and deploy the contracts to enable real-time on-chain monitoring.
            </p>
            <div className="flex items-center gap-2 mt-3">
              {wallet?.connected ? (
                <span className="badge-low">Wallet Connected</span>
              ) : (
                <span className="badge-info">Demo Mode</span>
              )}
              {window.LP_GUARD_ALERTS_CONTRACT ? (
                <a
                  href={`https://opscan.org/address/${window.LP_GUARD_ALERTS_CONTRACT}`}
                  target="_blank"
                  rel="noreferrer"
                  className="badge-info flex items-center gap-1"
                >
                  Contract Live <ExternalLink size={9} />
                </a>
              ) : (
                <span className="badge badge-info opacity-50">Contract Not Deployed</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateAlertModal
          pools={pools}
          onClose={() => setShowCreate(false)}
          onSave={handleCreate}
        />
      )}
    </div>
  );
}
