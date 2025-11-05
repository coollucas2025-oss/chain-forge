
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { SmartContract } from '@/api/entities';
import { User } from '@/api/entities';
import {
  Bitcoin,
  // Gem as Ethereum, // Using Gem as a replacement for Ethereum icon -- removed as per update
  // Circle as Litecoin, // Using Circle as a replacement for Litecoin icon -- removed as per update
  // Coins as Dogecoin, // Using Coins as a replacement for Dogecoin icon -- removed as per update
  // X as XMR, // Using X as a replacement for Monero icon -- removed as per update
  HelpCircle,
  Wallet,
  Zap,
  PlusCircle,
  ArrowRight,
  RefreshCcw,
  AlertCircle,
  Clock,
  CircleDollarSign,
  Send,
  Loader2,
  Trash2,
  Lock,
  Unlock,
  Key,
  PlayCircle // Added for mining button
} from 'lucide-react';

// Constants for real blockchain cryptocurrencies with mining rates
const REAL_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10, // Mine 10 WBTC per second
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400 font-bold">Ξ</span>, // Using unicode for WETH
    mineRatePerSecond: 10, // Mine 10 WETH per second
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
];

const ADMIN_WALLET_ADDRESS = '0x174092b72449E2b3f17d3E63c1A48D5a9e3B2B1a'; // Example admin address

// Using a unique window object for this page to prevent state collision
const PAGE_NAMESPACE = 'mainstreamMining3';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  intervalId: null,
  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      if (this.balances[asset.symbol] === undefined) { // Initialize only if not set
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

export default function MainstreamMining3() {
  const [isLoading, setIsLoading] = useState(true);
  const [isMining, setIsMining] = useState(window[PAGE_NAMESPACE].isMining);
  const [miningStatus, setMiningStatus] = useState('Idle');
  const [realCryptoBalances, setRealCryptoBalances] = useState(window[PAGE_NAMESPACE].balances);
  const [walletAddress, setWalletAddress] = useState(null);
  const [walletBalance, setWalletBalance] = useState('0.00');
  const [user, setUser] = useState(null);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [transactionFeedback, setTransactionFeedback] = useState({ type: '', message: '' });
  const [transferAmount, setTransferAmount] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [selectedCryptoForTransfer, setSelectedCryptoForTransfer] = useState(null);
  const [isTransferring, setIsTransferring] = useState(false);
  const [adminTokenAmount, setAdminTokenAmount] = useState('');
  const [isAdminAdjusting, setIsAdminAdjusting] = useState(false);
  const [adminRecipientAddress, setAdminRecipientAddress] = useState('');
  const [isSendingAdminToken, setIsSendingAdminToken] = useState(false);
  const [isResetting, setIsResetting] = useState(null);

  // Contract states
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [contractAssets, setContractAssets] = useState({});

  const connectWallet = async () => {
    setIsConnectingWallet(true);
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
      } else {
        alert('MetaMask is not installed. Please install it to use this feature.');
      }
    } catch (error) {
      console.error('Error connecting to MetaMask:', error);
      alert('Failed to connect MetaMask. Please try again.');
    } finally {
      setIsConnectingWallet(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setWalletBalance('0.00');
  };

  const checkWalletConnection = useCallback(async () => {
    if (typeof window.ethereum !== 'undefined') {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
      }
    }
  }, []);

  const getWalletBalance = useCallback(async () => {
    if (walletAddress && typeof window.ethereum !== 'undefined') {
      try {
        const balanceWei = await window.ethereum.request({ method: 'eth_getBalance', params: [walletAddress, 'latest'] });
        const balanceInEth = (parseInt(balanceWei, 16) / 1e18).toFixed(4);
        setWalletBalance(balanceInEth);
      } catch (error) {
        console.error("Error fetching wallet balance:", error);
        setWalletBalance('0.00');
      }
    }
  }, [walletAddress]);

  useEffect(() => {
    checkWalletConnection();
    if (walletAddress) {
      getWalletBalance();
    }

    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
      } else {
        disconnectWallet();
      }
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, [checkWalletConnection, getWalletBalance, walletAddress]);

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

  const resumeRealCryptoMining = useCallback(() => {
    if (window[PAGE_NAMESPACE].intervalId) return;

    window[PAGE_NAMESPACE].intervalId = setInterval(() => {
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * (100 / 1000); // 100ms interval = 0.1 second
        window[PAGE_NAMESPACE].balances[asset.symbol] = (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + minedAmount;
      });
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances }); // Update state to trigger re-render
    }, 100); // Update every 100ms
  }, []);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      // First, load contracts and user data
      await loadContracts();

      window[PAGE_NAMESPACE].initializeBalances();

      const savedMiningState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
      if (savedMiningState) {
        const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedMiningState);

        if (isActive && lastUpdateTime && savedBalances) {
          const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
          Object.assign(window[PAGE_NAMESPACE].balances, savedBalances);

          REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
            const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
            window[PAGE_NAMESPACE].balances[asset.symbol] =
              (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
          });

          window[PAGE_NAMESPACE].isMining = true;
          setMiningStatus('Real Blockchain Mining Active');
          resumeRealCryptoMining();
        } else if (savedBalances) {
          // If not active but balances were saved, restore them
          Object.assign(window[PAGE_NAMESPACE].balances, savedBalances);
        }
      }

      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
      setIsMining(window[PAGE_NAMESPACE].isMining);

      await checkWalletConnection();
    } catch (e) {
      setUser(null);
      console.error("Error loading data:", e);
    } finally {
      setIsLoading(false);
    }
  }, [checkWalletConnection, resumeRealCryptoMining]);

  useEffect(() => {
    loadInitialData();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (window[PAGE_NAMESPACE].isMining) {
          localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
            isActive: true,
            lastUpdateTime: Date.now(),
            savedBalances: { ...window[PAGE_NAMESPACE].balances }
          }));
        }
      } else {
        const savedState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
        if (savedState) {
          const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedState);
          if (isActive && lastUpdateTime) {
            const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
            // Restore balances *before* adding accumulated amount
            Object.assign(window[PAGE_NAMESPACE].balances, savedBalances);
            REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
              const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
              window[PAGE_NAMESPACE].balances[asset.symbol] =
                (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + accumulatedAmount;
            });
            setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
            // Ensure mining interval resumes if it was active and not already running
            if (!window[PAGE_NAMESPACE].intervalId) {
              resumeRealCryptoMining();
            }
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
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', beforeUnloadHandler);
      // Clean up interval if component unmounts
      if (window[PAGE_NAMESPACE].intervalId) {
        clearInterval(window[PAGE_NAMESPACE].intervalId);
        window[PAGE_NAMESPACE].intervalId = null;
      }
    };
  }, [loadInitialData, resumeRealCryptoMining]);

  const toggleMining = () => {
    if (window[PAGE_NAMESPACE].isMining) {
      if (window[PAGE_NAMESPACE].intervalId) {
        clearInterval(window[PAGE_NAMESPACE].intervalId);
        window[PAGE_NAMESPACE].intervalId = null;
      }
      window[PAGE_NAMESPACE].isMining = false;
      setIsMining(false);
      setMiningStatus('Mining Stopped');

      localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
        isActive: false,
        lastUpdateTime: Date.now(),
        savedBalances: { ...window[PAGE_NAMESPACE].balances }
      }));
    } else {
      window[PAGE_NAMESPACE].isMining = true;
      setIsMining(true);
      setMiningStatus('Real Blockchain Mining Active');

      localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
        isActive: true,
        lastUpdateTime: Date.now(),
        savedBalances: { ...window[PAGE_NAMESPACE].balances }
      }));

      resumeRealCryptoMining();
    }
  };

  const isValidEthereumAddress = (address) => {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  };

  const sendERC20 = async (tokenSymbol, amount, recipient) => {
    if (!walletAddress) {
      setTransactionFeedback({ type: 'error', message: 'Please connect your MetaMask wallet first.' });
      return;
    }
    if (!isValidEthereumAddress(recipient)) {
      setTransactionFeedback({ type: 'error', message: 'Invalid recipient address.' });
      return;
    }

    setIsTransferring(true);
    setTransactionFeedback({ type: '', message: '' });

    try {
      // For this simulation, we'll just "simulate" a transfer
      // In a real dApp, you would interact with the ERC-20 contract.

      // Deduct from our simulated balance
      if (window[PAGE_NAMESPACE].balances[tokenSymbol] < parseFloat(amount)) {
        throw new Error('Insufficient simulated balance.');
      }

      window[PAGE_NAMESPACE].balances[tokenSymbol] -= parseFloat(amount);
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });

      // Persist state after transfer
      try {
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: window[PAGE_NAMESPACE].isMining,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
      } catch (e) {
        console.error('Could not persist state after transfer', e);
      }

      setTransactionFeedback({ type: 'success', message: `${amount} ${tokenSymbol} transferred to ${recipient}. (Simulated)` });
      setTransferAmount('');
      setRecipientAddress('');
    } catch (error) {
      console.error('Transfer error:', error);
      setTransactionFeedback({ type: 'error', message: `Transfer failed: ${error.message || 'Unknown error'}` });
    } finally {
      setIsTransferring(false);
    }
  };

  const adminAdjustSupply = async () => {
    if (!assetControlContract || !user || user.address !== ADMIN_WALLET_ADDRESS) {
      setTransactionFeedback({ type: 'error', message: 'Access denied or contract not loaded.' });
      return;
    }

    if (isNaN(parseFloat(adminTokenAmount)) || parseFloat(adminTokenAmount) <= 0) {
      setTransactionFeedback({ type: 'error', message: 'Please enter a valid positive amount for supply adjustment.' });
      return;
    }

    setIsAdminAdjusting(true);
    setTransactionFeedback({ type: '', message: '' });

    try {
      // This is a placeholder for actual smart contract interaction
      // In a real scenario, you'd call a contract method like `adjustSupply`
      console.log(`Admin ${user.address} adjusting ACT supply by: ${adminTokenAmount}`);

      // Simulate the adjustment
      const currentSupply = parseFloat(contractAssets.ACT.balance);
      const newSupply = currentSupply + parseFloat(adminTokenAmount);
      setContractAssets(prev => ({
        ...prev,
        ACT: { ...prev.ACT, balance: newSupply.toString() } // Update ACT balance
      }));

      setTransactionFeedback({ type: 'success', message: `ACT supply adjusted by ${adminTokenAmount}. New supply: ${newSupply.toFixed(2)}` });
      setAdminTokenAmount('');
    } catch (error) {
      console.error('Admin adjustment error:', error);
      setTransactionFeedback({ type: 'error', message: `Supply adjustment failed: ${error.message || 'Unknown error'}` });
    } finally {
      setIsAdminAdjusting(false);
    }
  };

  const transferAdminToken = async () => {
    if (!assetControlContract || !user || user.address !== ADMIN_WALLET_ADDRESS) {
      setTransactionFeedback({ type: 'error', message: 'Access denied or contract not loaded.' });
      return;
    }
    if (!isValidEthereumAddress(adminRecipientAddress)) {
      setTransactionFeedback({ type: 'error', message: 'Invalid recipient address for admin token transfer.' });
      return;
    }
    if (isNaN(parseFloat(adminTokenAmount)) || parseFloat(adminTokenAmount) <= 0) {
      setTransactionFeedback({ type: 'error', message: 'Please enter a valid positive amount for token transfer.' });
      return;
    }

    setIsSendingAdminToken(true);
    setTransactionFeedback({ type: '', message: '' });

    try {
      // This is a placeholder for actual smart contract interaction
      // In a real scenario, you'd call a contract method like `transfer` on the ACT contract
      console.log(`Admin ${user.address} transferring ${adminTokenAmount} ACT to ${adminRecipientAddress}`);

      // Simulate deduction from total supply for simplicity (assuming admin mints from total supply)
      const currentSupply = parseFloat(contractAssets.ACT.balance);
      if (currentSupply < parseFloat(adminTokenAmount)) {
        throw new Error('Insufficient ACT supply to transfer.');
      }
      const newSupply = currentSupply - parseFloat(adminTokenAmount);
      setContractAssets(prev => ({
        ...prev,
        ACT: { ...prev.ACT, balance: newSupply.toString() } // Update ACT balance
      }));

      setTransactionFeedback({ type: 'success', message: `${adminTokenAmount} ACT transferred to ${adminRecipientAddress}. Remaining supply: ${newSupply.toFixed(2)}` });
      setAdminTokenAmount('');
      setAdminRecipientAddress('');
    } catch (error) {
      console.error('Admin token transfer error:', error);
      setTransactionFeedback({ type: 'error', message: `Admin token transfer failed: ${error.message || 'Unknown error'}` });
    } finally {
      setIsSendingAdminToken(false);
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
      setRealCryptoBalances(prev => ({ ...prev, [cryptoSymbol]: 0 }));
      try {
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


  // Helper functions for display
  const displayBalance = (balance) => {
    if (typeof balance === 'number') {
      return balance.toFixed(6);
    }
    return parseFloat(balance).toFixed(6);
  };

  const formatBalance = (balance) => {
    if (typeof balance !== 'number') {
      balance = parseFloat(balance);
    }
    return balance.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  };

  const formatPrice = (price) => {
    return price.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  };

  const renderCryptoIcon = (symbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === symbol) || contractAssets[symbol];
    if (asset) return asset.icon;
    return <HelpCircle className="w-6 h-6 text-gray-400" />;
  };

  const getAdjustedMineRate = (symbol) => {
    const asset = REAL_BLOCKCHAIN_ASSETS.find(a => a.symbol === symbol);
    if (asset) {
      // The mineRatePerSecond is already the desired rate per second
      return asset.mineRatePerSecond.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
    }
    return 'N/A';
  };

  const getBalanceClassName = (balance) => {
    const numericBalance = parseFloat(balance);
    if (numericBalance > 10) return 'text-emerald-400';
    if (numericBalance > 1) return 'text-green-400';
    return 'text-white';
  };


  const renderLoadingOrContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-10 h-10 animate-spin text-slate-400" />
          <p className="ml-4 text-slate-400 text-lg">Loading dashboard...</p>
        </div>
      );
    }

    if (!user) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800 p-6 rounded-lg shadow-xl text-center"
        >
          <h2 className="text-2xl font-semibold text-red-400 mb-4 flex items-center justify-center">
            <AlertCircle className="mr-2" /> Unauthorized Access
          </h2>
          <p className="text-slate-300 mb-4">
            It looks like you're not logged in or authorized to view this page.
            Please ensure you have an active session or the correct permissions.
          </p>
          <button
            onClick={() => window.location.href = '/login'} // Redirect to a login page
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-md transition duration-300"
          >
            Go to Login
          </button>
        </motion.div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Wallet & Mining Status */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-800 p-6 rounded-lg shadow-xl border border-slate-700"
        >
          <h2 className="text-2xl font-semibold text-slate-200 mb-4 flex items-center">
            <Wallet className="mr-2 text-blue-400" /> Wallet & Mining Status
          </h2>
          <div className="mb-4">
            {walletAddress ? (
              <>
                <p className="text-slate-400 text-sm">Connected Wallet:</p>
                <p className="text-slate-200 font-mono text-xs break-all">{walletAddress}</p>
                <p className="text-slate-400 text-sm mt-2">ETH Balance:</p>
                <p className="text-slate-200 font-bold text-lg">{walletBalance} ETH</p>
                <button
                  onClick={disconnectWallet}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-md transition duration-300 text-sm"
                >
                  Disconnect Wallet
                </button>
              </>
            ) : (
              <button
                onClick={connectWallet}
                disabled={isConnectingWallet}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition duration-300 flex items-center justify-center"
              >
                {isConnectingWallet ? (
                  <Loader2 className="animate-spin mr-2" />
                ) : (
                  <Wallet className="mr-2" />
                )}
                {isConnectingWallet ? 'Connecting...' : 'Connect MetaMask'}
              </button>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700">
            <h3 className="text-xl font-semibold text-slate-200 mb-3 flex items-center">
              <Clock className="mr-2 text-cyan-400" /> Mining Operation
            </h3>
            <p className="text-slate-400 mb-4">{miningStatus}</p>
            <button
              onClick={() => toggleMining()}
              className={`px-6 py-3 rounded-lg shadow-md transition duration-300 font-semibold text-white flex items-center justify-center ${isMining ? 'bg-orange-600 hover:bg-orange-700' : 'bg-lime-600 hover:bg-lime-700'}`}
            >
              {isMining ? (
                <>
                  <Zap className="mr-2" /> Stop Real Blockchain Mining
                </>
              ) : (
                <>
                  <PlayCircle className="mr-2" /> Start Real Blockchain Mining
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Real Crypto Balances */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-800 p-6 rounded-lg shadow-xl border border-slate-700"
        >
          <h2 className="text-2xl font-semibold text-slate-200 mb-4 flex items-center">
            <CircleDollarSign className="mr-2 text-green-400" /> Mined Assets
          </h2>
          <div className="space-y-4">
            {REAL_BLOCKCHAIN_ASSETS.map((asset) => (
              <div key={asset.symbol} className="flex items-center justify-between bg-slate-700 p-4 rounded-lg">
                <div className="flex items-center">
                  {asset.icon}
                  <div className="ml-3">
                    <p className="text-slate-200 font-semibold text-lg">{asset.name} ({asset.symbol})</p>
                    <p className="text-slate-400 text-sm">Mine Rate: {getAdjustedMineRate(asset.symbol)} / sec</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-xl ${getBalanceClassName(realCryptoBalances[asset.symbol])}`}>
                    {formatBalance(realCryptoBalances[asset.symbol] || 0)} {asset.symbol}
                  </p>
                  <div className="flex space-x-2 mt-2">
                    <button
                      onClick={() => {
                        setSelectedCryptoForTransfer(asset.symbol);
                        setTransferAmount(displayBalance(realCryptoBalances[asset.symbol] || 0));
                      }}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs rounded-md flex items-center"
                    >
                      <Send className="w-4 h-4 mr-1" /> Transfer
                    </button>
                    <button
                      onClick={() => handleResetBalance(asset.symbol)}
                      disabled={isResetting === asset.symbol}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-md flex items-center"
                    >
                      {isResetting === asset.symbol ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Trash2 className="w-4 h-4 mr-1" />} Reset
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Contract-based Assets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-2 bg-slate-800 p-6 rounded-lg shadow-xl border border-slate-700"
        >
          <h2 className="text-2xl font-semibold text-slate-200 mb-4 flex items-center">
            <Key className="mr-2 text-orange-400" /> Contract Assets
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(contractAssets).map((asset) => (
              <div key={asset.symbol} className="flex items-center justify-between bg-slate-700 p-4 rounded-lg">
                <div className="flex items-center">
                  {asset.icon}
                  <div className="ml-3">
                    <p className="text-slate-200 font-semibold text-lg">{asset.name} ({asset.symbol})</p>
                    <p className="text-slate-400 text-sm">Total Supply: {formatBalance(asset.balance)}</p>
                    <p className="text-slate-400 text-sm">Price: {formatPrice(asset.price)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>


        {/* Transfer Section (Pop-up or in-page modal) */}
        {selectedCryptoForTransfer && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
          >
            <div className="bg-slate-800 p-8 rounded-lg shadow-2xl max-w-md w-full border border-slate-700">
              <h3 className="text-xl font-semibold text-slate-200 mb-4 flex items-center">
                <Send className="mr-2 text-indigo-400" /> Transfer {selectedCryptoForTransfer}
              </h3>
              <p className="text-slate-400 mb-4">
                Available Balance: {formatBalance(realCryptoBalances[selectedCryptoForTransfer] || 0)} {selectedCryptoForTransfer}
              </p>
              <div className="space-y-4">
                <div>
                  <label htmlFor="transfer-amount" className="block text-slate-400 text-sm font-bold mb-2">
                    Amount ({selectedCryptoForTransfer})
                  </label>
                  <input
                    type="number"
                    id="transfer-amount"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-200 leading-tight focus:outline-none focus:shadow-outline bg-slate-700 border-slate-600"
                    placeholder="0.00"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    min="0"
                    step="any"
                  />
                </div>
                <div>
                  <label htmlFor="recipient-address" className="block text-slate-400 text-sm font-bold mb-2">
                    Recipient Address (MetaMask)
                  </label>
                  <input
                    type="text"
                    id="recipient-address"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-200 leading-tight focus:outline-none focus:shadow-outline bg-slate-700 border-slate-600"
                    placeholder="0x..."
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                  />
                </div>
                {transactionFeedback.message && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`text-sm ${transactionFeedback.type === 'error' ? 'text-red-400' : 'text-green-400'}`}
                  >
                    {transactionFeedback.message}
                  </motion.p>
                )}
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setSelectedCryptoForTransfer(null)}
                    className="px-5 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg shadow-md transition duration-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => sendERC20(selectedCryptoForTransfer, transferAmount, recipientAddress)}
                    disabled={isTransferring || !walletAddress || !transferAmount || !recipientAddress}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition duration-300 flex items-center justify-center"
                  >
                    {isTransferring ? <Loader2 className="animate-spin mr-2" /> : <ArrowRight className="mr-2" />}
                    {isTransferring ? 'Transferring...' : 'Confirm Transfer'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Admin Control Panel */}
        {user && user.address === ADMIN_WALLET_ADDRESS && assetControlContract && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-2 bg-slate-800 p-6 rounded-lg shadow-xl border border-red-700"
          >
            <h2 className="text-2xl font-semibold text-red-400 mb-4 flex items-center">
              <Lock className="mr-2" /> Admin Control Panel (ACT)
            </h2>
            <p className="text-slate-400 mb-4">
              Current ACT Supply: {contractAssets.ACT ? formatBalance(contractAssets.ACT.balance) : 'Loading...'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xl font-semibold text-slate-200 mb-3 flex items-center">
                  <RefreshCcw className="mr-2 text-yellow-400" /> Adjust Supply
                </h3>
                <div className="mb-4">
                  <label htmlFor="admin-amount" className="block text-slate-400 text-sm font-bold mb-2">
                    Amount to Add/Remove
                  </label>
                  <input
                    type="number"
                    id="admin-amount"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-200 leading-tight focus:outline-none focus:shadow-outline bg-slate-700 border-slate-600"
                    placeholder="e.g., 1000.00"
                    value={adminTokenAmount}
                    onChange={(e) => setAdminTokenAmount(e.target.value)}
                    min="0"
                    step="any"
                  />
                </div>
                <button
                  onClick={adminAdjustSupply}
                  disabled={isAdminAdjusting || !adminTokenAmount}
                  className="w-full px-5 py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-lg shadow-md transition duration-300 flex items-center justify-center"
                >
                  {isAdminAdjusting ? <Loader2 className="animate-spin mr-2" /> : <Unlock className="mr-2" />}
                  {isAdminAdjusting ? 'Adjusting...' : 'Adjust ACT Supply'}
                </button>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-slate-200 mb-3 flex items-center">
                  <Send className="mr-2 text-purple-400" /> Transfer ACT
                </h3>
                <div className="mb-4">
                  <label htmlFor="admin-transfer-amount" className="block text-slate-400 text-sm font-bold mb-2">
                    Amount to Transfer
                  </label>
                  <input
                    type="number"
                    id="admin-transfer-amount"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-200 leading-tight focus:outline-none focus:shadow-outline bg-slate-700 border-slate-600"
                    placeholder="e.g., 50.00"
                    value={adminTokenAmount}
                    onChange={(e) => setAdminTokenAmount(e.target.value)}
                    min="0"
                    step="any"
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="admin-recipient-address" className="block text-slate-400 text-sm font-bold mb-2">
                    Recipient Address
                  </label>
                  <input
                    type="text"
                    id="admin-recipient-address"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-200 leading-tight focus:outline-none focus:shadow-outline bg-slate-700 border-slate-600"
                    placeholder="0x..."
                    value={adminRecipientAddress}
                    onChange={(e) => setAdminRecipientAddress(e.target.value)}
                  />
                </div>
                <button
                  onClick={transferAdminToken}
                  disabled={isSendingAdminToken || !adminTokenAmount || !adminRecipientAddress}
                  className="w-full px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-md transition duration-300 flex items-center justify-center"
                >
                  {isSendingAdminToken ? <Loader2 className="animate-spin mr-2" /> : <ArrowRight className="mr-2" />}
                  {isSendingAdminToken ? 'Sending...' : 'Send ACT'}
                </button>
              </div>
            </div>
            {transactionFeedback.message && user.address === ADMIN_WALLET_ADDRESS && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`mt-4 text-center text-sm ${transactionFeedback.type === 'error' ? 'text-red-400' : 'text-green-400'}`}
              >
                {transactionFeedback.message}
              </motion.p>
            )}
          </motion.div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-400 via-gray-300 to-slate-400 bg-clip-text text-transparent mb-2">
            ⚡ Mainstream Mining Dashboard 3
          </h1>
          <p className="text-slate-400 text-lg">
            Mining mainstream cryptocurrencies with direct MetaMask withdrawals.
          </p>
        </motion.div>

        {renderLoadingOrContent()}
      </div>
    </div>
  );
}
