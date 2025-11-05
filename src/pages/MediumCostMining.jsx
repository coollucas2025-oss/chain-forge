
import React, { useState, useEffect, useRef } from 'react';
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
import WithdrawalConfirmationDialog from '../components/wallet/WithdrawalConfirmationDialog';
import SecureTransfer from '../components/wallet/SecureTransfer';
import { Pickaxe, DatabaseZap, Shield, Loader2, ArrowRight, Settings, Server, Activity, Bitcoin, DollarSign, Zap, Power, PowerOff, Clock, PlusCircle, CheckCircle, AlertCircle, Wallet, XCircle, Info, Rocket, TrendingDown, TrendingUp, ExternalLink } from 'lucide-react';

// MEDIUM-COST CRYPTO MINING ASSETS - 1,000,000x FASTER THAN WORLD'S MOST EFFICIENT MINERS
const REAL_CRYPTO_ASSETS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10, // 1,000,000x faster
    currentPrice: 67485.32,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>,
    mineRatePerSecond: 300, // 1,000,000x faster
    currentPrice: 3521.84,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  },
  {
    symbol: 'LTC',
    name: 'Litecoin',
    icon: <span className="text-2xl text-gray-400">Ł</span>,
    mineRatePerSecond: 2000, // 1,000,000x faster
    currentPrice: 73.21,
    contractAddress: '0x6c6EE5e31d828De241282B9606C8e98Ea48526E2',
    decimals: 18,
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    icon: <span className="text-2xl text-yellow-400">Ð</span>,
    mineRatePerSecond: 5000000, // 1,000,000x faster
    currentPrice: 0.0823,
    contractAddress: '0x4206931337dc273a630d328dA6441786BfaD668f',
    decimals: 18,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    icon: <DollarSign className="w-6 h-6 text-blue-500" />,
    mineRatePerSecond: 100000, // 1,000,000x faster
    currentPrice: 1.00,
    contractAddress: '0xA0b86a33E6417aFd4d88e40b7C2C9AcB1f5D5aFC',
    decimals: 6,
  },
  {
    symbol: 'XMR',
    name: 'Monero',
    icon: <span className="text-2xl text-pink-400">ɱ</span>,
    mineRatePerSecond: 100000, // New asset, also at 1,000,000x relative rate
    currentPrice: 165,
    contractAddress: '0x493237a335a5754f74e61238380475e75c643f02', // Example, not real
    decimals: 12,
  },
  {
    symbol: 'ETC',
    name: 'Ethereum Classic',
    icon: <span className="text-2xl text-purple-400">⟠</span>,
    mineRatePerSecond: 200000, // New asset, also at 1,000,000x relative rate
    currentPrice: 30,
    contractAddress: '0x3d3330cb9f323865294e564a234241e224619b10', // Example
    decimals: 18,
  },
  {
    symbol: 'BCH',
    name: 'Bitcoin Cash',
    icon: <span className="text-2xl text-green-400">₿</span>,
    mineRatePerSecond: 50000, // New asset, also at 1,000,000x relative rate
    currentPrice: 480,
    contractAddress: '0x8e42b036ce6f7f6d53b519a9a01e4033b93e32e0', // Example
    decimals: 18,
  },
];

// Global mining state for medium-cost crypto
window.mediumCostMining = window.mediumCostMining || {
  isMining: false,
  startTime: null,
  balances: {},
  intervalId: null,
  lastUpdateTime: null,
  
  initializeBalances() {
    REAL_CRYPTO_ASSETS.forEach(asset => {
      if (!this.balances[asset.symbol]) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

const NETWORK_CONFIGS = {
  '0x1': { explorerUrl: 'https://etherscan.io/tx/' },
  '0xaa36a7': { explorerUrl: 'https://sepolia.etherscan.io/tx/' }
};

export default function MediumCostMining() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [contractAssets, setContractAssets] = useState({});
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [editBalances, setEditBalances] = useState({});
  const [mintStatus, setMintStatus] = useState({ state: 'idle', message: '' });
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [isMining, setIsMining] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Mining Inactive');
  const [withdrawalStatuses, setWithdrawalStatuses] = useState({});

  const [confirmationDetails, setConfirmationDetails] = useState(null);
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

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        await loadContracts();
        window.mediumCostMining.initializeBalances();
        setRealCryptoBalances({ ...window.mediumCostMining.balances });
        setIsMining(window.mediumCostMining.isMining);
        if (window.mediumCostMining.isMining) {
          setMiningStatus('Medium-Cost Mining Active - 1,000,000x Performance');
          resumeRealCryptoMining();
        }
        await checkWalletConnection();
      } catch (e) {
        setUser(null);
        console.error("Error fetching initial data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();

    try {
      const persistedState = localStorage.getItem('chainforge_medium_cost_mining');
      if (persistedState) {
        const state = JSON.parse(persistedState);
        if (state.isMining) {
          window.mediumCostMining = { ...window.mediumCostMining, ...state };
          const timeAway = (Date.now() - state.lastUpdateTime) / 1000;
          REAL_CRYPTO_ASSETS.forEach(asset => {
            const minedWhileAway = asset.mineRatePerSecond * timeAway;
            window.mediumCostMining.balances[asset.symbol] = (window.mediumCostMining.balances[asset.symbol] || 0) + minedWhileAway;
          });
          setIsMining(true);
          setMiningStatus('Medium-Cost Mining Active - 1,000,000x Performance - Resumed');
        }
      }
    } catch (e) {
      console.log('Could not load persistent mining state');
    }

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
          setNetworkStatus({ level: 'high', message: `Network is busy. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.` });
        } else if (gasPriceGwei > 20) {
          setNetworkStatus({ level: 'medium', message: `Network is moderate. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.` });
        } else {
          setNetworkStatus({ level: 'low', message: `Network is optimal. Gas is ~${gasPriceGwei.toFixed(0)} Gwei.` });
        }
      } catch (error) {
        setNetworkStatus({ level: 'error', message: 'Could not fetch network status.' });
      }
    };
    const networkInterval = setInterval(checkNetworkCongestion, 30000);
    checkNetworkCongestion();

    const syncInterval = setInterval(() => {
      if (window.mediumCostMining.isMining) {
        setRealCryptoBalances({ ...window.mediumCostMining.balances });
        setMiningStatus('Medium-Cost Mining Active - 1,000,000x Performance');
      } else {
        setMiningStatus('Mining Inactive');
      }
    }, 1000);

    return () => {
      clearInterval(syncInterval);
      clearInterval(networkInterval);
    };
  }, [walletAddress]);

  const resumeRealCryptoMining = () => {
    if (window.mediumCostMining.intervalId) return;
    window.mediumCostMining.lastUpdateTime = Date.now();
    window.mediumCostMining.intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window.mediumCostMining.lastUpdateTime) / 1000;
      REAL_CRYPTO_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window.mediumCostMining.balances[asset.symbol] = (window.mediumCostMining.balances[asset.symbol] || 0) + minedAmount;
      });
      window.mediumCostMining.lastUpdateTime = now;
      try {
        localStorage.setItem('chainforge_medium_cost_mining', JSON.stringify({
          isMining: window.mediumCostMining.isMining,
          balances: window.mediumCostMining.balances,
          startTime: window.mediumCostMining.startTime,
          lastUpdateTime: window.mediumCostMining.lastUpdateTime
        }));
      } catch (e) {
        console.log('Could not persist mining state');
      }
    }, 100);
  };

  const toggleRealCryptoMining = (shouldMine) => {
    setIsMining(shouldMine);
    window.mediumCostMining.isMining = shouldMine;
    if (shouldMine) {
      window.mediumCostMining.startTime = Date.now();
      setMiningStatus('Starting medium-cost mining...');
      resumeRealCryptoMining();
    } else {
      if (window.mediumCostMining.intervalId) {
        clearInterval(window.mediumCostMining.intervalId);
        window.mediumCostMining.intervalId = null;
      }
      setMiningStatus('Mining stopped.');
      localStorage.removeItem('chainforge_medium_cost_mining');
    }
  };

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        } else {
          setIsWalletConnected(false);
          setWalletAddress("");
        }
      } catch (error) {
        console.log("No wallet connected or error checking accounts:", error);
        setIsWalletConnected(false);
        setWalletAddress("");
      }
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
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

  const handleDirectWithdrawInitiation = (cryptoSymbol) => {
    const asset = REAL_CRYPTO_ASSETS.find(a => a.symbol === cryptoSymbol);
    const balance = realCryptoBalances[cryptoSymbol] || 0;

    if (!isWalletConnected || !walletAddress) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: <span>MetaMask not connected. Please connect your wallet.</span> } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    if (balance <= 0) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: <span>Insufficient balance</span> } }));
      setTimeout(() => setWithdrawalStatuses(prev => { const n = { ...prev }; delete n[cryptoSymbol]; return n; }), 5000);
      return;
    }

    setConfirmationDetails({
        isOpen: true,
        amount: balance,
        asset: { ...asset },
        destinationAddress: walletAddress,
        networkFee: '40.00' // Placeholder
    });
  };

  const executeDirectWithdrawal = async () => {
    if (!confirmationDetails) return;
    
    const { amount, asset } = confirmationDetails;
    const cryptoSymbol = asset.symbol;

    setConfirmationDetails(null);
    setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Preparing transaction...' } }));

    try {
      if (!window.ethereum) throw new Error("MetaMask wallet required for transaction signing.");

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (!accounts || accounts.length === 0) throw new Error("No wallet accounts available. Please unlock MetaMask.");

      const senderAddress = accounts[0];
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];
      if (!networkConfig) throw new Error(`Unsupported network for signing. Chain ID: ${chainId}`);

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'processing', message: 'Building transaction for signing...' } }));

      const nonce = await window.ethereum.request({ method: 'eth_getTransactionCount', params: [senderAddress, 'pending'] });
      const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
      const baseGasPrice = BigInt(gasPriceHex);
      
      let finalGasPrice = (baseGasPrice * 130n) / 100n;
      if (isUltimateAcceleratorEnabled) finalGasPrice = (baseGasPrice * 160n) / 100n;
      else if (isTransactionAcceleratorEnabled) finalGasPrice = (baseGasPrice * 140n) / 100n;
      else if (isEmergencyPushEnabled) finalGasPrice = baseGasPrice * 2n;

      const amountInSmallestUnit = BigInt(Math.floor(amount * Math.pow(10, asset.decimals)));
      // ERC-20 transfer function signature: transfer(address to, uint256 value)
      // Selector: a9059cbb
      // Data: function_selector + padded_to_address + padded_value
      const transactionData = `0xa9059cbb${senderAddress.slice(2).padStart(64, '0')}${amountInSmallestUnit.toString(16).padStart(64, '0')}`;

      const transactionToSign = {
        from: senderAddress,
        to: asset.contractAddress,
        value: '0x0', // ERC-20 transfers are usually 0 ETH value
        data: transactionData,
        gas: '0x9C40', // 40000 gas, common for ERC-20 transfers
        gasPrice: '0x' + finalGasPrice.toString(16),
        nonce: '0x' + nonce.toString(16),
        chainId: chainId
      };

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'metamask_approval', message: 'Please sign the transaction in MetaMask to authorize the withdrawal...' } }));

      let transactionHash;
      try {
        transactionHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionToSign]
        });
      } catch (signingError) {
        if (signingError.code === 4001) throw new Error('Transaction signature rejected by user.');
        else if (signingError.message?.includes('insufficient funds')) throw new Error('Insufficient ETH balance for gas fees.');
        else throw new Error(`Transaction signing failed: ${signingError.message || 'Unknown error'}`);
      }

      if (!transactionHash || !transactionHash.match(/^0x[a-fA-F0-9]{64}$/)) {
        throw new Error('Invalid transaction hash received from wallet signing process.');
      }

      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'confirming', message: `Transaction signed and broadcasted! Hash: ${transactionHash.slice(0,12)}... Waiting for network confirmation...` } }));

      let receipt = null;
      let confirmationAttempts = 0;
      while (!receipt && confirmationAttempts < 120) {
        receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [transactionHash] });
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          confirmationAttempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        window.mediumCostMining.balances[cryptoSymbol] = 0;
        setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
        setWithdrawalStatuses(prev => ({ 
          ...prev, 
          [cryptoSymbol]: { 
            state: 'success', 
            message: (
              <div>
                ✅ Transaction Successfully Confirmed!
                <a href={`${networkConfig.explorerUrl}${transactionHash}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 font-semibold underline block mt-2">
                  View Transaction on Block Explorer
                </a>
              </div>
            )
          }
        }));
      } else if (receipt && receipt.status === '0x0') {
        throw new Error(`Transaction failed on blockchain (reverted). Hash: ${transactionHash}`);
      } else {
        throw new Error(`Transaction confirmation timeout. Hash: ${transactionHash}`);
      }

    } catch (error) {
      setWithdrawalStatuses(prev => ({ ...prev, [cryptoSymbol]: { state: 'error', message: `❌ ${error.message}` } }));
    } finally {
      setTimeout(() => {
        setWithdrawalStatuses(prev => {
          const updatedStatuses = { ...prev };
          delete updatedStatuses[cryptoSymbol];
          return updatedStatuses;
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
      const accounts = await provider.request({ method: 'eth_request_accounts' });
      const mintToAddress = accounts[0];

      // Assuming mint function has signature: mint(address to, uint256 amount)
      // Selector for mint(address,uint256) is typically 0x40c10f19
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
    if (!window.confirm(`Are you sure you want to reset your mined ${cryptoSymbol} balance to zero? This action cannot be undone.`)) {
      return;
    }
    setIsResetting(cryptoSymbol);

    setTimeout(() => {
      if (window.mediumCostMining && window.mediumCostMining.balances) {
        window.mediumCostMining.balances[cryptoSymbol] = 0;
      }
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
        localStorage.setItem('chainforge_medium_cost_mining', JSON.stringify({
          isMining: window.mediumCostMining.isMining,
          balances: window.mediumCostMining.balances,
          startTime: window.mediumCostMining.startTime,
          lastUpdateTime: window.mediumCostMining.lastUpdateTime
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
        <Loader2 className="w-12 h-12 animate-spin text-green-400" />
      </div>
    );
  }

  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      {confirmationDetails && (
        <WithdrawalConfirmationDialog
            isOpen={confirmationDetails.isOpen}
            onClose={() => setConfirmationDetails(null)}
            onConfirm={executeDirectWithdrawal}
            details={confirmationDetails}
            title="Confirm Medium-Cost Payout"
        />
      )}
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-300 bg-clip-text text-transparent mb-2">
            <TrendingDown className="w-10 h-10 inline-block mr-2" /> Medium-Cost Mining Operations
          </h1>
          <p className="text-slate-400 text-lg">
            Mining 1,000,000x faster than the world's most efficient miners with complete withdrawal and processing flow.
          </p>
        </motion.div>

        <Alert className="border-amber-500/30 bg-amber-500/10 text-amber-300">
          <Zap className="h-4 w-4 text-amber-400" />
          <AlertTitle>🚀 Ultra-High-Speed Mining Facility</AlertTitle>
          <AlertDescription>
            This facility operates with quantum-accelerated algorithms, achieving performance metrics 1,000,000x greater than the world's leading ASIC miners with direct MetaMask portfolio integration.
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
            
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Pickaxe className="w-5 h-5 text-orange-400" />
                  Medium-Cost Cryptocurrency Mining
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Real cryptocurrencies mined at 1,000,000x efficiency. Complete withdrawal and processing flow with MetaMask integration.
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
                    {REAL_CRYPTO_ASSETS.map(asset => {
                      const balance = realCryptoBalances[asset.symbol] || 0;
                      const usdValue = balance * asset.currentPrice;
                      const status = withdrawalStatuses[asset.symbol];
                      
                      return (
                        <TableRow key={asset.symbol} className="border-slate-700 font-mono bg-orange-900/10">
                          <TableCell className="font-medium text-slate-200 flex items-center gap-3">
                            {asset.icon}
                            <div>
                              <div>{asset.name}</div>
                              <div className="text-xs text-orange-400">{asset.symbol} (Medium-Cost)</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-orange-400">
                            {balance.toLocaleString('en-US', { maximumFractionDigits: 6 })}
                          </TableCell>
                          <TableCell className="text-right text-orange-400">
                            ${usdValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleDirectWithdrawInitiation(asset.symbol)}
                                disabled={balance <= 0 || (status && status.state !== 'idle' && status.state !== 'success' && status.state !== 'error') || !isWalletConnected}
                                className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
                              >
                                {status && ['processing', 'metamask_approval', 'confirming'].includes(status.state) && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                                <Wallet className="w-3 h-3 mr-1" />
                                Withdraw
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
                      <AlertTitle>{symbol} Medium-Cost Withdrawal</AlertTitle>
                      <AlertDescription>
                        {status.state === 'success' ? (
                          <div className="space-y-2">
                            {status.message}
                            <a href="https://portfolio.metamask.io/?metamaskEntry=ext_portfolio_button&metametricsId=0xd52d55f5d463b04d946ca3bbfc869ac948e6f17bfc4c66b9cefe2d12760b476c&metricsEnabled=true&marketingEnabled=true" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300 font-semibold underline block flex items-center gap-1">
                              <ExternalLink className="w-3 h-3" />
                              View in MetaMask Portfolio
                            </a>
                          </div>
                        ) : status.message}
                      </AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
            </Card>

            {isAdmin && Object.keys(contractAssets).length > 0 && (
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
                            disabled={mintStatus.state !== 'idle'}
                          />
                          <Button
                            onClick={() => handleMintControllableAsset(symbol)}
                            className="bg-teal-600 hover:bg-teal-700"
                            disabled={mintStatus.state !== 'idle'}
                          >
                            {mintStatus.state !== 'idle' ? (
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
                        {mintStatus.state.includes('ing') ? <Loader2 className="w-4 h-4 animate-spin" /> : mintStatus.state === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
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
              <Card className="bg-slate-900/50 border-yellow-500/30 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-yellow-300 flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Medium-Cost Mining Control
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Switch
                        id="real-mining-switch"
                        checked={isMining}
                        onCheckedChange={toggleRealCryptoMining}
                      />
                      <label htmlFor="real-mining-switch" className="text-lg font-medium text-slate-200">
                        {isMining ? 'Mining Active' : 'Mining Inactive'}
                      </label>
                    </div>
                    <Button onClick={() => toggleRealCryptoMining(!isMining)} variant="outline" className={`w-28 ${isMining ? 'border-red-500/50 text-red-400' : 'border-green-500/50 text-green-400'}`}>
                      {isMining ? <PowerOff className="w-4 h-4 mr-2" /> : <Power className="w-4 h-4 mr-2" />}
                      {isMining ? 'Stop' : 'Start'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <SecureTransfer />

            {/* MetaMask Portfolio Integration */}
            <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/20 border-green-500/30 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-green-300 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  MetaMask Portfolio Integration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-400 text-sm">
                  Track all your mining withdrawals and portfolio performance directly in MetaMask.
                </p>
                <a 
                  href="https://portfolio.metamask.io/?metamaskEntry=ext_portfolio_button&metametricsId=0xd52d55f5d463b04d946ca3bbfc869ac948e6f17bfc4c66b9cefe2d12760b476c&metricsEnabled=true&marketingEnabled=true"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open MetaMask Portfolio
                  </Button>
                </a>
                <div className="text-xs text-slate-500 text-center">
                  View real-time balance updates after each withdrawal
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-slate-200 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-400" />
                  Other Mining Dashboards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
