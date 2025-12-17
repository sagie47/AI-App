
import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  scrolled: boolean;
  onNavigate: (route: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ scrolled, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Product', id: 'features' },
    { name: 'Stories', id: 'stories' },
    { name: 'Pricing', id: 'pricing' },
  ];

  const handleNavClick = (id: string) => {
    onNavigate('/');
    setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        }
    }, 100);
  };

  const handleMobileNavClick = (id: string) => {
    setIsOpen(false);
    handleNavClick(id);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-apple-ease ${scrolled ? 'pt-4' : 'pt-6'}`}>
        <div className={`mx-auto max-w-5xl transition-all duration-700 ease-apple-ease ${scrolled ? 'px-4' : 'px-6'}`}>
          <div
            className={`rounded-full px-6 py-3 flex justify-between items-center transition-all duration-500 ease-apple-ease border backdrop-blur-xl ${
              scrolled
                ? 'bg-white/90 shadow-lg shadow-zinc-200/40 border-white/60'
                : 'bg-white/70 border-white/40 shadow-md shadow-zinc-200/30'
            }`}
          >
            
            {/* Logo */}
            <button onClick={() => onNavigate('/')} className="flex items-center gap-2.5 cursor-pointer group">
              <div className="w-9 h-9 bg-zinc-900 rounded-full flex items-center justify-center text-white transition-all duration-300 group-hover:scale-105 group-hover:bg-black shadow-lg shadow-zinc-900/10">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-zinc-900 group-hover:opacity-80 transition-opacity">Vexal</span>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <button 
                    key={item.name} 
                    onClick={() => handleNavClick(item.id)}
                    className="px-5 py-2.5 text-[14px] font-medium text-zinc-600 hover:text-black hover:bg-black/5 rounded-full transition-all duration-300"
                >
                  {item.name}
                </button>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden md:flex items-center gap-4">
              <button 
                onClick={() => onNavigate('/signin')}
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors px-2"
              >
                Log in
              </button>
              <button 
                onClick={() => onNavigate('/signup')}
                className="bg-zinc-900 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-lg shadow-zinc-900/20 hover:shadow-xl hover:shadow-zinc-900/30 duration-300"
              >
                Get Vexal
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="text-zinc-900 p-2 hover:bg-zinc-100 rounded-full transition-colors"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Nav Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-white/90 backdrop-blur-2xl flex items-center justify-center animate-fade-in">
          <div className="flex flex-col items-center space-y-8 text-center p-4">
            {navItems.map((item, idx) => (
               <button 
                 key={item.name} 
                 className="text-3xl font-medium text-zinc-900 tracking-tight hover:opacity-50 transition-opacity animate-fade-up"
                 style={{ animationDelay: `${idx * 100}ms` }}
                 onClick={() => handleMobileNavClick(item.id)}
               >
                 {item.name}
               </button>
            ))}
             <div className="w-12 h-px bg-zinc-200 my-4"></div>
             <button 
                onClick={() => { setIsOpen(false); onNavigate('/signin'); }}
                className="text-xl font-medium text-zinc-600 animate-fade-up"
                style={{ animationDelay: '300ms' }}
              >
                Log in
              </button>
            <button 
                onClick={() => { setIsOpen(false); onNavigate('/signup'); }}
                className="bg-black text-white px-10 py-5 rounded-full text-xl font-medium w-full max-w-xs animate-fade-up shadow-xl shadow-zinc-900/20"
                style={{ animationDelay: '400ms' }}
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
