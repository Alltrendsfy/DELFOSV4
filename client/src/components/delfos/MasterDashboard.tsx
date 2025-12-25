import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, AlertTriangle, ShieldCheck } from "lucide-react";

interface Campaign {
    id: string;
    name: string;
    status: string;
    equity: string;
    drawdown: string;
    riskProfile: string;
}

interface MasterStats {
    totalAum: number;
    activeCampaigns: number;
    totalRiskExposure: number;
    campaigns: Campaign[];
}

export function MasterDashboard() {
    const { data: stats, isLoading } = useQuery<MasterStats>({
        queryKey: ["/api/delfos/dashboard/master/stats"],
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!stats) return null;

    return (
        <div className="container mx-auto p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                    DELFOS Master View
                </h1>
                <Badge variant="outline" className="text-lg px-4 py-1">
                    System Status: ONLINE
                </Badge>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Total AUM</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">
                            {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(stats.totalAum)}
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Active Campaigns</CardTitle>
                        <ShieldCheck className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">{stats.activeCampaigns}</div>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Risk Exposure</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">
                            {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(stats.totalRiskExposure)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Risk Heatmap / Campaign Table */}
            <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                    <CardTitle className="text-xl font-semibold text-white">Campaign Overview</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-800 hover:bg-slate-800/50">
                                <TableHead className="text-slate-400">Name</TableHead>
                                <TableHead className="text-slate-400">Status</TableHead>
                                <TableHead className="text-slate-400">Risk Profile</TableHead>
                                <TableHead className="text-right text-slate-400">Equity</TableHead>
                                <TableHead className="text-right text-slate-400">Drawdown</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stats.campaigns.map((campaign) => (
                                <TableRow key={campaign.id} className="border-slate-800 hover:bg-slate-800/50">
                                    <TableCell className="font-medium text-white">{campaign.name}</TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={campaign.status === "active" ? "default" : "secondary"}
                                            className={campaign.status === "active" ? "bg-green-500/10 text-green-500" : ""}
                                        >
                                            {campaign.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-slate-300 capitalize">{campaign.riskProfile}</TableCell>
                                    <TableCell className="text-right text-white">
                                        {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(campaign.equity))}
                                    </TableCell>
                                    <TableCell className={`text-right font-bold ${Number(campaign.drawdown) > 10 ? "text-red-500" : "text-slate-300"}`}>
                                        {campaign.drawdown}%
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
