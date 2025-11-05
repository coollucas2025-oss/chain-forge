import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Coins, Shield, Zap, Users } from "lucide-react";
import { motion } from "framer-motion";

const templates = [
  {
    name: "ERC-20 Token",
    description: "Standard fungible token contract",
    icon: Coins,
    color: "from-yellow-500 to-orange-500",
    prompt: "Create a complete ERC-20 token contract with name 'MyToken', symbol 'MTK', total supply of 1,000,000 tokens, and include mint and burn functions for the owner."
  },
  {
    name: "NFT Collection",
    description: "ERC-721 non-fungible token",
    icon: Shield,
    color: "from-purple-500 to-pink-500",
    prompt: "Create an ERC-721 NFT contract for a collection called 'MyNFTs' with minting functions, metadata URI support, and owner-only minting capabilities."
  },
  {
    name: "Staking Contract",
    description: "Token staking with rewards",
    icon: Zap,
    color: "from-green-500 to-emerald-500",
    prompt: "Create a staking contract where users can stake ERC-20 tokens to earn rewards over time. Include functions for staking, unstaking, and reward calculation."
  },
  {
    name: "DAO Governance",
    description: "Decentralized organization voting",
    icon: Users,
    color: "from-blue-500 to-cyan-500",
    prompt: "Create a DAO governance contract with proposal creation, voting mechanisms, and execution functions. Include token-weighted voting and timelock features."
  }
];

export default function TemplateSelector({ onSelect }) {
  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader className="border-b border-slate-700">
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-400" />
          Contract Templates
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-3">
        {templates.map((template, index) => (
          <motion.div
            key={template.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Button
              variant="ghost"
              className="w-full justify-start h-auto p-4 hover:bg-slate-800/60 transition-all duration-300 group"
              onClick={() => onSelect(template.prompt)}
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${template.color} flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300`}>
                <template.icon className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-slate-200">{template.name}</p>
                <p className="text-sm text-slate-400">{template.description}</p>
              </div>
            </Button>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}