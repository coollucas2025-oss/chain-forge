import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, Wallet } from 'lucide-react';

export default function UniversalWithdrawal({ 
  availableBalance = 0, 
  currency = 'ETH',
  onWithdraw,
  isProcessing = false,
  show = true 
}) {
  const [showDialog, setShowDialog] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('metamask');

  const ethPrice = 3450;

  const safeToFixed = (value, decimals = 6) => {
    const num = parseFloat(value);
    return isNaN(num) ? '0.000000' : num.toFixed(decimals);
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    
    if (!amount || amount <= 0) {
      alert('Invalid amount');
      return;
    }
    
    if (amount > availableBalance) {
      alert(`Insufficient balance. Available: ${safeToFixed(availableBalance)} ${currency}`);
      return;
    }

    if (onWithdraw) {
      await onWithdraw({
        amount,
        method: withdrawMethod,
        address: withdrawMethod === 'coinbase' ? withdrawAddress : null
      });
    }

    setWithdrawAmount('');
    setWithdrawAddress('');
    setShowDialog(false);
  };

  if (!show || availableBalance <= 0) return null;

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700" size="lg">
          <Send className="w-5 h-5 mr-2" />
          Withdraw
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-slate-900 border-slate-700 text-slate-200 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Wallet className="w-6 h-6 text-green-400" />
            Withdraw {currency}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
            <p className="text-sm text-slate-400 mb-1">Available Balance</p>
            <p className="text-2xl font-bold text-green-400">{safeToFixed(availableBalance)} {currency}</p>
            <p className="text-sm text-slate-500">~${(availableBalance * ethPrice).toFixed(2)} USD</p>
          </div>
          
          <Tabs value={withdrawMethod} onValueChange={setWithdrawMethod}>
            <TabsList className="grid w-full grid-cols-2 bg-slate-800">
              <TabsTrigger value="metamask">MetaMask</TabsTrigger>
              <TabsTrigger value="coinbase">Coinbase</TabsTrigger>
            </TabsList>
            
            <TabsContent value="metamask" className="space-y-4 mt-4">
              <Alert className="border-blue-500/50 bg-blue-500/10">
                <AlertDescription className="text-blue-300 text-sm">
                  💼 Withdraw directly to your connected MetaMask wallet
                </AlertDescription>
              </Alert>
              
              <div>
                <Label htmlFor="amount-metamask" className="text-slate-300">Amount ({currency})</Label>
                <Input 
                  id="amount-metamask" 
                  type="number" 
                  step="0.000001" 
                  placeholder="0.000000" 
                  value={withdrawAmount} 
                  onChange={(e) => setWithdrawAmount(e.target.value)} 
                  className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                  disabled={isProcessing}
                />
                <div className="flex gap-2 mt-2">
                  {[0.25, 0.5, 0.75, 1].map(pct => (
                    <Button 
                      key={pct}
                      size="sm" 
                      variant="outline" 
                      type="button" 
                      onClick={() => setWithdrawAmount(safeToFixed(availableBalance * pct))} 
                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                      disabled={isProcessing}
                    >
                      {pct === 1 ? 'MAX' : `${pct * 100}%`}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="coinbase" className="space-y-4 mt-4">
              <Alert className="border-blue-500/50 bg-blue-500/10">
                <AlertDescription className="text-blue-300 text-sm">
                  📧 Enter your Coinbase email or {currency} address
                </AlertDescription>
              </Alert>
              
              <div>
                <Label htmlFor="coinbase-address" className="text-slate-300">Coinbase Email or Address</Label>
                <Input 
                  id="coinbase-address" 
                  type="text" 
                  placeholder="you@example.com or 0x..." 
                  value={withdrawAddress} 
                  onChange={(e) => setWithdrawAddress(e.target.value)} 
                  className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                  disabled={isProcessing}
                />
              </div>
              
              <div>
                <Label htmlFor="amount-coinbase" className="text-slate-300">Amount ({currency})</Label>
                <Input 
                  id="amount-coinbase" 
                  type="number" 
                  step="0.000001" 
                  placeholder="0.000000" 
                  value={withdrawAmount} 
                  onChange={(e) => setWithdrawAmount(e.target.value)} 
                  className="bg-slate-800 border-slate-600 text-slate-200 mt-2"
                  disabled={isProcessing}
                />
                <div className="flex gap-2 mt-2">
                  {[0.25, 0.5, 0.75, 1].map(pct => (
                    <Button 
                      key={pct}
                      size="sm" 
                      variant="outline" 
                      type="button" 
                      onClick={() => setWithdrawAmount(safeToFixed(availableBalance * pct))} 
                      className="border-slate-600 text-slate-400 text-xs hover:bg-slate-700"
                      disabled={isProcessing}
                    >
                      {pct === 1 ? 'MAX' : `${pct * 100}%`}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <DialogFooter className="gap-2">
          <Button 
            variant="outline" 
            onClick={() => setShowDialog(false)} 
            className="border-slate-600"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleWithdraw} 
            disabled={isProcessing || !withdrawAmount || (withdrawMethod === 'coinbase' && !withdrawAddress)} 
            className="bg-gradient-to-r from-green-600 to-emerald-600"
          >
            {isProcessing ? 'Processing...' : `Withdraw ${withdrawAmount ? parseFloat(withdrawAmount).toFixed(6) : ''} ${currency}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}