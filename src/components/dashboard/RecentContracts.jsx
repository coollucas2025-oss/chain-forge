import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Code, ExternalLink, RefreshCw, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const statusColors = {
  draft: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  compiled: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  deployed: "bg-green-500/10 text-green-400 border-green-500/20",
  verified: "bg-purple-500/10 text-purple-400 border-purple-500/20"
};

const typeColors = {
  token: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  defi: "bg-green-500/10 text-green-400 border-green-500/20",
  nft: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  dao: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  custom: "bg-slate-500/10 text-slate-400 border-slate-500/20"
};

export default function RecentContracts({ contracts, isLoading, onRefresh }) {
  return (
    <Card className="bg-slate-900/50 border-slate-700 backdrop-blur-xl">
      <CardHeader className="border-b border-slate-700">
        <div className="flex justify-between items-center">
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <Code className="w-5 h-5 text-green-400" />
            Recent Smart Contracts
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="border-slate-600 text-slate-400 hover:text-slate-200"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {contracts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Code className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-300 mb-2">No contracts yet</h3>
            <p className="text-slate-400 mb-4">Create your first smart contract to get started</p>
            <Button className="bg-gradient-to-r from-green-600 to-emerald-600">
              <Zap className="w-4 h-4 mr-2" />
              Create Contract
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700">
                  <TableHead className="text-slate-400">Name</TableHead>
                  <TableHead className="text-slate-400">Type</TableHead>
                  <TableHead className="text-slate-400">Status</TableHead>
                  <TableHead className="text-slate-400">Network</TableHead>
                  <TableHead className="text-slate-400">Created</TableHead>
                  <TableHead className="text-slate-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contracts.map((contract, index) => (
                  <motion.tr
                    key={contract.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-slate-700 hover:bg-slate-800/30 transition-colors"
                  >
                    <TableCell>
                      <div>
                        <p className="font-semibold text-slate-200">{contract.name}</p>
                        {contract.ai_generated && (
                          <Badge variant="outline" className="border-purple-500/20 text-purple-400 text-xs mt-1">
                            AI Generated
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={typeColors[contract.contract_type]}>
                        {contract.contract_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusColors[contract.status]}>
                        {contract.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-300 capitalize">{contract.network}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-400">
                        {format(new Date(contract.created_date), "MMM d, yyyy")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-200">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}