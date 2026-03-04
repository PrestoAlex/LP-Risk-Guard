// Test script for LP Risk Guard contracts
import OPNet from 'opnet';

// Contract addresses
const CONTRACTS = {
  analytics: 'opt1sqza0rcyjapgp08n7rvj8mn9du39ft4a5qcwl0shz',
  alerts: 'opt1sqprw02gs9nm4shegl4tq3475pnydhayyfc88fe8q',
  hedge: 'opt1sqphqv67uc3ypslxak7w97slq2xty32vpuytafwyq',
  vault: 'opt1sqrfg7zwtt5my0f5eklas2sv3dk2r5tav6vqm0tv7'
};

// RPC endpoint
const RPC_URL = 'https://testnet.opnet.org';

// Initialize OPNet
const opnet = new OPNet({
  rpcUrl: RPC_URL,
  network: 'testnet'
});

// Test functions
async function testContractConnectivity() {
  console.log('🔍 Testing contract connectivity...');
  
  for (const [name, address] of Object.entries(CONTRACTS)) {
    try {
      const code = await opnet.rpc.getContractCode(address);
      console.log(`✅ ${name}: Contract deployed at ${address}`);
      console.log(`   Code length: ${code.length} bytes`);
    } catch (error) {
      console.log(`❌ ${name}: Failed to connect - ${error.message}`);
    }
  }
}

async function testReadMethods() {
  console.log('\n📖 Testing read-only methods...');
  
  // Test PoolAnalytics getProtocolStats
  try {
    const result = await opnet.rpc.callContract({
      to: CONTRACTS.analytics,
      data: '0x' + 'getProtocolStats'.padEnd(8, '0')
    });
    console.log('✅ PoolAnalytics.getProtocolStats() called');
  } catch (error) {
    console.log(`❌ PoolAnalytics.getProtocolStats() failed: ${error.message}`);
  }
  
  // Test Alerts getActiveAlertCount
  try {
    const result = await opnet.rpc.callContract({
      to: CONTRACTS.alerts,
      data: '0x' + 'getActiveAlertCount'.padEnd(8, '0')
    });
    console.log('✅ Alerts.getActiveAlertCount() called');
  } catch (error) {
    console.log(`❌ Alerts.getActiveAlertCount() failed: ${error.message}`);
  }
  
  // Test Hedge getHedgeStatus
  try {
    const result = await opnet.rpc.callContract({
      to: CONTRACTS.hedge,
      data: '0x' + 'getHedgeStatus'.padEnd(8, '0') + '0000000000000000000000000000000000000000000000000000000000000001'
    });
    console.log('✅ Hedge.getHedgeStatus(poolId=1) called');
  } catch (error) {
    console.log(`❌ Hedge.getHedgeStatus() failed: ${error.message}`);
  }
  
  // Test Vault getVaultStats
  try {
    const result = await opnet.rpc.callContract({
      to: CONTRACTS.vault,
      data: '0x' + 'getVaultStats'.padEnd(8, '0')
    });
    console.log('✅ Vault.getVaultStats() called');
  } catch (error) {
    console.log(`❌ Vault.getVaultStats() failed: ${error.message}`);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 LP Risk Guard Contract Tests');
  console.log('================================');
  
  await testContractConnectivity();
  await testReadMethods();
  
  console.log('\n✨ Tests completed!');
}

runTests().catch(console.error);
