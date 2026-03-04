import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the setAlertThreshold function call.
 */
export type SetAlertThreshold = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getAlertThreshold function call.
 */
export type GetAlertThreshold = CallResult<
    {
        threshold: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getActiveAlertCount function call.
 */
export type GetActiveAlertCount = CallResult<
    {
        count: bigint;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IAlertsContract
// ------------------------------------------------------------------
export interface IAlertsContract extends IOP_NETContract {
    setAlertThreshold(alertType: bigint, thresholdBps: bigint): Promise<SetAlertThreshold>;
    getAlertThreshold(): Promise<GetAlertThreshold>;
    getActiveAlertCount(): Promise<GetActiveAlertCount>;
}
