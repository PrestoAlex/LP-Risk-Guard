import { ABIDataTypes, BitcoinAbiTypes, OP_NET_ABI } from 'opnet';

export const HedgeContractEvents = [];

export const HedgeContractAbi = [
    {
        name: 'setHedgeStrategy',
        inputs: [
            { name: 'poolId', type: ABIDataTypes.UINT256 },
            { name: 'ilTrigger', type: ABIDataTypes.UINT256 },
        ],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'executeHedge',
        inputs: [{ name: 'amount', type: ABIDataTypes.UINT256 }],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getHedgeStatus',
        constant: true,
        inputs: [],
        outputs: [
            { name: 'isActive', type: ABIDataTypes.UINT256 },
            { name: 'ilTrigger', type: ABIDataTypes.UINT256 },
            { name: 'hedgedAmount', type: ABIDataTypes.UINT256 },
        ],
        type: BitcoinAbiTypes.Function,
    },
    ...HedgeContractEvents,
    ...OP_NET_ABI,
];

export default HedgeContractAbi;
