import { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Wallet, TrendingUp, Users, ArrowUpRight, Activity, DollarSign, ChevronDown, ChevronRight, Eye, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const toast = useToast();
    const [stats, setStats] = useState(null);
    const [investAmount, setInvestAmount] = useState('');
    const [plan, setPlan] = useState('Basic');
    const [investments, setInvestments] = useState([]);
    const [roiHistory, setRoiHistory] = useState([]);
    const [referralTree, setReferralTree] = useState([]);
    const [levelIncome, setLevelIncome] = useState([]);
    const [expandedReferrals, setExpandedReferrals] = useState(new Set());

    // Modal States
    const [isDepositOpen, setIsDepositOpen] = useState(false);
    const [depositAmount, setDepositAmount] = useState('');
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedInvestment, setSelectedInvestment] = useState(null);
    const [editStatus, setEditStatus] = useState('');

    const fetchData = async () => {
        try {
            const [statsRes, invRes, roiRes, refRes, levelRes] = await Promise.all([
                api.get('/user/dashboard'),
                api.get('/investments/my'),
                api.get('/user/roi-history'),
                api.get('/user/referrals'),
                api.get('/user/level-income')
            ]);

            setStats(statsRes.data);
            setInvestments(invRes.data);
            setRoiHistory(roiRes.data);
            setReferralTree(refRes.data);
            setLevelIncome(levelRes.data);
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleInvest = async (e) => {
        e.preventDefault();
        if (!investAmount || Number(investAmount) < 50) {
            toast.warning('Invalid Amount', 'Minimum investment is $50');
            return;
        }

        try {
            await api.post('/investments', { amount: Number(investAmount), plan });
            toast.success('Success!', 'Investment created successfully');
            setInvestAmount('');
            fetchData();
        } catch (error) {
            toast.error('Failed', error.response?.data?.message || 'Investment failed');
        }
    };

    const handleDepositSubmit = async (e) => {
        e.preventDefault();
        if (!depositAmount || Number(depositAmount) <= 0) return;

        try {
            await api.post('/user/deposit', { amount: Number(depositAmount) });
            setIsDepositOpen(false);
            setDepositAmount('');
            toast.success('Success!', `$${depositAmount} added to your balance`);
            fetchData();
        } catch (error) {
            toast.error('Failed', 'Deposit failed. Please try again.');
        }
    };

    const handleView = (investment) => {
        setSelectedInvestment(investment);
        setIsViewOpen(true);
    };

    const handleEdit = (investment) => {
        setSelectedInvestment(investment);
        setEditStatus(investment.status);
        setIsEditOpen(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/investments/${selectedInvestment._id}`, { status: editStatus });
            setIsEditOpen(false);
            setSelectedInvestment(null);
            toast.success('Updated!', 'Investment status updated successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed', error.response?.data?.message || 'Update failed');
        }
    };

    const toggleReferral = (id) => {
        const newExpanded = new Set(expandedReferrals);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedReferrals(newExpanded);
    };

    // Render nested referral tree
    const ReferralNode = ({ referral, depth = 0 }) => {
        const hasChildren = referral.children && referral.children.length > 0;
        const isExpanded = expandedReferrals.has(referral._id);

        return (
            <div className="ml-4">
                <div
                    className={cn(
                        "flex items-center gap-3 p-3 rounded-lg border border-slate-800 bg-slate-900/30 mb-2 hover:bg-slate-800/50 transition-colors",
                        depth === 0 && "border-blue-500/30"
                    )}
                >
                    {hasChildren && (
                        <button onClick={() => toggleReferral(referral._id)} className="text-slate-400 hover:text-white">
                            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                    )}
                    <div className={cn("h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold", !hasChildren && "ml-7")}>
                        {referral.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium text-white">{referral.name}</p>
                        <p className="text-xs text-slate-400">{referral.email}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-500">Level {referral.level}</p>
                        <p className="text-sm font-medium text-emerald-400">${referral.totalEarnings?.toFixed(2) || '0.00'}</p>
                    </div>
                </div>
                {hasChildren && isExpanded && (
                    <div className="ml-4 border-l-2 border-slate-800 pl-2">
                        {referral.children.map(child => (
                            <ReferralNode key={child._id} referral={child} depth={depth + 1} />
                        ))}
                    </div>
                )}
            </div>
        );
    };

    // Transform ROI history for chart
    const chartData = roiHistory.map(item => ({
        name: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        amount: item.roiAmount
    })).reverse();

    const displayChartData = chartData.length > 0 ? chartData : [
        { name: 'Mon', amount: 0 }, { name: 'Tue', amount: 0 }, { name: 'Wed', amount: 0 },
        { name: 'Thu', amount: 0 }, { name: 'Fri', amount: 0 }, { name: 'Sat', amount: 0 }, { name: 'Sun', amount: 0 }
    ];

    // Level income pie chart
    const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];
    const levelChartData = levelIncome.map(item => ({
        name: `Level ${item._id}`,
        value: item.total
    }));

    return (
        <div className="space-y-8">
            {/* Deposit Modal */}
            <Dialog open={isDepositOpen} onOpenChange={setIsDepositOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Funds</DialogTitle>
                        <DialogDescription>Enter the amount you want to add to your balance.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleDepositSubmit} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="deposit-amount" className="text-slate-300">Amount ($)</Label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                                <Input
                                    id="deposit-amount"
                                    type="number"
                                    placeholder="Enter amount"
                                    className="pl-10 h-12 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-blue-500"
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    autoFocus
                                    required
                                />
                            </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="flex-1 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                                onClick={() => setIsDepositOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 bg-blue-600 hover:bg-blue-500"
                            >
                                Confirm Deposit
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* View Investment Modal */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Investment Details</DialogTitle>
                        <DialogDescription>Complete information about this investment.</DialogDescription>
                    </DialogHeader>
                    {selectedInvestment && (
                        <div className="space-y-4 mt-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500">Plan</p>
                                    <p className="text-sm font-medium text-white">{selectedInvestment.plan}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500">Amount</p>
                                    <p className="text-sm font-medium text-white">${selectedInvestment.amount.toFixed(2)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500">Daily ROI</p>
                                    <p className="text-sm font-medium text-emerald-400">{selectedInvestment.dailyRoiPercentage}%</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500">Status</p>
                                    <p className={cn(
                                        "text-sm font-medium capitalize",
                                        selectedInvestment.status === 'active' ? 'text-emerald-400' : 'text-slate-400'
                                    )}>{selectedInvestment.status}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500">Start Date</p>
                                    <p className="text-sm font-medium text-white">{new Date(selectedInvestment.startDate).toLocaleDateString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-slate-500">End Date</p>
                                    <p className="text-sm font-medium text-white">{new Date(selectedInvestment.endDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <Button
                                onClick={() => setIsViewOpen(false)}
                                className="w-full bg-slate-800 hover:bg-slate-700"
                            >
                                Close
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Investment Modal */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Investment</DialogTitle>
                        <DialogDescription>Update the status of this investment.</DialogDescription>
                    </DialogHeader>
                    {selectedInvestment && (
                        <form onSubmit={handleEditSubmit} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">Investment Status</Label>
                                <select
                                    className="flex h-12 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                    value={editStatus}
                                    onChange={(e) => setEditStatus(e.target.value)}
                                >
                                    <option value="active">Active</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                                    onClick={() => setIsEditOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="flex-1 bg-blue-600 hover:bg-blue-500"
                                >
                                    Update
                                </Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Header Section */}
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">Investment Dashboard</h1>
                    <p className="text-sm md:text-base text-slate-400 mt-1">Track your portfolio, ROI, and referral network.</p>
                </div>
                <Button onClick={() => setIsDepositOpen(true)} className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/25">
                    <DollarSign className="mr-2 h-4 w-4" /> Add Funds
                </Button>
            </div>

            {/* Stats Grid - Total Investments */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
                {[
                    { title: "Total Balance", value: stats?.balance, icon: Wallet, color: "text-blue-400", sub: "Available to invest" },
                    { title: "Total Invested", value: stats?.totalInvested, icon: Activity, color: "text-emerald-400", sub: `${stats?.activeInvestmentsCount || 0} active plans` },
                    { title: "Daily ROI", value: stats?.dailyROI, icon: TrendingUp, color: "text-purple-400", sub: "Today's earnings" },
                    { title: "Total Earnings", value: stats?.totalEarnings, icon: DollarSign, color: "text-amber-400", sub: "All time" },
                    { title: "Referral Income", value: stats?.totalReferralIncome, icon: Users, color: "text-pink-400", sub: `Code: ${stats?.referralCode || '...'}` },
                ].map((item, idx) => (
                    <Card key={idx} className="bg-slate-900/50 border-slate-800 backdrop-blur-xl shadow-xl hover:shadow-2xl transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-400">
                                {item.title}
                            </CardTitle>
                            <item.icon className={cn("h-4 w-4 shrink-0", item.color)} />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-white break-words">${item.value?.toFixed(2) || '0.00'}</div>
                            <p className="text-xs text-slate-500 mt-1 truncate">{item.sub}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 grid-cols-1 lg:grid-cols-7">

                {/* Investment Form */}
                <Card className="col-span-1 lg:col-span-3 bg-slate-900/50 border-slate-800 text-slate-100 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-xl">Create Investment</CardTitle>
                        <CardDescription className="text-slate-400">Choose a plan and start earning daily ROI.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleInvest} className="space-y-5">
                            <div className="space-y-3">
                                <Label className="text-slate-300 text-sm font-medium">Investment Plan</Label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {[
                                        { name: 'Basic', roi: '1.0%', days: 30 },
                                        { name: 'Standard', roi: '1.5%', days: 60 },
                                        { name: 'Premium', roi: '2.0%', days: 90 }
                                    ].map((p) => (
                                        <div
                                            key={p.name}
                                            onClick={() => setPlan(p.name)}
                                            className={cn(
                                                "cursor-pointer rounded-xl border-2 p-4 text-center transition-all hover:scale-105",
                                                plan === p.name
                                                    ? "border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/20"
                                                    : "border-slate-700 bg-slate-950/50 hover:border-slate-600"
                                            )}
                                        >
                                            <div className={cn("font-bold text-base mb-1", plan === p.name ? "text-blue-400" : "text-slate-300")}>{p.name}</div>
                                            <div className={cn("text-xs", plan === p.name ? "text-blue-300" : "text-slate-500")}>
                                                {p.roi} daily
                                            </div>
                                            <div className={cn("text-[10px] mt-1", plan === p.name ? "text-blue-400" : "text-slate-600")}>
                                                {p.days} days
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300 text-sm font-medium">Investment Amount</Label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-3.5 h-5 w-5 text-slate-500" />
                                    <Input
                                        type="number"
                                        placeholder="Minimum $50"
                                        className="pl-10 h-12 bg-slate-950 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-blue-500 text-lg w-full"
                                        value={investAmount}
                                        onChange={(e) => setInvestAmount(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="pt-2 space-y-3">
                                <div className="flex justify-between text-sm p-3 bg-slate-950/50 rounded-lg border border-slate-800">
                                    <span className="text-slate-400">Expected Daily Return:</span>
                                    <span className="text-emerald-400 font-bold">
                                        ${((Number(investAmount) || 0) * (plan === 'Basic' ? 0.01 : plan === 'Standard' ? 0.015 : 0.02)).toFixed(2)}
                                    </span>
                                </div>
                                <Button type="submit" className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 text-base font-semibold">
                                    Confirm Investment
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Daily ROI Chart */}
                <Card className="col-span-1 lg:col-span-4 bg-slate-900/50 border-slate-800 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-white">Daily ROI Analytics</CardTitle>
                        <CardDescription className="text-slate-400">Your daily return on investment over time.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[250px] md:h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={displayChartData}>
                                    <defs>
                                        <linearGradient id="colorRoi" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                    <XAxis
                                        dataKey="name"
                                        tickLine={false}
                                        axisLine={false}
                                        tick={{ fontSize: 12, fill: '#64748b' }}
                                        dy={10}
                                    />
                                    <YAxis
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `$${value}`}
                                        tick={{ fontSize: 12, fill: '#64748b' }}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc', borderRadius: '8px' }}
                                        itemStyle={{ color: '#60a5fa' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="amount"
                                        stroke="#3b82f6"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorRoi)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Level Income & Active Investments */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
                {/* Level Income Breakdown */}
                <Card className="bg-slate-900/50 border-slate-800 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-white">Level Income Breakdown</CardTitle>
                        <CardDescription className="text-slate-400">Commission earned from each referral level.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {levelChartData.length > 0 ? (
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                <div className="h-[200px] w-[200px] shrink-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={levelChartData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {levelChartData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex-1 w-full space-y-3">
                                    {levelIncome.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/50">
                                            <div className="flex items-center gap-2">
                                                <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                                                <span className="text-sm text-slate-300">Level {item._id}</span>
                                            </div>
                                            <span className="text-sm font-bold text-white">${item.total.toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <p className="text-center text-slate-500 py-8">No referral income yet</p>
                        )}
                    </CardContent>
                </Card>

                {/* Active Investments */}
                <Card className="bg-slate-900/50 border-slate-800 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-white">My Investments</CardTitle>
                        <CardDescription className="text-slate-400">View and manage your investment portfolio.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent pr-1">
                            {investments.length === 0 && <p className="text-sm text-slate-500 py-4 text-center">No investments yet</p>}
                            {investments.map((inv) => (
                                <div key={inv._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-slate-800 bg-slate-950/30 hover:bg-slate-800/30 transition-colors group gap-3">
                                    <div className="flex items-center gap-3 flex-1 overflow-hidden">
                                        <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                                            <ArrowUpRight className="h-5 w-5" />
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                            <p className="text-sm font-medium text-white leading-none truncate">{inv.plan} Plan</p>
                                            <p className="text-xs text-slate-400 truncate">
                                                ${inv.amount.toFixed(2)} • {new Date(inv.endDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                                        <div className={cn(
                                            "text-xs capitalize px-2 py-1 rounded-full",
                                            inv.status === 'active' ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-700 text-slate-400"
                                        )}>
                                            {inv.status}
                                        </div>
                                        <div className="flex gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleView(inv)}
                                                className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                                                title="View Details"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleEdit(inv)}
                                                className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors"
                                                title="Edit Status"
                                            >
                                                <Edit className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Referral Tree (Nested) */}
            <Card className="bg-slate-900/50 border-slate-800 shadow-xl overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-white">Referral Network Tree (Nested)</CardTitle>
                    <CardDescription className="text-slate-400">Your multi-level referral structure.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <div className="space-y-2 max-h-[500px] min-w-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent pr-1">
                        {referralTree.length === 0 ? (
                            <div className="text-center py-8">
                                <Users className="h-12 w-12 text-slate-700 mx-auto mb-3" />
                                <p className="text-slate-500">No referrals yet</p>
                                <p className="text-xs text-slate-600 mt-1">Share your code: <span className="text-blue-400 font-mono">{stats?.referralCode}</span></p>
                            </div>
                        ) : (
                            referralTree.map(referral => (
                                <ReferralNode key={referral._id} referral={referral} />
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Dashboard;
