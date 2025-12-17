
import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';

interface HeroProps {
    onNavigate: (route: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative pt-40 pb-20 lg:pt-52 lg:pb-32 overflow-hidden bg-white">
      
      {/* Background Ambience */}
      <div className="absolute top-0 inset-x-0 h-[800px] overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-100 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob"></div>
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-100 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob" style={{animationDelay: '2s'}}></div>
          <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] bg-purple-100 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className={`flex flex-col items-center text-center max-w-4xl mx-auto mb-24 transition-opacity duration-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-zinc-200 shadow-sm mb-8 animate-fade-up opacity-0" style={{animationDelay: '100ms', animationFillMode: 'forwards'}}>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <span className="text-xs font-semibold text-zinc-600 tracking-wide uppercase">The Future of Hospitality</span>
          </div>
          
          <h1 className="font-display font-semibold text-5xl md:text-7xl lg:text-8xl tracking-tighter text-zinc-900 mb-8 animate-fade-up opacity-0 text-balance" style={{animationDelay: '200ms', animationFillMode: 'forwards'}}>
            The restaurant phone.<br />
            <span className="text-zinc-400">Reinvented.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-zinc-500 leading-relaxed max-w-2xl mx-auto mb-10 tracking-tight animate-fade-up opacity-0 text-balance" style={{animationDelay: '300ms', animationFillMode: 'forwards'}}>
            Vexal is the intelligent voice agent that handles orders, reservations, and questions so your staff can focus on the food.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 animate-fade-up opacity-0" style={{animationDelay: '400ms', animationFillMode: 'forwards'}}>
            <button
                onClick={() => onNavigate('/signup')}
                className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20"
            >
              Start Free Trial
            </button>
            <button
                onClick={() => {
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-50 transition-all flex items-center gap-2 group hover:border-zinc-300 active:scale-95"
            >
              <div className="w-6 h-6 bg-zinc-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play size={10} fill="currentColor" className="ml-0.5 text-zinc-900" />
              </div>
              Hear the difference
            </button>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative mx-auto max-w-[1000px] animate-fade-up opacity-0" style={{animationDelay: '600ms', animationFillMode: 'forwards'}}>
            
            {/* The Phone */}
            <div className="relative mx-auto w-[300px] md:w-[360px] border-[8px] border-zinc-900 rounded-[3.5rem] shadow-2xl bg-zinc-900 overflow-hidden z-20 ring-1 ring-zinc-900/5 animate-float shadow-blue-900/20">
                {/* Screen */}
                <div className="relative bg-white h-[720px] w-full flex flex-col">
                    {/* Status Bar */}
                    <div className="h-14 w-full flex justify-between items-center px-8 pt-3 z-20 bg-white/80 backdrop-blur-md">
                        <span className="text-xs font-semibold tracking-wider">9:41</span>
                        <div className="w-24 h-7 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-3"></div>
                        <div className="flex gap-1.5">
                             <div className="w-4 h-2.5 bg-zinc-900 rounded-[1px]"></div>
                             <div className="w-3 h-2.5 bg-zinc-900/30 rounded-[1px]"></div>
                        </div>
                    </div>
                    
                    {/* App UI */}
                    <div className="flex-1 flex flex-col p-6 bg-zinc-50/50 relative">
                        {/* Background mesh inside phone */}
                        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 to-white pointer-events-none"></div>

                        <div className="text-center mb-10 mt-8 relative z-10">
                            {/* Living Orb Animation */}
                            <div className="w-24 h-24 mx-auto mb-6 relative flex items-center justify-center">
                                <div className="absolute inset-0 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
                                <div className="absolute inset-0 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" style={{animationDelay: '2s'}}></div>
                                <div className="relative w-20 h-20 bg-gradient-to-tr from-zinc-900 to-zinc-700 rounded-full flex items-center justify-center shadow-lg shadow-zinc-500/30 animate-pulse-glow">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className="opacity-90"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm1-5c-1.11 0-2 .89-2 2h-2c0-2.21 1.79-4 4-4s4 1.79 4 4c0 1.34-.78 2.5-2 3.5V13c0 .55-.45 1-1 1h-1v-2.5z"/></svg>
                                </div>
                            </div>
                            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">Vexal Assistant</h2>
                            <div className="flex justify-center gap-1 mt-2 h-4 items-center">
                                <div className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                                <div className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                                <div className="w-1 h-1 bg-zinc-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                            </div>
                        </div>

                        {/* Live Transcription */}
                        <div className="space-y-4 flex-1 overflow-hidden relative z-10 mask-linear-fade">
                             <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl rounded-tr-sm shadow-[0_2px_20px_-5px_rgba(0,0,0,0.05)] border border-white animate-fade-up" style={{animationDelay: '1.2s', animationFillMode: 'forwards', opacity: 0}}>
                                <p className="text-[15px] font-medium text-zinc-800 leading-relaxed">
                                    "I'd like to book a table for 4 this Friday at 7 PM."
                                </p>
                             </div>
                             <div className="bg-zinc-900 p-5 rounded-2xl rounded-tl-sm shadow-xl shadow-zinc-900/10 ml-auto animate-fade-up transform origin-right" style={{animationDelay: '2.4s', animationFillMode: 'forwards', opacity: 0}}>
                                <p className="text-[15px] font-medium text-white leading-relaxed">
                                    "I can help with that. We have patio or indoor seating available. Which do you prefer?"
                                </p>
                             </div>
                             <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl rounded-tr-sm shadow-[0_2px_20px_-5px_rgba(0,0,0,0.05)] border border-white animate-fade-up" style={{animationDelay: '3.6s', animationFillMode: 'forwards', opacity: 0}}>
                                <p className="text-[15px] font-medium text-zinc-800 leading-relaxed">
                                    "Indoors, please."
                                </p>
                             </div>
                        </div>

                        {/* Controls */}
                        <div className="h-24 flex items-center justify-center gap-8 mt-4 relative z-10 pb-4">
                            <button className="w-14 h-14 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-600 hover:bg-zinc-200 transition-colors active:scale-90 duration-200">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
                            </button>
                            <button className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center text-white shadow-xl shadow-red-500/30 hover:bg-red-600 transition-all active:scale-90 duration-200">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.68 13.31a16 16 0 006.9 6.9l2.2-2.2a2 2 0 012.11-.45 14.6 14.6 0 019.11 9.11 2 2 0 01-.45 2.11L28.31 30.68a2 2 0 01-2.31.25A24.57 24.57 0 012 2 2 2 0 012.25 0L4.25 0a2 2 0 012.11.45l2.2 2.2a2 2 0 01.45 2.11 14.6 14.6 0 01-2.11 6.9l-2.2 2.2z" transform="rotate(135 12 12)"/></svg>
                            </button>
                             <button className="w-14 h-14 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-600 hover:bg-zinc-200 transition-colors active:scale-90 duration-200">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating elements behind/around with Parallax effect */}
            <div className="absolute top-40 -left-20 lg:-left-12 glass-panel p-5 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-float-delayed z-30">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-green-400 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-green-500/20">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2v20M2 12h20"/></svg>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Revenue Saved</p>
                        <p className="text-xl font-bold text-zinc-900 tracking-tight">$1,240.50</p>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-40 -right-20 lg:-right-12 glass-panel p-5 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-float-slow z-30">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-orange-400 to-red-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Time Saved</p>
                        <p className="text-xl font-bold text-zinc-900 tracking-tight">42 Hours</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
