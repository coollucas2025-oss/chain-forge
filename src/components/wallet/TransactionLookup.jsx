import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ExternalLink, AlertCircle } from 'lucide-react';
import { Alert, AlertTitle } from '@/components/ui/alert';

const EXPLORER_URLS = {
  '0x1': 'https://etherscan.io/tx/', // Ethereum Mainnet
  '0xaa36a7': 'https://sepolia.etherscan.io/tx/', // Sepolia Testnet
  'btc': 'https://www.blockchain.com/btc/tx/', // Bitcoin
};

export default function TransactionLookup() {
  const [txHash, setTxHash] = useState('');
  const [network, setNetwork] = useState('0xaa36a7'); // Default to Sepolia
  const [error, setError] = useState('');

  const handleLookup = () => {
    setError('');
    if (!txHash.trim()) {
      setError('Please enter a transaction hash.');
      return;
    }
    
    if (network !== 'btc' && (!txHash.startsWith('0x') || txHash.length !== 66)) {
        setError('Invalid Ethereum transaction hash format. It must be a 66-character string starting with "0x".');
        return;
    }

    const baseUrl = EXPLORER_URLS[network];
    const url = `${baseUrl}${txHash}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Search className="w-5 h-5 text-blue-400" />
          Transaction Hash Lookup
        </CardTitle>
        <CardDescription className="text-slate-400">
          Manually enter a transaction hash to verify its status on the blockchain.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={network} onValueChange={setNetwork}>
            <SelectTrigger className="w-full sm:w-[180px] bg-slate-800 border-slate-600 text-slate-200">
              <SelectValue placeholder="Select Network" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-600">
              <SelectItem value="0xaa36a7">Sepolia (ETH)</SelectItem>
              <SelectItem value="0x1">Mainnet (ETH)</SelectItem>
              <SelectItem value="btc">Bitcoin</SelectItem>
            </SelectContent>
          </Select>
          <Input
            placeholder="Enter transaction hash..."
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            className="bg-slate-800 border-slate-600 text-slate-200 font-mono"
          />
        </div>
        {error && (
            <Alert variant="destructive" className="border-red-500/30 bg-red-500/10 text-red-300 text-xs">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{error}</AlertTitle>
            </Alert>
        )}
        <Button onClick={handleLookup} className="w-full">
          <ExternalLink className="w-4 h-4 mr-2" />
          Look Up on Block Explorer
        </Button>
      </CardContent>
    </Card>
  );
}