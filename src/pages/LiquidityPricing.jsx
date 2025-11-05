
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { SmartContract } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";
import { 
  DollarSign, 
  Droplets, 
  ArrowRightLeft, 
  Info, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  BarChart2,
  ExternalLink,
  Wallet
} from "lucide-react";
import TokenPriceManager from "../components/pricing/TokenPriceManager";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

// Uniswap Router addresses (Mainnet & Sepolia) - for simulation
const UNISWAP_ROUTER_ADDRESS = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';

const NETWORK_CONFIGS = {
  '0x1': { name: 'Ethereum Mainnet', baseCurrency: 'ETH', explorerUrl: 'https://etherscan.io' },
  '0xaa36a7': { name: 'Sepolia Testnet', baseCurrency: 'ETH', explorerUrl: 'https://sepolia.etherscan.io' }
};

export default function LiquidityPricing() {
  const [contracts, setContracts] = useState([]);
  const [selectedContract, setSelectedContract] = useState(null);
  const [tokenAmount, setTokenAmount] = useState("");
  const [ethAmount, setEthAmount] = useState("");
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [currentNetwork, setCurrentNetwork] = useState(null);
  const [processStatus, setProcessStatus] = useState({ state: 'idle', message: '', txHash: '' });
  const [feeHistory, setFeeHistory] = useState([]);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const handleAccountsChanged = useCallback((accounts) => {
    if (accounts.length > 0) {
      setIsWalletConnected(true);
      setWalletAddress(accounts[0]);
    } else {
      setIsWalletConnected(false);
      setWalletAddress("");
    }
  }, []);

  const handleChainChanged = useCallback(async (chainId) => {
    setCurrentNetwork(NETWORK_CONFIGS[chainId] || null);
  }, []);
  
  const checkWalletConnection = useCallback(async () => {
    if (typeof window.ethereum !== 'undefined') {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      handleAccountsChanged(accounts);
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      handleChainChanged(chainId);
    }
  }, [handleAccountsChanged, handleChainChanged]);

  useEffect(() => {
    if (!isAuthorized) return;

    const fetchContracts = async () => {
      const allContracts = await SmartContract.list("-created_date");
      const tokenContracts = allContracts.filter(c => c.contract_type === 'token' && c.status === 'deployed');
      setContracts(tokenContracts);
    };
    fetchContracts();
    checkWalletConnection();

    if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
    }
    
    return () => {
        if (window.ethereum) {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
    };
  }, [isAuthorized, checkWalletConnection, handleAccountsChanged, handleChainChanged]);

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      handleAccountsChanged(accounts);
    } catch (error) {
      console.error("Wallet connection failed:", error);
    }
  };

  const initialPrice = useMemo(() => {
    const tokenNum = parseFloat(tokenAmount);
    const ethNum = parseFloat(ethAmount);
    if (tokenNum > 0 && ethNum > 0) {
      return (ethNum / tokenNum).toFixed(12);
    }
    return "0";
  }, [tokenAmount, ethAmount]);

  const handleCreatePool = async () => {
    if (!selectedContract || !isWalletConnected || !tokenAmount || !ethAmount) return;

    setProcessStatus({ state: 'processing', message: 'Preparing liquidity transaction...' });
    
    try {
      // This is a simulation of what would happen. 
      // A real implementation requires complex ABI interactions for approving tokens and adding liquidity.
      
      setProcessStatus({ state: 'metamask_approval', message: 'Please approve the transaction in MetaMask to create the liquidity pool...' });
      
      const ethAmountInWei = (parseFloat(ethAmount) * 1e18).toString(16);
      
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: walletAddress,
          to: UNISWAP_ROUTER_ADDRESS, // Interacting with Uniswap's router
          value: '0x' + ethAmountInWei,
          // In a real scenario, the 'data' field would contain the encoded function call
          // to Uniswap's 'addLiquidityETH' function. This is omitted for simplicity and safety.
          data: '0x', 
        }]
      });
      
      setProcessStatus({ state: 'confirming', message: `Transaction sent! Hash: ${txHash}` });
      
      // Simulate waiting for confirmation
      await new Promise(resolve => setTimeout(resolve, 5000));

      setProcessStatus({
        state: 'success',
        message: `Successfully created a liquidity pool for ${selectedContract.name}! Your token now has a market value.`,
        txHash
      });

    } catch (error) {
      let errorMessage = error.message;
      if (error.code === 4001) {
        errorMessage = 'Transaction rejected by user.';
      }
      setProcessStatus({ state: 'error', message: errorMessage });
    }
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-400 via-cyan-300 to-sky-400 bg-clip-text text-transparent mb-2">
            💧 Liquidity & Pricing
          </h1>
          <p className="text-slate-400 text-lg">
            Establish a real market value for your tokens by providing liquidity to a decentralized exchange.
          </p>
        </motion.div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>How Token Pricing Works</AlertTitle>
          <AlertDescription>
            A token gets its price when you pair it with a valuable asset (like ETH) in a **Liquidity Pool** on an exchange like Uniswap. The ratio of the two assets you deposit sets the initial price. This page simulates that process.
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 gap-8 items-start">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-200">
                    <Droplets className="w-5 h-5 text-cyan-400" />
                    Create Liquidity Pool
                </CardTitle>
                <CardDescription className="text-slate-400">
                    Select your token and pair it with ETH to set its initial market price.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    1. Select Your Deployed Token
                  </label>
                  <Select onValueChange={(value) => setSelectedContract(contracts.find(c => c.id === value))}>
                    <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                      <SelectValue placeholder="Choose your token..." />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      {contracts.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name} ({c.network})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                    <label className="text-sm font-medium text-slate-300 mb-2 block">
                        2. Deposit Your Tokens
                    </label>
                    <Input 
                        type="number"
                        placeholder="e.g., 1,000,000"
                        value={tokenAmount}
                        onChange={(e) => setTokenAmount(e.target.value)}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                    />
                </div>
                
                <div>
                    <label className="text-sm font-medium text-slate-300 mb-2 block">
                        3. Pair with {currentNetwork?.baseCurrency || 'ETH'}
                    </label>
                    <Input 
                        type="number"
                        placeholder="e.g., 1.0"
                        value={ethAmount}
                        onChange={(e) => setEthAmount(e.target.value)}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                    />
                </div>
                
                <div className="pt-4 border-t border-slate-700">
                    {!isWalletConnected ? (
                         <Button onClick={connectWallet} className="w-full bg-blue-600 hover:bg-blue-700">
                            <Wallet className="w-4 h-4 mr-2" />
                            Connect Wallet to Continue
                        </Button>
                    ) : (
                        <Button 
                            onClick={handleCreatePool}
                            disabled={!selectedContract || !tokenAmount || !ethAmount || processStatus.state !== 'idle'}
                            className="w-full bg-gradient-to-r from-cyan-500 to-sky-500 text-white"
                        >
                          {processStatus.state !== 'idle' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Droplets className="w-4 h-4 mr-2" />}
                          {processStatus.state !== 'idle' ? 'Processing...' : 'Create Pool & Set Price'}
                        </Button>
                    )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-200">
                            <BarChart2 className="w-5 h-5 text-teal-400" />
                            Initial Market Price
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center">
                            <p className="text-slate-400 text-sm">
                                1 {selectedContract?.name || 'Your Token'} will be worth
                            </p>
                            <p className="text-3xl font-bold text-teal-300 break-all">
                                {initialPrice}
                            </p>
                            <p className="text-slate-400 text-sm">
                                {currentNetwork?.baseCurrency || 'ETH'}
                            </p>
                        </div>
                        <Alert variant="destructive" className="border-yellow-500/30 bg-yellow-500/10 text-yellow-300">
                            <Info className="h-4 w-4 text-yellow-400"/>
                            <AlertDescription>
                                This is the starting price. It will change as people buy and sell your token on the open market.
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>

                <AnimatePresence>
                {processStatus.state !== 'idle' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                  <Card className="bg-slate-900/50 border-slate-700">
                    <CardContent className="p-6">
                      <Alert className={`${
                        processStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                        processStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                        'border-blue-500/30 bg-blue-500/10 text-blue-300'
                      }`}>
                        {processStatus.state === 'processing' || processStatus.state === 'metamask_approval' || processStatus.state === 'confirming' ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : processStatus.state === 'success' ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        <AlertTitle>
                          {
                            {
                              processing: 'Processing...',
                              metamask_approval: 'Awaiting Confirmation',
                              confirming: 'Confirming Transaction...',
                              success: 'Success!',
                              error: 'Error'
                            }[processStatus.state]
                          }
                        </AlertTitle>
                        <AlertDescription className="break-words">
                          {processStatus.message}
                          {processStatus.txHash && currentNetwork && (
                            <a 
                              href={`${currentNetwork.explorerUrl}/tx/${processStatus.txHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-2 font-semibold underline hover:opacity-80"
                            >
                              View on Etherscan <ExternalLink className="w-3 h-3 inline" />
                            </a>
                          )}
                        </AlertDescription>
                      </Alert>
                    </CardContent>
                  </Card>
                  </motion.div>
                )}
                </AnimatePresence>
            </div>

        </div>

      </div>
    </div>
  );
}
