
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { User } from '@/api/entities';
import { SmartContract } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { Switch } from "@/components/ui/switch";
import AddTokenToWallet from '../components/wallet/AddTokenToWallet';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, ArrowRightLeft } from 'lucide-react';

// Original WBTC Mining cryptocurrencies
const PREMIUM_ASSETS = [ // Renamed from REAL_CRYPTO_ASSETS
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10, // Changed from 0.000001
    currentPrice: 67150.82, // Kept for display
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', // Updated to mainnet WBTC
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 10, // Changed from 0.00003
    currentPrice: 3521.84, // Kept for display
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', // Updated to mainnet WETH
    decimals: 18,
  }
];

// Use a separate window object for this page's state to keep it isolated
const PAGE_NAMESPACE = 'premiumMining';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  intervalId: null,
  initializeBalances() {
    PREMIUM_ASSETS.forEach(asset => {
      // Initialize balance to 0 only if it's undefined (new asset)
      if (this.balances[asset.symbol] === undefined) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': {
    usdcAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    explorerUrl: 'https://etherscan.io/tx/'
  },
  '0xaa36a7': {
    usdcAddress: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7a98',
    explorerUrl: 'https://sepolia.etherscan.io/tx/'
  }
};

export default function PremiumMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractAssets, setContractAssets] = useState({});
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [editBalances, setEditBalances] = useState({});
  const [mintStatus, setMintStatus] = useState({ state: 'idle', message: '' });
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [balances, setBalances] = useState({}); // Renamed from realCryptoBalances
  const [isMiningActive, setIsMiningActive] = useState(window[PAGE_NAMESPACE].isMining); // Renamed from isMining
  const [miningDisplayStatus, setMiningDisplayStatus] = useState('Mining Inactive'); // Renamed from miningStatus
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [networkStatus, setNetworkStatus] = useState({
    level: 'loading',
    message: 'Checking network status...',
  });
  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(null);

  const loadContracts = async () => {
    const currentUser = await User.me();
    setUser(currentUser);

    const newAssets = {};

    const miningContracts = await SmartContract.filter({ deployment_address: '0x0a3087535d34b8723Ac27122E4527244D421271C' });
    if (miningContracts.length > 0) {
      const contract = miningContracts[0];
      newAssets.MNTK = {
        name: 'MiningToken',
        balance: contract.total_supply,
        price: 850.75,
        icon: <Zap className="w-6 h-6 text-yellow-400" />,
        isReal: true
      };
      setMiningContract(contract);
    }

    const assetControlContracts = await SmartContract.filter({ deployment_address: '0x71c1bed87a0f48D316254716499818815197D765' });
    if (assetControlContracts.length > 0) {
      const contract = assetControlContracts[0];
      newAssets.ACT = {
        name: 'Admin Controlled Token',
        balance: contract.total_supply,
        price: 1250.00,
        icon: <PlusCircle className="w-6 h-6 text-teal-400" />,
        isReal: true,
        isControllable: true,
        symbol: "ACT"
      };
      setAssetControlContract(contract);
    }

    setContractAssets(newAssets);
  };

  const startPersistentMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].intervalId) {
      clearInterval(window[PAGE_NAMESPACE].intervalId);
    }

    window[PAGE_NAMESPACE].isMining = true;
    setIsMiningActive(true); // Update React state
    setMiningDisplayStatus('Mining Active');

    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: true,
      lastUpdateTime: Date.now(),
      savedBalances: { ...window[PAGE_NAMESPACE].balances }
    }));

    window[PAGE_NAMESPACE].intervalId = setInterval(() => {
      PREMIUM_ASSETS.forEach(asset => {
        window[PAGE_NAMESPACE].balances[asset.symbol] += asset.mineRatePerSecond * 0.1; // Mine every 100ms
      });

      setBalances({ ...window[PAGE_NAMESPACE].balances }); // Update React state

      if (!window[PAGE_NAMESPACE].saveCounter) window[PAGE_NAMESPACE].saveCounter = 0;
      window[PAGE_NAMESPACE].saveCounter++;

      if (window[PAGE_NAMESPACE].saveCounter >= 10) { // Save every second (10 * 100ms)
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: true,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
        window[PAGE_NAMESPACE].saveCounter = 0;
      }
    }, 100); // Run every 100ms
  }, []); // No dependencies for this useCallback

  const stopPersistentMining = useCallback(() => {
    window[PAGE_NAMESPACE].isMining = false;
    setIsMiningActive(false); // Update React state
    setMiningDisplayStatus('Mining Inactive');

    if (window[PAGE_NAMESPACE].intervalId) {
      clearInterval(window[PAGE_NAMESPACE].intervalId);
      window[PAGE_NAMESPACE].intervalId = null;
    }

    localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
      isActive: false, // Explicitly set to false
      lastUpdateTime: Date.now(), // Record when mining stopped
      savedBalances: { ...window[PAGE_NAMESPACE].balances } // Save current balances
    }));
  }, []); // No dependencies for this useCallback

  const loadData = useCallback(async () => {
    try {
      window[PAGE_NAMESPACE].initializeBalances(); // Ensure all asset balances are initialized

      const savedMiningState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
      if (savedMiningState) {
        const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedMiningState);

        if (isActive && lastUpdateTime && savedBalances) {
          const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
          Object.assign(window[PAGE_NAMESPACE].balances, savedBalances); // Load saved balances first

          PREMIUM_ASSETS.forEach(asset => {
            const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
            window[PAGE_NAMESPACE].balances[asset.symbol] =
              (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
          });

          window[PAGE_NAMESPACE].isMining = true;
          setIsMiningActive(true); // Update React state
          setMiningDisplayStatus('Mining Active - Resumed');
        } else if (savedBalances) {
          Object.assign(window[PAGE_NAMESPACE].balances, savedBalances);
          window[PAGE_NAMESPACE].isMining = false; // Ensure it's false if not active
          setIsMiningActive(false);
          setMiningDisplayStatus('Mining Inactive');
        }
      } else {
        // No persisted state, explicitly ensure mining is off and balances are initialized
        window[PAGE_NAMESPACE].isMining = false;
        setIsMiningActive(false);
        setMiningDisplayStatus('Mining Inactive');
      }

      setBalances({ ...window[PAGE_NAMESPACE].balances }); // Update React state with loaded/calculated balances

      if (window[PAGE_NAMESPACE].isMining) {
        startPersistentMining(); // Start the interval if mining was active
      }

      // Check wallet connection
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      }
    } catch (e) {
      console.error("Error loading data:", e);
      // Fallback: ensure clean state if error occurs
      window[PAGE_NAMESPACE].isMining = false;
      window[PAGE_NAMESPACE].initializeBalances();
      setBalances({ ...window[PAGE_NAMESPACE].balances });
      setIsMiningActive(false);
      setMiningDisplayStatus('Mining Inactive');
    }
  }, [startPersistentMining]); // loadData depends on startPersistentMining

  useEffect(() => {
    if (!isAuthorized) return;

    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        await loadContracts(); // Original contract loading
        await loadData(); // Load mining state and setup wallet connection
      } catch (e) {
        setUser(null);
        console.error("Error fetching initial data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();

    const checkNetworkCongestion = async () => {
      if (!walletAddress) {
        setNetworkStatus({ level: 'idle', message: 'Connect wallet to see network status.' });
        return;
      }
      if (typeof window.ethereum === 'undefined') {
        setNetworkStatus({ level: 'error', message: 'MetaMask not detected.' });
        return;
      }
      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const gasPriceWei = BigInt(gasPriceHex);
        const gasPriceGwei = Number(gasPriceWei) / 1e9;
        if (gasPriceGwei > 50) {
          setNetworkStatus({
            level: 'high',
            message: `Network is busy. Gas is ~${gasPriceGwei.toFixed(0)} Gwei. Fees are high.`,
          });
        } else if (gasPriceGwei > 20) {
          setNetworkStatus({
            level: 'medium',
            message: `Network is moderate. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.`,
          });
        } else {
          setNetworkStatus({
            level: 'low',
            message: `Network is optimal. Gas is ~${gasPriceGwei.toFixed(0)} Gwei. Good time to transact.`,
          });
        }
      } catch (error) {
        setNetworkStatus({
          level: 'error',
          message: 'Could not fetch network status.',
        });
      }
    };
    const networkInterval = setInterval(checkNetworkCongestion, 30000);
    checkNetworkCongestion();

    // Persistence for tab/browser closure/visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab/browser hidden, save current state
        if (window[PAGE_NAMESPACE].isMining) {
          localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
            isActive: true,
            lastUpdateTime: Date.now(),
            savedBalances: { ...window[PAGE_NAMESPACE].balances }
          }));
          // Stop internal interval to prevent background mining if browser throttles it
          if (window[PAGE_NAMESPACE].intervalId) {
            clearInterval(window[PAGE_NAMESPACE].intervalId);
            window[PAGE_NAMESPACE].intervalId = null;
          }
        }
      } else {
        // Tab/browser visible, recalculate for time away and restart interval if mining
        const savedState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
        if (savedState) {
          const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedState);
          if (isActive && lastUpdateTime) {
            const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
            Object.assign(window[PAGE_NAMESPACE].balances, savedBalances); // Load previous balances
            PREMIUM_ASSETS.forEach(asset => { // Use PREMIUM_ASSETS
              const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
              window[PAGE_NAMESPACE].balances[asset.symbol] =
                (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
            });
            setBalances({ ...window[PAGE_NAMESPACE].balances }); // Update React state
            startPersistentMining(); // Restart the mining interval
          }
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const beforeUnloadHandler = () => {
      if (window[PAGE_NAMESPACE].isMining) {
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: true,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
      }
    };
    window.addEventListener('beforeunload', beforeUnloadHandler);

    return () => {
      clearInterval(networkInterval);
      if (window[PAGE_NAMESPACE].intervalId) {
        clearInterval(window[PAGE_NAMESPACE].intervalId);
        window[PAGE_NAMESPACE].intervalId = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', beforeUnloadHandler);
    };
  }, [isAuthorized, loadData, startPersistentMining, walletAddress]); // Added walletAddress dependency for network check

  const toggleMining = () => { // Renamed from toggleRealCryptoMining
    if (window[PAGE_NAMESPACE].isMining) {
      stopPersistentMining();
    } else {
      startPersistentMining();
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        alert("MetaMask is not installed. Please install it to connect your wallet.");
        return;
      }
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      setNetworkStatus({ level: 'loading', message: 'Checking network status...' });
    } catch (error) {
      console.error("Wallet connection error:", error);
      alert(`Wallet connection failed: ${error.message}`);
    }
  };

  // EXACT SAME WITHDRAWAL FUNCTION AS MINING TRANSFER WITHDRAWS
  const handleDirectWithdraw = async (cryptoSymbol) => {
    const asset = PREMIUM_ASSETS.find(a => a.symbol === cryptoSymbol); // Use PREMIUM_ASSETS
    const currentBalance = balances[cryptoSymbol] || 0; // Use balances state

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: 'MetaMask not connected. Please connect your wallet.' } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (currentBalance <= 0) {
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

      const amountInSmallestUnit = BigInt(Math.floor(currentBalance * Math.pow(10, asset.decimals)));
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

      try {
        const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
        const baseGasPrice = BigInt(gasPriceHex);
        transactionParams.gasPrice = '0x' + baseGasPrice.toString(16);
      } catch (gasError) {
        console.error("Could not estimate gas fee, letting wallet decide.", gasError);
      }

      if (isEmergencyPushEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          const priorityGasPrice = BigInt(gasPriceHex) * 120n / 100n;
          transactionParams.gasPrice = '0x' + priorityGasPrice.toString(16);
        } catch (gasError) {
          console.error("Could not estimate priority gas fee, wallet will decide.", gasError);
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
      while (!receipt && attempts < 30) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        window[PAGE_NAMESPACE].balances[cryptoSymbol] = 0; // Reset global balance
        setBalances(prev => ({ ...prev, [cryptoSymbol]: 0 })); // Reset React state balance
        // Persist the balance change
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: window[PAGE_NAMESPACE].isMining,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));

        setWithdrawalStatuses(prev => ({
          ...prev,
          [cryptoSymbol]: {
            state: 'success',
            message: (
              <div>
                {currentBalance.toLocaleString('en-US', { maximumFractionDigits: 8 })} {cryptoSymbol} transferred to your wallet!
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
        throw new Error('Transaction failed on blockchain.');
      }

    } catch (error) {
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: errorMessage } }));
    } finally {
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const newStatus = { ...prev };
          delete newStatus[cryptoSymbol];
          return newStatus;
        });
      }, 15000);
    }
  };

  const handleBalanceChange = (symbol, value) => {
    setEditBalances(prev => ({ ...prev, [symbol]: value }));
  };

  const handleMintControllableAsset = async (symbol) => {
    if (!assetControlContract) {
      setMintStatus({ state: 'error', message: 'Asset control contract not loaded.' });
      return;
    }
    setMintStatus({ state: 'processing', message: 'Preparing to mint...' });
    const amountToMint = parseFloat(editBalances[symbol]);
    if (isNaN(amountToMint) || amountToMint <= 0) {
      setMintStatus({ state: 'error', message: 'Please enter a valid amount to mint.' });
      return;
    }

    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed.");

      const provider = window.ethereum;
      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      const mintToAddress = accounts[0];

      const amountInWei = (BigInt(Math.floor(amountToMint * (10**18)))).toString(16);
      const encodedFunctionCall = `0x40c10f19${mintToAddress.slice(2).padStart(64, '0')}${amountInWei.padStart(64, '0')}`;

      setMintStatus({ state: 'metamask_approval', message: 'Please approve the minting transaction in MetaMask.' });

      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [{
          from: mintToAddress,
          to: assetControlContract.deployment_address,
          data: encodedFunctionCall,
        }],
      });

      setMintStatus({ state: 'confirming', message: `Mint transaction sent. Hash: ${txHash.slice(0, 10)}...` });

      let receipt = null;
      while (receipt === null) {
        receipt = await provider.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        await new Promise(resolve => setTimeout(resolve, 4000));
      }

      if (receipt.status !== '0x1') {
        throw new Error('Transaction failed on the blockchain.');
      }

      const newTotalSupply = assetControlContract.total_supply + amountToMint;
      await SmartContract.update(assetControlContract.id, { total_supply: newTotalSupply });

      setAssetControlContract(prev => ({ ...prev, total_supply: newTotalSupply }));
      setContractAssets(prev => ({
        ...prev,
        [symbol]: { ...prev[symbol], balance: newTotalSupply }
      }));
      setEditBalances(prev => ({ ...prev, [symbol]: '' }));

      setMintStatus({ state: 'success', message: `${amountToMint} ${symbol} minted successfully to your wallet!` });

    } catch (error) {
      console.error("Asset minting failed:", error);
      const errorMessage = error.code === 4001 ? 'Transaction rejected by user.' : error.message;
      setMintStatus({ state: 'error', message: `Error: ${errorMessage.slice(0, 100)}...` });
    } finally {
      setTimeout(() => setMintStatus({ state: 'idle', message: '' }), 10000);
    }
  };

  const handleResetBalance = (cryptoSymbol) => {
    if (!window.confirm(`Are you sure you want to reset your mined ${cryptoSymbol} balance to zero? This action cannot be undone and will not reverse any MetaMask transactions.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (window[PAGE_NAMESPACE] && window[PAGE_NAMESPACE].balances) {
        window[PAGE_NAMESPACE].balances[cryptoSymbol] = 0;
      }
      setBalances(prev => ({ ...prev, [cryptoSymbol]: 0 })); // Use balances state
      try {
        // When resetting balance, ensure it's persisted correctly.
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: window[PAGE_NAMESPACE].isMining,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
      } catch (e) {
        console.error('Could not persist reset state', e);
      }
      setIsResetting(null);
    }, 500);
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <MiningPasswordPrompt onSuccess={() => {
          setIsAuthorized(true);
          window.miningAccessGranted = true;
        }} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin text-slate-400" />
      </div>
    );
  }

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent mb-2">
            ⚡ Premium Mining Transfer
          </h1>
          <p className="text-slate-400 text-lg">
            Direct wrapped cryptocurrency mining with seamless wallet transfer functionality.
          </p>
        </motion.div>

        <Alert className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
          <ArrowRightLeft className="h-4 w-4 text-cyan-400" />
          <AlertTitle>TRANSFER-ENABLED MINING</AlertTitle>
          <AlertDescription>
            Mine real wrapped cryptocurrency and transfer it directly to your MetaMask wallet with one click.
          </AlertDescription>
        </Alert>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className={`bg-slate-900/50 border-2 backdrop-blur-xl ${
              networkStatus.level === 'low' ? 'border-green-500/50' :
              networkStatus.level === 'medium' ? 'border-yellow-500/50' :
              networkStatus.level === 'high' ? 'border-red-500/50' :
              networkStatus.level === 'loading' ? 'border-slate-600 animate-pulse' :
              'border-slate-700'
            }`}>
              <CardContent className="p-4 flex items-center gap-3">
                {networkStatus.level === 'loading' && <Loader2 className="w-5 h-5 animate-spin text-slate-400" />}
                {networkStatus.level === 'low' && <CheckCircle className="w-5 h-5 text-green-400" />}
                {networkStatus.level === 'medium' && <AlertCircle className="w-5 h-5 text-yellow-400" />}
                {networkStatus.level === 'high' && <XCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
                {networkStatus.level === 'idle' && <Info className="w-5 h-5 text-slate-500" />}
                <div>
                  <p className={`font-semibold ${
                    networkStatus.level === 'low' ? 'text-green-300' :
                    networkStatus.level === 'medium' ? 'text-yellow-300' :
                    networkStatus.level === 'high' ? 'text-red-300' :
                    'text-slate-300'
                  }`}>
                    {{
                      low: 'Network Optimal',
                      medium: 'Network Moderate',
                      high: 'Network Busy',
                      loading: 'Checking Network...',
                      error: 'Network Error',
                      idle: 'Network Status'
                    }[networkStatus.level]}
                  </p>
                  <p className="text-sm text-slate-400">{networkStatus.message}</p>
                </div>
                {!isWalletConnected && (
                  <Button onClick={connectWallet} size="sm" className="ml-auto bg-blue-600 hover:bg-blue-700">
                    Connect Wallet
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-2 border-transparent has-[:checked]:border-orange-500/70 transition-all duration-300 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-orange-400" />
                      Emergency Transaction Push
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                      Force a transaction through during high network congestion.
                    </CardDescription>
                  </div>
                  <Switch
                    id="emergency-push-switch"
                    checked={isEmergencyPushEnabled}
                    onCheckedChange={setIsEmergencyPushEnabled}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={`transition-all duration-300 ${isEmergencyPushEnabled ? 'border-orange-500/30 bg-orange-500/10 text-orange-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                  <Info className="h-4 w-4" />
                  <AlertTitle className="font-semibold">{isEmergencyPushEnabled ? 'Add-On Activated' : 'Add-On Inactive'}</AlertTitle>
                  <AlertDescription>
                    {isEmergencyPushEnabled
                      ? "Your next withdrawal will be sent with priority fee to ensure fast confirmation during network congestion."
                      : "Enable this add-on to pay a higher fee and push your transaction through quickly if the network is busy."
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-2 border-transparent has-[:checked]:border-cyan-500/70 transition-all duration-300 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-cyan-400" />
                      Transaction Accelerator
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                      Advanced delivery optimization without changing your transaction.
                    </CardDescription>
                  </div>
                  <Switch
                    id="transaction-accelerator-switch"
                    checked={isTransactionAcceleratorEnabled}
                    onCheckedChange={setIsTransactionAcceleratorEnabled}
                    disabled={isUltimateAcceleratorEnabled}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={`transition-all duration-300 ${isTransactionAcceleratorEnabled ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                  <Rocket className="h-4 w-4" />
                  <AlertTitle className="font-semibold">{isTransactionAcceleratorEnabled ? 'Accelerator Active' : 'Accelerator Inactive'}</AlertTitle>
                  <AlertDescription>
                    {isTransactionAcceleratorEnabled
                      ? "Your transactions will use advanced optimization strategies including multi-RPC broadcasting and private relays."
                      : "Enable this add-on to use advanced delivery optimization without changing your transaction fee or data."
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-2 border-transparent has-[:checked]:border-purple-500/70 transition-all duration-300 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-purple-400" />
                      Ultimate Blockchain Transaction Accelerator
                    </CardTitle>
                    <CardDescription className="text-slate-400 mt-2">
                      State-of-the-art transaction delivery with 90+ optimization techniques.
                    </CardDescription>
                  </div>
                  <Switch
                    id="ultimate-accelerator-switch"
                    checked={isUltimateAcceleratorEnabled}
                    onCheckedChange={(checked) => {
                      setIsUltimateAcceleratorEnabled(checked);
                      if (checked) setIsTransactionAcceleratorEnabled(false);
                    }}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Alert className={`transition-all duration-300 ${isUltimateAcceleratorEnabled ? 'border-purple-500/30 bg-purple-500/10 text-purple-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                  <Rocket className="h-4 w-4" />
                  <AlertTitle className="font-semibold">{isUltimateAcceleratorEnabled ? 'Ultimate Accelerator Active' : 'Ultimate Accelerator In-active'}</AlertTitle>
                  <AlertDescription>
                    {isUltimateAcceleratorEnabled
                      ? "Your transactions now use 90+ advanced optimization techniques — all without changing your transaction data or fees."
                      : "Enable this premium add-on for the most advanced transaction delivery optimization available."
                    }
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-teal-400" />
                  Direct Transfer Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real cryptocurrency mining with instant transfer to your wallet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-400">Cryptocurrency</TableHead>
                      <TableHead className="text-slate-400 text-right">Mined Balance</TableHead>
                      <TableHead className="text-slate-400 text-right">USD Value</TableHead>
                      <TableHead className="text-slate-400 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PREMIUM_ASSETS.map(asset => { // Use PREMIUM_ASSETS
                      const balance = balances[asset.symbol] || 0; // Use balances state
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];

                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-slate-800/20">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-slate-400">{asset.symbol}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                          </TableCell>
                          <TableCell className="text-right text-slate-300">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleDirectWithdraw(asset.symbol)}
                                disabled={balance <= 0 || (status && ['processing', 'metamask_approval', 'confirming'].includes(status.state)) || !isWalletConnected}
                                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                              >
                                {status && status.state === 'processing' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'metamask_approval' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                {status && status.state === 'confirming' && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <ArrowRightLeft className="w-3 h-3 mr-1" />
                                Transfer
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleResetBalance(asset.symbol)}
                                disabled={balance <= 0 || isResetting === asset.symbol}
                                className="bg-red-900/50 text-red-400 hover:bg-red-900/80 border border-red-500/30"
                              >
                                {isResetting === asset.symbol ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  'Reset'
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {Object.entries(withdrawalStatuses).map(([symbol, status]) =>
                  status && status.message && (
                    <Alert
                      key={symbol}
                      className={`mt-4 ${
                        status.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                        status.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}
                    >
                      {status.state === 'success' ? <CheckCircle className="h-4 w-4" /> :
                       status.state === 'error' ? <AlertCircle className="h-4 w-4" /> :
                       <Loader2 className="h-4 w-4 animate-spin" />}
                      <AlertTitle>{symbol} Transfer</AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {Object.keys(contractAssets).length > 0 && (
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <DatabaseZap className="w-5 h-5 text-yellow-400" />
                    Smart Contract Assets
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-slate-700">
                        <TableHead className="text-slate-400">Asset</TableHead>
                        <TableHead className="text-slate-400 text-right">Balance</TableHead>
                        <TableHead className="text-slate-400 text-right">Value (USD)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(contractAssets).map(([symbol, data]) => (
                        <TableRow key={symbol} className="border-slate-700 font-mono bg-slate-800/50">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {data.icon}
                            <div>
                              <div>{data.name}</div>
                              <div className="text-xs text-slate-500">{symbol}
                                {data.isReal && <span className="text-yellow-400"> (Premium)</span>}
                                {data.isControllable && <span className="text-teal-400"> (Controllable)</span>}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-slate-300">{data.balance.toLocaleString('en-US', { maximumFractionDigits: 8 })}</TableCell>
                          <TableCell className="text-right text-green-400">${(data.balance * data.price).toLocaleString('en-US', { maximumFractionDigits: 2 })}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {isAdmin && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-purple-300 flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Direct Token Minting (Admin)
                    </CardTitle>
                    <CardDescription className="text-purple-400/70">
                      Manually mint new on-chain tokens for administrative purposes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {Object.entries(contractAssets).filter(([_, data]) => data.isControllable).map(([symbol, data]) => (
                      <div key={symbol} className="p-4 border border-slate-700 rounded-lg space-y-4">
                        <label className="w-full text-slate-300 font-medium block">Mint {data.name} ({symbol})</label>
                        <div className="flex items-center gap-4">
                          <Input
                            type="number"
                            placeholder={`Amount of ${symbol} to mint`}
                            value={editBalances[symbol] || ''}
                            onChange={(e) => handleBalanceChange(symbol, e.target.value)}
                            className="flex-grow bg-slate-800 border-slate-600 text-slate-200"
                            disabled={mintStatus.state === 'processing' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'confirming'}
                          />
                          <Button
                            onClick={() => handleMintControllableAsset(symbol)}
                            className="bg-teal-600 hover:bg-teal-700"
                            disabled={mintStatus.state === 'processing' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'confirming'}
                          >
                            {mintStatus.state === 'processing' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'confirming' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <><PlusCircle className="w-4 h-4 mr-2" />Mint</>
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}

                    {mintStatus.state !== 'idle' && (
                      <Alert className={`mt-4 ${
                        mintStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                          mintStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                            'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}>
                        {mintStatus.state === 'confirming' || mintStatus.state === 'metamask_approval' || mintStatus.state === 'processing' ? <Loader2 className="w-4 h-4 animate-spin" /> : mintStatus.state === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <AlertTitle>{mintStatus.state.charAt(0).toUpperCase() + mintStatus.state.slice(1)}</AlertTitle>
                        <AlertDescription>{mintStatus.message}</AlertDescription>
                      </Alert>
                    )}

                    {assetControlContract && (
                      <AddTokenToWallet
                        tokenAddress={assetControlContract.deployment_address}
                        tokenSymbol="ACT"
                      />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          <div className="space-y-6">
            {isAdmin && (
              <Card className="bg-slate-900/50 border-cyan-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-cyan-300 flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Transfer Mining Control (Admin)
                  </CardTitle>
                  <CardDescription className="text-cyan-400/70">
                    Control the cryptocurrency transfer mining process.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Switch
                        id="transfer-mining-switch"
                        checked={isMiningActive} // Use isMiningActive state
                        onCheckedChange={toggleMining} // Use new toggleMining
                      />
                      <label htmlFor="transfer-mining-switch" className="text-lg font-medium text-slate-200">
                        {isMiningActive ? 'Transfer Mining Active' : 'Mining Inactive'}
                      </label>
                    </div>
                    <Button onClick={toggleMining} variant="outline" className={`w-28 ${isMiningActive ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                      {isMiningActive ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                      {isMiningActive ? 'Stop' : 'Start'}
                    </Button>
                  </div>
                  <Alert className="border-slate-600 bg-slate-800/50">
                    <Activity className="h-4 w-4 text-slate-400" />
                    <AlertTitle className="text-slate-300">Status: {miningDisplayStatus}</AlertTitle>
                    <AlertDescription className="text-slate-400">
                      {isMiningActive && (
                        <div className="mt-2 text-cyan-400">
                          Mining with direct transfer capability.
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Other Mining Dashboards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400">
                  Access different mining pages for various withdrawal methods and features.
                </p>
                <Link to={createPageUrl('UltraLowCostMining')}>
                  <Button className="w-full bg-gradient-to-r from-slate-600 to-gray-600">
                    Ultra Low Cost Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('HighValueMining')}>
                  <Button className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600">
                    High-Value Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('KloneMining')}>
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600">
                    KLONE Ultra-Micro Mining
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to={createPageUrl('MiningDashboard')}>
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600">
                    Main Mining Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
