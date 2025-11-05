import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowRight, CheckCircle, AlertTriangle, Send, Link as LinkIcon, Wallet, ExternalLink } from 'lucide-react';

// Basic configuration for supported networks
const SUPPORTED_NETWORKS = {
  '0x1': { name: 'Ethereum', symbol: 'ETH', explorer: 'https://etherscan.io/tx/' },
  '0xaa36a7': { name: 'Sepolia Testnet', symbol: 'ETH', explorer: 'https://sepolia.etherscan.io/tx/' },
  '0x89': { name: 'Polygon', symbol: 'MATIC', explorer: 'https://polygonscan.com/tx/' },
  '0x38': { name: 'BNB Smart Chain', symbol: 'BNB', explorer: 'https://bscscan.com/tx/' },
};

export default function SecureTransfer() {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [currentChainId, setCurrentChainId] = useState('');
  const [isNativeTransfer, setIsNativeTransfer] = useState(true);
  
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [tokenContract, setTokenContract] = useState('');
  
  const [txStatus, setTxStatus] = useState({ state: 'idle', message: '', hash: null });
  const [gasEstimate, setGasEstimate] = useState(null);
  const [error, setError] = useState('');

  // Check connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          handleConnection(accounts[0]);
        }
        window.ethereum.on('accountsChanged', (newAccounts) => {
          if (newAccounts.length > 0) handleConnection(newAccounts[0]);
          else handleDisconnect();
        });
        window.ethereum.on('chainChanged', (chainId) => {
          setCurrentChainId(chainId);
          setError('');
        });
      }
    };
    checkConnection();
  }, []);

  const handleConnection = async (address) => {
    setWalletAddress(address);
    setIsConnected(true);
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    setCurrentChainId(chainId);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setWalletAddress('');
    setCurrentChainId('');
  };

  const connectWallet = async () => {
    setError('');
    if (!window.ethereum) {
      setError('MetaMask is not installed. Please install it to continue.');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      handleConnection(accounts[0]);
    } catch (e) {
      setError('Wallet connection was rejected.');
    }
  };

  // Gas Fee Estimation
  useEffect(() => {
    const estimateGas = async () => {
      if (!isConnected || !amount || !recipient || !/^(0x)?[0-9a-fA-F]{40}$/.test(recipient)) {
        setGasEstimate(null);
        return;
      }

      try {
        const gasPrice = await window.ethereum.request({ method: 'eth_gasPrice' });
        const gasPriceBigInt = BigInt(gasPrice);
        const gasLimit = isNativeTransfer ? 21000n : 50000n; // Standard limits
        const fee = gasPriceBigInt * gasLimit;
        const feeInNative = Number(fee) / 1e18;
        const network = SUPPORTED_NETWORKS[currentChainId];
        setGasEstimate(`${feeInNative.toFixed(6)} ${network?.symbol || 'ETH'}`);
      } catch (e) {
        setGasEstimate('N/A');
      }
    };
    estimateGas();
  }, [isConnected, amount, recipient, isNativeTransfer, currentChainId]);


  const handleSendTransaction = async () => {
    setError('');
    if (!/^(0x)?[0-9a-fA-F]{40}$/.test(recipient)) {
      setError('Invalid recipient address.');
      return;
    }
    if (parseFloat(amount) <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }
    if (!isNativeTransfer && !/^(0x)?[0-9a-fA-F]{40}$/.test(tokenContract)) {
      setError('Invalid token contract address.');
      return;
    }

    setTxStatus({ state: 'signing', message: 'Building transaction...', hash: null });

    try {
      const nonce = await window.ethereum.request({ method: 'eth_getTransactionCount', params: [walletAddress, 'pending'] });
      const gasPrice = await window.ethereum.request({ method: 'eth_gasPrice' });

      let txParams;
      if (isNativeTransfer) {
        txParams = {
          from: walletAddress,
          to: recipient,
          value: '0x' + (parseFloat(amount) * 1e18).toString(16),
          gasPrice,
          gas: '0x5208', // 21000
          nonce,
          chainId: currentChainId,
        };
      } else { // ERC-20 Token Transfer
        const amountInSmallestUnit = BigInt(Math.floor(parseFloat(amount) * 1e18)); // Assuming 18 decimals
        const transferData = `0xa9059cbb${recipient.slice(2).padStart(64, '0')}${amountInSmallestUnit.toString(16).padStart(64, '0')}`;
        txParams = {
          from: walletAddress,
          to: tokenContract,
          value: '0x0',
          data: transferData,
          gasPrice,
          gas: '0xC350', // 50000
          nonce,
          chainId: currentChainId,
        };
      }
      
      setTxStatus({ state: 'signing', message: 'Please approve the transaction in your wallet.', hash: null });
      
      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [txParams],
      });

      setTxStatus({ state: 'confirming', message: 'Transaction broadcasted. Awaiting confirmation...', hash: txHash });

      let receipt = null;
      while (receipt === null) {
        try {
          receipt = await window.ethereum.request({ method: 'eth_getTransactionReceipt', params: [txHash] });
        } catch (e) {
          // Node might not have the receipt yet
        }
        await new Promise(resolve => setTimeout(resolve, 2000)); // Poll every 2 seconds
      }

      if (receipt.status === '0x1') {
        setTxStatus({ state: 'success', message: 'Transaction confirmed successfully!', hash: txHash });
      } else {
        throw new Error('Transaction failed on the blockchain (reverted).');
      }

    } catch (e) {
      const errorMessage = e.code === 4001 ? 'Transaction rejected by user.' : e.message;
      setTxStatus({ state: 'error', message: errorMessage, hash: null });
    }
  };

  const currentNetwork = SUPPORTED_NETWORKS[currentChainId];
  const isFormDisabled = !isConnected || !currentNetwork || ['signing', 'confirming'].includes(txStatus.state);

  return (
    <Card className="bg-slate-900/50 border-purple-500/30 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-purple-300 flex items-center gap-2">
          <Send className="w-5 h-5" />
          Secure Crypto Transfer
        </CardTitle>
        <CardDescription className="text-purple-400/70">
          Send assets directly from your connected wallet.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!isConnected ? (
          <div className="text-center">
            <p className="text-slate-400 mb-4">Connect your wallet to begin.</p>
            <Button onClick={connectWallet} className="bg-purple-600 hover:bg-purple-700">
              <Wallet className="w-4 h-4 mr-2" /> Connect Wallet
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3 bg-slate-800/50 rounded-lg text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Status:</span>
                <span className="text-green-400 font-medium">Connected</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-slate-400">Address:</span>
                <span className="font-mono text-slate-300">{`${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`}</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-slate-400">Network:</span>
                <span className="font-medium text-slate-300">{currentNetwork?.name || 'Unsupported'}</span>
              </div>
            </div>
            
            {!currentNetwork && (
                <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>Your connected network is not supported. Please switch to Ethereum, Polygon, or BSC.</AlertDescription>
                </Alert>
            )}

            <div className="flex items-center space-x-2">
                <Label htmlFor="transfer-type" className={`font-medium ${!isNativeTransfer ? 'text-slate-400' : 'text-slate-200'}`}>
                    Native ({currentNetwork?.symbol || 'Coin'})
                </Label>
                <Switch 
                    id="transfer-type" 
                    checked={!isNativeTransfer} 
                    onCheckedChange={(checked) => setIsNativeTransfer(!checked)} 
                    disabled={isFormDisabled}
                />
                <Label htmlFor="transfer-type" className={`font-medium ${isNativeTransfer ? 'text-slate-400' : 'text-slate-200'}`}>Token (ERC-20)</Label>
            </div>

            {!isNativeTransfer && (
                <Input
                    placeholder="Token Contract Address"
                    value={tokenContract}
                    onChange={(e) => setTokenContract(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-slate-200"
                    disabled={isFormDisabled}
                />
            )}

            <Input
              placeholder="Recipient Wallet Address"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-200"
              disabled={isFormDisabled}
            />
            <Input
              type="number"
              placeholder="Amount to Send"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-200"
              disabled={isFormDisabled}
            />
            
            <div className="text-xs text-slate-400 h-4">
                {gasEstimate && `Est. Gas Fee: ~${gasEstimate}`}
            </div>

            <Button onClick={handleSendTransaction} className="w-full bg-purple-600 hover:bg-purple-700" disabled={isFormDisabled}>
              {txStatus.state === 'signing' || txStatus.state === 'confirming' ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Transaction
                </>
              )}
            </Button>
            
            {error && (
                <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {txStatus.state !== 'idle' && (
              <Alert className={`mt-4 ${
                txStatus.state === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' :
                txStatus.state === 'error' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                'border-blue-500/30 bg-blue-500/10 text-blue-300'
              }`}>
                {txStatus.state === 'confirming' || txStatus.state === 'signing' ? <Loader2 className="w-4 h-4 animate-spin" /> : txStatus.state === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <AlertTitle>{txStatus.state.charAt(0).toUpperCase() + txStatus.state.slice(1)}</AlertTitle>
                <AlertDescription>
                    {txStatus.message}
                    {txStatus.hash && (
                        <a 
                            href={`${currentNetwork.explorer}${txStatus.hash}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-blue-400 hover:text-blue-300 font-semibold underline block mt-2"
                        >
                           <ExternalLink className="w-3 h-3 inline-block mr-1" /> View on Explorer
                        </a>
                    )}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}