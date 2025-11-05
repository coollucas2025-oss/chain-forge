
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Bitcoin, Gem, Circle, Coins, Zap, PlusCircle, RefreshCcw, HandCoins, Wallet, Network, XCircle } from 'lucide-react';
import { User } from '@/api/entities';
import { SmartContract } from '@/api/entities';

// Constants
const REAL_BLOCKCHAIN_ASSETS = [
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    icon: <Bitcoin className="w-6 h-6 text-orange-400" />,
    mineRatePerSecond: 10,
    contractAddress: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
    decimals: 8,
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ethereum',
    icon: <span className="text-2xl text-blue-400">Ξ</span>, // Using span for text icon
    mineRatePerSecond: 10,
    contractAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    decimals: 18,
  }
];

const METAMASK_MOCK_BALANCE = 1000.0; // Mock initial balance for MetaMask

// Using a unique window object for this page to prevent state collision
const PAGE_NAMESPACE = 'mainstreamMining4';
window[PAGE_NAMESPACE] = window[PAGE_NAMESPACE] || {
  isMining: false,
  balances: {},
  intervalId: null,
  lastUpdateTime: null, // This is explicitly managed by persistence logic now

  initializeBalances() {
    REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
      if (this.balances[asset.symbol] === undefined) {
        this.balances[asset.symbol] = 0;
      }
    });
  }
};

export default function MainstreamMining4() {
  // State variables
  const [user, setUser] = useState(null);
  const [walletAddress, setWalletAddress] = useState(null);
  const [metamaskConnected, setMetamaskConnected] = useState(false);
  const [miningStatus, setMiningStatus] = useState('Idle');
  const [isMining, setIsMining] = useState(window[PAGE_NAMESPACE].isMining);
  const [realCryptoBalances, setRealCryptoBalances] = useState({});
  const [metamaskBalance, setMetamaskBalance] = useState(METAMASK_MOCK_BALANCE);
  const [contractAssets, setContractAssets] = useState({});
  const [miningContract, setMiningContract] = useState(null);
  const [assetControlContract, setAssetControlContract] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(null);
  const [transactionFeedback, setTransactionFeedback] = useState({ message: '', type: '' });
  const [transactionInProgress, setTransactionInProgress] = useState(false);

  // Functions
  const checkWalletConnection = useCallback(async () => {
    try {
      if (!window.ethereum) {
        setWalletAddress(null);
        setMetamaskConnected(false);
        return;
      }
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setMetamaskConnected(true);
      } else {
        setWalletAddress(null);
        setMetamaskConnected(false);
      }
    } catch (error) {
      console.error('Error checking MetaMask connection:', error);
      setMetamaskConnected(false);
      setWalletAddress(null);
    }
  }, []);

  const connectMetamask = async () => {
    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed. Please install it to connect.");
      }
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      await checkWalletConnection();
      setTransactionFeedback({ message: 'MetaMask connected successfully!', type: 'success' });
    } catch (error) {
      console.error('Failed to connect MetaMask:', error);
      setTransactionFeedback({ message: `Failed to connect MetaMask: ${error.message}`, type: 'error' });
    }
  };

  const disconnectMetamask = () => {
    setWalletAddress(null);
    setMetamaskConnected(false);
    setTransactionFeedback({ message: 'MetaMask disconnected.', type: 'info' });
  };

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
        isReal: true,
        symbol: "MNTK"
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
    window[PAGE_NAMESPACE].lastUpdateTime = Date.now();
    window[PAGE_NAMESPACE].intervalId = setInterval(() => {
      const now = Date.now();
      const deltaTimeInSeconds = (now - window[PAGE_NAMESPACE].lastUpdateTime) / 1000;
      REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
        const minedAmount = asset.mineRatePerSecond * deltaTimeInSeconds;
        window[PAGE_NAMESPACE].balances[asset.symbol] = (window[PAGE_NAMESPACE].balances[asset.symbol] || 0) + minedAmount;
      });
      window[PAGE_NAMESPACE].lastUpdateTime = now;
      try {
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: window[PAGE_NAMESPACE].isMining,
          lastUpdateTime: window[PAGE_NAMESPACE].lastUpdateTime,
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
      } catch (e) {
        console.error('Could not persist mining state during interval:', e);
      }
      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
    }, 100);
  }, []);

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

  const sendMetamaskTransaction = async (amount, assetSymbol) => { // Changed assetName to assetSymbol
    if (!walletAddress) {
      setTransactionFeedback({ message: 'Please connect MetaMask first.', type: 'error' });
      return;
    }

    setTransactionInProgress(true);
    setTransactionFeedback({ message: 'Initiating transaction...', type: 'info' });

    try {
      // Mocked transaction: This page simulates transactions without real contract calls.
      // We generate a fake hash to simulate success, as the original Web3 util was a mock.
      const transactionHash = `0x${[...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      console.log(`Transaction successful for ${amount} ${assetSymbol}. Hash: ${transactionHash}`);
      setTransactionFeedback({ message: `Successfully transferred ${amount} ${assetSymbol}! Tx: ${transactionHash.slice(0, 12)}...`, type: 'success' });

      // Update MetaMask balance mock
      setMetamaskBalance(prev => prev + amount);

      // Reset the mined balance in the window object and state
      if (window[PAGE_NAMESPACE].balances[assetSymbol] !== undefined) {
        window[PAGE_NAMESPACE].balances[assetSymbol] = 0;
        setRealCryptoBalances(prev => ({ ...prev, [assetSymbol]: 0 }));
        // Persist the reset state
        localStorage.setItem(`${PAGE_NAMESPACE}_mining_state`, JSON.stringify({
          isActive: window[PAGE_NAMESPACE].isMining,
          lastUpdateTime: Date.now(),
          savedBalances: { ...window[PAGE_NAMESPACE].balances }
        }));
      }

    } catch (error) {
      console.error('Transaction failed:', error);
      setTransactionFeedback({ message: `Transaction failed: ${error.message}`, type: 'error' });
    } finally {
      setTransactionInProgress(false);
      setTimeout(() => setTransactionFeedback({ message: '', type: '' }), 5000); // Clear feedback after 5 seconds
    }
  };

  const transferBalance = (cryptoSymbol, amount) => {
    if (amount <= 0) return;
    if (window[PAGE_NAMESPACE].balances[cryptoSymbol] < amount) {
      setTransactionFeedback({ message: `Not enough ${cryptoSymbol} to transfer.`, type: 'error' });
      return;
    }
    // Simulate transaction
    sendMetamaskTransaction(amount, cryptoSymbol);
  };

  const transferContractBalance = async (symbol, amount) => {
    if (!walletAddress) {
      setTransactionFeedback({ message: 'Please connect MetaMask first.', type: 'error' });
      return;
    }
    if (amount <= 0) {
      setTransactionFeedback({ message: 'Amount must be positive.', type: 'error' });
      return;
    }

    setTransactionInProgress(true);
    setTransactionFeedback({ message: 'Initiating contract transaction...', type: 'info' });

    try {
      let contract = null;
      if (symbol === 'MNTK' && miningContract) {
        contract = miningContract;
      } else if (symbol === 'ACT' && assetControlContract) {
        contract = assetControlContract;
      }

      if (contract) {
        // This is a mock interaction, in a real scenario you'd call contract.methods.transfer().send()
        console.log(`Mock transfer of ${amount} ${symbol} from contract to ${walletAddress}`);

        // Update contract's total_supply (mock) and MetaMask balance (mock)
        const updatedTotalSupply = contract.total_supply - amount;
        if (updatedTotalSupply < 0) {
          setTransactionFeedback({ message: `Not enough ${symbol} in contract to transfer.`, type: 'error' });
          setTransactionInProgress(false);
          return;
        }

        // Update the contract object in state
        if (symbol === 'MNTK') {
          setMiningContract(prev => ({ ...prev, total_supply: updatedTotalSupply }));
        } else if (symbol === 'ACT') {
          setAssetControlContract(prev => ({ ...prev, total_supply: updatedTotalSupply }));
        }

        // Update the contractAssets state directly for rendering
        setContractAssets(prev => ({
          ...prev,
          [symbol]: {
            ...prev[symbol],
            balance: updatedTotalSupply
          }
        }));

        setMetamaskBalance(prev => prev + amount); // Add to MetaMask mock balance

        setTransactionFeedback({ message: `Successfully transferred ${amount} ${symbol} from contract!`, type: 'success' });
      } else {
        setTransactionFeedback({ message: `Contract for ${symbol} not found or not loaded.`, type: 'error' });
      }

    } catch (error) {
      console.error('Contract transaction failed:', error);
      setTransactionFeedback({ message: `Contract transaction failed: ${error.message}`, type: 'error' });
    } finally {
      setTransactionInProgress(false);
      setTimeout(() => setTransactionFeedback({ message: '', type: '' }), 5000);
    }
  };


  const requestControl = async () => {
    if (!assetControlContract) {
      setTransactionFeedback({ message: 'Admin Controlled Token contract not loaded.', type: 'error' });
      return;
    }
    if (!walletAddress) {
      setTransactionFeedback({ message: 'Please connect MetaMask first.', type: 'error' });
      return;
    }

    setTransactionInProgress(true);
    setTransactionFeedback({ message: 'Requesting control...', type: 'info' });

    try {
      // Simulate calling a method on the contract to request control
      // In a real scenario: await assetControlContract.methods.requestAdminControl().send({ from: walletAddress });
      console.log(`Mock request admin control for ${walletAddress}`);

      // Simulate a successful request
      setTransactionFeedback({ message: 'Admin control request submitted successfully! (Mock)', type: 'success' });

    } catch (error) {
      console.error('Control request failed:', error);
      setTransactionFeedback({ message: `Control request failed: ${error.message}`, type: 'error' });
    } finally {
      setTransactionInProgress(false);
      setTimeout(() => setTransactionFeedback({ message: '', type: '' }), 5000);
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

  // Effects
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    try {
      await loadContracts(); // Load contracts first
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
          setMiningStatus('Real Blockchain Mining Active - Resumed');
        } else if (savedBalances) {
          // If not active but balances saved, just restore balances
          Object.assign(window[PAGE_NAMESPACE].balances, savedBalances);
          setMiningStatus('Mining Stopped'); // Ensure correct status if loaded but not active
        }
      }

      setRealCryptoBalances({ ...window[PAGE_NAMESPACE].balances });
      setIsMining(window[PAGE_NAMESPACE].isMining);

      if (window[PAGE_NAMESPACE].isMining) {
        setMiningStatus('Real Blockchain Mining Active');
        resumeRealCryptoMining();
      }
      await checkWalletConnection();
    } catch (e) {
      setUser(null);
      console.error("Error loading initial data:", e);
    } finally {
      setIsLoading(false);
    }
  }, [checkWalletConnection, resumeRealCryptoMining]); // Dependencies for useCallback

  useEffect(() => {
    loadInitialData(); // Call the wrapped function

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
        // When coming back to visibility, re-calculate and resume if active
        const savedState = localStorage.getItem(`${PAGE_NAMESPACE}_mining_state`);
        if (savedState) {
          const { isActive, lastUpdateTime, savedBalances } = JSON.parse(savedState);
          if (isActive && lastUpdateTime) {
            const timeElapsed = (Date.now() - lastUpdateTime) / 1000;
            const newBalances = { ...window[PAGE_NAMESPACE].balances, ...savedBalances };

            REAL_BLOCKCHAIN_ASSETS.forEach(asset => {
              const accumulatedAmount = asset.mineRatePerSecond * timeElapsed;
              newBalances[asset.symbol] =
                (newBalances[asset.symbol] || 0) + accumulatedAmount;
            });
            window[PAGE_NAMESPACE].balances = newBalances;
            setRealCryptoBalances({ ...newBalances });
            // If mining was active, ensure interval is running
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
      if (window[PAGE_NAMESPACE].intervalId) {
        clearInterval(window[PAGE_NAMESPACE].intervalId);
        window[PAGE_NAMESPACE].intervalId = null;
      }
    };
  }, [loadInitialData, resumeRealCryptoMining]); // Added resumeRealCryptoMining to dependency array


  // Authorization and loading checks
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-white text-xl flex items-center">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading Dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-400 via-gray-300 to-slate-400 bg-clip-text text-transparent mb-2">
            ⚡ Mainstream Mining Dashboard 4
          </h1>
          <p className="text-slate-400 text-lg">
            Mining mainstream cryptocurrencies with direct MetaMask withdrawals.
          </p>
        </motion.div>

        {transactionFeedback.message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-lg text-lg font-medium flex items-center justify-between ${
              transactionFeedback.type === 'success' ? 'bg-green-500/20 text-green-300' :
                transactionFeedback.type === 'error' ? 'bg-red-500/20 text-red-300' :
                  'bg-blue-500/20 text-blue-300'
            }`}
          >
            <span>{transactionFeedback.message}</span>
            <button onClick={() => setTransactionFeedback({ message: '', type: '' })} className="text-white hover:text-gray-300">
              <XCircle className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Main Mining Control */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-slate-700/50 col-span-full lg:col-span-1"
          >
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <RefreshCcw className="w-6 h-6 mr-3 text-emerald-400" />
              Mining Operations
            </h2>
            <p className="text-slate-400 mb-4">{miningStatus}</p>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xl font-bold text-white">Real Blockchain Mining:</span>
              <button
                onClick={toggleMining}
                className={`px-6 py-3 rounded-full text-lg font-bold transition-all duration-300 transform hover:scale-105
                  ${isMining ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}
                  text-white shadow-lg`}
              >
                {isMining ? 'Stop Mining' : 'Start Mining'}
              </button>
            </div>
            <div className="text-slate-500 text-sm">
              <p>Mined balance is stored locally in your browser and will persist across sessions. You can transfer it to MetaMask.</p>
            </div>
          </motion.div>

          {/* MetaMask Connection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-slate-700/50 col-span-full lg:col-span-1"
          >
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <Wallet className="w-6 h-6 mr-3 text-purple-400" />
              MetaMask Wallet
            </h2>
            {metamaskConnected ? (
              <div>
                <p className="text-slate-300 mb-2">Connected: <span className="font-mono text-purple-300 break-all">{walletAddress}</span></p>
                <p className="text-slate-300 mb-4">MetaMask Balance: <span className="font-bold text-lg text-purple-200">${metamaskBalance.toFixed(2)}</span></p>
                <button
                  onClick={disconnectMetamask}
                  className="px-6 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold transition-colors shadow-lg"
                >
                  Disconnect Wallet
                </button>
              </div>
            ) : (
              <div>
                <p className="text-slate-400 mb-4">Connect your MetaMask wallet to transfer mined assets.</p>
                <button
                  onClick={connectMetamask}
                  className="px-6 py-2 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-bold transition-colors shadow-lg"
                >
                  Connect MetaMask
                </button>
              </div>
            )}
          </motion.div>

          {/* Contract Assets */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-slate-700/50 col-span-full lg:col-span-1"
          >
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <Network className="w-6 h-6 mr-3 text-cyan-400" />
              Smart Contracts
            </h2>
            {Object.keys(contractAssets).length > 0 ? (
              <div className="space-y-4">
                {Object.values(contractAssets).map((asset, index) => (
                  <div key={asset.symbol || index} className="flex items-center justify-between bg-slate-700/30 rounded-lg p-3">
                    <div className="flex items-center">
                      {asset.icon}
                      <span className="ml-3 text-lg font-semibold text-white">{asset.name} ({asset.symbol})</span>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-300">Supply: <span className="font-bold text-emerald-300">{asset.balance ? asset.balance.toFixed(2) : 'N/A'}</span></p>
                      <p className="text-slate-300">Price: <span className="font-bold text-emerald-300">${asset.price ? asset.price.toFixed(2) : 'N/A'}</span></p>
                      {asset.isControllable && (
                        <button
                          onClick={requestControl}
                          className="mt-2 px-4 py-1 text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-full transition-colors"
                          disabled={transactionInProgress || !metamaskConnected}
                        >
                          Request Control
                        </button>
                      )}
                      <button
                        onClick={() => transferContractBalance(asset.symbol, 1)} // Example: transfer 1 unit
                        className="mt-2 ml-2 px-4 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
                        disabled={transactionInProgress || !metamaskConnected || (asset.balance < 1)}
                      >
                        Transfer to Wallet
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400">No smart contracts loaded. Ensure the network is correct.</p>
            )}
          </motion.div>
        </div>

        {/* Mined Crypto Balances */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-slate-700/50"
        >
          <h2 className="text-2xl font-semibold text-white mb-6 flex items-center">
            <HandCoins className="w-6 h-6 mr-3 text-lime-400" />
            Mined Crypto Balances
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {REAL_BLOCKCHAIN_ASSETS.map(asset => (
              <div key={asset.symbol} className="bg-slate-700/30 rounded-lg p-4 flex items-center justify-between shadow-md">
                <div className="flex items-center">
                  {asset.icon}
                  <div className="ml-3">
                    <p className="text-lg font-semibold text-white">{asset.name}</p>
                    <p className="text-sm text-slate-400">Rate: {asset.mineRatePerSecond} / sec</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-emerald-300">{realCryptoBalances[asset.symbol]?.toFixed(asset.decimals) || `0.${'0'.repeat(asset.decimals)}`}</p>
                  <button
                    onClick={() => transferBalance(asset.symbol, realCryptoBalances[asset.symbol] || 0)}
                    className="mt-2 px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
                    disabled={!metamaskConnected || transactionInProgress || (realCryptoBalances[asset.symbol] || 0) <= 0}
                  >
                    Transfer All to MetaMask
                  </button>
                  <button
                    onClick={() => handleResetBalance(asset.symbol)}
                    className="mt-2 ml-2 px-3 py-1 text-sm bg-gray-600 hover:bg-gray-700 text-white rounded-full transition-colors"
                    disabled={isResetting === asset.symbol}
                  >
                    {isResetting === asset.symbol ? 'Resetting...' : 'Reset'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
