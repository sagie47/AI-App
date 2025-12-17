
import React, { useState } from 'react';
import { Check } from 'lucide-react';

interface PricingProps {
    onNavigate: (route: string) => void;
}

const Pricing: React.FC<PricingProps> = ({ onNavigate }) => {
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <section id="pricing" className="py-32 bg-zinc-50 border-t border-zinc-200 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="font-display font-semibold text-4xl md:text-5xl tracking-tighter text-zinc-900 mb-6">
            Simple, transparent pricing.
          </h2>
          <p className="text-xl text-zinc-500 mb-10 text-balance">
            No setup fees. No long-term contracts. Just pure value.
          </p>
          
          <div className="inline-flex bg-white p-1.5 rounded-full relative shadow-inner border border-zinc-200">
            <button 
                onClick={() => setIsAnnual(false)}
                className={`px-8 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 relative z-10 ${!isAnnual ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
            >
                Monthly
            </button>
            <button 
                onClick={() => setIsAnnual(true)}
                className={`px-8 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 relative z-10 ${isAnnual ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
            >
                Yearly <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full ml-1 font-bold">-20%</span>
            </button>
            <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-zinc-100 rounded-full shadow-sm border border-zinc-200/50 transition-transform duration-500 ease-spring ${isAnnual ? 'translate-x-full' : 'translate-x-0'}`}></div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
            
            {/* Starter */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-zinc-200 hover:border-zinc-300 transition-all duration-300 hover:shadow-xl hover:shadow-zinc-200/50 hover:-translate-y-1">
                <h3 className="font-semibold text-xl text-zinc-900 mb-2">Starter</h3>
                <p className="text-zinc-500 text-sm mb-6">Perfect for small cafes and takeaways.</p>
                <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-5xl font-bold tracking-tight text-zinc-900">${isAnnual ? '79' : '99'}</span>
                    <span className="text-zinc-400">/mo</span>
                </div>
                <button 
                    onClick={() => onNavigate('/signup')}
                    className="w-full py-4 bg-zinc-50 text-zinc-900 font-semibold rounded-2xl hover:bg-zinc-100 transition-all active:scale-[0.98] border border-zinc-200 mb-8"
                >
                    Start Free Trial
                </button>
                <ul className="space-y-4">
                    {['1 Phone Number', '500 Minutes Included', 'Basic Menu FAQ', 'Email Support'].map((feat, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                            <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <Check size={14} strokeWidth={3} />
                            </div>
                            {feat}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Pro - Highlighted */}
            <div className="bg-zinc-900 rounded-[2.5rem] p-10 border border-zinc-900 shadow-2xl shadow-zinc-900/40 relative overflow-hidden transform md:-translate-y-6 hover:-translate-y-8 transition-transform duration-500 ease-out-expo group">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                
                {/* Subtle sheen */}
                <div className="absolute -top-[100px] -right-[100px] w-[300px] h-[300px] bg-white/5 rounded-full blur-[80px] group-hover:bg-white/10 transition-colors duration-700"></div>

                <div className="flex justify-between items-start mb-2 relative z-10">
                    <h3 className="font-semibold text-xl text-white">Growth</h3>
                    <span className="px-3 py-1 bg-white/10 text-white text-[10px] font-bold uppercase tracking-wider rounded-full backdrop-blur-sm border border-white/10">Popular</span>
                </div>
                <p className="text-zinc-400 text-sm mb-6 relative z-10">For busy restaurants needing automation.</p>
                <div className="flex items-baseline gap-1 mb-8 relative z-10">
                    <span className="text-5xl font-bold tracking-tight text-white">${isAnnual ? '159' : '199'}</span>
                    <span className="text-zinc-500">/mo</span>
                </div>
                <button 
                    onClick={() => onNavigate('/signup')}
                    className="w-full py-4 bg-white text-zinc-900 font-semibold rounded-2xl hover:bg-zinc-100 transition-all mb-8 shadow-lg shadow-white/10 hover:scale-[1.02] active:scale-[0.98] duration-200 relative z-10"
                >
                    Get Started
                </button>
                <ul className="space-y-4 relative z-10">
                    {['Everything in Starter', 'Unlimited Minutes', 'POS Integration', 'Reservation Integration', 'Custom Voice Cloning', 'Priority Support'].map((feat, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                            <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                                <Check size={14} strokeWidth={3} />
                            </div>
                            {feat}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Enterprise */}
            <div className="bg-white rounded-[2.5rem] p-10 border border-zinc-200 hover:border-zinc-300 transition-all duration-300 hover:shadow-xl hover:shadow-zinc-200/50 hover:-translate-y-1">
                <h3 className="font-semibold text-xl text-zinc-900 mb-2">Enterprise</h3>
                <p className="text-zinc-500 text-sm mb-6">For franchise groups and chains.</p>
                <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-5xl font-bold tracking-tight text-zinc-900">Custom</span>
                </div>
                <button className="w-full py-4 bg-zinc-50 text-zinc-900 font-semibold rounded-2xl hover:bg-zinc-100 transition-all active:scale-[0.98] border border-zinc-200 mb-8">
                    Contact Sales
                </button>
                <ul className="space-y-4">
                    {['Everything in Growth', 'Multi-location Dashboard', 'Dedicated Success Manager', 'SSO & Advanced Security', 'API Access', 'Custom SLA'].map((feat, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                            <div className="w-6 h-6 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center shrink-0">
                                <Check size={14} strokeWidth={3} />
                            </div>
                            {feat}
                        </li>
                    ))}
                </ul>
            </div>

        </div>
      </div>
    </section>
  );
};

export default Pricing;
