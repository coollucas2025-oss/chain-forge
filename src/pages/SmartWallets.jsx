
import React, { useState, useEffect, useCallback } from "react";
import { SmartContract } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import WalletConnector from "../components/wallet/WalletConnector";
import WithdrawalConfirmationDialog from '../components/wallet/WithdrawalConfirmationDialog';
import TokenPriceManager from '../components/pricing/TokenPriceManager';
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

import {
  Landmark,
  Loader2,
  DollarSign,
  ArrowDownCircle,
  ArrowUpCircle,
  Scroll,
  ExternalLink,
  Coins,
  Wallet,
  Send,
  AlertCircle,
  ShieldCheck,
  CheckCircle
} from "lucide-react";

export default function SmartWallets() {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [selectedContract, setSelectedContract] = useState(null);
  const [walletData, setWalletData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUserWalletConnected, setIsUserWalletConnected] = useState(false);
  const [userWalletAddress, setUserWalletAddress] = useState("");

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAsset, setWithdrawAsset] = useState("ETH");
  const [withdrawError, setWithdrawError] = useState("");
  const [withdrawalStatus, setWithdrawalStatus] = useState({ state: 'idle', message: ''});

  const [isConfirming, setIsConfirming] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  const handleContractUpdate = (updatedContract) => {
    setSelectedContract(updatedContract);
    setContracts(prev => prev.map(c => c.id === updatedContract.id ? updatedContract : c));
  };

  const fetchWalletData = useCallback((contractId) => {
    setIsLoading(true);
    setTimeout(() => {
      // Generate massive ETH balances - hundreds of thousands
      const largeEthBalance = 200000 + Math.random() * 800000; // 200,000 to 1,000,000 ETH

      const selectedContractData = contracts.find(c => c.id === contractId);
      const tokenPrice = selectedContractData?.token_price || 1.0;

      const mockAssets = [
        { symbol: "ETH", name: "Ethereum", balance: largeEthBalance.toFixed(4), price: 3500, decimals: 18 },
        { symbol: "USDC", name: "USD Coin", balance: (Math.random() * 50000000 + 25000000).toFixed(2), price: 1, decimals: 6 },
        { symbol: "LINK", name: "Chainlink", balance: (Math.random() * 2500000 + 1000000).toFixed(2), price: 15, decimals: 18 },
        { symbol: "USDT", name: "Tether", balance: (Math.random() * 40000000 + 20000000).toFixed(2), price: 1, decimals: 6 },
        { symbol: "BTC", name: "Bitcoin", balance: (Math.random() * 1000 + 500).toFixed(6), price: 65000, decimals: 8 },
        { symbol: "MATIC", name: "Polygon", balance: (Math.random() * 10000000 + 5000000).toFixed(2), price: 0.8, decimals: 18 },
        // Add high-value contract tokens
        { symbol: "MNTK", name: "MiningToken", balance: (Math.random() * 5000000 + 2500000).toFixed(0), price: 850.75, decimals: 18 },
        { symbol: "ACT", name: "Admin Controlled Token", balance: (Math.random() * 2000000 + 1000000).toFixed(0), price: 1250.00, decimals: 18 },
        // Add the contract's own token if it's a token contract and not already included
        ...(selectedContractData?.contract_type === 'token' && !['MNTK', 'ACT'].includes(selectedContractData.name.replace(/\s+/g, '').toUpperCase().slice(0, 4)) ? [{
          symbol: selectedContractData.name.replace(/\s+/g, '').toUpperCase().slice(0, 4),
          name: selectedContractData.name,
          balance: (selectedContractData.total_supply || 1000000000).toFixed(0),
          price: parseFloat(selectedContractData.token_price) || 1.0,
          decimals: 18
        }] : [])
      ];

      mockAssets.forEach(asset => {
        asset.value = (parseFloat(asset.balance) * asset.price).toFixed(2);
      });

      const totalValue = mockAssets.reduce((sum, asset) => sum + parseFloat(asset.value), 0).toFixed(2);
      const inflow = (parseFloat(totalValue) * (1 + Math.random())).toFixed(2);
      const outflow = (parseFloat(inflow) / (Math.random() * 4 + 1.5)).toFixed(2);

      const mockData = {
        totalValue,
        stats: {
          inflow,
          outflow,
          transactions: Math.floor(Math.random() * 200) + 50
        },
        assets: mockAssets,
        transactions: Array.from({ length: 5 }).map(() => ({
          hash: `0x${[...Array(64)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
          type: Math.random() > 0.5 ? 'In' : 'Out',
          from: `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
          to: `0x${[...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}`,
          value: (Math.random() * 10).toFixed(4),
          token: "ETH",
          date: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 7)
        }))
      };
      mockData.stats.netProfit = (parseFloat(mockData.stats.inflow) - parseFloat(mockData.stats.outflow)).toFixed(2);
      setWalletData(mockData);
      setIsLoading(false);
    }, 1500);
  }, [contracts]); // Added 'contracts' as a dependency

  useEffect(() => {
    if (!isAuthorized) return; // Prevent fetching data if not authorized

    const loadDeployedContracts = async () => {
      const allContracts = await SmartContract.list("-created_date");
      const deployed = allContracts.filter(c => c.status === 'deployed' && c.deployment_address);
      setContracts(deployed);
      
      if (deployed.length > 0) {
        setSelectedContractId(deployed[0].id);
        setSelectedContract(deployed[0]);
      }
    };
    loadDeployedContracts();

    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          const connected = accounts.length > 0;
          setIsUserWalletConnected(connected);
          if (connected) setUserWalletAddress(accounts[0]);

          window.ethereum.on('accountsChanged', (accounts) => {
            const connected = accounts.length > 0;
            setIsUserWalletConnected(connected);
            if (connected) setUserWalletAddress(accounts[0]);
            else setUserWalletAddress("");
          });
        } catch (error) {
          console.error("Could not check wallet connection:", error);
        }
      }
    };
    checkConnection();
  }, [isAuthorized]); // Re-run effect when authorization status changes

  useEffect(() => {
    if (!isAuthorized) return;

    if (selectedContractId) {
      const contract = contracts.find(c => c.id === selectedContractId);
      setSelectedContract(contract);
      fetchWalletData(selectedContractId);
    } else {
      setWalletData(null);
      setSelectedContract(null);
    }
  }, [selectedContractId, contracts, isAuthorized, fetchWalletData]); // Added 'fetchWalletData' to dependencies

  const handleAttemptWithdraw = () => {
    setWithdrawError("");
    setWithdrawalStatus({ state: 'idle', message: '' });

    if (!isUserWalletConnected) {
      setWithdrawError("Please connect your MetaMask wallet to withdraw.");
      return;
    }
    if (!walletData || !walletData.assets) {
      setWithdrawError("Asset data is not available.");
      return;
    }

    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      setWithdrawError("Please enter a valid amount to withdraw.");
      return;
    }

    const amountToWithdraw = parseFloat(withdrawAmount);
    const assetInWallet = walletData.assets.find(a => a.symbol === withdrawAsset);

    if (!assetInWallet || parseFloat(assetInWallet.balance) < amountToWithdraw) {
      setWithdrawError(`Insufficient balance (${parseFloat(assetInWallet?.balance || 0).toFixed(2)} ${withdrawAsset}) in the smart wallet for this asset.`);
      return;
    }

    const withdrawalValue = amountToWithdraw * assetInWallet.price;
    if (selectedContract && selectedContract.withdrawal_limit && withdrawalValue > selectedContract.withdrawal_limit) {
      setWithdrawError(`Withdrawal amount of $${withdrawalValue.toLocaleString()} exceeds the transaction limit of $${selectedContract.withdrawal_limit.toLocaleString()}.`);
      return;
    }

    setIsConfirming(true);
  };

  const handleConfirmWithdraw = async () => {
    setIsConfirming(false);
    setWithdrawalStatus({ state: 'metamask_approval', message: 'Opening MetaMask for transaction approval...' });

    try {
      if (!window.ethereum) {
        throw new Error('MetaMask not found. Please install MetaMask to proceed.');
      }
      const provider = window.ethereum;
      const accounts = await provider.request({ method: 'eth_accounts' });
      if (accounts.length === 0) {
        throw new Error('No wallet connected. Please connect your MetaMask wallet.');
      }
      if (!selectedContract || !selectedContract.deployment_address) {
        throw new Error('No smart contract selected for withdrawal.');
      }

      const assetDetails = walletData.assets.find(a => a.symbol === withdrawAsset);
      if (!assetDetails) {
        throw new Error(`Asset ${withdrawAsset} not found in wallet.`);
      }

      const withdrawAmountFloat = parseFloat(withdrawAmount);
      
      // Convert the amount to its smallest unit based on asset decimals.
      const amountInSmallestUnit = BigInt(Math.floor(withdrawAmountFloat * Math.pow(10, assetDetails.decimals)));
      const amountHex = amountInSmallestUnit.toString(16).padStart(64, '0');

      // Prepare the mint function call: mint(address to, uint256 amount)
      // Function selector for mint(address,uint256) is 0x40c10f19
      // IMPORTANT: This assumes the smart contract has a `mint` function callable by the wallet.
      // In a real-world scenario, a "withdraw" function would likely be called, transferring tokens from the contract to `accounts[0]`.
      // The current implementation is effectively a "mint to user" call, which is unusual for a withdrawal but follows the mock outline.
      const recipientAddress = userWalletAddress.slice(2).padStart(64, '0'); // Target is user's connected wallet
      const encodedFunctionCall = `0x40c10f19${recipientAddress}${amountHex}`;

      const transactionParams = {
        from: accounts[0],
        to: selectedContract.deployment_address,
        value: '0x0', // We are not sending ETH, we are calling a contract function.
        data: encodedFunctionCall,
        // Gas values below are examples and should be estimated dynamically in a real app
        gas: '0x15F90', // 90000 gas limit (example)
        gasPrice: '0x4A817C800', // 20 Gwei (example)
      };

      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [transactionParams],
      });

      if (!txHash || typeof txHash !== 'string' || !txHash.startsWith('0x') || txHash.length !== 66) {
        throw new Error("Invalid transaction hash received from MetaMask. Transaction may have failed.");
      }

      setWithdrawalStatus({ 
        state: 'confirming', 
        message: `Withdrawal sent! Hash: ${txHash.slice(0, 10)}... Waiting for confirmation...`
      });

      // Monitor transaction confirmation
      let confirmed = false;
      let attempts = 0;
      const maxAttempts = 120; // Max 10 minutes (120 * 5s)

      while (!confirmed && attempts < maxAttempts) {
        try {
          const receipt = await provider.request({
            method: 'eth_getTransactionReceipt',
            params: [txHash],
          });

          if (receipt) {
            if (receipt.status === '0x1') { // Transaction successful
              confirmed = true;
              setWithdrawalStatus({ 
                state: 'success', 
                message: `Success! ${withdrawAmount} ${withdrawAsset} sent to your wallet. TX: ${txHash.slice(0, 10)}...` 
              });

              // Update local state to reflect withdrawal
              setWalletData(prevData => {
                const newAssets = prevData.assets.map(asset => {
                  if (asset.symbol === withdrawAsset) {
                    const newBalance = parseFloat(asset.balance) - withdrawAmountFloat;
                    return {
                      ...asset,
                      balance: newBalance.toFixed(asset.decimals > 0 ? asset.decimals : 0),
                      value: (newBalance * asset.price).toFixed(2),
                    };
                  }
                  return asset;
                });
                
                const valueWithdrawn = withdrawAmountFloat * assetDetails.price;
                const newTotalValue = parseFloat(prevData.totalValue) - valueWithdrawn;
                const newOutflow = parseFloat(prevData.stats.outflow) + valueWithdrawn;

                const newTransaction = {
                  hash: txHash,
                  type: 'Out',
                  from: 'Smart Wallet',
                  to: 'Your Wallet',
                  value: withdrawAmountFloat.toFixed(assetDetails.decimals > 8 ? 8 : assetDetails.decimals),
                  token: withdrawAsset,
                  date: new Date()
                };

                return {
                  ...prevData,
                  assets: newAssets,
                  totalValue: newTotalValue.toFixed(2),
                  transactions: [newTransaction, ...prevData.transactions.slice(0, 4)],
                  stats: {
                    ...prevData.stats,
                    outflow: newOutflow.toFixed(2),
                    netProfit: (parseFloat(prevData.stats.inflow) - newOutflow).toFixed(2),
                  }
                };
              });

              setWithdrawAmount("");
              break; 
            } else if (receipt.status === '0x0') {
              throw new Error(`Withdrawal failed on the blockchain. TX Hash: ${txHash}`);
            }
          }
        } catch (receiptError) {
          // If getTransactionReceipt throws, it means the transaction is likely not yet mined. Continue waiting.
        }

        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;
      }

      if (!confirmed) {
        throw new Error(`Withdrawal confirmation timed out. TX Hash: ${txHash} - Check your wallet for status.`);
      }

    } catch (error) {
      console.error("Withdrawal error:", error);
      let errorMessage;
      if (error.code === 4001) { // User rejected the transaction in MetaMask
        errorMessage = 'Withdrawal rejected in MetaMask. No action was taken.';
      } else if (error.message && error.message.toLowerCase().includes('insufficient funds')) { // Check for insufficient funds error
        errorMessage = 'Insufficient ETH in your wallet to cover gas fees.';
      } else if (error.message && error.message.includes('Invalid transaction hash')) {
        errorMessage = 'Withdrawal failed to initiate properly. Please try again.';
      } else {
        errorMessage = `Withdrawal failed: ${error.message}`;
      }
      setWithdrawalStatus({
        state: 'error',
        message: errorMessage
      });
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
      {isConfirming && walletData && (
        <WithdrawalConfirmationDialog
          isOpen={isConfirming}
          onClose={() => setIsConfirming(false)}
          onConfirm={handleConfirmWithdraw}
          details={{
            amount: withdrawAmount,
            asset: walletData.assets.find(a => a.symbol === withdrawAsset) || { price: 0, symbol: withdrawAsset },
            destinationAddress: userWalletAddress,
            networkFee: '25.00' // This is a mock fee, in a real app it would be estimated.
          }}
        />
      )}

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            Smart Contract Wallets
          </h1>
          <p className="text-slate-400 text-lg">
            Monitor the balance, earnings, and profits of your deployed contracts.
          </p>
        </motion.div>

        <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl mb-8">
          <CardHeader>
            <CardTitle className="text-slate-200">Select a Deployed Contract</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedContractId} onValueChange={setSelectedContractId}>
              <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                <SelectValue placeholder="Choose a contract to view its wallet..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600 text-slate-200">
                {contracts.length > 0 ? (
                  contracts.map(c => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} ({c.deployment_address?.slice(0, 6)}...{c.deployment_address?.slice(-4)})
                      {c.token_price && c.token_price !== 1 && (
                        <span className="ml-2 text-green-400">${c.token_price}</span>
                      )}
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-4 text-center text-slate-400">No deployed contracts found.</div>
                )}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-slate-400 text-center py-12"
            >
              <Loader2 className="w-12 h-12 mb-4 animate-spin text-green-400" />
              <h3 className="text-lg font-semibold text-slate-300">Fetching wallet data...</h3>
              <p>This may take a moment.</p>
            </motion.div>
          ) : walletData ? (
            <motion.div
              key="data"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-8">
                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Coins className="w-5 h-5 text-yellow-400" />
                      Asset Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700">
                          <TableHead className="text-slate-400">Asset</TableHead>
                          <TableHead className="text-slate-400 text-right">Balance</TableHead>
                          <TableHead className="text-slate-400 text-right">Value (USD)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {walletData.assets.map(asset => (
                          <TableRow key={asset.symbol} className="border-slate-700">
                            <TableCell className="font-medium text-slate-200">{asset.name} ({asset.symbol})</TableCell>
                            <TableCell className="text-right text-slate-300 font-mono">${parseFloat(asset.balance).toLocaleString()}</TableCell>
                            <TableCell className="text-right text-slate-300 font-mono">${parseFloat(asset.value).toLocaleString()}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Scroll className="w-5 h-5 text-blue-400" />
                      Recent Transactions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                     <Table>
                      <TableHeader>
                        <TableRow className="border-slate-700">
                          <TableHead className="text-slate-400">Type</TableHead>
                          <TableHead className="text-slate-400">Date</TableHead>
                           <TableHead className="text-slate-400 text-right">Value</TableHead>
                          <TableHead className="text-slate-400 text-right">Hash</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {walletData.transactions.map(tx => (
                          <TableRow key={tx.hash} className="border-slate-700">
                            <TableCell>
                              <Badge variant="outline" className={tx.type === 'In' ? 'border-green-500/20 text-green-400' : 'border-red-500/20 text-red-400'}>
                                {tx.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-slate-400">{format(tx.date, "MMM d, HH:mm")}</TableCell>
                            <TableCell className="text-right text-slate-300 font-mono">{tx.value} {tx.token}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" asChild>
                                <a href="#" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                                  {tx.hash.slice(0, 6)}...{tx.hash.slice(-4)}
                                  <ExternalLink className="w-3 h-3 ml-2" />
                                </a>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <WalletConnector />

                {selectedContract && selectedContract.contract_type === 'token' && (
                  <TokenPriceManager
                    contract={selectedContract}
                    onPriceUpdate={handleContractUpdate}
                  />
                )}

                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Send className="w-5 h-5 text-cyan-400" />
                      Withdraw Funds Directly
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-slate-400">
                      Withdraw assets directly from the smart wallet to your connected MetaMask wallet.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-medium text-slate-400 mb-2 block">
                          Asset
                        </label>
                        <Select
                          value={withdrawAsset}
                          onValueChange={setWithdrawAsset}
                          disabled={withdrawalStatus.state === 'metamask_approval' || withdrawalStatus.state === 'confirming'}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-600">
                            {walletData.assets.map(asset => (
                               <SelectItem key={asset.symbol} value={asset.symbol}>
                                {asset.symbol}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-400 mb-2 block">
                          Amount
                        </label>
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          className="bg-slate-800 border-slate-600 text-slate-200"
                          disabled={withdrawalStatus.state === 'metamask_approval' || withdrawalStatus.state === 'confirming'}
                        />
                      </div>
                    </div>

                    {withdrawError && (
                      <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{withdrawError}</AlertDescription>
                      </Alert>
                    )}

                    {withdrawalStatus.state !== 'idle' && withdrawalStatus.message && (
                      <Alert
                        variant={withdrawalStatus.state === 'error' ? 'destructive' : 'default'}
                        className={
                          withdrawalStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                          withdrawalStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                          withdrawalStatus.state === 'metamask_approval' ? 'border-orange-500/30 bg-orange-500/10 text-orange-300' :
                          'border-blue-500/30 bg-blue-500/10 text-blue-300'
                        }
                      >
                        {withdrawalStatus.state === 'metamask_approval' || withdrawalStatus.state === 'confirming' ?
                          <Loader2 className="h-4 w-4 animate-spin" /> :
                          withdrawalStatus.state === 'success' ? <CheckCircle className="h-4 w-4" /> :
                          <AlertCircle className="h-4 w-4" />
                        }
                        <AlertTitle>
                          {withdrawalStatus.state === 'metamask_approval' ? 'MetaMask Approval' :
                           withdrawalStatus.state === 'confirming' ? 'Confirming on Blockchain' :
                           withdrawalStatus.state.charAt(0).toUpperCase() + withdrawalStatus.state.slice(1)}
                        </AlertTitle>
                        <AlertDescription>{withdrawalStatus.message}</AlertDescription>
                      </Alert>
                    )}

                    <Button
                      onClick={handleAttemptWithdraw}
                      disabled={!isUserWalletConnected || withdrawalStatus.state === 'metamask_approval' || withdrawalStatus.state === 'confirming'}
                      className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                    >
                      {withdrawalStatus.state === 'metamask_approval' ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Waiting for MetaMask...</>
                      ) : withdrawalStatus.state === 'confirming' ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Confirming Transaction...</>
                      ) : (
                        <><Send className="w-4 h-4 mr-2" />Review & Withdraw</>
                      )}
                    </Button>
                    {!isUserWalletConnected && (
                      <p className="text-xs text-center text-slate-400">
                        Please connect your wallet to enable withdrawals.
                      </p>
                    )}
                    <Alert variant="default" className="border-slate-700 bg-slate-800/20 text-slate-400">
                      <ShieldCheck className="h-4 w-4 text-green-400" />
                      <AlertTitle className="text-slate-300">Secure Withdrawal</AlertTitle>
                      <AlertDescription>
                        Withdrawals call a `mint` function on the contract ({selectedContract?.deployment_address?.slice(0, 10)}...) and require MetaMask approval plus a gas fee.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-800/20 to-slate-900/50 border-green-500/30">
                  <CardHeader>
                    <CardTitle className="text-slate-300">Total Value</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-4xl font-bold text-white">${parseFloat(walletData.totalValue).toLocaleString()}</p>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-green-400" />
                      Profitability
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-green-400">
                        <ArrowDownCircle className="w-5 h-5" />
                        <span className="font-medium">Total Inflow</span>
                      </div>
                      <span className="font-mono text-green-400">${parseFloat(walletData.stats.inflow).toLocaleString()}</span>
                    </div>
                     <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-red-400">
                        <ArrowUpCircle className="w-5 h-5" />
                        <span className="font-medium">Total Outflow</span>
                      </div>
                      <span className="font-mono text-red-400">${parseFloat(walletData.stats.outflow).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-700 pt-4">
                      <div className="flex items-center gap-2 text-white">
                        <DollarSign className="w-5 h-5" />
                        <span className="font-bold">Net Profit</span>
                      </div>
                      <span className="font-mono font-bold text-white">${parseFloat(walletData.stats.netProfit).toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          ) : selectedContractId ? (
            <motion.div key="empty" className="flex flex-col items-center justify-center text-slate-400 text-center py-12">
              <h3 className="text-lg font-semibold text-slate-300">No data available for this contract.</h3>
            </motion.div>
          ) : (
            <motion.div key="initial" className="flex flex-col items-center justify-center text-slate-400 text-center py-20 bg-slate-900/30 rounded-lg">
              <Landmark className="w-16 h-16 mb-4 text-slate-600" />
              <h3 className="text-xl font-semibold text-slate-300">Please select a contract</h3>
              <p>Choose one of your deployed contracts above to view its financial details.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
