
import React, { useState, useEffect } from "react";
import { SmartContract } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Code,
  Save,
  Play,
  FileText,
  Zap,
  CheckCircle,
  AlertCircle,
  Database,
  Copy
} from "lucide-react";
import { motion } from "framer-motion";
import MiningPasswordPrompt from '../components/auth/MiningPasswordPrompt';

export default function CodeEditor() {
  const [contracts, setContracts] = useState([]);
  const [selectedContract, setSelectedContract] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [contractData, setContractData] = useState({
    name: "",
    description: "",
    solidity_code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MyContract {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not the owner");
        _;
    }

    // Add your contract logic here
}`,
    contract_type: "custom",
    network: "ethereum",
    token_price: 1.0,
    total_supply: 1000000000
  });
  const [isAuthorized, setIsAuthorized] = useState(window.miningAccessGranted || false);

  useEffect(() => {
    if (!isAuthorized) return;
    loadContracts();
  }, [isAuthorized]);

  const loadContracts = async () => {
    const data = await SmartContract.list("-created_date");
    setContracts(data);
    
    // Check if MyToken exists, if not create it
    const myTokenExists = data.find(c => c.name === "MyToken");
    if (!myTokenExists) {
      await SmartContract.create({
        name: "MyToken",
        description: "ERC-20 token with transfer functionality",
        solidity_code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MyToken {
    string public name = "MyToken";
    string public symbol = "MTK";
    uint8 public decimals = 18;
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 value);

    constructor(uint256 _initialSupply) {
        totalSupply = _initialSupply * (10 ** uint256(decimals));
        balanceOf[msg.sender] = totalSupply;
    }

    function transfer(address _to, uint256 _value) public returns (bool success) {
        require(_to != address(0), "Invalid address");
        require(balanceOf[msg.sender] >= _value, "Insufficient balance");

        balanceOf[msg.sender] -= _value;
        balanceOf[_to] += _value;
        emit Transfer(msg.sender, _to, _value);
        return true;
    }
}`,
        contract_type: "token",
        network: "ethereum",
        status: "deployed",
        deployment_address: "0x" + Math.random().toString(16).substr(2, 40),
        ai_generated: false,
        total_supply: 1000,
        token_price: 1.0
      });
      
      // Reload to show the new contract
      const updatedData = await SmartContract.list("-created_date");
      setContracts(updatedData);
    }
  };

  const handleSave = async () => {
    try {
      if (selectedContract) {
        await SmartContract.update(selectedContract.id, contractData);
      } else {
        const newContract = await SmartContract.create({
          ...contractData,
          status: "draft"
        });
        setSelectedContract(newContract);
      }
      loadContracts();
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving contract:", error);
    }
  };

  const handleNewContract = () => {
    setSelectedContract(null);
    setContractData({
      name: "",
      description: "",
      solidity_code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MyContract {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not the owner");
        _;
    }

    // Add your contract logic here
}`,
      contract_type: "custom",
      network: "ethereum",
      token_price: 1.0,
      total_supply: 1000000000
    });
    setIsEditing(true);
  };

  const handleSelectContract = (contract) => {
    setSelectedContract(contract);
    setContractData({
      ...contract,
      token_price: contract.token_price || 1.0,
      total_supply: contract.total_supply || 1000000000
    });
    setIsEditing(false);
  };

  if (!isAuthorized) {
    return <MiningPasswordPrompt onSuccess={() => {
      setIsAuthorized(true);
      window.miningAccessGranted = true;
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 via-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
            Smart Contract Editor
          </h1>
          <p className="text-slate-400 text-lg">
            Write, edit, and manage your Solidity smart contracts
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Contract List */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader className="border-b border-slate-700">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-slate-200 text-lg">Contracts</CardTitle>
                  <Button
                    size="sm"
                    onClick={handleNewContract}
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    <FileText className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {contracts.map((contract) => (
                    <div
                      key={contract.id}
                      onClick={() => handleSelectContract(contract)}
                      className={`p-4 border-b border-slate-700 cursor-pointer hover:bg-slate-800/50 transition-colors ${
                        selectedContract?.id === contract.id ? 'bg-slate-800/50 border-l-4 border-l-green-500' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-slate-200 truncate">{contract.name}</h3>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            contract.status === 'deployed'
                              ? 'border-green-500/20 text-green-400'
                              : contract.status === 'compiled'
                              ? 'border-blue-500/20 text-blue-400'
                              : 'border-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {contract.status}
                        </Badge>
                      </div>

                      {/* Show deployment address if deployed */}
                      {contract.deployment_address && (
                        <div className="mb-2 p-2 bg-green-900/20 border border-green-700/30 rounded text-xs">
                          <div className="flex items-center gap-1 mb-1">
                            <CheckCircle className="w-3 h-3 text-green-400" />
                            <span className="text-green-300 font-medium">Deployed</span>
                          </div>
                          <code className="text-green-400 font-mono text-xs block truncate">
                            {contract.deployment_address}
                          </code>
                          <span className="text-green-300 text-xs capitalize">{contract.network}</span>
                        </div>
                      )}

                      <p className="text-xs text-slate-400 truncate">{contract.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs text-slate-400 border-slate-600">
                          {contract.contract_type}
                        </Badge>
                        {contract.ai_generated && (
                          <Badge variant="outline" className="text-xs text-purple-400 border-purple-500/20">
                            AI
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Code Editor */}
          <div className="lg:col-span-3">
            <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
              <CardHeader className="border-b border-slate-700">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-slate-200 flex items-center gap-2">
                    <Code className="w-5 h-5 text-green-400" />
                    {selectedContract ? selectedContract.name : "New Contract"}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(!isEditing)}
                      className="border-slate-600 text-slate-400"
                    >
                      {isEditing ? "View" : "Edit"}
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleSave}
                      disabled={!isEditing}
                      className="bg-gradient-to-r from-green-600 to-emerald-600"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Show deployment info at the top if contract is deployed */}
                {selectedContract && selectedContract.deployment_address && (
                  <div className="p-4 bg-green-900/20 border border-green-700/30 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <h3 className="font-semibold text-green-300">Contract Deployed Successfully</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <label className="text-green-300 font-medium">Contract Address:</label>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-green-400 font-mono bg-slate-800 px-2 py-1 rounded">
                            {selectedContract.deployment_address}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigator.clipboard.writeText(selectedContract.deployment_address)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className="text-green-300 font-medium">Network:</label>
                        <p className="text-green-400 mt-1 capitalize">{selectedContract.network}</p>
                      </div>
                    </div>
                  </div>
                )}

                {isEditing && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Contract Name
                      </label>
                      <Input
                        placeholder="MySmartContract"
                        value={contractData.name}
                        onChange={(e) => setContractData(prev => ({ ...prev, name: e.target.value }))}
                        className="bg-slate-800 border-slate-600 text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Contract Type
                      </label>
                      <Select
                        value={contractData.contract_type}
                        onValueChange={(value) => setContractData(prev => ({ ...prev, contract_type: value }))}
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

                    {contractData.contract_type === 'token' && (
                      <>
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-2 block">
                            Initial Token Price (USD)
                          </label>
                          <Input
                            type="number"
                            step="0.0001"
                            placeholder="1.0000"
                            value={contractData.token_price}
                            onChange={(e) => setContractData(prev => ({ ...prev, token_price: parseFloat(e.target.value) || 1.0 }))}
                            className="bg-slate-800 border-slate-600 text-slate-200"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-2 block">
                            Total Supply
                          </label>
                          <Input
                            type="number"
                            placeholder="1000000000"
                            value={contractData.total_supply}
                            onChange={(e) => setContractData(prev => ({ ...prev, total_supply: parseInt(e.target.value) || 1000000000 }))}
                            className="bg-slate-800 border-slate-600 text-slate-200"
                          />
                        </div>
                      </>
                    )}

                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-slate-300 mb-2 block">
                        Description
                      </label>
                      <Textarea
                        placeholder="Describe what this contract does..."
                        value={contractData.description}
                        onChange={(e) => setContractData(prev => ({ ...prev, description: e.target.value }))}
                        className="bg-slate-800 border-slate-600 text-slate-200 h-20"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-slate-300 mb-2 block">
                    Solidity Code
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={contractData.solidity_code}
                      onChange={(e) => setContractData(prev => ({ ...prev, solidity_code: e.target.value }))}
                      className="bg-slate-800 border-slate-600 text-slate-200 font-mono text-sm h-96"
                      placeholder="// Your Solidity code here..."
                    />
                  ) : (
                    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                      <pre className="p-4 text-sm overflow-x-auto h-96 overflow-y-auto">
                        <code className="text-green-400">{contractData.solidity_code}</code>
                      </pre>
                    </div>
                  )}
                </div>

                {selectedContract && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-700">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <div>
                        <p className="text-sm font-medium text-slate-300">Status</p>
                        <p className="text-sm text-slate-400 capitalize">{selectedContract.status}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                      <Zap className="w-5 h-5 text-blue-400" />
                      <div>
                        <p className="text-sm font-medium text-slate-300">Network</p>
                        <p className="text-sm text-slate-400 capitalize">{selectedContract.network}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                      <AlertCircle className="w-5 h-5 text-orange-400" />
                      <div>
                        <p className="text-sm font-medium text-slate-300">Gas Estimate</p>
                        <p className="text-sm text-slate-400">
                          {selectedContract.gas_estimate ? `${selectedContract.gas_estimate} gas` : "Not calculated"}
                        </p>
                      </div>
                    </div>
                    {selectedContract.bytecode ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30 cursor-pointer hover:bg-slate-800/60 transition-colors">
                            <Database className="w-5 h-5 text-purple-400" />
                            <div>
                              <p className="text-sm font-medium text-slate-300">Bytecode</p>
                              <p className="text-sm text-slate-400">Generated</p>
                            </div>
                          </div>
                        </DialogTrigger>
                        <DialogContent className="bg-slate-900 border-slate-700 max-w-2xl">
                          <DialogHeader>
                            <DialogTitle className="text-slate-200">Contract Bytecode</DialogTitle>
                          </DialogHeader>
                          <div className="mt-4">
                            <pre className="bg-slate-800 p-4 rounded-lg text-xs text-green-400 overflow-x-auto max-h-64 border border-slate-600">
                              <code>{selectedContract.bytecode}</code>
                            </pre>
                            <Button
                              onClick={() => navigator.clipboard.writeText(selectedContract.bytecode)}
                              className="mt-4 w-full"
                              variant="outline"
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Copy Bytecode
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/30">
                        <Database className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm font-medium text-slate-300">Bytecode</p>
                          <p className="text-sm text-slate-400">Not compiled</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
