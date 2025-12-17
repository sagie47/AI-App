
import React from 'react';
import { Mic, Zap, BarChart3, Globe2 } from 'lucide-react';

const Features: React.FC = () => {
  return (
    <section id="features" className="py-32 bg-zinc-50 relative overflow-hidden">
      {/* Subtle background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="mb-24 max-w-2xl">
          <h2 className="font-display font-semibold text-4xl md:text-5xl tracking-tighter text-zinc-900 mb-6">
            Everything you need.<br/>
            <span className="text-zinc-400">Nothing you don't.</span>
          </h2>
          <p className="text-lg text-zinc-500 leading-relaxed">
            A complete suite of voice intelligence tools designed to operate your front of house autonomously, built with pixel-perfect precision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(340px,auto)]">
          
          {/* Card 1: Large Feature - Voice Intelligence */}
          <div className="md:col-span-2 bg-white rounded-[2.5rem] p-10 shadow-[0_2px_40px_-12px_rgba(0,0,0,0.08)] border border-zinc-200/50 flex flex-col justify-between relative overflow-hidden group hover:shadow-[0_20px_60px_-12px_rgba(0,0,0,0.12)] transition-all duration-700 ease-apple-ease hover:-translate-y-1">
             <div className="relative z-10 max-w-md pointer-events-none">
                <div className="w-16 h-16 bg-zinc-900 rounded-3xl flex items-center justify-center text-white mb-8 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 ease-spring shadow-lg shadow-zinc-900/20">
                    <Mic size={32} />
                </div>
                <h3 className="text-3xl font-semibold tracking-tight text-zinc-900 mb-4">Conversational Nuance</h3>
                <p className="text-zinc-500 text-lg leading-relaxed">
                    Vexal understands context, accents, and interruptions. It doesn't just read a script—it holds a conversation.
                </p>
            </div>
            
            {/* Visual Abstract */}
            <div className="absolute right-0 top-0 h-full w-2/3 opacity-50 mask-radial-fade">
                 <div className="absolute top-[20%] right-[-10%] w-64 h-64 bg-blue-50 rounded-full blur-3xl group-hover:bg-blue-100 transition-colors duration-1000"></div>
                 <div className="absolute bottom-[10%] right-[20%] w-48 h-48 bg-purple-50 rounded-full blur-3xl group-hover:bg-purple-100 transition-colors duration-1000"></div>
            </div>
          </div>

          {/* Card 2: Speed/Performance */}
          <div className="bg-zinc-900 rounded-[2.5rem] p-10 shadow-2xl flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1 transition-transform duration-700 ease-apple-ease">
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-black opacity-100"></div>
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br from-zinc-700 to-transparent rounded-bl-full opacity-30 group-hover:opacity-50 transition-opacity duration-700"></div>
            
            <div className="relative z-10 pointer-events-none">
                <div className="w-16 h-16 bg-zinc-800 rounded-3xl flex items-center justify-center text-white mb-8 border border-zinc-700 group-hover:border-zinc-500 transition-colors duration-500 shadow-inner">
                    <Zap size={32} className="group-hover:text-yellow-400 transition-colors duration-300" />
                </div>
                <h3 className="text-2xl font-semibold tracking-tight text-white mb-3">Zero Latency</h3>
                <p className="text-zinc-400 leading-relaxed text-[17px]">
                    Powered by edge computing for responses under 500ms. Instant.
                </p>
            </div>
          </div>

          {/* Card 3: Analytics */}
          <div className="bg-white rounded-[2.5rem] p-10 shadow-[0_2px_40px_-12px_rgba(0,0,0,0.08)] border border-zinc-200/50 flex flex-col justify-between relative overflow-hidden group hover:shadow-[0_20px_60px_-12px_rgba(0,0,0,0.12)] transition-all duration-700 ease-apple-ease hover:-translate-y-1">
             <div className="relative z-10 pointer-events-none">
                <div className="w-16 h-16 bg-orange-50 rounded-3xl flex items-center justify-center text-orange-600 mb-8 group-hover:scale-110 transition-transform duration-500 ease-spring">
                    <BarChart3 size={32} />
                </div>
                <h3 className="text-2xl font-semibold tracking-tight text-zinc-900 mb-3">Revenue Insights</h3>
                <p className="text-zinc-500 leading-relaxed text-[17px]">
                    Track missed revenue and upsell performance in real-time.
                </p>
            </div>
            <div className="absolute bottom-6 right-6 flex gap-2 items-end">
                {[1, 2, 3, 4].map((bar, i) => (
                    <div 
                        key={i} 
                        className="w-4 bg-orange-500 rounded-t-sm opacity-20 group-hover:opacity-40 transition-all duration-500 ease-out"
                        style={{ 
                            height: `${[40, 60, 30, 80][i]}px`,
                            transitionDelay: `${i * 50}ms`
                        }}
                    ></div>
                ))}
            </div>
          </div>

          {/* Card 4: Global/Scale */}
          <div className="md:col-span-2 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-10 shadow-xl flex flex-col md:flex-row items-center md:items-start justify-between relative overflow-hidden text-white group hover:-translate-y-1 transition-transform duration-700 ease-apple-ease">
             <div className="relative z-10 max-w-md pointer-events-none">
                 <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-white mb-8 border border-white/10 shadow-lg group-hover:bg-white/30 transition-colors">
                    <Globe2 size={32} />
                </div>
                <h3 className="text-3xl font-semibold tracking-tight mb-4">Enterprise Ready</h3>
                <p className="text-blue-100 text-lg leading-relaxed">
                    Multi-location support, unified billing, and custom voice branding for franchise chains.
                </p>
            </div>
            
            {/* Animated Globe Graphic */}
            <div className="mt-8 md:mt-0 relative w-64 h-64 opacity-60 group-hover:opacity-90 transition-opacity duration-700 group-hover:scale-105 transform">
                <div className="absolute inset-0 border border-white/30 rounded-full animate-[spin_20s_linear_infinite]"></div>
                <div className="absolute inset-8 border border-white/30 rounded-full animate-[spin_25s_linear_infinite_reverse]"></div>
                <div className="absolute inset-16 border border-white/30 rounded-full animate-[spin_15s_linear_infinite]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_20px_white] animate-pulse"></div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Features;
