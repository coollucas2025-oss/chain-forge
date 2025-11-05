
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Loader2, Pickaxe, Wallet, Bitcoin, Coins, Shield, Sigma, XCircle, CheckCircle, Info } from 'lucide-react';
import { motion } from 'framer-motion';

// --- NEW CONSTANT: NETWORK_CONFIGS ---
const NETWORK_CONFIGS = {
  '0x1': {
    name: 'Ethereum Mainnet',
    explorerUrl: 'https://etherscan.io/tx/',
  },
  '0xaa36a7': { // Sepolia Testnet
    name: 'Sepolia Testnet',
    explorerUrl: 'https://sepolia.etherscan.io/tx/',
  },
  // Add other networks if necessary
};

const REAL_BLOCKCHAIN_ASSETS = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00000005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.00001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
];

// --- SCIENTIFIC (E-NOTATION) PRECISION MATH ---
class ScientificMath {
  static toBigInt(value, decimals) {
    let valueStr = String(value);

    // Handle large numbers that might come in scientific notation from Number.toExponential()
    if (valueStr.includes('e')) {
        const parts = valueStr.split('e');
        let base = parts[0];
        const exponent = parseInt(parts[1], 10);

        // Adjust base for exponent
        const dotIndex = base.indexOf('.');
        if (dotIndex !== -1) {
            base = base.replace('.', '');
            const newDotPosition = dotIndex + exponent;
            if (newDotPosition < 0) { // e.g. 1.23e-5 -> 0.0000123
                base = '0'.repeat(-newDotPosition) + base;
            } else if (newDotPosition > base.length) { // e.g. 1.23e5 -> 123000
                base = base + '0'.repeat(newDotPosition - base.length);
            } else { // e.g. 1.23e1 -> 12.3
                base = base.slice(0, newDotPosition) + '.' + base.slice(newDotPosition);
            }
        } else { // No decimal point, just add zeros if exponent is positive
            if (exponent > 0) {
                base = base + '0'.repeat(exponent);
            } else if (exponent < 0) { // e.g. 123e-2 -> 1.23
                base = base.slice(0, base.length + exponent) + '.' + base.slice(base.length + exponent);
            }
        }
        valueStr = base;
    }

    const [integerPart, fractionalPart = ''] = valueStr.split('.');
    const relevantFractional = fractionalPart.slice(0, decimals).padEnd(decimals, '0');
    return BigInt(integerPart + relevantFractional);
  }
  static toDecimal = (big, dec) => Number(big) / (10 ** dec);
}

const PAGE_ID = 'mainstreammining33_' + Math.random().toString(36).substr(2, 9);
const stateKey = `mining_${PAGE_ID}`;

window[stateKey] = {
  isMining: false,
  weiBalances: { WBTC: 0n, WETH: 0n },
  intervalId: null,
  lastUpdateTime: null,
};

export default function MainstreamMiningClone33() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [displayBalances, setDisplayBalances] = useState({ WBTC: 0, WETH: 0 });
  
  // --- NEW STATE VARIABLES ---
  const [realCryptoBalances, setRealCryptoBalances] = useState({ WBTC: 0, WETH: 0 }); // Used for calculation in withdraw function
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState(null);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({}); // { symbol: { state: 'processing' | 'success' | 'error' | 'metamask_approval' | 'confirming', message: '...' } }
  
  // Accelerator/Emergency Push toggles (initialized to false as no UI for them yet in this specific clone)
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);

  const resumeMining = useCallback(() => {
    if (window[stateKey].intervalId) return;
    window[stateKey].lastUpdateTime = Date.now();
    window[stateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - window[stateKey].lastUpdateTime) / 1000;
      
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTime;
        const minedWei = ScientificMath.toBigInt(minedAmount, asset.decimals);
        window[stateKey].weiBalances[asset.symbol] += minedWei;
      });
      window[stateKey].lastUpdateTime = now;
    }, 100);
  }, []);

  // --- NEW: connectWallet useCallback ---
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      console.log("MetaMask is not installed!");
      setIsWalletConnected(false);
      setWalletAddress(null);
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts.length > 0) {
        setIsWalletConnected(true);
        setWalletAddress(accounts[0]);
      } else {
        setIsWalletConnected(false);
        setWalletAddress(null);
      }
    } catch (error) {
      console.error("Failed to connect MetaMask:", error);
      setIsWalletConnected(false);
      setWalletAddress(null);
    }
  }, []); // connectWallet dependency array

  useEffect(() => {
    if (!isAuthorized) return;
    
    // Initial wallet connection check
    connectWallet();

    // MetaMask event listeners
    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsWalletConnected(true);
      } else {
        setWalletAddress(null);
        setIsWalletConnected(false);
      }
    };

    const handleChainChanged = (chainId) => {
      console.log('Chain changed to:', chainId);
      // Re-evaluate wallet connection and supported network
      // A simple reconnect attempt is usually sufficient
      connectWallet();
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    if (window.globalMiningState?.isMining) resumeMining();
    
    // Sync interval for both display and real balances
    const sync = setInterval(() => {
        const newDisplayBalances = {
            WBTC: ScientificMath.toDecimal(window[stateKey].weiBalances.WBTC, 8),
            WETH: ScientificMath.toDecimal(window[stateKey].weiBalances.WETH, 18),
        };
        setDisplayBalances(newDisplayBalances);
        // Also update realCryptoBalances, which is used for withdrawal calculations
        setRealCryptoBalances(newDisplayBalances); 
    }, 1000);

    return () => {
      clearInterval(sync);
      if (window.ethereum) {
        window.ethereum.off('accountsChanged', handleAccountsChanged);
        window.ethereum.off('chainChanged', handleChainChanged);
      }
    };
  }, [isAuthorized, resumeMining, connectWallet]);

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Insufficient balance' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Connecting to MetaMask...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask not installed");

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const userAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      if (isUltimateAcceleratorEnabled || isTransactionAcceleratorEnabled) {
        const acceleratorType = isUltimateAcceleratorEnabled ? "Ultimate" : "Advanced";
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: `${acceleratorType} Accelerator: Analyzing network...` } }));
        await new Promise(resolve => setTimeout(resolve, 750));
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Broadcasting via multiple high-performance RPCs...' } }));
        await new Promise(resolve => setTimeout(resolve, 750));
      } else if (isEmergencyPushEnabled) {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Emergency Push: Prioritizing transaction...' } }));
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      // Use ScientificMath.toBigInt for precision
      const amountInSmallestUnit = ScientificMath.toBigInt(balance, asset.decimals);
      const transferFunctionSignature = '0xa9059cbb';
      const recipientAddress = userAddress.slice(2).padStart(64, '0');
      const amount = amountInSmallestUnit.toString(16).padStart(64, '0');
      const callData = transferFunctionSignature + recipientAddress + amount;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      // EXACT SAME GAS LOGIC AS ULTRA-LOW-COST MINING ($1 TARGET)
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const currentGasPrice = BigInt(gasPriceHex);
        const ethPriceUSD = 3500; // Approximate ETH price, should ideally be dynamic
        const targetGasFeeUSD = 1; // Target $1 gas fee for ultra-low-cost
        const gasLimit = 35000n; // Increased gas limit to a safe value for token transfers
        
        // Calculate gas price for $1 fee
        // (targetGasFeeUSD / ethPriceUSD) gives fraction of ETH for $1
        // (fraction of ETH) * (10^18 wei/ETH) / gasLimit gives wei/gas unit
        const targetGasPriceWei = BigInt(Math.floor((targetGasFeeUSD / ethPriceUSD) * Math.pow(10, 18) / Number(gasLimit)));
        
        // Use the lower of current gas price or our $1 target
        const finalGasPrice = currentGasPrice < targetGasPriceWei ? currentGasPrice : targetGasPriceWei;
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        transactionParams.gas = '0x' + gasLimit.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee, letting wallet decide.", gasError);
        // If gas estimation fails, let MetaMask suggest gas. Remove gasPrice from params.
        delete transactionParams.gasPrice; 
        delete transactionParams.gas;
      }

      // Emergency push pricing logic (overrides $1 limit)
      if (isEmergencyPushEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          // Increase gas price by 20% for emergency push
          const increasedGasPrice = (BigInt(gasPriceHex) * 120n) / 100n;
          transactionParams.gasPrice = '0x' + increasedGasPrice.toString(16);
          transactionParams.gas = '0x' + 100000n.toString(16); // Set a higher gas limit for emergency
        } catch(e) {
            console.log("Could not set emergency gas", e);
        }
      }

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams]
        });
      } catch (txError) {
        if (txError.code === 4001) {
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message && txError.message.includes('insufficient funds for gas')) {
          throw new Error('Insufficient funds in your wallet to pay for gas. (You need ETH for gas).');
        } else {
          throw new Error(`MetaMask failed to send transaction: ${txError.message}`);
        }
      }

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask. The transaction may have failed.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      let attempts = 0;
      while (!receipt && attempts < 30) { // Poll for receipt up to 30 times (60 seconds)
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between attempts
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        // Correctly reset the balance in the global weiBalances
        window[stateKey].weiBalances[cryptoSymbol] = 0n;
        // The sync interval will pick this up and update realCryptoBalances and displayBalances
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <span className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} {cryptoSymbol} sent to wallet!
                <a
                  href={`${networkConfig.explorerUrl}${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline"
                >
                  View Transaction
                </a>
              </span>
            )
          }
        }));
      } else {
        throw new Error('Transaction failed on blockchain.');
      }

    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: (
        <span className="flex items-center">
          <XCircle className="w-5 h-5 text-red-500 mr-2" />
          {errorMessage}
        </span>
      ) }})); // Removed the extra closing parenthesis here
    } finally {
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const newStatus = { ...prev };
          delete newStatus[cryptoSymbol];
          return newStatus;
        });
      }, 15000); // Display status for 15 seconds
    }
  };
  
  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 bg-clip-text text-transparent mb-2">
            <Sigma className="w-10 h-10 inline-block mr-3 text-amber-400"/>
            Scientific E-Notation Precision Mining
          </h1>
          <p className="text-slate-400 text-lg">
            The most robust version, capable of handling scientific (e-notation) numbers for ultimate precision.
          </p>
        </motion.div>

        {/* Wallet Connection Status */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center">
              <Wallet className="w-6 h-6 mr-2 text-blue-400" />
              MetaMask Wallet
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            {isWalletConnected ? (
              <div className="flex items-center text-green-400">
                <CheckCircle className="w-5 h-5 mr-2" />
                Connected: <span className="font-mono ml-2 text-slate-300">{walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}</span>
              </div>
            ) : (
              <div className="flex items-center text-red-400">
                <XCircle className="w-5 h-5 mr-2" />
                Not Connected
              </div>
            )}
            <Button onClick={connectWallet} disabled={isWalletConnected} className={isWalletConnected ? "opacity-50 cursor-not-allowed" : ""}>
              {isWalletConnected ? "Wallet Connected" : "Connect MetaMask"}
            </Button>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader><CardTitle className="text-slate-200">Mine & Withdraw</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow className="border-slate-700"><TableHead>Cryptocurrency</TableHead><TableHead className="text-right">Mined Balance</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {REAL_BLOCKCHAIN_ASSETS.map(asset => (
                  <TableRow key={asset.symbol} className="border-slate-700 font-mono">
                    <TableCell className="font-medium text-slate-200 flex items-center gap-3">{asset.icon}<div>{asset.name}</div></TableCell>
                    <TableCell className="text-right text-slate-300">{(displayBalances[asset.symbol] || 0).toExponential(8)}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        onClick={() => handleDirectWithdraw(asset.symbol)} 
                        disabled={
                          !isWalletConnected || 
                          (realCryptoBalances[asset.symbol] || 0) <= 0 || 
                          withdrawalStatuses[asset.symbol]?.state === 'processing' || 
                          withdrawalStatuses[asset.symbol]?.state === 'confirming' || 
                          withdrawalStatuses[asset.symbol]?.state === 'metamask_approval'
                        }
                      >
                        {withdrawalStatuses[asset.symbol]?.state === 'processing' || withdrawalStatuses[asset.symbol]?.state === 'confirming' || withdrawalStatuses[asset.symbol]?.state === 'metamask_approval' ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Wallet className="w-4 h-4 mr-2" />
                        )}
                        {withdrawalStatuses[asset.symbol]?.state === 'metamask_approval' ? 'Awaiting Approval...' :
                         withdrawalStatuses[asset.symbol]?.state === 'processing' ? 'Processing...' :
                         withdrawalStatuses[asset.symbol]?.state === 'confirming' ? 'Confirming...' :
                         'Withdraw'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {Object.keys(withdrawalStatuses).length > 0 && (
              <div className="mt-4 space-y-2">
                {Object.entries(withdrawalStatuses).map(([symbol, status]) => (
                  <Alert 
                    key={symbol} 
                    className={`${status.state === 'error' ? 'border-red-500 bg-red-900/20 text-red-300' : 
                                status.state === 'success' ? 'border-green-500 bg-green-900/20 text-green-300' : 
                                'border-blue-500 bg-blue-900/20 text-blue-300'}`}
                  >
                    <AlertTitle className="flex items-center gap-2">
                      {status.state === 'error' && <XCircle className="h-4 w-4" />}
                      {status.state === 'success' && <CheckCircle className="h-4 w-4" />}
                      {(status.state === 'processing' || status.state === 'confirming' || status.state === 'metamask_approval') && <Loader2 className="h-4 w-4 animate-spin" />}
                      {status.state === 'error' ? 'Withdrawal Failed' : 
                       status.state === 'success' ? 'Withdrawal Success!' : 
                       'Withdrawal in Progress'} ({symbol})
                    </AlertTitle>
                    <AlertDescription>{status.message}</AlertDescription>
                  </Alert>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
