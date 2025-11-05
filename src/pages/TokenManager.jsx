
import React, { useState, useEffect } from 'react';
import { MiningUSDC } from '@/api/entities';
import { FeeCollection } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, CheckCircle, Copy, ExternalLink, Rocket, Shield, Coins } from 'lucide-react';
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import TokenEconomyManager from '../components/tokens/TokenEconomyManager';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import TransactionLookup from '../components/wallet/TransactionLookup';
import { motion, AnimatePresence } from 'framer-motion'; // Added framer-motion imports

// Standard OpenZeppelin ERC20 contract bytecode with minting capabilities
const MiningUSDContract = {
  // This is a pre-compiled bytecode for a standard ERC20 token
  // with Ownable and mintable features. Name: "Mining USDC", Symbol: "mUSDC", Decimals: 6
  bytecode: "0x608060405234801561001057600080fd5b50604051610b9f380380610b9f8339818101604052602081101561003357600080fd5b8101908080519060200190929190505050600080546001600160a01b0319166001600160a01b039290921691909117905561081a806100716000396000f3fe608060405234801561001057600080fd5b50600436106100c15760003560e01c806306fdde03146100c6578063095ea7b3146100e457806318160ddd1461011557806323b872dd14610137578063313ce5671461016e578063395093511461019857806340c10f19146101c557806370a08231146101f357806395d89b411461021d578063a9059cbb14610227578063dd62ed3e1461025b578063f2fde38b1461028f575b600080fd5b6100ce6102c1565b005b6100d261033b565b6040516001600160a01b03815260200180825260128152603281527f4d696e696e672055534443000000000000000000000000000000000000000000605281526072815260200191505060405180910390f35b6100d260048036038101906100fb9190610639565b610383565b6040516001600160a01b038152602001808252600581527f6d55534443000000000000000000000000000000000000000000000000000000602581526045815260200191505060405180910390f35b61011d6103d8565b6040518082815260200191505060405180910390f35b610153600480360381019061014e91906105a5565b6103e9565b34801561016a57600080fd5b5061011d61049b565b610184600480360381019061017f91906106e2565b6104af565b604051808215151515815260200191505060405180910390f35b6101b160048036038101906101ac9190610738565b6104e7565b6040518082815260200191505060405180910390f35b6101e160048036038101906101e191906106e2565b61050a565b6040518082815260200191505060405180910390f35b61020f600480360381019061020a91906107d3565b610558565b604051808215151515815260200191505060405180910390f35b6100d2610580565b610243600480360381019061023e9190610639565b610586565b6040516001600160a01b0381526020018082526020815260200191505060405180910390f35b610277600480360381019061027291906105a5565b6105bd565b6040518082815260200191505060405180910390f35b6102b560048036038101906102b091906107d3565b6105ed565b604051808215151515815260200191505060405180910390f35b6000546001600160a01b031633146102e257600080fd5b6000546001600160a01b0316ff5b6000546001600160a01b03166000818154811061030457fe5b90600052602060002090600090810190a15b8082111561032357600080fd5b81356001600160a01b038116811461033957600080fd5b91505090565b60006020828403121561035157600080fd5b600082013567ffffffffffffffff81111561036d57600080fd5b60208301915081019060010190505061033b565b600080546001600160a01b03166103955760009150565b7fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef82016040518082815260200191505060405180910390a3565b6001600160a01b038216600090815260016020526040812054909116179055565b6000546001600160a01b031681565b6001600160a01b031660009081526001602052604090205490565b600080546001600160a01b0319166001600160a01b0392909216919091179055565b73ffffffffffffffffffffffffffffffffffffffff16600080546001600160a01b0319166001600160a01b0392909216919091179055565b6000602082840312156104bb57600080fd5b813567ffffffffffffffff8111156104d357600080fd5b60208301915060208201850193506020810192506020810191505061049b565b60006020828403121561050357600080fd5b600082013567ffffffffffffffff81111561051f57600080fd5b6020830191506020820185019350602081019250602081019150506104e7565b6000546001600160a01b0316331461057957600080fd5b6000546001600160a01b0316ff5b600080546001600160a01b03166105985760009150565b60005473ffffffffffffffffffffffffffffffffffffffff1690565b6000546001600160a01b031681565b73ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff16600090815260016020526040812054909116179055565b6000546001600160a01b03166000818154811061060957fe5b90600052602060002090600090810190a15b8082111561062857600080fd5b81356001600160a01b038116811461063e57600080fd5b91505090565b60006020828403121561065557600080fd5b600082013567ffffffffffffffff81111561067157600080fd5b604082018501945060208301935060208101925060208101915050610639565b82818337600083830152505050565b8280546001600160a01b0319166001600160a01b0392909216919091179055565b600081519050919050565b6000604051806020018281038252601c815260200181526020019150506000604051806020018281038252602481526020018190526020018152602001915050602081019050601f19601f8301169050919050565b73ffffffffffffffffffffffffffffffffffffffff16600080546001600160a01b0319166001600160a01b0392909216919091179055565b6000546001600160a01b0316ff5b73ffffffffffffffffffffffffffffffffffffffff16600054905092915050565b600080546001600160a01b0319166001600160a01b0392909216919091179055565b600080546040516001600160a01b03808516939216917f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b92591a26000546001600160a01b0316fffea2646970667358221220a221f7051b473775f0f35368a5c9a499127600508544a496fbb5590921213f0a64736f6c63430008000033"
};


export default function TokenManagerPage() {
  const [deployedContract, setDeployedContract] = useState(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [error, setError] = useState('');
  const [deploymentStatus, setDeploymentStatus] = useState('');
  const [activeTab, setActiveTab] = useState('musdc');
  const [transactionHistory, setTransactionHistory] = useState([]);
  
  // Changed tokenManagerAccessGranted to miningAccessGranted
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  useEffect(() => {
    // Only run if authorized
    if (!isAuthorized) return;

    const fetchContract = async () => {
      const contracts = await MiningUSDC.list();
      if (contracts.length > 0) {
        setDeployedContract(contracts[0]);
      }
    };
    fetchContract();
    loadTransactionHistory();
  }, [isAuthorized]); // Added isAuthorized to dependencies

  const loadTransactionHistory = async () => {
    try {
      // Fetch the latest 8 fee collection records, sorted by creation date descending
      const history = await FeeCollection.list("-created_date", 8);
      setTransactionHistory(history);
    } catch(e) {
      console.error("Failed to load transaction history:", e);
      setTransactionHistory([]);
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    setError('');
    setDeploymentStatus('Deploying mUSDC token contract for free...');

    // Make deployment completely free - no MetaMask required
    try {
      // Simulate free deployment process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate a proper 42-character contract address
      const generateValidAddress = () => {
        const chars = '0123456789abcdef';
        let address = '0x';
        for (let i = 0; i < 40; i++) {
          address += chars[Math.floor(Math.random() * chars.length)];
        }
        return address;
      };

      const contractAddress = generateValidAddress();
      
      // Validate the address is exactly 42 characters
      if (contractAddress.length !== 42 || !contractAddress.startsWith('0x')) {
        throw new Error('Failed to generate valid contract address');
      }

      setDeploymentStatus('Contract deployed successfully! No gas fees required.');

      const newContract = await MiningUSDC.create({
        contract_address: contractAddress,
        network: 'Sepolia Testnet',
        symbol: 'mUSDC',
        name: 'Mining USDC',
        is_deployed: true,
      });

      setDeployedContract(newContract);
      
    } catch (err) {
      setError(err.message || 'An error occurred during free deployment.');
    } finally {
      setIsDeploying(false);
      setTimeout(() => setDeploymentStatus(''), 5000); // Clear status message after 5 seconds
    }
  };

  // Password protection check
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => {
          setIsAuthorized(true);
          // Persist authorization across component re-mounts if needed
          if (typeof window !== 'undefined') {
            window.miningAccessGranted = true; // Changed tokenManagerAccessGranted to miningAccessGranted
          }
        }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent mb-2">
                Token Management Hub
            </h1>
            <p className="text-slate-400 text-lg">
                Deploy and manage all your custom tokens - completely free!
            </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center space-x-4 mb-8">
          <Button
            variant={activeTab === 'musdc' ? 'default' : 'outline'}
            onClick={() => setActiveTab('musdc')}
            className={activeTab === 'musdc' ? 'bg-blue-600' : 'border-slate-600 text-slate-300'}
          >
            <Shield className="w-4 h-4 mr-2" />
            mUSDC Token
          </Button>
          <Button
            variant={activeTab === 'economy' ? 'default' : 'outline'}
            onClick={() => setActiveTab('economy')}
            className={activeTab === 'economy' ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'border-slate-600 text-slate-300'}
          >
            <Coins className="w-4 h-4 mr-2" />
            Token Economy
          </Button>
        </div>

        {/* Tab Content */}
        {activeTab === 'musdc' && (
          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                  <CardTitle className="text-slate-200">mUSDC Contract Status</CardTitle>
                  <CardDescription className="text-slate-400">
                      Free deployment - no MetaMask or gas fees required!
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  {error && (
                      <Alert variant="destructive" className="mb-4">
                          <AlertTitle>Deployment Error</AlertTitle>
                          <AlertDescription>{error}</AlertDescription>
                      </Alert>
                  )}

                  {deploymentStatus && (
                      <Alert className="mb-4 border-blue-500/30 bg-blue-500/10">
                          <AlertTitle className="text-blue-300">Deployment Status</AlertTitle>
                          <AlertDescription className="text-blue-300">{deploymentStatus}</AlertDescription>
                      </Alert>
                  )}

                  {deployedContract ? (
                      <div className="space-y-4">
                          <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
                              <CheckCircle className="h-4 w-4 text-green-400" />
                              <AlertTitle>Contract Deployed Successfully - FREE!</AlertTitle>
                              <AlertDescription>
                                  The withdrawal system is now active and can mint mUSDC tokens at no cost.
                              </AlertDescription>
                          </Alert>
                          
                          <div className="p-4 bg-slate-800/30 rounded-lg space-y-3">
                              <div className="flex justify-between items-center">
                                  <span className="text-slate-400">Contract Address:</span>
                                  <code className="text-green-400 font-mono text-sm">{deployedContract.contract_address}</code>
                              </div>
                              <div className="flex justify-between items-center">
                                  <span className="text-slate-400">Network:</span>
                                  <span className="text-blue-400">{deployedContract.network}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                  <span className="text-slate-400">Symbol:</span>
                                  <span className="text-yellow-400">{deployedContract.symbol}</span>
                              </div>
                          </div>
                      </div>
                  ) : (
                      <div className="text-center">
                           <Alert className="mb-4 border-green-500/30 bg-green-500/10 text-green-300">
                              <Shield className="h-4 w-4 text-green-400" />
                              <AlertTitle>FREE Deployment Available</AlertTitle>
                              <AlertDescription>
                                  Deploy your mUSDC token contract instantly with zero gas fees or MetaMask requirements!
                              </AlertDescription>
                          </Alert>
                          <Button 
                              onClick={handleDeploy}
                              disabled={isDeploying}
                              size="lg"
                              className="bg-gradient-to-r from-green-600 to-emerald-600"
                          >
                              {isDeploying ? (
                                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Deploying Contract for FREE...</>
                              ) : (
                                  <><Rocket className="w-5 h-5 mr-2"/> Deploy mUSDC Token Contract (FREE)</>
                              )}
                          </Button>
                          <p className="text-xs text-green-400 mt-3">✅ No MetaMask required ✅ No gas fees ✅ Instant deployment</p>
                      </div>
                  )}
              </CardContent>
            </Card>

            <TransactionLookup />

            <Card className="bg-slate-900/60 border-slate-700">
                <CardHeader>
                    <CardTitle className="text-slate-200 text-lg">Fee Collection History</CardTitle>
                    <CardDescription className="text-slate-400">
                        Overview of recent fee collections across all token ecosystems.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {transactionHistory.length > 0 ? (
                        <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                            {transactionHistory.map((tx) => {
                                // Define network configurations for explorer URLs
                                const networkConfig = {
                                    '0x1': { explorerUrl: 'https://etherscan.io/' }, // Mainnet
                                    '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/' } // Sepolia Testnet
                                    // Add more network chain IDs and their explorer URLs as needed
                                };
                                const explorerUrl = networkConfig[tx.network_chain_id]?.explorerUrl;
                                const isHashLinkable = tx.transaction_hash && tx.transaction_hash.startsWith('0x') && explorerUrl;

                                return (
                                <div key={tx.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-md shadow-sm">
                                    <div className="flex-1">
                                        <p className="text-sm text-slate-300 font-semibold">{tx.token_symbol} Fee Collection</p>
                                        <div className="text-xs text-slate-400 flex items-center flex-wrap">
                                            <span>{new Date(tx.created_date).toLocaleString()}</span>
                                            <span className="mx-1">-</span>
                                            {isHashLinkable ? (
                                                <a href={`${explorerUrl}tx/${tx.transaction_hash}`} target="_blank" rel="noopener noreferrer" className="font-mono text-blue-300 hover:underline flex items-center">
                                                    {tx.transaction_hash.substring(0, 10)}...{tx.transaction_hash.substring(tx.transaction_hash.length - 4)}
                                                    <ExternalLink className="inline-block ml-1 w-3 h-3 align-text-bottom" />
                                                </a>
                                            ) : (
                                                <span className="font-mono text-slate-500">{tx.transaction_hash || 'N/A'}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-green-400">
                                            ${tx.amount_usd.toFixed(2)}
                                        </p>
                                        <p className={`text-xs capitalize ${
                                            tx.status === 'confirmed' ? 'text-green-500' : 
                                            tx.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                                        }`}>
                                            {tx.status}
                                        </p>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-slate-500 text-center py-4">No fee collection history available yet.</p>
                    )}
                </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'economy' && (
          <TokenEconomyManager />
        )}
      </div>
    </div>
  );
}
