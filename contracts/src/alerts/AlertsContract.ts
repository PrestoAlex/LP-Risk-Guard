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

const IL_THRESHOLD_BPS_POINTER: u16 = Blockchain.nextPointer;
const ACTIVE_ALERT_COUNT_POINTER: u16 = Blockchain.nextPointer;

export class AlertsContract extends OP_NET {
  private ilThresholdBps: StoredU256;
  private activeAlertCount: StoredU256;

  public constructor() {
    super();
    this.ilThresholdBps = new StoredU256(IL_THRESHOLD_BPS_POINTER, EMPTY_POINTER);
    this.activeAlertCount = new StoredU256(ACTIVE_ALERT_COUNT_POINTER, EMPTY_POINTER);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.ilThresholdBps.set(u256.fromU64(500));
  }

  @method(
    { name: 'alertType', type: ABIDataTypes.UINT64 },
    { name: 'thresholdBps', type: ABIDataTypes.UINT256 },
  )
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public setAlertThreshold(calldata: Calldata): BytesWriter {
    calldata.readU64();
    const thresholdBps = calldata.readU256();
    this.ilThresholdBps.set(thresholdBps);
    const writer = new BytesWriter(32);
    writer.writeBoolean(true);
    return writer;
  }

  @view()
  @method('getAlertThreshold')
  @returns({ name: 'threshold', type: ABIDataTypes.UINT256 })
  public getAlertThreshold(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH);
    writer.writeU256(this.ilThresholdBps.value);
    return writer;
  }

  @view()
  @method('getActiveAlertCount')
  @returns({ name: 'count', type: ABIDataTypes.UINT256 })
  public getActiveAlertCount(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH);
    writer.writeU256(this.activeAlertCount.value);
    return writer;
  }
}
