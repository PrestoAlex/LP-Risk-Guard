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

const POOL_COUNT_POINTER: u16 = Blockchain.nextPointer;
const TOTAL_TVL_POINTER: u16 = Blockchain.nextPointer;
const POOL_IL_BPS_POINTER: u16 = Blockchain.nextPointer;

export class PoolAnalyticsContract extends OP_NET {
  private poolCount: StoredU256;
  private totalTVL: StoredU256;
  private poolILBps: StoredU256;

  public constructor() {
    super();
    this.poolCount = new StoredU256(POOL_COUNT_POINTER, EMPTY_POINTER);
    this.totalTVL = new StoredU256(TOTAL_TVL_POINTER, EMPTY_POINTER);
    this.poolILBps = new StoredU256(POOL_IL_BPS_POINTER, EMPTY_POINTER);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.poolCount.set(u256.Zero);
  }

  @method(
    { name: 'poolId', type: ABIDataTypes.UINT256 },
    { name: 'ilBps', type: ABIDataTypes.UINT256 },
    { name: 'tvl', type: ABIDataTypes.UINT256 },
  )
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public recordPoolState(calldata: Calldata): BytesWriter {
    calldata.readU256();
    const ilBps = calldata.readU256();
    const tvl = calldata.readU256();
    
    this.poolILBps.set(ilBps);
    this.totalTVL.set(tvl);
    
    const writer = new BytesWriter(32);
    writer.writeBoolean(true);
    return writer;
  }

  @view()
  @method('getPoolAnalytics')
  @returns(
    { name: 'ilBps', type: ABIDataTypes.UINT256 },
    { name: 'tvl', type: ABIDataTypes.UINT256 },
  )
  public getPoolAnalytics(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH * 2);
    writer.writeU256(this.poolILBps.value);
    writer.writeU256(this.totalTVL.value);
    return writer;
  }

  @view()
  @method('getPoolCount')
  @returns({ name: 'count', type: ABIDataTypes.UINT256 })
  public getPoolCount(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH);
    writer.writeU256(this.poolCount.value);
    return writer;
  }
}
