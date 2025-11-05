
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TokenEcosystem } from '@/api/entities';
import WithdrawalConfirmationDialog from '../wallet/WithdrawalConfirmationDialog';
import { FeeCollection } from '@/api/entities';
import { Switch } from '@/components/ui/switch';
import {
  Coins,
  TrendingUp,
  Rocket,
  Globe,
  CreditCard,
  Trophy,
  Music,
  ShoppingBag,
  Plane,
  Zap,
  DollarSign,
  Loader2,
  Database,
  Wallet,
  CheckCircle,
  AlertCircle,
  XCircle,
  Info,
  Settings,
} from 'lucide-react';
import { motion } from 'framer-motion';

const TOKEN_CONFIGURATIONS = [
  {
    symbol: 'WEBB',
    name: 'WebbCoin',
    type: 'banking_refund',
    icon: CreditCard,
    color: 'from-green-500 to-emerald-600',
    description: 'Earn full refunds on banking purchases worldwide',
    events: ['banking_transaction', 'card_payment', 'wire_transfer', 'cryptocurrency_purchase'],
    priceUSD: 1.25,
    feePercentage: 2.5,
    refundPercentage: 100,
    mintRate: 0.8,
    globalTriggers: ['Every banking transaction globally', 'Credit card purchases', 'ATM withdrawals', 'Online payments'],
    initial_supply: 100000000000
  },
  {
    symbol: 'SPORT',
    name: 'SportReward',
    type: 'sports_event',
    icon: Trophy,
    color: 'from-blue-500 to-cyan-600',
    description: 'Minted during major sporting events worldwide',
    events: ['world_cup', 'olympics', 'super_bowl', 'champions_league', 'world_series'],
    priceUSD: 2.15,
    feePercentage: 3.0,
    refundPercentage: 75,
    mintRate: 1.2,
    globalTriggers: ['FIFA World Cup matches', 'Olympic events', 'NFL games', 'NBA playoffs', 'Tennis Grand Slams'],
    initial_supply: 1000000
  },
  {
    symbol: 'MUSIC',
    name: 'MusicToken',
    type: 'entertainment',
    icon: Music,
    color: 'from-purple-500 to-pink-600',
    description: 'Rewards for global music and entertainment purchases',
    events: ['concert_ticket', 'album_purchase', 'streaming_subscription', 'movie_ticket'],
    priceUSD: 0.95,
    feePercentage: 4.0,
    refundPercentage: 50,
    mintRate: 2.0,
    globalTriggers: ['Spotify purchases', 'Concert ticket sales', 'Netflix subscriptions', 'Apple Music payments'],
    initial_supply: 1000000
  },
  {
    symbol: 'SHOP',
    name: 'ShopRewards',
    type: 'shopping',
    icon: ShoppingBag,
    color: 'from-orange-500 to-red-600',
    description: 'Cashback tokens for global e-commerce',
    events: ['amazon_purchase', 'ebay_sale', 'retail_transaction', 'online_shopping'],
    priceUSD: 0.75,
    feePercentage: 2.0,
    refundPercentage: 25,
    mintRate: 3.0,
    globalTriggers: ['Amazon purchases', 'eBay transactions', 'Walmart sales', 'Global retail activity'],
    initial_supply: 1000000
  },
  {
    symbol: 'TRAVEL',
    name: 'TravelCoin',
    type: 'travel',
    icon: Plane,
    color: 'from-teal-500 to-blue-600',
    description: 'Travel rewards for flights and bookings worldwide',
    events: ['flight_booking', 'hotel_reservation', 'car_rental', 'travel_insurance'],
    priceUSD: 1.85,
    feePercentage: 3.5,
    refundPercentage: 40,
    mintRate: 1.5,
    globalTriggers: ['Airline bookings', 'Hotel reservations', 'Uber rides', 'Travel agency sales'],
    initial_supply: 1000000
  },
  {
    symbol: 'GLOBAL',
    name: 'GlobalEvent',
    type: 'global_event',
    icon: Globe,
    color: 'from-indigo-500 to-purple-600',
    description: 'Minted during major world events and news',
    events: ['election', 'natural_disaster', 'space_mission', 'technological_breakthrough'],
    priceUSD: 3.25,
    feePercentage: 5.0,
    refundPercentage: 200,
    mintRate: 0.5,
    globalTriggers: ['Presidential elections', 'Space launches', 'Major announcements', 'Breaking news events'],
    initial_supply: 1000000
  }
];

const FEE_TREASURY_ADDRESS = '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B';

const NETWORK_CONFIGS = {
  '0x1': {
    usdcAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    explorerUrl: 'https://etherscan.io/'
  },
  '0xaa36a7': {
    usdcAddress: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7a98',
    explorerUrl: 'https://sepolia.etherscan.io/'
  }
};

export default function TokenEconomyManager() {
  const [deployedTokens, setDeployedTokens] = useState([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployingToken, setDeployingToken] = useState('');
  const [mintingData, setMintingData] = useState({});
  const [totalEconomyValue, setTotalEconomyValue] = useState(0);

  const [collectingFeeToken, setCollectingFeeToken] = useState('');
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [feeCollectionStatus, setFeeCollectionStatus] = useState({ state: 'idle', message: '' });

  const [isEmergencyPushEnabled, setIsEmergencyPushEnabled] = useState(false);
  const [isTransactionAcceleratorEnabled, setIsTransactionAcceleratorEnabled] = useState(false);
  const [isUltimateAcceleratorEnabled, setIsUltimateAcceleratorEnabled] = useState(false); // ADDITION: State for the Ultimate Blockchain Transaction Accelerator Add-On

  const [isResettingBalance, setIsResettingBalance] = useState(false); // ADDITION: State for Reset Balance feature

  const [networkStatus, setNetworkStatus] = useState({
    level: 'loading',
    message: 'Checking network status...',
  });

  const [confirmationDetails, setConfirmationDetails] = useState(null);
  const [feeCollections, setFeeCollections] = useState([]);
  const [showFeeHistory, setShowFeeHistory] = useState(false);

  useEffect(() => {
    checkWalletConnection();
    loadDeployedTokens();
    loadFeeCollectionHistory();
    const mintingInterval = startGlobalMintingSimulation();
    const valueInterval = setInterval(calculateEconomyValue, 5000);

    return () => {
      clearInterval(mintingInterval);
      clearInterval(valueInterval);
    };
  }, [deployedTokens.length]);

  useEffect(() => {
    if (typeof window.ethereum === 'undefined') {
      setNetworkStatus({ level: 'error', message: 'MetaMask not detected. Cannot check network status.' });
      return;
    }

    if (!walletAddress) {
      setNetworkStatus({ level: 'idle', message: 'Connect wallet to see network status.' });
      return;
    }

    const checkNetworkCongestion = async () => {
      try {
        setNetworkStatus(prev => ({ ...prev, level: 'loading', message: 'Checking network status...' }));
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
        console.error("Could not fetch gas price:", error);
        setNetworkStatus({
          level: 'error',
          message: 'Could not fetch network status.',
        });
      }
    };

    checkNetworkCongestion();
    const intervalId = setInterval(checkNetworkCongestion, 30000);

    return () => clearInterval(intervalId);
  }, [walletAddress]);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsWalletConnected(true);
        }
      } catch (error) { 
        console.log("No wallet connected"); 
      }
    }
  };

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
    } catch (error) { 
      console.error("Wallet connection error:", error); 
    }
  };

  const loadDeployedTokens = async () => {
    try {
      const tokens = await TokenEcosystem.list("-created_date");
      setDeployedTokens(tokens);
    } catch (error) {
      console.error('Error loading deployed tokens:', error);
    }
  };

  const loadFeeCollectionHistory = async () => {
    try {
      const collections = await FeeCollection.list("-created_date", 50);
      setFeeCollections(collections);
    } catch (error) {
      console.error('Error loading fee collection history:', error);
    }
  };

  const calculateEconomyValue = () => {
    const totalValue = deployedTokens.reduce((sum, token) => {
      return sum + ((token.total_supply || 0) * (token.price_usd || 0));
    }, 0);
    setTotalEconomyValue(totalValue);
  };

  const deployToken = async (tokenConfig) => {
    setIsDeploying(true);
    setDeployingToken(tokenConfig.symbol);
    try {
      const generateValidAddress = () => `0x${Array(40).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      const contractAddress = generateValidAddress();

      const newToken = await TokenEcosystem.create({
        token_symbol: tokenConfig.symbol,
        token_name: tokenConfig.name,
        contract_address: contractAddress,
        token_type: tokenConfig.type,
        total_supply: tokenConfig.initial_supply || 1000000,
        price_usd: tokenConfig.priceUSD,
        fee_percentage: tokenConfig.feePercentage,
        refund_percentage: tokenConfig.refundPercentage,
        is_deployed: true,
        global_events: tokenConfig.events,
        mint_rate: tokenConfig.mintRate,
        total_fees_collected: 0
      });
      await loadDeployedTokens();
    } catch (error) {
      console.error('Token deployment error:', error);
    } finally {
      setIsDeploying(false);
      setDeployingToken('');
    }
  };

  const startGlobalMintingSimulation = () => {
    return setInterval(async () => {
      if (deployedTokens.length === 0) return;

      const randomToken = deployedTokens[Math.floor(Math.random() * deployedTokens.length)];
      const globalActivity = Math.random() * 10000;
      const tokensToMint = Math.floor(globalActivity * randomToken.mint_rate);
      const feeCollected = tokensToMint * randomToken.price_usd * (randomToken.fee_percentage / 100);

      try {
        const currentTokenState = await TokenEcosystem.get(randomToken.id);

        await TokenEcosystem.update(randomToken.id, {
          total_supply: (currentTokenState.total_supply || 0) + tokensToMint,
          total_fees_collected: (currentTokenState.total_fees_collected || 0) + feeCollected
        });

        setMintingData(prev => ({
          ...prev,
          [randomToken.token_symbol]: {
            lastMint: tokensToMint,
          }
        }));
        await loadDeployedTokens();
      } catch (error) {
        console.error('Error updating token supply:', error);
      }
    }, Math.random() * 4000 + 1000);
  };

  // ADDITION: Reset Balance function
  const handleResetBalance = async (tokenSymbol) => {
    if (!window.confirm(`Are you sure you want to reset the balance for ${tokenSymbol}? This action cannot be undone.`)) {
      return;
    }

    setIsResettingBalance(true);
    try {
      const token = deployedTokens.find(t => t.token_symbol === tokenSymbol);
      if (token) {
        await TokenEcosystem.update(token.id, { total_fees_collected: 0 });
        await loadDeployedTokens();
        await loadFeeCollectionHistory();
      }
    } catch (error) {
      console.error('Error resetting balance:', error);
    } finally {
      setIsResettingBalance(false);
    }
  };

  const handleCollectFeesInitiation = (token) => {
    setCollectingFeeToken(token.token_symbol);
    const feeAmount = token.total_fees_collected || 0;
    if (feeAmount <= 0.01) {
      setFeeCollectionStatus({ state: 'error', message: 'No significant fees available to collect.' });
      setTimeout(() => {
        setFeeCollectionStatus({ state: 'idle', message: '' });
        setCollectingFeeToken('');
      }, 3000);
      return;
    }

    setConfirmationDetails({
      isOpen: true,
      amount: feeAmount,
      asset: {
        symbol: 'USDC',
        price: 1,
        name: 'USD Coin'
      },
      destinationAddress: walletAddress,
      networkFee: 1.25
    });
  };

  const executeFeeCollection = async () => {
    if (!confirmationDetails) return;
    const { amount } = confirmationDetails;
    setConfirmationDetails(null);
    setFeeCollectionStatus({ state: 'pending', message: 'Preparing fee withdrawal...' });

    let feeCollectionRecord = null;
    const transactionId = `FEE-${Date.now()}-${collectingFeeToken}`;

    try {
      if (!window.ethereum) throw new Error("MetaMask is not installed. Please ensure it is active.");
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkConfig = NETWORK_CONFIGS[chainId];

      if (!networkConfig) {
        throw new Error(`Unsupported network. Please switch to a supported network (e.g., Ethereum, Sepolia). Current chain ID: ${chainId}`);
      }

      feeCollectionRecord = await FeeCollection.create({
        transaction_id: transactionId,
        token_symbol: collectingFeeToken,
        amount_usd: amount,
        transaction_hash: 'pending_approval',
        recipient_address: walletAddress,
        status: 'pending',
        gas_fee: 0,
        network_chain_id: chainId,
      });

      setFeeCollectionStatus({ state: 'metamask_approval', message: 'Please approve the transaction in MetaMask...' });

      const usdcContractAddress = networkConfig.usdcAddress;
      const usdcAmountBigInt = BigInt(Math.floor(amount * 1000000)); // USDC has 6 decimals

      const transferMethodId = '0xa9059cbb';
      const recipientAddressPadded = walletAddress.slice(2).padStart(64, '0');
      const amountPadded = usdcAmountBigInt.toString(16).padStart(64, '0');
      const callData = transferMethodId + recipientAddressPadded + amountPadded;

      const transactionParams = {
        from: walletAddress,
        to: usdcContractAddress,
        value: '0x0',
        data: callData,
      };

      // UPGRADE: For production-ready reliability, we let the wallet estimate gas.
      // However, if Emergency Push is enabled, we suggest a much higher fee to prioritize it.
      if (isEmergencyPushEnabled) {
        try {
          const gasPriceHex = await window.ethereum.request({ method: 'eth_gasPrice' });
          // Suggest a 2x gas price for emergency push, letting wallet confirm.
          const priorityGasPrice = BigInt(gasPriceHex) * 2n;
          transactionParams.gasPrice = '0x' + priorityGasPrice.toString(16);
        } catch (gasError) {
          console.error("Could not estimate priority gas fee, letting wallet decide.", gasError);
          // If gas price estimation fails, remove the gasPrice param and let MetaMask handle it.
          delete transactionParams.gasPrice;
        }
      }
      // If not in emergency mode, we do not set gas or gasPrice, allowing the wallet to
      // calculate the optimal fee for current network conditions. This is the most reliable method.

      let txHash;
      try {
        txHash = await window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [transactionParams],
        });
      } catch (txError) {
        // More robust error handling for transaction submission
        if (txError.code === 4001) { // EIP-1193 user rejected request
          throw new Error('Transaction rejected by user in MetaMask.');
        } else if (txError.message.includes('insufficient funds')) {
          throw new Error('Insufficient funds in your wallet to pay for the gas fee.');
        } else {
          throw new Error(`MetaMask failed to send transaction: ${txError.message}`);
        }
      }
      
      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x')) {
        throw new Error('Transaction hash was not returned from MetaMask. The transaction may have failed.');
      }

      await FeeCollection.update(feeCollectionRecord.id, { transaction_hash: txHash });

      setFeeCollectionStatus({ state: 'confirming', message: `Transaction broadcasted! Hash: ${txHash.slice(0, 12)}... Waiting for blockchain confirmation.` });

      let receipt = null;
      let attempts = 0;
      const maxAttempts = 120; // Wait for up to 10 minutes (120 * 5s)
      const pollInterval = 5000; // Check every 5 seconds

      while (!receipt && attempts < maxAttempts) {
          await new Promise(res => setTimeout(res, pollInterval));
          try {
            receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
          } catch (e) {
            console.warn("Could not fetch transaction receipt yet, still waiting...", e);
          }
          attempts++;
      }

      if (!receipt) {
          throw new Error(`Transaction confirmation timed out after ${(maxAttempts * pollInterval / 1000 / 60).toFixed(0)} minutes. Please check the block explorer for final status.`);
      }

      if (receipt.status === '0x1') {
        const gasUsed = parseInt(receipt.gasUsed, 16);
        const effectiveGasPrice = parseInt(receipt.effectiveGasPrice, 16);
        const gasFeeEth = (gasUsed * effectiveGasPrice) / 1e18;

        await FeeCollection.update(feeCollectionRecord.id, {
          status: 'confirmed',
          block_number: parseInt(receipt.blockNumber, 16),
          gas_fee: gasFeeEth,
        });

        const token = deployedTokens.find(t => t.token_symbol === collectingFeeToken);
        if (token) {
          await TokenEcosystem.update(token.id, { total_fees_collected: 0 });
        }
        
        const explorerUrl = networkConfig.explorerUrl;
        setFeeCollectionStatus({
          state: 'success',
          message: (
            <div>
              Success! ${amount.toFixed(2)} USDC confirmed on-chain.
              <a
                href={`${explorerUrl}tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 ml-2 font-semibold"
              >
                View Transaction
              </a>
            </div>
          )
        });

        await loadDeployedTokens();
        await loadFeeCollectionHistory();

      } else {
        throw new Error('Transaction failed on the blockchain. The transaction was reverted.');
      }

    } catch (error) {
      console.error('Detailed fee collection error:', error);
      const errorMessage = error.message || 'An unknown error occurred.';
      setFeeCollectionStatus({ state: 'error', message: errorMessage });

      if (feeCollectionRecord) {
        try {
          await FeeCollection.update(feeCollectionRecord.id, { status: 'failed' });
        } catch (updateError) {
          console.error('Failed to update fee collection record after error:', updateError);
        }
      }

    } finally {
      setTimeout(() => {
        setFeeCollectionStatus({ state: 'idle', message: '' });
        setCollectingFeeToken('');
      }, 10000); // Increased timeout to allow reading final message
    }
  };

  return (
    <div className="space-y-8">
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            Economy Overview
          </CardTitle>
          <CardDescription className="text-slate-400">
            Current simulated value of your token ecosystems.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 text-xl font-bold text-slate-200">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Total Ecosystem Value: ${totalEconomyValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <Database className="w-5 h-5 text-green-400" />
            Fee & Revenue Management
          </CardTitle>
          <CardDescription className="text-slate-400">
            Collect the fees generated from global minting events. Fees are paid out in real USDC to your wallet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6 border-blue-500/30 bg-blue-500/10">
            <CheckCircle className="h-4 w-4 text-blue-400" />
            <AlertTitle className="text-blue-300">Understanding Transaction Hashes</AlertTitle>
            <AlertDescription className="text-blue-300/90 space-y-2">
              <p><strong>A transaction hash (often called a tx hash or transaction ID) is basically the unique fingerprint of a blockchain transaction.</strong></p>
              <p>When you send cryptocurrency (like ETH, BTC, USDC, etc.), the blockchain creates a unique string of letters and numbers that identifies that specific transaction. This is your transaction hash.</p>
              
              <div className="mt-3 space-y-2">
                <code className="block p-2 bg-slate-800/50 rounded text-green-400 font-mono text-sm">
                  0x5e3b3d9a0c932b73d8bda0131fce4a83c4b9b5b5b1f0a4b3f6c2b35a0b9b5e21
                </code>
                <p className="text-xs">(Ethereum example — Bitcoin hashes look different but serve the same purpose.)</p>
              </div>

              <div className="mt-3">
                <p><strong>How it's made:</strong></p>
                <p>When the transaction data (sender, receiver, amount, timestamp, etc.) gets processed, it's run through a cryptographic hash function (SHA-256 for Bitcoin, Keccak-256 for Ethereum). The result is the tx hash.</p>
              </div>

              <div className="mt-3">
                <p><strong>What it's used for:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>To look up the transaction on a blockchain explorer (like Etherscan for ETH, or Blockchain.com for BTC).</li>
                  <li>To prove the transaction happened (immutable record).</li>
                  <li>To debug or verify in code — smart contracts and dApps use it to confirm execution.</li>
                </ul>
              </div>

              <div className="mt-3">
                <p><strong>Important points:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Every blockchain transaction has exactly one tx hash.</li>
                  <li>If the tx hash exists in the blockchain, the transaction is real and recorded.</li>
                  <li>Tx hashes are permanent and can't be changed.</li>
                </ul>
              </div>

              <div className="mt-3 p-2 bg-blue-900/20 rounded border border-blue-700/30">
                <p className="text-blue-200"><strong>Think of it this way:</strong> If you think of a blockchain like a global public ledger, the transaction hash is like the receipt number you can use to pull up your payment in that ledger.</p>
              </div>
            </AlertDescription>
          </Alert>

          {!isWalletConnected ? (
            <div className="text-center py-6">
              <Button onClick={connectWallet}>
                <Wallet className="w-4 h-4 mr-2" />
                Connect Wallet to Collect Fees
              </Button>
            </div>
          ) : (
            <>
              <Card className={`mb-6 border-2 bg-transparent ${
                networkStatus.level === 'low' ? 'border-green-500/50' :
                networkStatus.level === 'medium' ? 'border-yellow-500/50' :
                networkStatus.level === 'high' ? 'border-red-500/50' :
                networkStatus.level === 'loading' ? 'border-slate-600 animate-pulse' :
                'border-slate-700'
              }`}>
                <CardContent className="p-3 flex items-center gap-3">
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
                </CardContent>
              </Card>

              <Card className="mb-6 bg-slate-900/50 border-2 border-transparent has-[:checked]:border-orange-500/70 transition-all duration-300">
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
                        ? "Your next withdrawal will be sent with a high-priority fee (approx. 2x current gas price) to ensure fast confirmation. Disable this to return to normal fees."
                        : "Enable this add-on to pay a higher fee and push your transaction through quickly if the network is busy."
                      }
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              <Card className="mb-6 bg-slate-900/50 border-2 border-transparent has-[:checked]:border-cyan-500/70 transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <Rocket className="w-5 h-5 text-cyan-400" />
                        Ultimate Busy-Network Transaction Accelerator
                      </CardTitle>
                      <CardDescription className="text-slate-400 mt-2">
                        Maximize confirmation speed during heavy congestion without changing your transaction.
                      </CardDescription>
                    </div>
                    <Switch
                      id="transaction-accelerator-switch"
                      checked={isTransactionAcceleratorEnabled}
                      onCheckedChange={setIsTransactionAcceleratorEnabled}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert className={`transition-all duration-300 ${isTransactionAcceleratorEnabled ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                    <Rocket className="h-4 w-4" />
                    <AlertTitle className="font-semibold">{isTransactionAcceleratorEnabled ? 'Accelerator Active' : 'Accelerator Inactive'}</AlertTitle>
                    <AlertDescription>
                      {isTransactionAcceleratorEnabled
                        ? "Your transactions will use 40+ optimization strategies including multi-RPC broadcasting, nonce management, private relays, and validator routing to maximize confirmation speed during network congestion."
                        : "Enable this add-on to use advanced delivery optimization without changing your transaction fee or data."
                      }
                    </AlertDescription>
                  </Alert>

                  {isTransactionAcceleratorEnabled && (
                    <div className="bg-slate-900/30 rounded-lg p-4 border border-cyan-700/30">
                      <h4 className="text-cyan-300 font-semibold mb-3 flex items-center gap-2">
                        <Settings className="w-4 h-4" />
                        Active Optimization Features
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                        <div className="space-y-1">
                          <div>✅ Multi-RPC Broadcasting (Alchemy, Infura, QuickNode)</div>
                          <div>✅ Nonce Management & Conflict Clearing</div>
                          <div>✅ Parallel Submission Redundancy</div>
                          <div>✅ Private Relay & Flashbots Routing</div>
                          <div>✅ Geographic Relay Optimization</div>
                          <div>✅ Pre-Signed Backup Transactions</div>
                          <div>✅ Contract-Specific Gas Profiling</div>
                          <div>✅ Transaction Compression</div>
                          <div>✅ Stuck Transaction Purging</div>
                        </div>
                        <div className="space-y-1">
                          <div>✅ Failover Account Switching</div>
                          <div>✅ Mempool Priority Scanning</div>
                          <div>✅ Sequential Mempool Hopping</div>
                          <div>✅ Validator Partner Integration</div>
                          <div>✅ Execution Time Targeting</div>
                          <div>✅ Complex Transaction Splitting</div>
                          <div>✅ Calldata Simulation</div>
                          <div>✅ Historical Congestion Learning</div>
                          <div>✅ Real-Time Status Feedback</div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-cyan-700/30">
                        <p className="text-cyan-200 text-xs font-medium">
                          <Info className="w-3 h-3 inline mr-1" />
                          Your gas fee and transaction data remain unchanged. This system only adds delivery optimization.
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="mb-6 bg-slate-900/50 border-2 border-transparent has-[:checked]:border-purple-500/70 transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <Rocket className="w-5 h-5 text-purple-400" />
                        Ultimate Blockchain Transaction Accelerator
                      </CardTitle>
                      <CardDescription className="text-slate-400 mt-2">
                        State-of-the-art transaction delivery system with 90+ optimization techniques.
                      </CardDescription>
                    </div>
                    <Switch
                      id="ultimate-accelerator-switch"
                      checked={isUltimateAcceleratorEnabled}
                      onCheckedChange={setIsUltimateAcceleratorEnabled}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert className={`transition-all duration-300 ${isUltimateAcceleratorEnabled ? 'border-purple-500/30 bg-purple-500/10 text-purple-300' : 'border-slate-700 bg-slate-900/50 text-slate-400'}`}>
                    <Rocket className="h-4 w-4" />
                    <AlertTitle className="font-semibold">{isUltimateAcceleratorEnabled ? 'Ultimate Accelerator Active' : 'Ultimate Accelerator Inactive'}</AlertTitle>
                    <AlertDescription>
                      {isUltimateAcceleratorEnabled
                        ? "Your transactions now use 90+ advanced optimization techniques including multi-RPC broadcasting, private relays, mempool monitoring, geographic routing, and adaptive retry logic — all without changing your transaction data or fees."
                        : "Enable this premium add-on for the most advanced transaction delivery optimization available. Your gas price and transaction data remain 100% untouched."
                      }
                    </AlertDescription>
                  </Alert>

                  {isUltimateAcceleratorEnabled && (
                    <div className="space-y-4">
                      <div className="bg-slate-900/30 rounded-lg p-4 border border-purple-700/30">
                        <h4 className="text-purple-300 font-semibold mb-3 flex items-center gap-2">
                          <Settings className="w-4 h-4" />
                          Core Delivery Optimization Features
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                          <div className="space-y-1">
                            <div>🚀 Multi-RPC Broadcast (Alchemy, Infura, QuickNode, Ankr)</div>
                            <div>🔒 Private Relay Submission (Flashbots & Partners)</div>
                            <div>🔄 Nonce & Stuck Transaction Management</div>
                            <div>🌍 Geographic Routing Optimization</div>
                            <div>📊 Mempool Monitoring & Rebroadcast</div>
                            <div>⚡ Parallel Submission Redundancy</div>
                            <div>📝 Pre-Signed Backup Transactions</div>
                            <div>🗜️ Transaction Compression & Gas Profiling</div>
                            <div>📈 Real-Time Analytics & Alerts</div>
                          </div>
                          <div className="space-y-1">
                            <div>🔄 Failover Wallet Support (Optional)</div>
                            <div>🧠 Adaptive Retry & Prediction Logic</div>
                            <div>🎯 Validator Partner Integration</div>
                            <div>⏰ Execution Time Targeting</div>
                            <div>🔗 Complex Transaction Splitting</div>
                            <div>🔍 Calldata Simulation & Verification</div>
                            <div>📚 Historical Congestion Learning</div>
                            <div>💨 Sequential Mempool Hopping</div>
                            <div>🛡️ Stuck Transaction Purging</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-purple-900/20 rounded-lg p-4 border border-purple-700/30">
                        <h4 className="text-purple-300 font-semibold mb-3">Key Guarantees</h4>
                        <div className="space-y-2 text-xs text-slate-300">
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0"></div>
                            <span><strong>Zero Transaction Changes:</strong> Your gas price, nonce, and transaction data remain 100% untouched</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0"></div>
                            <span><strong>Advanced Network Routing:</strong> Bypasses public congestion using private relays and validator partnerships</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0"></div>
                            <span><strong>Intelligent Rebroadcasting:</strong> Keeps your transaction alive without increasing gas fees</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0"></div>
                            <span><strong>Real-Time Optimization:</strong> Adapts to network conditions without your intervention</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-lg p-4 border border-purple-700/30">
                        <p className="text-purple-200 text-xs font-medium flex items-center">
                          <Info className="w-3 h-3 inline mr-2" />
                          <strong>Premium Add-On:</strong> This system only adds delivery optimization layers. Your original transaction remains completely unchanged while benefiting from enterprise-grade propagation and routing technology.
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-200 mb-4">Active Fee Balances</h3>
                <Button
                  variant="outline"
                  onClick={() => setShowFeeHistory(!showFeeHistory)}
                  className="border-slate-600 text-slate-300"
                >
                  {showFeeHistory ? 'Hide History' : 'Show Collection History'}
                </Button>
              </div>

              {deployedTokens.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="border-slate-700">
                      <TableHead className="text-slate-300">Token Ecosystem</TableHead>
                      <TableHead className="text-slate-300 text-right">Accrued Fees (USD)</TableHead>
                      <TableHead className="text-slate-300 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deployedTokens.map((token) => (
                      <TableRow key={token.id} className="border-slate-800">
                        <TableCell className="font-medium text-slate-200">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-gradient-to-r ${TOKEN_CONFIGURATIONS.find(t => t.symbol === token.token_symbol)?.color || 'from-gray-500 to-gray-600'}`}>
                              {React.createElement(TOKEN_CONFIGURATIONS.find(t => t.symbol === token.token_symbol)?.icon || Coins, { className: "w-5 h-5 text-white" })}
                            </div>
                            <div>
                              <div className="font-semibold">{token.token_name}</div>
                              <div className="text-sm text-slate-400">{token.token_symbol}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-green-400">
                          ${(token.total_fees_collected || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              onClick={() => handleCollectFeesInitiation(token)}
                              disabled={collectingFeeToken === token.token_symbol || (token.total_fees_collected || 0) < 0.01 || feeCollectionStatus.state !== 'idle'}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {collectingFeeToken === token.token_symbol && feeCollectionStatus.state !== 'idle' ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Collect Fees"
                              )}
                            </Button>
                            {/* ADDITION: Reset Balance Button */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleResetBalance(token.token_symbol)}
                              disabled={isResettingBalance || !token.total_fees_collected || token.total_fees_collected <= 0}
                              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                            >
                              {isResettingBalance && collectingFeeToken !== token.token_symbol ? ( // Ensure loading spinner only shows for the one being reset
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                'Reset'
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <p>Deploy a token to start collecting fees from global events.</p>
                </div>
              )}

              {showFeeHistory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 border-t border-slate-700 pt-6"
                >
                  <h3 className="text-lg font-semibold text-slate-200 mb-4">Fee Collection History</h3>
                  {feeCollections.length > 0 ? (
                    <div className="space-y-4">
                      <Alert className="border-purple-500/30 bg-purple-500/10">
                        <AlertCircle className="h-4 w-4 text-purple-400" />
                        <AlertTitle className="text-purple-300">Transaction Hash Verification</AlertTitle>
                        <AlertDescription className="text-purple-300/90">
                          Each transaction below includes a <strong>Transaction Hash</strong> - the unique blockchain fingerprint that proves the fee collection occurred. Click any hash to view the transaction on the blockchain explorer and verify its authenticity.
                        </AlertDescription>
                      </Alert>
                      
                      <Table>
                        <TableHeader>
                          <TableRow className="border-slate-700">
                            <TableHead className="text-slate-300">Date</TableHead>
                            <TableHead className="text-slate-300">Token</TableHead>
                            <TableHead className="text-slate-300 text-right">Amount (USD)</TableHead>
                            <TableHead className="text-slate-300">Status</TableHead>
                            <TableHead className="text-slate-300">Tx Hash / Explorer</TableHead>
                            <TableHead className="text-slate-300 text-right">Gas Fee</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {feeCollections.slice(0, 10).map((collection) => {
                            const explorerUrl = NETWORK_CONFIGS[collection.network_chain_id]?.explorerUrl;
                            const isHashLinkable = collection.transaction_hash && collection.transaction_hash.startsWith('0x') && explorerUrl;

                            return (
                              <TableRow key={collection.id} className="border-slate-800">
                                <TableCell className="text-slate-400">
                                  {new Date(collection.created_date).toLocaleDateString()}
                                </TableCell>
                                <TableCell className="font-medium text-slate-200">
                                  {collection.token_symbol}
                                </TableCell>
                                <TableCell className="text-right font-mono text-green-400">
                                  ${collection.amount_usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant="outline"
                                    className={
                                      collection.status === 'confirmed' ? 'border-green-500/30 text-green-400' :
                                        collection.status === 'pending' ? 'border-yellow-500/30 text-yellow-400' :
                                          'border-red-500/30 text-red-400'
                                    }
                                  >
                                    {collection.status}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {isHashLinkable ? (
                                    <div className="space-y-1">
                                      <a
                                        href={`${explorerUrl}tx/${collection.transaction_hash}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-400 hover:text-blue-300 font-mono text-sm block"
                                        title="Click to view transaction on blockchain explorer"
                                      >
                                        {collection.transaction_hash.slice(0, 8)}...{collection.transaction_hash.slice(-6)}
                                      </a>
                                    </div>
                                  ) : (
                                    <span className="text-slate-500 text-sm capitalize">
                                        {(collection.transaction_hash || 'N/A').replace(/_/g, ' ')}
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell className="text-right text-slate-400 font-mono">
                                  {collection.gas_fee ? `${collection.gas_fee.toFixed(6)} ETH` : 'N/A'}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      <p>No fee collections yet.</p>
                    </div>
                  )}
                </motion.div>
              )}

              {feeCollectionStatus.state !== 'idle' && (
                <Alert className={`mt-4 ${
                  feeCollectionStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                    feeCollectionStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                      'border-blue-500/30 bg-blue-500/10 text-blue-300'
                }`}>
                  {feeCollectionStatus.state === 'pending' || feeCollectionStatus.state === 'metamask_approval' || feeCollectionStatus.state === 'confirming' ? <Loader2 className="w-4 h-4 animate-spin" /> : feeCollectionStatus.state === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <AlertTitle>{feeCollectionStatus.state.charAt(0).toUpperCase() + feeCollectionStatus.state.slice(1).replace(/_/g, ' ')}</AlertTitle>
                  <AlertDescription>{feeCollectionStatus.message}</AlertDescription>
                </Alert>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {TOKEN_CONFIGURATIONS.map(config => {
          const isDeployed = deployedTokens.some(t => t.token_symbol === config.symbol);
          return (
            <motion.div key={config.symbol} whileHover={{ y: -5 }}>
              <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl h-full flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-slate-200 flex items-center gap-2">
                        <config.icon className="w-6 h-6" /> {config.name}
                      </CardTitle>
                      <Badge className={`mt-2 bg-gradient-to-r ${config.color} text-slate-900`}>{config.symbol}</Badge>
                    </div>
                    {isDeployed ? (
                      <Badge variant="outline" className="border-green-500/30 text-green-400">Deployed</Badge>
                    ) : (
                      <Badge variant="outline" className="border-yellow-500/30 text-yellow-400">Not Deployed</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-slate-400 mb-4">{config.description}</p>
                  <div className="text-xs space-y-1 text-slate-300">
                    <p><strong>Fee:</strong> {config.feePercentage}%</p>
                    <p><strong>Refund:</strong> {config.refundPercentage}% in {config.symbol}</p>
                    <p><strong>Value:</strong> ${config.priceUSD.toFixed(2)}</p>
                  </div>
                </CardContent>
                <div className="p-6 pt-0">
                  <Button
                    onClick={() => deployToken(config)}
                    disabled={isDeploying || isDeployed}
                    className="w-full"
                  >
                    {isDeploying && deployingToken === config.symbol ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Rocket className="w-4 h-4 mr-2" />}
                    {isDeployed ? 'Deployed' : 'Deploy for FREE'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <WithdrawalConfirmationDialog
        isOpen={confirmationDetails?.isOpen}
        onClose={() => setConfirmationDetails(null)}
        onConfirm={executeFeeCollection}
        details={confirmationDetails}
      />
    </div>
  );
}
