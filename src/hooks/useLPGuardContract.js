import { useState, useEffect, useCallback } from 'react';
import {
  getLPGuardContract,
  callWriteMethod,
  callViewMethod,
  POOL_ANALYTICS_ABI,
  ALERTS_ABI,
  HEDGE_ABI,
  VAULT_ABI,
} from '../services/contractService.js';

const ANALYTICS_ADDR = window.LP_GUARD_ANALYTICS_CONTRACT || '';
const ALERTS_ADDR = window.LP_GUARD_ALERTS_CONTRACT || '';
const HEDGE_ADDR = window.LP_GUARD_HEDGE_CONTRACT || '';
const VAULT_ADDR = window.LP_GUARD_VAULT_CONTRACT || '';

export function useLPGuardContract(wallet) {
  const [contracts, setContracts] = useState({
    analytics: null,
    alerts: null,
    hedge: null,
    vault: null,
  });
  const [liveStats, setLiveStats] = useState(null);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [livePools, setLivePools] = useState([]);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);

  const isLive = !!(ANALYTICS_ADDR && ALERTS_ADDR);

  // Load contracts when wallet connected
  useEffect(() => {
    if (!isLive) return;

    async function loadContracts() {
      try {
        const [analytics, alerts, hedge, vault] = await Promise.allSettled([
          ANALYTICS_ADDR ? getLPGuardContract(ANALYTICS_ADDR, POOL_ANALYTICS_ABI) : null,
          ALERTS_ADDR ? getLPGuardContract(ALERTS_ADDR, ALERTS_ABI) : null,
          HEDGE_ADDR ? getLPGuardContract(HEDGE_ADDR, HEDGE_ABI) : null,
          VAULT_ADDR ? getLPGuardContract(VAULT_ADDR, VAULT_ABI) : null,
        ]);

        const loadedContracts = {
          analytics: analytics.status === 'fulfilled' ? analytics.value : null,
          alerts: alerts.status === 'fulfilled' ? alerts.value : null,
          hedge: hedge.status === 'fulfilled' ? hedge.value : null,
          vault: vault.status === 'fulfilled' ? vault.value : null,
        };

        setContracts(loadedContracts);

        // Auto-fetch data after contracts loaded
        if (loadedContracts.analytics) {
          try {
            const statsResult = await callViewMethod({
              contract: loadedContracts.analytics,
              methodName: 'getPoolCount',
              args: [],
            });
            console.log('[useLPGuardContract] Pool count:', statsResult);

            const analyticsResult = await callViewMethod({
              contract: loadedContracts.analytics,
              methodName: 'getPoolAnalytics',
              args: [],
            });
            console.log('[useLPGuardContract] Pool analytics:', analyticsResult);
            
            if (analyticsResult.ok) {
              const liveData = {
                totalTVL: analyticsResult.properties.tvl || '0',
                totalPools: statsResult.properties?.count || '0',
                ilBps: analyticsResult.properties.ilBps || '0',
              };
              console.log('[useLPGuardContract] Setting liveStats:', liveData);
              setLiveStats(liveData);
            } else {
              console.warn('[useLPGuardContract] Analytics result not ok:', analyticsResult);
            }
          } catch (err) {
            console.warn('[useLPGuardContract] Failed to fetch initial data:', err);
          }
        }
      } catch (err) {
        console.error('[useLPGuardContract] Failed to load contracts:', err);
      }
    }

    loadContracts();
  }, [isLive]);

  // Fetch protocol stats
  const fetchStats = useCallback(async () => {
    if (!contracts.analytics) return;
    const result = await callViewMethod({
      contract: contracts.analytics,
      methodName: 'getProtocolStats',
      args: [],
    });
    if (result.ok) setLiveStats(result.properties);
  }, [contracts.analytics]);

  // Fetch pool analytics
  const fetchPoolAnalytics = useCallback(async () => {
    if (!contracts.analytics) return null;
    const result = await callViewMethod({
      contract: contracts.analytics,
      methodName: 'getPoolAnalytics',
      args: [],
    });
    return result.ok ? result.properties : null;
  }, [contracts.analytics]);

  // Record pool state (write)
  const recordPoolState = useCallback(async (poolId, ilBps, tvl) => {
    if (!contracts.analytics || !wallet.address) return { ok: false, error: 'Not ready' };
    setTxStatus({ state: 'pending', message: 'Recording pool state...' });
    try {
      const result = await callWriteMethod({
        contract: contracts.analytics,
        methodName: 'recordPoolState',
        args: [BigInt(poolId), BigInt(ilBps), BigInt(tvl)],
        senderAddress: wallet.address,
      });
      setTxStatus({ state: 'success', message: 'Pool state recorded!', txid: result.txid, explorerUrl: result.explorerUrl });
      return result;
    } catch (err) {
      setTxStatus({ state: 'error', message: err.message });
      return { ok: false, error: err.message };
    }
  }, [contracts.analytics, wallet.address]);

  // Set alert threshold (write)
  const setAlertThreshold = useCallback(async (alertType, thresholdBps) => {
    if (!contracts.alerts || !wallet.address) return { ok: false, error: 'Not ready' };
    setTxStatus({ state: 'pending', message: 'Sending alert threshold tx...' });
    try {
      const result = await callWriteMethod({
        contract: contracts.alerts,
        methodName: 'setAlertThreshold',
        args: [BigInt(alertType), BigInt(thresholdBps)],
        senderAddress: wallet.address,
      });
      setTxStatus({ state: 'success', message: 'Alert threshold set!', txid: result.txid, explorerUrl: result.explorerUrl });
      return result;
    } catch (err) {
      setTxStatus({ state: 'error', message: err.message });
      return { ok: false, error: err.message };
    }
  }, [contracts.alerts, wallet.address]);

  // Execute hedge (write)
  const executeHedge = useCallback(async (amount) => {
    if (!contracts.hedge || !wallet.address) return { ok: false, error: 'Not ready' };
    setTxStatus({ state: 'pending', message: 'Executing hedge strategy...' });
    try {
      const result = await callWriteMethod({
        contract: contracts.hedge,
        methodName: 'executeHedge',
        args: [BigInt(amount)],
        senderAddress: wallet.address,
      });
      setTxStatus({ state: 'success', message: 'Hedge executed!', txid: result.txid, explorerUrl: result.explorerUrl });
      return result;
    } catch (err) {
      setTxStatus({ state: 'error', message: err.message });
      return { ok: false, error: err.message };
    }
  }, [contracts.hedge, wallet.address]);

  // Claim vault rewards (write)
  const claimRewards = useCallback(async () => {
    if (!contracts.vault || !wallet.address) return { ok: false, error: 'Not ready' };
    setTxStatus({ state: 'pending', message: 'Claiming rewards...' });
    try {
      const result = await callWriteMethod({
        contract: contracts.vault,
        methodName: 'claimRewards',
        args: [],
        senderAddress: wallet.address,
      });
      setTxStatus({ state: 'success', message: 'Rewards claimed!', txid: result.txid, explorerUrl: result.explorerUrl });
      return result;
    } catch (err) {
      setTxStatus({ state: 'error', message: err.message });
      return { ok: false, error: err.message };
    }
  }, [contracts.vault, wallet.address]);

  const clearTxStatus = useCallback(() => setTxStatus(null), []);

  return {
    isLive,
    contracts,
    liveStats,
    liveAlerts,
    livePools,
    loading,
    txStatus,
    fetchStats,
    fetchPoolAnalytics,
    recordPoolState,
    setAlertThreshold,
    executeHedge,
    claimRewards,
    clearTxStatus,
    // Expose empty arrays when not live (mock data fills in)
    pools: livePools,
    alerts: liveAlerts,
  };
}
