
import React from 'react';

interface FooterProps {
  onNavigate: (route: string) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  
  const handleNav = (sectionId: string) => {
    onNavigate('home');
    setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, 100);
  };

  return (
    <footer className="bg-zinc-50 pt-20 pb-10 border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-10 mb-20">
            <div className="col-span-2 lg:col-span-2">
                <button onClick={() => onNavigate('home')} className="font-sans font-bold text-xl tracking-tight text-zinc-900 block mb-6 hover:opacity-80 transition-opacity">
                    Vexal
                </button>
                <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
                    Reinventing the way restaurants communicate with the world. Built in San Francisco.
                </p>
            </div>
            
            <div className="flex flex-col gap-4">
                <h4 className="font-semibold text-zinc-900">Product</h4>
                <button onClick={() => handleNav('features')} className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors">Intelligence</button>
                <button onClick={() => handleNav('integrations')} className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors">Integrations</button>
                <button onClick={() => handleNav('pricing')} className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors">Pricing</button>
                <button onClick={() => handleNav('stories')} className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors">Customers</button>
            </div>

            <div className="flex flex-col gap-4">
                <h4 className="font-semibold text-zinc-900">Account</h4>
                <button onClick={() => onNavigate('login')} className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors">Log in</button>
                <button onClick={() => onNavigate('signup')} className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors">Sign up</button>
            </div>

             <div className="flex flex-col gap-4">
                <h4 className="font-semibold text-zinc-900">Legal</h4>
                <button className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors cursor-not-allowed">Privacy</button>
                <button className="text-left text-zinc-500 hover:text-zinc-900 text-sm transition-colors cursor-not-allowed">Terms</button>
            </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-zinc-200">
            <p className="text-zinc-400 text-sm">© 2024 Vexal AI Inc.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
                <div className="w-2 h-2 rounded-full bg-zinc-300"></div>
                <div className="w-2 h-2 rounded-full bg-zinc-300"></div>
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
