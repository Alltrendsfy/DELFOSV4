import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, DollarSign, Activity } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

interface CampaignData {
    campaign: {
        id: string;
        name: string;
        status: string;
        equity: string;
        drawdown: string;
        riskProfile: string;
    };
    history: { date: string; equity: number }[];
}

export function FranchiseDashboard() {
    // In a real app, we'd fetch the list of campaigns for the user first.
    // For this demo, we'll assume a campaign ID or fetch the first one available.
    // Let's hardcode one or fetch from a "my campaigns" endpoint.
    // For simplicity, we'll use a placeholder ID or try to fetch from the master list if available, 
    // but since this is a separate view, let's assume the user selects a campaign.

    const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");

    // Fetch user's campaigns to populate selector
    const { data: campaigns } = useQuery<any[]>({
        queryKey: ["/api/delfos/campaigns", { userId: "current_user" }], // We'd pass the actual user ID here
    });

    // Default to first campaign if available and none selected
    if (campaigns && campaigns.length > 0 && !selectedCampaignId) {
        setSelectedCampaignId(campaigns[0].id);
    }

    const { data: stats, isLoading } = useQuery<CampaignData>({
        queryKey: [`/api/delfos/dashboard/franchise/performance/${selectedCampaignId}`],
        enabled: !!selectedCampaignId,
    });

    if (isLoading && selectedCampaignId) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container mx-auto p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                    Franchise Performance
                </h1>

                <div className="w-[200px]">
                    <Select value={selectedCampaignId} onValueChange={setSelectedCampaignId}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Campaign" />
                        </SelectTrigger>
                        <SelectContent>
                            {campaigns?.map((c) => (
                                <SelectItem key={c.id} value={c.id}>
                                    {c.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {!selectedCampaignId ? (
                <div className="text-center text-slate-400 mt-20">
                    Please select a campaign to view performance.
                </div>
            ) : stats ? (
                <>
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="bg-slate-900 border-slate-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-slate-400">Current Equity</CardTitle>
                                <DollarSign className="h-4 w-4 text-emerald-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">
                                    {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(stats.campaign.equity))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-900 border-slate-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-slate-400">Drawdown</CardTitle>
                                <TrendingUp className="h-4 w-4 text-red-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">{stats.campaign.drawdown}%</div>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-900 border-slate-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-slate-400">Status</CardTitle>
                                <Activity className="h-4 w-4 text-blue-500" />
                            </CardHeader>
                            <CardContent>
                                <Badge variant={stats.campaign.status === "active" ? "default" : "secondary"}>
                                    {stats.campaign.status.toUpperCase()}
                                </Badge>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Performance Chart */}
                    <Card className="bg-slate-900 border-slate-800">
                        <CardHeader>
                            <CardTitle className="text-xl font-semibold text-white">Equity Curve (30 Days)</CardTitle>
                        </CardHeader>
                        <CardContent className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={stats.history}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis
                                        dataKey="date"
                                        stroke="#94a3b8"
                                        tickFormatter={(value) => new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                    />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                                        itemStyle={{ color: '#e2e8f0' }}
                                        formatter={(value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="equity"
                                        stroke="#10b981"
                                        strokeWidth={2}
                                        dot={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </>
            ) : null}
        </div>
    );
}
