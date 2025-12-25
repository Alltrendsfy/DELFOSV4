import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDelfosFranchiseLeadSchema, InsertDelfosFranchiseLead } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export function RegistrationForm() {
    const { toast } = useToast();

    const form = useForm<InsertDelfosFranchiseLead>({
        resolver: zodResolver(insertDelfosFranchiseLeadSchema),
        defaultValues: {
            type: "fisica",
            status: "pending",
            paymentStatus: "pendente",
        },
    });

    const mutation = useMutation({
        mutationFn: async (data: InsertDelfosFranchiseLead) => {
            const res = await apiRequest("POST", "/api/delfos/register", data);
            return res.json();
        },
        onSuccess: () => {
            toast({
                title: "Cadastro realizado com sucesso!",
                description: "Você recebeu um e-mail com os próximos passos.",
            });
            form.reset();
        },
        onError: (error: Error) => {
            toast({
                title: "Erro no cadastro",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    function onSubmit(data: InsertDelfosFranchiseLead) {
        mutation.mutate(data);
    }

    return (
        <section id="register" className="py-20 bg-slate-900 text-white">
            <div className="container mx-auto px-4 max-w-2xl">
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold mb-4">Solicitar Franquia</h2>
                    <p className="text-slate-400">
                        Preencha seus dados para iniciar o processo de aprovação.
                    </p>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-black p-8 rounded-xl border border-slate-800">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Pessoa</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="bg-slate-900 border-slate-700">
                                                    <SelectValue placeholder="Selecione" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="fisica">Pessoa Física</SelectItem>
                                                <SelectItem value="juridica">Pessoa Jurídica</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="document"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>CPF / CNPJ</FormLabel>
                                        <FormControl>
                                            <Input placeholder="000.000.000-00" {...field} className="bg-slate-900 border-slate-700" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nome Completo / Razão Social</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Seu nome" {...field} className="bg-slate-900 border-slate-700" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>E-mail</FormLabel>
                                        <FormControl>
                                            <Input placeholder="seu@email.com" {...field} className="bg-slate-900 border-slate-700" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Telefone / WhatsApp</FormLabel>
                                        <FormControl>
                                            <Input placeholder="(00) 00000-0000" {...field} className="bg-slate-900 border-slate-700" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="space-y-4 pt-4 border-t border-slate-800">
                            <div className="flex items-start space-x-3">
                                <Checkbox id="terms" className="mt-1" required />
                                <div className="grid gap-1.5 leading-none">
                                    <label
                                        htmlFor="terms"
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-300"
                                    >
                                        Aceito os Termos de Uso e Política de Privacidade
                                    </label>
                                    <p className="text-xs text-slate-500">
                                        Declaro que li e concordo com o Contrato de Adesão DELFOS. Entendo que o DELFOS é uma ferramenta tecnológica e não promete rentabilidade garantida.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 py-6 text-lg" disabled={mutation.isPending}>
                            {mutation.isPending ? "Enviando..." : "Enviar Solicitação"}
                        </Button>
                    </form>
                </Form>
            </div>
        </section>
    );
}
