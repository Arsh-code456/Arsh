import { ReactNode } from "react";
import { DownloadCloud, Github, Twitter } from "lucide-react";
import { Link } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background image fixed behind everything */}
      <div className="fixed inset-0 z-[-2]">
        <img 
          src={`${import.meta.env.BASE_URL}images/bg-glow.png`} 
          alt="Abstract glowing background" 
          className="w-full h-full object-cover opacity-60 mix-blend-screen"
        />
      </div>
      
      {/* Radial gradient overlay for smooth blending */}
      <div className="fixed inset-0 z-[-1] bg-gradient-to-b from-background/40 via-background/80 to-background pointer-events-none" />

      <header className="w-full border-b border-white/5 bg-background/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-300">
              <DownloadCloud className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white group-hover:text-glow transition-all">
              Nova<span className="text-primary/90">Grab</span>
            </span>
          </Link>
          
          <div className="flex items-center gap-4">
            <a href="#" className="p-2 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors">
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center">
        {children}
      </main>

      <footer className="w-full border-t border-white/5 py-8 mt-auto bg-background/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} NovaGrab. For personal use only.
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-muted-foreground hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="text-muted-foreground hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-muted-foreground hover:text-white transition-colors">DMCA</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
