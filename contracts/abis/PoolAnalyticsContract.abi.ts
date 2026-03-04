import { ABIDataTypes, BitcoinAbiTypes, OP_NET_ABI } from 'opnet';

export const PoolAnalyticsContractEvents = [];

export const PoolAnalyticsContractAbi = [
    {
        name: 'recordPoolState',
        inputs: [
            { name: 'poolId', type: ABIDataTypes.UINT256 },
            { name: 'ilBps', type: ABIDataTypes.UINT256 },
            { name: 'tvl', type: ABIDataTypes.UINT256 },
        ],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getPoolAnalytics',
        constant: true,
        inputs: [],
        outputs: [
            { name: 'ilBps', type: ABIDataTypes.UINT256 },
            { name: 'tvl', type: ABIDataTypes.UINT256 },
        ],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getPoolCount',
        constant: true,
        inputs: [],
        outputs: [{ name: 'count', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    ...PoolAnalyticsContractEvents,
    ...OP_NET_ABI,
];

export default PoolAnalyticsContractAbi;
