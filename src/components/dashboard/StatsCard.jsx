import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function StatsCard({ title, value, icon: Icon, gradient, trend }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-xl overflow-hidden group hover:border-slate-600 transition-all duration-300 shadow-lg hover:shadow-xl">
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 group-hover:opacity-20 transition-all duration-500`} />
        <CardHeader className="pb-2 relative z-10">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
              <p className="text-2xl md:text-3xl font-bold text-slate-100 mt-2">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
              <Icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          {trend && (
            <p className="text-xs md:text-sm text-slate-400">{trend}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}