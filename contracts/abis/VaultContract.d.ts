import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the depositFees function call.
 */
export type DepositFees = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the claimRewards function call.
 */
export type ClaimRewards = CallResult<
    {
        amount: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getVaultStats function call.
 */
export type GetVaultStats = CallResult<
    {
        totalDeposited: bigint;
        totalClaimed: bigint;
        pendingRewards: bigint;
        feeBps: bigint;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IVaultContract
// ------------------------------------------------------------------
export interface IVaultContract extends IOP_NETContract {
    depositFees(amount: bigint): Promise<DepositFees>;
    claimRewards(): Promise<ClaimRewards>;
    getVaultStats(): Promise<GetVaultStats>;
}
