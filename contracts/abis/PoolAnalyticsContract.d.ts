import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the recordPoolState function call.
 */
export type RecordPoolState = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getPoolAnalytics function call.
 */
export type GetPoolAnalytics = CallResult<
    {
        ilBps: bigint;
        tvl: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getPoolCount function call.
 */
export type GetPoolCount = CallResult<
    {
        count: bigint;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IPoolAnalyticsContract
// ------------------------------------------------------------------
export interface IPoolAnalyticsContract extends IOP_NETContract {
    recordPoolState(poolId: bigint, ilBps: bigint, tvl: bigint): Promise<RecordPoolState>;
    getPoolAnalytics(): Promise<GetPoolAnalytics>;
    getPoolCount(): Promise<GetPoolCount>;
}
