import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, Code, Rocket, FileText, Zap, Coins, PieChart, RadioTower, DollarSign, Bot, Megaphone, Pickaxe } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

const actions = [
  {
    title: "MyToken Mining",
    description: "Mine WBTC/WETH with AI boost",
    icon: Pickaxe,
    url: "MyTokenMining",
    color: "from-blue-500 to-sky-500"
  },
  {
    title: "New Cryptocurrency",
    description: "Launch your ERC-20 token",
    icon: Coins,
    url: "AIAssistant",
    color: "from-yellow-500 to-orange-500"
  },
  {
    title: "Distribution Plan",
    description: "Plan your tokenomics",
    icon: PieChart,
    url: "DistributionPlanner",
    color: "from-teal-500 to-cyan-500"
  },
  {
    title: "Marketing AI",
    description: "Viral social media campaigns",
    icon: Megaphone,
    url: "MarketingAssistant",
    color: "from-pink-500 to-purple-500"
  },
  {
    title: "Automate Functions",
    description: "Set up smart automations",
    icon: Bot,
    url: "AutomationHub",
    color: "from-cyan-500 to-blue-500"
  },
  {
    title: "Event-Driven Minting",
    description: "Automate minting with oracles",
    icon: RadioTower,
    url: "EventDrivenMinting",
    color: "from-pink-500 to-purple-500"
  },
  {
    title: "Monetization AI",
    description: "Generate revenue strategies",
    icon: DollarSign,
    url: "MonetizationAssistant",
    color: "from-green-500 to-emerald-500"
  },
  {
    title: "AI Generate",
    description: "Create contracts with AI",
    icon: Brain,
    url: "AIAssistant",
    color: "from-purple-500 to-pink-500"
  },
  {
    title: "Deploy",
    description: "Deploy to blockchain",
    icon: Rocket,
    url: "Deploy",
    color: "from-blue-500 to-cyan-500"
  }
];

export default function QuickActions() {
  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={createPageUrl(action.url)}>
              <Button
                variant="ghost"
                className="w-full justify-start h-auto p-4 hover:bg-slate-800/60 transition-all duration-300 group"
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-slate-200">{action.title}</p>
                  <p className="text-sm text-slate-400">{action.description}</p>
                </div>
              </Button>
            </Link>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}