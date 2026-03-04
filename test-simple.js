// Simple test script for LP Risk Guard contracts
const CONTRACTS = {
  analytics: 'opt1sqza0rcyjapgp08n7rvj8mn9du39ft4a5qcwl0shz',
  alerts: 'opt1sqprw02gs9nm4shegl4tq3475pnydhayyfc88fe8q',
  hedge: 'opt1sqphqv67uc3ypslxak7w97slq2xty32vpuytafwyq',
  vault: 'opt1sqrfg7zwtt5my0f5eklas2sv3dk2r5tav6vqm0tv7'
};

const RPC_URL = 'https://testnet.opnet.org';

// Simple RPC call
async function rpcCall(method, params = []) {
  const response = await fetch(RPC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: method,
      params: params,
      id: 1
    })
  });
  
  const result = await response.json();
  if (result.error) {
    throw new Error(result.error.message);
  }
  return result.result;
}

// Test contract connectivity
async function testContractConnectivity() {
  console.log('🔍 Testing contract connectivity...');
  
  for (const [name, address] of Object.entries(CONTRACTS)) {
    try {
      const code = await rpcCall('eth_getCode', [address, 'latest']);
      if (code && code !== '0x') {
        console.log(`✅ ${name}: Contract deployed at ${address}`);
        console.log(`   Code length: ${code.length} characters`);
      } else {
        console.log(`❌ ${name}: No code found at ${address}`);
      }
    } catch (error) {
      console.log(`❌ ${name}: Failed to connect - ${error.message}`);
    }
  }
}

// Test read methods
async function testReadMethods() {
  console.log('\n📖 Testing read-only methods...');
  
  // Test PoolAnalytics getProtocolStats
  try {
    // Method signature for getProtocolStats (no parameters)
    const methodSig = 'getProtocolStats()';
    const data = '0x' + methodSig.padEnd(8, '0');
    
    const result = await rpcCall('eth_call', [{
      to: CONTRACTS.analytics,
      data: data
    }, 'latest']);
    
    console.log('✅ PoolAnalytics.getProtocolStats() called');
    console.log(`   Result: ${result}`);
  } catch (error) {
    console.log(`❌ PoolAnalytics.getProtocolStats() failed: ${error.message}`);
  }
  
  // Test Alerts getActiveAlertCount
  try {
    const methodSig = 'getActiveAlertCount()';
    const data = '0x' + methodSig.padEnd(8, '0');
    
    const result = await rpcCall('eth_call', [{
      to: CONTRACTS.alerts,
      data: data
    }, 'latest']);
    
    console.log('✅ Alerts.getActiveAlertCount() called');
    console.log(`   Result: ${result}`);
  } catch (error) {
    console.log(`❌ Alerts.getActiveAlertCount() failed: ${error.message}`);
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
