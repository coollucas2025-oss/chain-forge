import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Zap, CheckCircle, AlertCircle } from 'lucide-react';

export default function EthContractInteraction({ contractAddress, contractABI }) {
  const [ethAmount, setEthAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [transactionStatus, setTransactionStatus] = useState({ state: 'idle', message: '' });
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed');
      }

      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      setWalletAddress(accounts[0]);
      setIsWalletConnected(true);
      setTransactionStatus({ state: 'success', message: 'Wallet connected successfully!' });
    } catch (error) {
      setTransactionStatus({ state: 'error', message: `Failed to connect wallet: ${error.message}` });
    }
  };

  // Convert ETH to Wei
  const ethToWei = (eth) => {
    const ethValue = parseFloat(eth);
    if (isNaN(ethValue)) throw new Error('Invalid ETH amount');
    
    // Convert to Wei (1 ETH = 10^18 Wei)
    const weiValue = BigInt(Math.floor(ethValue * 1e18));
    return '0x' + weiValue.toString(16);
  };

  // Call payable contract function
  const callPayableFunction = async (functionName, functionParams = []) => {
    if (!isWalletConnected) {
      setTransactionStatus({ state: 'error', message: 'Please connect your wallet first' });
      return;
    }

    if (!ethAmount || parseFloat(ethAmount) <= 0) {
      setTransactionStatus({ state: 'error', message: 'Please enter a valid ETH amount' });
      return;
    }

    setIsLoading(true);
    setTransactionStatus({ state: 'processing', message: 'Preparing transaction...' });

    try {
      // Convert ETH to Wei
      const weiValue = ethToWei(ethAmount);
      
      setTransactionStatus({ state: 'processing', message: 'Approve transaction in MetaMask...' });

      // Example contract call with ETH value
      const transactionParams = {
        from: walletAddress,
        to: contractAddress,
        value: weiValue, // This is the key - include the ETH value
        gas: '0x5208', // Standard gas limit (adjust as needed)
        // If you have function data, include it here:
        // data: encodedFunctionCall
      };

      // For a simple ETH transfer
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParams]
      });

      setTransactionStatus({ state: 'processing', message: `Transaction sent: ${txHash.slice(0, 10)}...` });

      // Wait for confirmation
      let receipt = null;
      let attempts = 0;
      while (!receipt && attempts < 30) {
        receipt = await window.ethereum.request({ 
          method: 'eth_getTransactionReceipt', 
          params: [txHash] 
        });
        
        if (!receipt) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;
        }
      }

      if (receipt && receipt.status === '0x1') {
        setTransactionStatus({ 
          state: 'success', 
          message: `Transaction successful! ${ethAmount} ETH sent to contract.`
        });
        setEthAmount(''); // Reset form
      } else {
        throw new Error('Transaction failed on blockchain');
      }

    } catch (error) {
      console.error('Transaction error:', error);
      let errorMessage = 'Transaction failed';
      
      if (error.code === 4001) {
        errorMessage = 'Transaction rejected by user';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setTransactionStatus({ state: 'error', message: errorMessage });
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setTransactionStatus({ state: 'idle', message: '' });
      }, 10000);
    }
  };

  // For more complex contract interactions (when ethers.js is available):
  const callContractFunctionWithEthers = async () => {
    try {
      // Check if ethers is available in the global scope
      if (typeof window.ethers === 'undefined') {
        setTransactionStatus({ 
          state: 'error', 
          message: 'Ethers.js library not available. Use the regular Web3 method instead.' 
        });
        return;
      }
      
      const provider = new window.ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      
      // Create contract instance
      const contract = new window.ethers.Contract(contractAddress, contractABI, signer);
      
      // Convert ETH to Wei using ethers utility
      const weiAmount = window.ethers.utils.parseEther(ethAmount);
      
      // Call payable function with ETH value
      const transaction = await contract.somePayableFunction(
        // function parameters here
        {
          value: weiAmount, // This sends ETH with the function call
          gasLimit: 300000 // Optional: set gas limit
        }
      );
      
      setTransactionStatus({ state: 'processing', message: 'Waiting for confirmation...' });
      
      // Wait for transaction to be mined
      const receipt = await transaction.wait();
      
      setTransactionStatus({ 
        state: 'success', 
        message: `Function called successfully! Transaction: ${receipt.transactionHash}`
      });
      
    } catch (error) {
      setTransactionStatus({ state: 'error', message: error.message });
    }
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-400" />
          Smart Contract Interaction with ETH
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Wallet Connection */}
        {!isWalletConnected ? (
          <Button onClick={connectWallet} className="w-full bg-blue-600 hover:bg-blue-700">
            Connect MetaMask Wallet
          </Button>
        ) : (
          <Alert className="border-green-500/30 bg-green-500/10 text-green-300">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Wallet Connected</AlertTitle>
            <AlertDescription>
              Address: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </AlertDescription>
          </Alert>
        )}

        {/* ETH Amount Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">
            ETH Amount to Send
          </label>
          <Input
            type="number"
            step="0.001"
            placeholder="0.1"
            value={ethAmount}
            onChange={(e) => setEthAmount(e.target.value)}
            className="bg-slate-800 border-slate-600 text-slate-200"
            disabled={isLoading || !isWalletConnected}
          />
          <p className="text-xs text-slate-400">
            Amount in ETH (will be converted to Wei automatically)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={() => callPayableFunction('deposit')}
            disabled={isLoading || !isWalletConnected || !ethAmount}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Send ETH to Contract'
            )}
          </Button>

          <Button
            onClick={callContractFunctionWithEthers}
            disabled={isLoading || !isWalletConnected || !ethAmount}
            variant="outline"
            className="w-full border-slate-600 text-slate-300"
          >
            Call Contract Function (Ethers.js)
          </Button>
        </div>

        {/* Status Messages */}
        {transactionStatus.state !== 'idle' && (
          <Alert className={`${
            transactionStatus.state === 'success' 
              ? 'border-green-500/30 bg-green-500/10 text-green-300'
              : transactionStatus.state === 'error'
              ? 'border-red-500/30 bg-red-500/10 text-red-300'
              : 'border-blue-500/30 bg-blue-500/10 text-blue-300'
          }`}>
            {transactionStatus.state === 'processing' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : transactionStatus.state === 'success' ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertTitle>
              {transactionStatus.state === 'processing' ? 'Processing' : 
               transactionStatus.state === 'success' ? 'Success' : 'Error'}
            </AlertTitle>
            <AlertDescription>{transactionStatus.message}</AlertDescription>
          </Alert>
        )}

        {/* Instructions */}
        <div className="text-sm text-slate-400 space-y-2">
          <p><strong>How it works:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>Enter ETH amount in the input field</li>
            <li>The amount is automatically converted to Wei</li>
            <li>Click button to send ETH with the contract call</li>
            <li>Approve the transaction in MetaMask</li>
            <li>Wait for blockchain confirmation</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}