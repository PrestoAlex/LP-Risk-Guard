import { useState, useEffect, useCallback } from 'react';
import { connectWallet, disconnectWallet, refreshWallet } from '../services/opnetWallet.js';

export function useOPNetWallet() {
  const [state, setState] = useState({
    connected: false,
    address: null,
    balance: 0,
    provider: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    refreshWallet().then((s) => setState(s)).catch(() => {});
  }, []);

  const connect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await connectWallet();
      setState(result);
    } catch (err) {
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const result = await disconnectWallet();
    setState(result);
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    const result = await refreshWallet();
    setState(result);
  }, []);

  const shortAddress = state.address
    ? `${state.address.slice(0, 8)}...${state.address.slice(-4)}`
    : null;

  const balanceBTC = state.balance ? (state.balance / 1e8).toFixed(5) : '0.00000';

  return {
    ...state,
    shortAddress,
    balanceBTC,
    loading,
    error,
    connect,
    disconnect,
    refresh,
    isDemo: !state.connected,
  };
}
