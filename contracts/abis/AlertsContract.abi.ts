import { ABIDataTypes, BitcoinAbiTypes, OP_NET_ABI } from 'opnet';

export const AlertsContractEvents = [];

export const AlertsContractAbi = [
    {
        name: 'setAlertThreshold',
        inputs: [
            { name: 'alertType', type: ABIDataTypes.UINT64 },
            { name: 'thresholdBps', type: ABIDataTypes.UINT256 },
        ],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getAlertThreshold',
        constant: true,
        inputs: [],
        outputs: [{ name: 'threshold', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getActiveAlertCount',
        constant: true,
        inputs: [],
        outputs: [{ name: 'count', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    ...AlertsContractEvents,
    ...OP_NET_ABI,
];

export default AlertsContractAbi;
