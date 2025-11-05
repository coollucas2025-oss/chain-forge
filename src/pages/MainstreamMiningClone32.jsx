
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Loader2, Pickaxe, Wallet, Bitcoin, Coins, Shield, Layers, XCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// --- NEW CONSTANTS FOR WALLET INTEGRATION ---
const NETWORK_CONFIGS = {
  '0x1': { // Ethereum Mainnet
    name: 'Ethereum Mainnet',
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': { // Sepolia Testnet
    name: 'Sepolia Testnet',
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  },
  // Add other networks if needed, e.g., Polygon, BSC
  // '0x89': { name: 'Polygon Mainnet', explorerUrl: 'https://polygonscan.com/tx/' },
  // '0x38': { name: 'Binance Smart Chain Mainnet', explorerUrl: 'https://bscscan.com/tx/' }
};

const REAL_BLOCKCHAIN_ASSETS = [
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: <Bitcoin className="w-6 h-6 text-orange-400" />, mineRatePerSecond: 0.00005, currentPrice: 67485.32, contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', decimals: 8 },
  { symbol: 'WETH', name: 'Wrapped Ethereum', icon: <span className="text-2xl text-blue-400">Ξ</span>, mineRatePerSecond: 0.001, currentPrice: 3521.84, contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', decimals: 18 },
  { symbol: 'DOGE', name: 'Dogecoin (Wrapped)', icon: <Coins className="w-6 h-6 text-yellow-500" />, mineRatePerSecond: 50, currentPrice: 0.15, contractAddress: '0xf1BB41F9eD87e6c7E1F70e921b7B4bee1Df7Ae9c', decimals: 8 }
];

// --- SCALED INTEGER (WEI) PRECISION MATH ---
const toBigInt = (value, decimals) => BigInt(Math.round(value * Math.pow(10, decimals)));
const toDecimal = (bigintValue, decimals) => Number(bigintValue) / Math.pow(10, decimals);

const PAGE_ID = 'mainstreammining32_' + Math.random().toString(36).substr(2, 9);
const stateKey = `mining_${PAGE_ID}`;

// State now stores balances in their smallest unit (Wei/Satoshi) using BigInt
window[stateKey] = window[stateKey] || {
  isMining: false,
  weiBalances: {},
  intervalId: null,
  lastUpdateTime: null,
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      // Initialize BigInt from string if loaded from localStorage, otherwise 0n
      this.weiBalances[asset.symbol] = this.weiBalances[asset.symbol] ? BigInt(this.weiBalances[asset.symbol]) : 0n;
    });
  }
};

// Load persistent state from localStorage
useEffect(() => {
  const savedState = localStorage.getItem(`chainforge_${PAGE_ID}`);
  if (savedState) {
    const parsedState = JSON.parse(savedState);
    window[stateKey] = {
      ...window[stateKey],
      ...parsedState,
      weiBalances: Object.fromEntries(
        Object.entries(parsedState.weiBalances || {}).map(([k, v]) => [k, BigInt(v)])
      )
    };
  }
  window[stateKey].initializeBalances(); // Ensure all assets have a 0n balance if not loaded
}, []);


export default function MainstreamMiningClone32() {
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [isLoading, setIsLoading] = useState(true);
  const [displayBalances, setDisplayBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  // --- NEW STATE FOR WALLET CONNECTION ---
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState(null);
  const [currentChainId, setCurrentChainId] = useState(null);

  const resumeMining = useCallback(() => {
    if (window[stateKey].intervalId) return; // Prevent multiple intervals
    
    // Set global mining state
    window.globalMiningState = window.globalMiningState || {};
    window.globalMiningState.isMining = true;
    setIsMining(true);

    window[stateKey].lastUpdateTime = Date.now();
    window[stateKey].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - window[stateKey].lastUpdateTime) / 1000;
      
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTime;
        const minedWei = toBigInt(minedAmount, asset.decimals);
        window[stateKey].weiBalances[asset.symbol] += minedWei;
      });
      
      window[stateKey].lastUpdateTime = now;
      // Save state to localStorage, converting BigInts to strings for JSON.stringify
      const stateToSave = { ...window[stateKey], weiBalances: Object.fromEntries(Object.entries(window[stateKey].weiBalances).map(([k, v]) => [k, v.toString()])) };
      localStorage.setItem(`chainforge_${PAGE_ID}`, JSON.stringify(stateToSave));
    }, 100);
  }, []);

  const pauseMining = useCallback(() => {
    if (window[stateKey].intervalId) {
      clearInterval(window[stateKey].intervalId);
      window[stateKey].intervalId = null;
      window.globalMiningState = window.globalMiningState || {};
      window.globalMiningState.isMining = false;
      setIsMining(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthorized) { setIsLoading(false); return; }
    
    // MetaMask connection and listeners
    const connectWallet = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            setIsWalletConnected(true);
            setWalletAddress(accounts[0]);
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            setCurrentChainId(chainId);
          } else {
            setIsWalletConnected(false);
            setWalletAddress(null);
            setCurrentChainId(null);
          }
        } catch (error) {
          console.error("Error connecting to MetaMask:", error);
          setIsWalletConnected(false);
          setWalletAddress(null);
          setCurrentChainId(null);
        }
      }
    };

    connectWallet(); // Initial check

    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0) {
        setIsWalletConnected(true);
        setWalletAddress(accounts[0]);
      } else {
        setIsWalletConnected(false);
        setWalletAddress(null);
        setWithdrawalStatuses({}); // Clear withdrawal statuses if wallet disconnects
      }
    };

    const handleChainChanged = (chainId) => {
      setCurrentChainId(chainId);
      setWithdrawalStatuses({}); // Clear withdrawal statuses on chain change
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    // Initialize display balances from potentially loaded BigInt weiBalances
    window[stateKey].initializeBalances();
    const newDisplayBalances = {};
    for (const asset of REAL_BLOCKCHAIN_ASSETS) {
      newDisplayBalances[asset.symbol] = toDecimal(window[stateKey].weiBalances[asset.symbol], asset.decimals);
    }
    setDisplayBalances(newDisplayBalances);

    // Resume mining if global state indicates it was active
    if (window.globalMiningState?.isMining) {
      setIsMining(true);
      resumeMining();
    }
    
    setIsLoading(false);

    // Sync display balances every second
    const syncInterval = setInterval(() => {
      const updatedDisplay = {};
      for (const asset of REAL_BLOCKCHAIN_ASSETS) {
        updatedDisplay[asset.symbol] = toDecimal(window[stateKey].weiBalances[asset.symbol], asset.decimals);
      }
      setDisplayBalances(updatedDisplay);
    }, 1000);

    return () => {
      clearInterval(syncInterval);
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [isAuthorized, resumeMining]);

  const requestWalletConnection = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        // The event listener handleAccountsChanged will update the state
      } catch (error) {
        console.error("User rejected wallet connection or error occurred:", error);
        setWithdrawalStatuses(prev => ({ ...prev, general: { state: 'error', message: 'Wallet connection rejected.' } }));
        setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n.general; return n; }), 5000);
      }
    } else {
      setWithdrawalStatuses(prev => ({ ...prev, general: { state: 'error', message: 'MetaMask is not installed. Please install it to connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n.general; return n; }), 5000);
    }
  };

  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = displayBalances[cryptoSymbol] || 0;
    const amountInSmallestUnit = window[stateKey].weiBalances[cryptoSymbol]; // Use weiBalances for actual transaction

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
    
    // Also check the BigInt balance to be safe
    if (amountInSmallestUnit <= 0n) {
        setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'Balance is zero in smallest units.' } }));
        setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
        return;
    }

    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing withdrawal...' } }));
    
    try {
      if (!window.ethereum) throw new Error("MetaMask not installed");

      const userAddress = walletAddress; // Already connected and stored in state
      const chainId = currentChainId;

      const networkConfig = NETWORK_CONFIGS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to Ethereum Mainnet or Sepolia. Current chain ID: ${chainId}`);
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Approve transaction in MetaMask...' } }));

      const transferFunctionSignature = '0xa9059cbb'; // ERC-20 transfer(address,uint256)
      const recipientAddress = userAddress.slice(2).padStart(64, '0'); // Remove 0x, pad to 64 chars
      const amountHex = amountInSmallestUnit.toString(16).padStart(64, '0'); // Convert BigInt to hex, pad to 64 chars
      const callData = transferFunctionSignature + recipientAddress + amountHex;

      const transactionParams = {
        from: userAddress,
        to: asset.contractAddress,
        data: callData,
        value: '0x0'
      };

      // --- EXACT SAME GAS LOGIC AS ULTRA-LOW-COST MINING ($1 TARGET) ---
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const currentGasPrice = BigInt(gasPriceHex);
        const ethPriceUSD = 3500; // Approximate ETH price, could be fetched from API for better accuracy
        const targetGasFeeUSD = 1; // Target $1 gas fee for ultra-low-cost
        const gasLimit = 60000n; // Adjusted: typical ERC20 transfer is around 40k-60k gas. Using 60k for safety.
        
        // Calculate the Wei per gas unit needed to hit $1 for the given gasLimit.
        const targetGasPriceWei = BigInt(Math.floor((targetGasFeeUSD / ethPriceUSD) * Number(10n**18n) / Number(gasLimit)));
        
        // Use the lower of current gas price or our $1 target
        const finalGasPrice = currentGasPrice < targetGasPriceWei ? currentGasPrice : targetGasPriceWei;
        
        transactionParams.gasPrice = '0x' + finalGasPrice.toString(16);
        transactionParams.gas = '0x' + gasLimit.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee or set target gas price, letting wallet decide.", gasError);
        // If gas estimation fails, let MetaMask handle gas, but provide a reasonable default gasLimit
        transactionParams.gas = '0x' + (60000n).toString(16); 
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
          throw new Error(`MetaMask failed to send transaction: ${txError.message || 'Unknown error'}`);
        }
      }

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask. The transaction may have failed.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Confirming: ${txHash.slice(0, 10)}...` } }));

      let receipt = null;
      let attempts = 0;
      const maxAttempts = 60; // Max 2 minutes waiting for receipt
      while (!receipt && attempts < maxAttempts) {
        try {
          receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        } catch (receiptError) {
          console.warn("Failed to get transaction receipt, retrying:", receiptError);
        }
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
          attempts++;
        }
      }

      if (!receipt) {
        throw new Error('Transaction receipt not found after multiple attempts. It might still be pending or failed.');
      }

      if (receipt.status === '0x1') {
        window[stateKey].weiBalances[cryptoSymbol] = 0n; // Reset the mined balance to zero
        setDisplayBalances(prev => ({ ...prev, [cryptoSymbol]: 0 })); // Update displayed balance
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                {balance.toLocaleString('en-US', { maximumFractionDigits: asset.decimals })} {cryptoSymbol} sent to wallet!
                <a
                  href={`${networkConfig.explorerUrl}${txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 ml-2 font-semibold underline"
                >
                  View Transaction
                </a>
              </div>
            )
          }
        }));
      } else {
        throw new Error('Transaction failed on blockchain. Status: 0x0');
      }

    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMessage } }));
    } finally {
      // Clear status message after 15 seconds
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const newStatus = { ...prev };
          delete newStatus[cryptoSymbol];
          return newStatus;
        });
      }, 15000);
    }
  };
  
  if (isLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>;
  if (!isAuthorized) return <MiningPasswordPrompt onSuccess={() => setIsAuthorized(true)} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 via-cyan-400 to-sky-400 bg-clip-text text-transparent mb-2">
            <Layers className="w-10 h-10 inline-block mr-3 text-teal-400"/>
            Scaled Integer (Wei) Precision Mining
          </h1>
          <p className="text-slate-400 text-lg">
            This version maintains all balances as precise integers (BigInt) from the start, completely avoiding floating-point math for core calculations.
          </p>
        </motion.div>

        {/* --- NEW WALLET STATUS DISPLAY --- */}
        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center justify-between">
              Wallet Status
              {!isWalletConnected && (
                <Button onClick={requestWalletConnection} className="bg-blue-600 hover:bg-blue-700">
                  Connect MetaMask
                </Button>
              )}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {isWalletConnected ? (
                <span>Connected to: <span className="font-mono text-green-400">{walletAddress?.substring(0, 6)}...{walletAddress?.substring(walletAddress.length - 4)}</span> on <span className="font-semibold">{NETWORK_CONFIGS[currentChainId]?.name || 'Unknown Network'}</span></span>
              ) : (
                <span>Not connected to MetaMask. Please connect to enable withdrawals.</span>
              )}
              {!NETWORK_CONFIGS[currentChainId] && isWalletConnected && (
                <Alert variant="destructive" className="mt-2">
                  <AlertTitle>Unsupported Network!</AlertTitle>
                  <AlertDescription>Please switch your MetaMask to Ethereum Mainnet or Sepolia.</AlertDescription>
                </Alert>
              )}
              {withdrawalStatuses.general && withdrawalStatuses.general.state === 'error' && (
                <Alert variant="destructive" className="mt-2">
                  <AlertTitle>Error!</AlertTitle>
                  <AlertDescription>{withdrawalStatuses.general.message}</AlertDescription>
                </Alert>
              )}
            </CardDescription>
          </CardHeader>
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
                    <TableCell className="text-right text-slate-300">{(displayBalances[asset.symbol] || 0).toLocaleString('en-US', { maximumFractionDigits: asset.decimals })}</TableCell>
                    <TableCell className="text-right flex flex-col items-end space-y-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleDirectWithdraw(asset.symbol)} 
                        disabled={
                          !isWalletConnected || 
                          !NETWORK_CONFIGS[currentChainId] || // Disable if on unsupported network
                          (displayBalances[asset.symbol] || 0) <= 0 || // Disable if balance is zero
                          withdrawalStatuses[asset.symbol]?.state === 'processing' || 
                          withdrawalStatuses[asset.symbol]?.state === 'metamask_approval' || 
                          withdrawalStatuses[asset.symbol]?.state === 'confirming'
                        }
                      >
                        <Wallet className="w-4 h-4 mr-2" /> Withdraw
                      </Button>
                      {withdrawalStatuses[asset.symbol] && (
                        <div className={`text-sm flex items-center gap-1 mt-1 text-right ${
                          withdrawalStatuses[asset.symbol].state === 'error' ? 'text-red-400' :
                          withdrawalStatuses[asset.symbol].state === 'success' ? 'text-green-400' :
                          'text-blue-300'
                        }`}>
                          {withdrawalStatuses[asset.symbol].state === 'processing' && <Loader2 className="h-4 w-4 animate-spin" />}
                          {withdrawalStatuses[asset.symbol].state === 'metamask_approval' && <Loader2 className="h-4 w-4 animate-spin" />}
                          {withdrawalStatuses[asset.symbol].state === 'confirming' && <Loader2 className="h-4 w-4 animate-spin" />}
                          {withdrawalStatuses[asset.symbol].state === 'error' && <XCircle className="h-4 w-4" />}
                          {withdrawalStatuses[asset.symbol].state === 'success' && <CheckCircle className="h-4 w-4" />}
                          {withdrawalStatuses[asset.symbol].message}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
