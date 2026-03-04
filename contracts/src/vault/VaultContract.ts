import { u256 } from '@btc-vision/as-bignum/assembly';
import {
  Blockchain,
  BytesWriter,
  Calldata,
  EMPTY_POINTER,
  OP_NET,
  Revert,
  StoredU256,
  U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

declare function method(...args: any[]): any;
declare function returns(...args: any[]): any;
declare function view(...args: any[]): any;
declare const ABIDataTypes: any;

const TOTAL_DEPOSITED_POINTER: u16 = Blockchain.nextPointer;
const TOTAL_CLAIMED_POINTER: u16 = Blockchain.nextPointer;
const PENDING_REWARDS_POINTER: u16 = Blockchain.nextPointer;
const FEE_BPS_POINTER: u16 = Blockchain.nextPointer;

export class VaultContract extends OP_NET {
  private totalDeposited: StoredU256;
  private totalClaimed: StoredU256;
  private pendingRewards: StoredU256;
  private feeBps: StoredU256;

  public constructor() {
    super();
    this.totalDeposited = new StoredU256(TOTAL_DEPOSITED_POINTER, EMPTY_POINTER);
    this.totalClaimed = new StoredU256(TOTAL_CLAIMED_POINTER, EMPTY_POINTER);
    this.pendingRewards = new StoredU256(PENDING_REWARDS_POINTER, EMPTY_POINTER);
    this.feeBps = new StoredU256(FEE_BPS_POINTER, EMPTY_POINTER);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.feeBps.set(u256.fromU64(10));
  }

  @method({ name: 'amount', type: ABIDataTypes.UINT256 })
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public depositFees(calldata: Calldata): BytesWriter {
    const amount = calldata.readU256();
    if (u256.eq(amount, u256.Zero)) {
      throw new Revert('Amount must be > 0');
    }
    this.totalDeposited.set(u256.add(this.totalDeposited.value, amount));
    this.pendingRewards.set(u256.add(this.pendingRewards.value, amount));
    const writer = new BytesWriter(32);
    writer.writeBoolean(true);
    return writer;
  }

  @method()
  @returns({ name: 'amount', type: ABIDataTypes.UINT256 })
  public claimRewards(_calldata: Calldata): BytesWriter {
    const pending = this.pendingRewards.value;
    if (u256.eq(pending, u256.Zero)) {
      throw new Revert('No rewards to claim');
    }
    this.totalClaimed.set(u256.add(this.totalClaimed.value, pending));
    this.pendingRewards.set(u256.Zero);
    const writer = new BytesWriter(U256_BYTE_LENGTH);
    writer.writeU256(pending);
    return writer;
  }

  @view()
  @method('getVaultStats')
  @returns(
    { name: 'totalDeposited', type: ABIDataTypes.UINT256 },
    { name: 'totalClaimed', type: ABIDataTypes.UINT256 },
    { name: 'pendingRewards', type: ABIDataTypes.UINT256 },
    { name: 'feeBps', type: ABIDataTypes.UINT256 },
  )
  public getVaultStats(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH * 4);
    writer.writeU256(this.totalDeposited.value);
    writer.writeU256(this.totalClaimed.value);
    writer.writeU256(this.pendingRewards.value);
    writer.writeU256(this.feeBps.value);
    return writer;
  }
}
