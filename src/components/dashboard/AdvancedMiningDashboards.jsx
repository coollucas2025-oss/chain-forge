
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, ArrowRight, Zap, Rocket } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

const dashboards = [
  {
    title: "Mainstream Mining Clone 60 ($10 Gas)",
    url: "MainstreamMiningClone60",
    color: "from-red-500 to-orange-500"
  },
  {
    title: "Mainstream Mining Clone 61 ($10 Gas)",
    url: "MainstreamMiningClone61",
    color: "from-red-500 to-orange-500"
  },
  {
    title: "Mainstream Mining Clone 62 ($10 Gas)",
    url: "MainstreamMiningClone62",
    color: "from-red-500 to-orange-500"
  },
  {
    title: "Mainstream Mining Clone 63 ($10 Gas - 10,000x)",
    url: "MainstreamMiningClone63",
    color: "from-yellow-500 to-orange-500"
  },
  {
    title: "Mainstream Mining Clone 64 ($10 Gas - 10,000x)",
    url: "MainstreamMiningClone64",
    color: "from-yellow-500 to-orange-500"
  },
  {
    title: "Mainstream Mining Clone 65 ($10 Gas - 10,000x)",
    url: "MainstreamMiningClone65",
    color: "from-yellow-500 to-orange-500"
  },
  {
    title: "Ultra-High-Performance Mining (Clone 66)",
    url: "MainstreamMiningClone66",
    color: "from-purple-500 to-pink-500"
  },
  {
    title: "Mainstream Mining Clone 67",
    url: "MainstreamMiningClone67",
    color: "from-teal-500 to-green-500"
  },
];

export default function AdvancedMiningDashboards() {
  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-200 flex items-center gap-2">
          <Copy className="w-5 h-5 text-red-400" />
          Advanced Mining Dashboards
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {dashboards.map((dash, index) => (
          <motion.div
            key={dash.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link to={createPageUrl(dash.url)}>
              <Button
                variant="ghost"
                className="w-full justify-between h-auto p-4 hover:bg-slate-800/60 transition-all duration-300 group"
              >
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${dash.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        {dash.title.includes('10,000x') ? <Zap className="w-5 h-5 text-white" /> : 
                         dash.title.includes('Ultra-High-Performance') ? <Rocket className="w-5 h-5 text-white" /> :
                         <Copy className="w-5 h-5 text-white" />}
                    </div>
                    <div className="text-left">
                        <p className="font-semibold text-slate-200">{dash.title}</p>
                    </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors"/>
              </Button>
            </Link>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
