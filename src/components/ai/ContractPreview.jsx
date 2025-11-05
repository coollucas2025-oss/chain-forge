
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Code, Save, Copy } from "lucide-react";
import { motion } from "framer-motion";

export default function ContractPreview({ 
  contract, 
  contractDetails, 
  setContractDetails, 
  onSave 
}) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(contract);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
        <CardHeader className="border-b border-slate-700">
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <Code className="w-5 h-5 text-green-400" />
            Generated Contract Preview
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Contract Details Form */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-slate-300">Contract Name *</Label>
              <Input
                id="name"
                placeholder="MySmartContract"
                value={contractDetails.name}
                onChange={(e) => setContractDetails(prev => ({ ...prev, name: e.target.value }))}
                className="bg-slate-800 border-slate-600 text-slate-200"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="description" className="text-slate-300">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe what this contract does..."
                value={contractDetails.description}
                onChange={(e) => setContractDetails(prev => ({ ...prev, description: e.target.value }))}
                className="bg-slate-800 border-slate-600 text-slate-200 h-20"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type" className="text-slate-300">Contract Type</Label>
                <Select 
                  value={contractDetails.contractType} 
                  onValueChange={(value) => setContractDetails(prev => ({ ...prev, contractType: value }))}
                >
                  <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-600">
                    <SelectItem value="token">Token</SelectItem>
                    <SelectItem value="defi">DeFi</SelectItem>
                    <SelectItem value="nft">NFT</SelectItem>
                    <SelectItem value="dao">DAO</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="network" className="text-slate-300">Target Network</Label>
                <Select 
                  value={contractDetails.network} 
                  onValueChange={(value) => setContractDetails(prev => ({ ...prev, network: value }))}
                >
                  <SelectTrigger className="bg-slate-800 border-slate-600 text-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-600">
                    <SelectItem value="ethereum">Ethereum</SelectItem>
                    <SelectItem value="polygon">Polygon</SelectItem>
                    <SelectItem value="bsc">BSC</SelectItem>
                    <SelectItem value="arbitrum">Arbitrum</SelectItem>
                    <SelectItem value="optimism">Optimism</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Contract Code Preview */}
          <div className="relative">
            <div className="flex justify-between items-center mb-3">
              <Label className="text-slate-300">Generated Solidity Code</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                className="text-slate-400 hover:text-slate-200"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Code
              </Button>
            </div>
            <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
              <pre className="p-4 text-sm overflow-x-auto max-h-64">
                <code className="text-green-400">{contract}</code>
              </pre>
            </div>
          </div>

          {/* Save Button */}
          <Button
            onClick={onSave}
            disabled={!contractDetails.name.trim()}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Contract & Open in Editor
          </Button>
          
          <p className="text-xs text-slate-400 text-center">
            After saving, you can deploy this contract from the Deploy page
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
