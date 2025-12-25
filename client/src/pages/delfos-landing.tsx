import { HeroSection } from "@/components/delfos/HeroSection";
import { PlansSection } from "@/components/delfos/PlansSection";
import { RegistrationForm } from "@/components/delfos/RegistrationForm";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function DelfosLandingPage() {
    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-blue-500/30">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-black/50 backdrop-blur-md border-b border-white/10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="text-2xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        DELFOS
                    </div>
                    <div className="hidden md:flex gap-8 text-sm font-medium text-slate-300">
                        <a href="#features" className="hover:text-white transition-colors">Recursos</a>
                        <a href="#plans" className="hover:text-white transition-colors">Planos</a>
                        <a href="#compliance" className="hover:text-white transition-colors">Compliance</a>
                    </div>
                    <div className="flex gap-4">
                        <Link href="/login">
                            <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10">
                                Login
                            </Button>
                        </Link>
                        <a href="#register">
                            <Button className="bg-blue-600 hover:bg-blue-700 rounded-full">
                                Seja um Franqueado
                            </Button>
                        </a>
                    </div>
                </div>
            </nav>

            <main>
                <HeroSection />
                <PlansSection />
                <RegistrationForm />
            </main>

            {/* Footer */}
            <footer className="py-12 bg-black border-t border-white/10 text-slate-400 text-sm">
                <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4">DELFOS</h3>
                        <p>Trading Automatizado com Governança Hard-Coded.</p>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-4">Legal</h4>
                        <ul className="space-y-2">
                            <li><a href="#" className="hover:text-white">Termos de Uso</a></li>
                            <li><a href="#" className="hover:text-white">Política de Privacidade</a></li>
                            <li><a href="#" className="hover:text-white">Contrato de Franquia</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-4">Contato</h4>
                        <ul className="space-y-2">
                            <li>suporte@delfos.trade</li>
                            <li>+55 11 99999-9999</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-4">Compliance</h4>
                        <p>
                            O DELFOS opera estritamente dentro das normas da CVM e LGPD.
                            Toda operação é auditada e registrada em log imutável.
                        </p>
                    </div>
                </div>
                <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center">
                    &copy; {new Date().getFullYear()} DELFOS V2. Todos os direitos reservados.
                </div>
            </footer>
        </div>
    );
}
