
import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Loader2, 
  Lock,
  Unlock,
  AlertTriangle,
  FileText,
  DollarSign,
  User,
  Calendar,
  TrendingUp,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

const ADMIN_PASSWORD = "Rangersoak88!";

export default function WithdrawalApprovalAdmin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const [withdrawalRequests, setWithdrawalRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState("");
  
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    totalValue: 0
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      try {
        const user = await base44.auth.me();
        setCurrentAdmin(user.email);
      } catch (e) {
        setCurrentAdmin("Admin");
      }
      loadWithdrawalRequests();
    } else {
      setLoginError("Incorrect password. Access denied.");
      setPassword("");
    }
    
    setIsLoggingIn(false);
  };

  const loadWithdrawalRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const requests = await base44.entities.WithdrawalRequest.list('-created_date', 100);
      setWithdrawalRequests(requests);
      
      // Calculate stats
      const pending = requests.filter(r => r.status === 'pending').length;
      const approved = requests.filter(r => r.status === 'approved').length;
      const rejected = requests.filter(r => r.status === 'rejected').length;
      const totalValue = requests
        .filter(r => r.status === 'pending')
        .reduce((sum, r) => sum + (r.amount_usd || 0), 0);
      
      setStats({ pending, approved, rejected, totalValue });
    } catch (error) {
      console.error("Error loading withdrawal requests:", error);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadWithdrawalRequests();
      
      // Auto-refresh every 30 seconds
      const interval = setInterval(loadWithdrawalRequests, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, loadWithdrawalRequests]);

  const handleApprove = async (request) => {
    setIsProcessing(true);
    try {
      // Generate mock transaction hash
      const txHash = '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
      
      await base44.entities.WithdrawalRequest.update(request.id, {
        status: 'approved',
        processed_at: new Date().toISOString(),
        processed_by: currentAdmin,
        admin_notes: adminNotes,
        transaction_hash: txHash
      });
      
      // Simulate blockchain transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      loadWithdrawalRequests();
      setSelectedRequest(null);
      setAdminNotes("");
    } catch (error) {
      console.error("Error approving withdrawal:", error);
      alert("Failed to approve withdrawal");
    }
    setIsProcessing(false);
  };

  const handleReject = async (request) => {
    if (!adminNotes.trim()) {
      alert("Please provide a reason for rejection in the notes field");
      return;
    }
    
    setIsProcessing(true);
    try {
      await base44.entities.WithdrawalRequest.update(request.id, {
        status: 'rejected',
        processed_at: new Date().toISOString(),
        processed_by: currentAdmin,
        admin_notes: adminNotes
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      loadWithdrawalRequests();
      setSelectedRequest(null);
      setAdminNotes("");
    } catch (error) {
      console.error("Error rejecting withdrawal:", error);
      alert("Failed to reject withdrawal");
    }
    setIsProcessing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10';
      case 'approved': return 'border-green-500/30 text-green-400 bg-green-500/10';
      case 'rejected': return 'border-red-500/30 text-red-400 bg-red-500/10';
      default: return 'border-slate-500/30 text-slate-400 bg-slate-500/10';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <Card className="bg-slate-900/80 border-slate-700/50 backdrop-blur-xl shadow-2xl">
            <CardHeader className="text-center pb-8">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl md:text-3xl font-bold text-slate-100">
                Admin Access Required
              </CardTitle>
              <CardDescription className="text-slate-400 mt-2">
                Enter your admin password to access the withdrawal approval system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-6">
                {loginError && (
                  <Alert variant="destructive" className="border-red-500/30 bg-red-500/10">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-red-300">{loginError}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Input
                    type="password"
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-800/50 border-slate-600 text-slate-200 h-12 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoggingIn}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isLoggingIn || !password}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold shadow-lg hover:shadow-blue-500/20 transition-all"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <Unlock className="w-5 h-5 mr-2" />
                      Access Admin Panel
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent mb-2">
              Withdrawal Approval Center
            </h1>
            <p className="text-slate-400 text-base md:text-lg">
              Review and approve user withdrawal requests • Logged in as: <span className="text-blue-400 font-medium">{currentAdmin}</span>
            </p>
          </div>
          <Button
            onClick={loadWithdrawalRequests}
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg hover:shadow-blue-500/20 transition-all"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Shield className="w-4 h-4 mr-2" />
            )}
            Refresh
          </Button>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30 backdrop-blur-xl hover:border-yellow-500/50 transition-all shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Pending</CardTitle>
                <Clock className="w-5 h-5 text-yellow-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-400">{stats.pending}</div>
                <p className="text-xs text-slate-400 mt-1">Awaiting review</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30 backdrop-blur-xl hover:border-green-500/50 transition-all shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Approved</CardTitle>
                <CheckCircle className="w-5 h-5 text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-400">{stats.approved}</div>
                <p className="text-xs text-slate-400 mt-1">Successfully processed</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/30 backdrop-blur-xl hover:border-red-500/50 transition-all shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Rejected</CardTitle>
                <XCircle className="w-5 h-5 text-red-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-400">{stats.rejected}</div>
                <p className="text-xs text-slate-400 mt-1">Declined requests</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30 backdrop-blur-xl hover:border-blue-500/50 transition-all shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Total Value</CardTitle>
                <DollarSign className="w-5 h-5 text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-400">
                  ${stats.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-slate-400 mt-1">Pending withdrawals</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-900/50">
            <TabsTrigger value="pending">
              Pending ({stats.pending})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({stats.approved})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({stats.rejected})
            </TabsTrigger>
          </TabsList>

          {/* Pending Requests */}
          <TabsContent value="pending">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Pending Withdrawal Requests</CardTitle>
                <CardDescription>Review and approve or reject withdrawal requests</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
                  </div>
                ) : withdrawalRequests.filter(r => r.status === 'pending').length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
                    <h3 className="text-lg font-semibold text-slate-300 mb-2">All Clear!</h3>
                    <p className="text-slate-400">No pending withdrawal requests at the moment</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Asset</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>USD Value</TableHead>
                        <TableHead>Requested</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {withdrawalRequests
                        .filter(r => r.status === 'pending')
                        .map((request) => (
                          <TableRow key={request.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium text-slate-200">{request.user_email}</p>
                                <p className="text-xs text-slate-400 font-mono">
                                  {request.wallet_address.slice(0, 10)}...{request.wallet_address.slice(-8)}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="border-purple-500/30 text-purple-400 font-mono text-xs">
                                  {request.user_ip_address || 'N/A'}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-slate-600 text-slate-300">
                                {request.asset_symbol}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-mono text-slate-300">
                              {request.amount.toFixed(4)}
                            </TableCell>
                            <TableCell className="text-green-400 font-medium">
                              ${(request.amount_usd || 0).toFixed(2)}
                            </TableCell>
                            <TableCell className="text-slate-400 text-sm">
                              {format(new Date(request.created_date), 'MMM d, yyyy HH:mm')}
                            </TableCell>
                            <TableCell className="text-slate-400 text-xs">
                              {request.page_source || 'N/A'}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedRequest(request)}
                                className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Review
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Approved Requests */}
          <TabsContent value="approved">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Approved Withdrawals</CardTitle>
                <CardDescription>Successfully processed withdrawal requests</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Asset</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>TX Hash</TableHead>
                      <TableHead>Processed By</TableHead>
                      <TableHead>Processed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {withdrawalRequests
                      .filter(r => r.status === 'approved')
                      .map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="text-slate-300">{request.user_email}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-purple-500/30 text-purple-400 font-mono text-xs">
                              {request.user_ip_address || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor('approved')}>
                              {request.asset_symbol}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-slate-300">
                            {request.amount.toFixed(4)}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-green-400">
                            {request.transaction_hash ? 
                              `${request.transaction_hash.slice(0, 10)}...${request.transaction_hash.slice(-8)}` 
                              : 'N/A'}
                          </TableCell>
                          <TableCell className="text-slate-400">{request.processed_by || 'N/A'}</TableCell>
                          <TableCell className="text-slate-400 text-sm">
                            {request.processed_at ? format(new Date(request.processed_at), 'MMM d, yyyy HH:mm') : 'N/A'}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rejected Requests */}
          <TabsContent value="rejected">
            <Card className="bg-slate-900/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-slate-200">Rejected Withdrawals</CardTitle>
                <CardDescription>Declined withdrawal requests</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Asset</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Processed By</TableHead>
                      <TableHead>Processed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {withdrawalRequests
                      .filter(r => r.status === 'rejected')
                      .map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="text-slate-300">{request.user_email}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-purple-500/30 text-purple-400 font-mono text-xs">
                              {request.user_ip_address || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor('rejected')}>
                              {request.asset_symbol}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-slate-300">
                            {request.amount.toFixed(4)}
                          </TableCell>
                          <TableCell className="text-slate-400 text-sm">
                            {request.admin_notes || 'No reason provided'}
                          </TableCell>
                          <TableCell className="text-slate-400">{request.processed_by || 'N/A'}</TableCell>
                          <TableCell className="text-slate-400 text-sm">
                            {request.processed_at ? format(new Date(request.processed_at), 'MMM d, yyyy HH:mm') : 'N/A'}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Review Dialog */}
        <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent className="bg-slate-900 border-slate-700 max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-slate-200 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                Review Withdrawal Request
              </DialogTitle>
              <DialogDescription className="text-slate-400">
                Carefully review the details before approving or rejecting this withdrawal
              </DialogDescription>
            </DialogHeader>
            
            {selectedRequest && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">User Email</label>
                    <p className="text-slate-200 font-medium">{selectedRequest.user_email}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">IP Address</label>
                    <Badge variant="outline" className="border-purple-500/30 text-purple-400 font-mono">
                      {selectedRequest.user_ip_address || 'Not recorded'}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Wallet Address</label>
                    <p className="text-slate-200 font-mono text-sm">
                      {selectedRequest.wallet_address.slice(0, 15)}...{selectedRequest.wallet_address.slice(-15)}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Asset</label>
                    <Badge variant="outline" className="text-lg border-slate-600 text-slate-300">
                      {selectedRequest.asset_symbol}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Amount</label>
                    <p className="text-slate-200 font-mono text-lg">{selectedRequest.amount.toFixed(4)}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">USD Value</label>
                    <p className="text-green-400 font-bold text-lg">${(selectedRequest.amount_usd || 0).toFixed(2)}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Source Page</label>
                    <p className="text-slate-300 text-sm">{selectedRequest.page_source || 'Unknown'}</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Requested At</label>
                    <p className="text-slate-300 text-sm">
                      {format(new Date(selectedRequest.created_date), 'PPpp')}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400">Admin Notes (Required for rejection)</label>
                  <Textarea
                    placeholder="Add notes or reason for your decision..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-slate-200 h-24"
                  />
                </div>
              </div>
            )}

            <DialogFooter className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedRequest(null);
                  setAdminNotes("");
                }}
                className="border-slate-600 text-slate-400"
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={() => selectedRequest && handleReject(selectedRequest)}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </>
                )}
              </Button>
              <Button
                onClick={() => selectedRequest && handleApprove(selectedRequest)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve & Process
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
