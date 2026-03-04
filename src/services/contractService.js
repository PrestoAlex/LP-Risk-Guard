const RPC_URL = 'https://testnet.opnet.org';
const NETWORK_PARAM = 'op_testnet';
export const EXPLORER_BASE = 'https://opscan.org/transactions';

// ─── ABIs ────────────────────────────────────────────────────────────────────

export const POOL_ANALYTICS_ABI = [
  { type: 'function', name: 'recordPoolState', inputs: [{ name: 'poolId', type: 'uint256' }, { name: 'ilBps', type: 'uint256' }, { name: 'tvl', type: 'uint256' }], outputs: [{ name: 'success', type: 'bool' }] },
  { type: 'function', name: 'getPoolAnalytics', inputs: [], outputs: [{ name: 'ilBps', type: 'uint256' }, { name: 'tvl', type: 'uint256' }] },
  { type: 'function', name: 'getPoolCount', inputs: [], outputs: [{ name: 'count', type: 'uint256' }] },
];

export const ALERTS_ABI = [
  { type: 'function', name: 'setAlertThreshold', inputs: [{ name: 'alertType', type: 'uint64' }, { name: 'thresholdBps', type: 'uint256' }], outputs: [{ name: 'success', type: 'bool' }] },
  { type: 'function', name: 'getAlertThreshold', inputs: [], outputs: [{ name: 'threshold', type: 'uint256' }] },
  { type: 'function', name: 'getActiveAlertCount', inputs: [], outputs: [{ name: 'count', type: 'uint256' }] },
];

export const HEDGE_ABI = [
  { type: 'function', name: 'setHedgeStrategy', inputs: [{ name: 'poolId', type: 'uint256' }, { name: 'ilTrigger', type: 'uint256' }], outputs: [{ name: 'success', type: 'bool' }] },
  { type: 'function', name: 'executeHedge', inputs: [{ name: 'amount', type: 'uint256' }], outputs: [{ name: 'success', type: 'bool' }] },
  { type: 'function', name: 'getHedgeStatus', inputs: [], outputs: [{ name: 'isActive', type: 'uint256' }, { name: 'ilTrigger', type: 'uint256' }, { name: 'hedgedAmount', type: 'uint256' }] },
];

export const VAULT_ABI = [
  { type: 'function', name: 'depositFees', inputs: [{ name: 'amount', type: 'uint256' }], outputs: [{ name: 'success', type: 'bool' }] },
  { type: 'function', name: 'claimRewards', inputs: [], outputs: [{ name: 'amount', type: 'uint256' }] },
  { type: 'function', name: 'getVaultStats', inputs: [], outputs: [{ name: 'totalDeposited', type: 'uint256' }, { name: 'totalClaimed', type: 'uint256' }, { name: 'pendingRewards', type: 'uint256' }, { name: 'feeBps', type: 'uint256' }] },
  { type: 'function', name: 'getUserRewards', inputs: [{ name: 'user', type: 'address' }], outputs: [{ name: 'pending', type: 'uint256' }, { name: 'claimed', type: 'uint256' }] },
];

// ─── SDK Lazy Loading ────────────────────────────────────────────────────────

let sdkPromise = null;
let bitcoinPromise = null;
let providerPromise = null;

async function loadSDK() {
  if (!sdkPromise) {
    sdkPromise = import(/* @vite-ignore */ 'https://esm.sh/opnet@1.8.1-rc.17');
  }
  return sdkPromise;
}

async function loadBitcoin() {
  if (!bitcoinPromise) {
    bitcoinPromise = import(/* @vite-ignore */ 'https://esm.sh/@btc-vision/bitcoin@7.0.0-rc.6');
  }
  return bitcoinPromise;
}

async function getSDKExports() {
  const sdk = await loadSDK();
  return {
    getContract: sdk.getContract,
    JSONRpcProvider: sdk.JSONRpcProvider,
    ABIDataTypes: sdk.ABIDataTypes,
    BitcoinAbiTypes: sdk.BitcoinAbiTypes,
  };
}

async function resolveNetwork(networkOverride) {
  if (networkOverride && typeof networkOverride === 'object') {
    return networkOverride;
  }
  const { networks } = await loadBitcoin();
  if (networkOverride === 'mainnet' || networkOverride === 'bitcoin') {
    return networks.bitcoin;
  }
  return networks.opnetTestnet;
}

async function getProvider(networkOverride) {
  if (!providerPromise) {
    providerPromise = (async () => {
      const { JSONRpcProvider } = await getSDKExports();
      const btcNetwork = await resolveNetwork(networkOverride);
      return new JSONRpcProvider({ url: RPC_URL, network: btcNetwork });
    })();
  }
  return providerPromise;
}

// ─── ABI Normalizer ──────────────────────────────────────────────────────────

function normalizeAbiType(type, ABIDataTypes) {
  if (typeof type !== 'string') return type;
  const key = type.toUpperCase();
  if (Object.prototype.hasOwnProperty.call(ABIDataTypes, key)) {
    return ABIDataTypes[key];
  }
  throw new Error(`Unknown ABI type: ${type}`);
}

function normalizeAbi(abi, ABIDataTypes, BitcoinAbiTypes) {
  return abi.map((entry) => ({
    ...entry,
    type:
      typeof entry.type === 'string' && entry.type.toLowerCase() === 'function'
        ? BitcoinAbiTypes.Function
        : entry.type,
    inputs: (entry.inputs || []).map((input) => ({
      ...input,
      type: normalizeAbiType(input.type, ABIDataTypes),
    })),
    outputs: (entry.outputs || []).map((output) => ({
      ...output,
      type: normalizeAbiType(output.type, ABIDataTypes),
    })),
  }));
}

// ─── Contract Loader ─────────────────────────────────────────────────────────

async function resolveContractAddress(provider, contractAddress) {
  if (!contractAddress) {
    throw new Error('Contract address not provided');
  }

  // Temporarily skip resolution for newly deployed contract (still indexing)
  console.log('[LPRiskGuard] Using contract address directly (indexing):', contractAddress);
  return contractAddress;

  /* Re-enable after 30 min when contract is indexed
  try {
    const resolved = await provider.getPublicKeyInfo(contractAddress, true);
    if (resolved) {
      return resolved;
    }
  } catch (error) {
    console.warn('[LPRiskGuard] Contract address resolve failed, using bech32 directly:', error?.message || error);
  }
  return contractAddress;
  */
}

export async function getLPGuardContract(contractAddress, abi) {
  if (!contractAddress) throw new Error('Contract address not provided');

  const { getContract, ABIDataTypes, BitcoinAbiTypes } = await getSDKExports();
  const provider = await getProvider();
  const btcNetwork = await resolveNetwork();
  const typedAbi = normalizeAbi(abi, ABIDataTypes, BitcoinAbiTypes);
  const resolvedAddress = await resolveContractAddress(provider, contractAddress);

  console.log(`[LPRiskGuard] Loading contract at: ${contractAddress}`);
  return getContract(resolvedAddress, typedAbi, provider, btcNetwork);
}

// ─── Write Method ────────────────────────────────────────────────────────────

export async function callWriteMethod({ contract, methodName, args = [], senderAddress, network }) {
  if (!senderAddress) throw new Error('Wallet address required');
  if (typeof contract[methodName] !== 'function') {
    throw new Error(`Method '${methodName}' not found on contract`);
  }

  console.log(`[LPRiskGuard] Calling ${methodName} with args:`, args);

  try {
    const simulation = await contract[methodName](...args);
    if (simulation?.revert) throw new Error(`Contract revert: ${simulation.revert}`);

    const btcNetwork = await resolveNetwork(network);
    const receipt = await simulation.sendTransaction({
      refundTo: senderAddress,
      feeRate: 1,
      maximumAllowedSatToSpend: 30000n,
      network: btcNetwork,
    });

    const txid = receipt?.transactionId || receipt?.txid || String(receipt);
    console.log(`[LPRiskGuard] TX ${methodName} sent:`, txid);

    return {
      ok: true,
      txid,
      explorerUrl: `${EXPLORER_BASE}/${txid}?network=${NETWORK_PARAM}`,
    };
  } catch (error) {
    console.error(`[LPRiskGuard] Error in ${methodName}:`, error);
    if (error.message?.includes('signer is not allowed')) {
      throw new Error('Wallet interaction error. Please check your OP_NET wallet extension and try again.');
    }
    throw error;
  }
}

// ─── View Method ─────────────────────────────────────────────────────────────

export async function callViewMethod({ contract, methodName, args = [] }) {
  if (typeof contract[methodName] !== 'function') {
    throw new Error(`Method '${methodName}' not found on contract`);
  }

  try {
    const result = await contract[methodName](...args);
    if (result?.revert) throw new Error(`Contract revert: ${result.revert}`);

    let properties = {};
    try {
      properties = result?.properties || {};
    } catch (bufferError) {
      console.warn(`[LPRiskGuard] Buffer error for ${methodName}:`, bufferError.message);
      if (result && typeof result === 'object') properties = { raw: result };
    }

    return { ok: true, properties };
  } catch (error) {
    console.error(`[LPRiskGuard] Error in ${methodName}:`, error);
    return { ok: false, error: error.message || String(error), properties: {} };
  }
}
