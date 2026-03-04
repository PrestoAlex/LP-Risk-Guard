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

const HEDGE_IL_TRIGGER_POINTER: u16 = Blockchain.nextPointer;
const HEDGED_AMOUNT_POINTER: u16 = Blockchain.nextPointer;
const HEDGE_IS_ACTIVE_POINTER: u16 = Blockchain.nextPointer;

export class HedgeContract extends OP_NET {
  private hedgeILTrigger: StoredU256;
  private hedgedAmount: StoredU256;
  private hedgeIsActive: StoredU256;

  public constructor() {
    super();
    this.hedgeILTrigger = new StoredU256(HEDGE_IL_TRIGGER_POINTER, EMPTY_POINTER);
    this.hedgedAmount = new StoredU256(HEDGED_AMOUNT_POINTER, EMPTY_POINTER);
    this.hedgeIsActive = new StoredU256(HEDGE_IS_ACTIVE_POINTER, EMPTY_POINTER);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.hedgeILTrigger.set(u256.fromU64(500));
  }

  @method(
    { name: 'poolId', type: ABIDataTypes.UINT256 },
    { name: 'ilTrigger', type: ABIDataTypes.UINT256 },
  )
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public setHedgeStrategy(calldata: Calldata): BytesWriter {
    calldata.readU256();
    const ilTrigger = calldata.readU256();
    this.hedgeILTrigger.set(ilTrigger);
    this.hedgeIsActive.set(u256.One);
    const writer = new BytesWriter(32);
    writer.writeBoolean(true);
    return writer;
  }

  @method({ name: 'amount', type: ABIDataTypes.UINT256 })
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public executeHedge(calldata: Calldata): BytesWriter {
    const amount = calldata.readU256();
    if (u256.eq(amount, u256.Zero)) {
      throw new Revert('Amount must be > 0');
    }
    this.hedgedAmount.set(u256.add(this.hedgedAmount.value, amount));
    const writer = new BytesWriter(32);
    writer.writeBoolean(true);
    return writer;
  }

  @view()
  @method('getHedgeStatus')
  @returns(
    { name: 'isActive', type: ABIDataTypes.UINT256 },
    { name: 'ilTrigger', type: ABIDataTypes.UINT256 },
    { name: 'hedgedAmount', type: ABIDataTypes.UINT256 },
  )
  public getHedgeStatus(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH * 3);
    writer.writeU256(this.hedgeIsActive.value);
    writer.writeU256(this.hedgeILTrigger.value);
    writer.writeU256(this.hedgedAmount.value);
    return writer;
  }
}
