import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, ShoppingCart, Loader2, CheckCircle } from 'lucide-react';

export default function SpendForm({
  assets,
  selectedAsset,
  onAssetChange,
  usdAmount,
  onUsdAmountChange,
  onPurchase,
  status
}) {
  const assetDetails = assets.find(a => a.symbol === selectedAsset) || {};
  const cryptoAmount = usdAmount > 0 && assetDetails.price > 0 ? usdAmount / assetDetails.price : 0;

  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-slate-200">Simulate a Purchase</CardTitle>
        <CardDescription className="text-slate-400">
          Use your mined crypto to make a simulated online payment.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4 items-end">
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">
              Funding Source
            </label>
            <Select value={selectedAsset} onValueChange={onAssetChange}>
              <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                <SelectValue placeholder="Select Asset" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                {assets.map(asset => (
                  <SelectItem key={asset.symbol} value={asset.symbol}>
                    {asset.name} ({asset.symbol}) - Bal: {asset.balance.toFixed(4)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-400 mb-2 block">
              Purchase Amount (USD)
            </label>
            <Input
              type="number"
              placeholder="100.00"
              value={usdAmount}
              onChange={e => onUsdAmountChange(e.target.value)}
              className="bg-slate-800 border-slate-600 text-slate-200"
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50">
          <div>
            <p className="text-slate-400">Amount in Crypto</p>
            <p className="text-white font-mono text-lg">
              {cryptoAmount.toFixed(8)} {selectedAsset}
            </p>
          </div>
          <ArrowRight className="w-6 h-6 text-slate-500" />
          <div>
            <p className="text-slate-400 text-right">USD Value</p>
            <p className="text-green-400 font-mono text-lg text-right">
              ${parseFloat(usdAmount || 0).toFixed(2)}
            </p>
          </div>
        </div>

        {status.message && (
          <Alert variant={status.type === 'error' ? 'destructive' : 'default'} className={status.type === 'success' ? 'border-green-500/30 bg-green-500/10 text-green-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}>
            <AlertDescription>{status.message}</AlertDescription>
          </Alert>
        )}

        <Button
          onClick={onPurchase}
          disabled={status.type === 'loading' || !usdAmount || parseFloat(usdAmount) <= 0 || cryptoAmount > assetDetails.balance}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
        >
          {status.type === 'loading' ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <ShoppingCart className="w-4 h-4 mr-2" />
          )}
          Confirm Purchase
        </Button>
        {cryptoAmount > assetDetails.balance && (
            <p className="text-sm text-center text-red-400">Insufficient balance for this purchase.</p>
        )}
      </CardContent>
    </Card>
  );
}