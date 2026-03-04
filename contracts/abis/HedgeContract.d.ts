import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the setHedgeStrategy function call.
 */
export type SetHedgeStrategy = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the executeHedge function call.
 */
export type ExecuteHedge = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getHedgeStatus function call.
 */
export type GetHedgeStatus = CallResult<
    {
        isActive: bigint;
        ilTrigger: bigint;
        hedgedAmount: bigint;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IHedgeContract
// ------------------------------------------------------------------
export interface IHedgeContract extends IOP_NETContract {
    setHedgeStrategy(poolId: bigint, ilTrigger: bigint): Promise<SetHedgeStrategy>;
    executeHedge(amount: bigint): Promise<ExecuteHedge>;
    getHedgeStatus(): Promise<GetHedgeStatus>;
}
