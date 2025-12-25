import { useQuery } from "@tanstack/react-query";
import { DelfosPlan } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

export function PlansSection() {
    const { data: plans, isLoading } = useQuery<DelfosPlan[]>({
        queryKey: ["/api/delfos/plans"],
    });

    if (isLoading) {
        return <div className="py-20 text-center text-white">Carregando planos...</div>;
    }

    return (
        <section id="plans" className="py-20 bg-black text-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        Planos de Franquia
                    </h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">
                        Escolha o nível de governança e capital que se adapta ao seu perfil.
                        Todos os planos incluem auditoria total e segregação de risco.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {plans?.map((plan) => (
                        <Card key={plan.id} className="bg-slate-900 border-slate-800 text-slate-100 flex flex-col">
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold text-blue-400">{plan.name}</CardTitle>
                                <CardDescription className="text-slate-400">
                                    Taxa de Franquia: <span className="text-white font-semibold">R$ {Number(plan.franchiseFee).toLocaleString('pt-BR')}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="mb-6">
                                    <span className="text-3xl font-bold">R$ {Number(plan.monthlyFee).toLocaleString('pt-BR')}</span>
                                    <span className="text-slate-500">/mês</span>
                                </div>
                                <ul className="space-y-3">
                                    <li className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">Royalties: {plan.royaltyPct}% sobre lucro</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">Max Campanhas: {plan.maxCampaigns}</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">Capital Max: R$ {Number(plan.maxCapitalPerCampaign).toLocaleString('pt-BR')}</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">RBM Max: {plan.maxRbm}x</span>
                                    </li>
                                </ul>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                                    Contratar {plan.name}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
