
import React from 'react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

const data = [
  { name: 'M', value: 4000 },
  { name: 'T', value: 3000 },
  { name: 'W', value: 5000 },
  { name: 'T', value: 2780 },
  { name: 'F', value: 1890 },
  { name: 'S', value: 6390 },
  { name: 'S', value: 8490 },
];

const DashboardPreview: React.FC = () => {
  return (
    <section className="py-32 bg-white overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-20 relative z-10">
         <h2 className="font-display font-semibold text-4xl tracking-tighter text-zinc-900 mb-4">Command Center</h2>
         <p className="text-zinc-500 text-lg">Your restaurant's pulse, visualized.</p>
      </div>

      <div className="max-w-5xl mx-auto px-4 relative z-10">
        {/* Main Glass Container */}
        <div className="rounded-[2.5rem] bg-zinc-100/50 border border-zinc-200 p-2 shadow-2xl shadow-zinc-200/50 backdrop-blur-3xl animate-fade-up">
            <div className="bg-white rounded-[2rem] border border-zinc-100 overflow-hidden relative">
                
                {/* Subtle Glare/Reflection */}
                <div className="absolute top-0 right-0 w-[500px] h-full bg-gradient-to-l from-white/40 to-transparent pointer-events-none z-20"></div>

                {/* Header */}
                <div className="px-8 py-6 border-b border-zinc-50 flex justify-between items-center bg-white/50 backdrop-blur-sm">
                    <div>
                        <h3 className="text-xl font-semibold text-zinc-900 tracking-tight">Overview</h3>
                        <p className="text-sm text-zinc-400">October 24, 2024</p>
                    </div>
                    <div className="flex gap-2 p-1 bg-zinc-100/80 rounded-xl">
                         <div className="px-4 py-1.5 rounded-lg text-sm font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer transition-colors">Daily</div>
                         <div className="px-4 py-1.5 bg-white rounded-lg text-sm font-medium text-zinc-900 shadow-sm border border-black/5 cursor-pointer">Weekly</div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-zinc-50">
                    
                    {/* Key Metric */}
                    <div className="p-10 relative overflow-hidden group">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                            </span>
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Revenue Saved</span>
                        </div>
                        <div className="flex items-baseline gap-3 mb-8">
                            <span className="text-6xl font-semibold tracking-tighter text-zinc-900">$12,402</span>
                            <div className="flex items-center text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                <span className="text-sm font-bold">+12.5%</span>
                            </div>
                        </div>
                        <div className="h-[140px] w-full -ml-2">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#000" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#000" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <Tooltip 
                                        contentStyle={{background: '#18181b', color: '#fff', borderRadius: '12px', border: 'none', padding: '8px 12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} 
                                        itemStyle={{color: '#fff', fontSize: '12px'}} 
                                        cursor={{stroke: '#e4e4e7', strokeWidth: 1}} 
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="value" 
                                        stroke="#18181b" 
                                        strokeWidth={2.5} 
                                        fillOpacity={1} 
                                        fill="url(#colorVal)" 
                                        animationDuration={2000}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="p-10 lg:col-span-2 grid sm:grid-cols-2 gap-12">
                        <div className="space-y-10">
                            <div>
                                <p className="text-sm font-medium text-zinc-500 mb-2">Calls Answered</p>
                                <p className="text-4xl font-semibold text-zinc-900 tracking-tight">1,294</p>
                                <div className="w-full bg-zinc-100 h-1.5 rounded-full mt-4 overflow-hidden">
                                    <div className="bg-zinc-900 h-full rounded-full w-[75%]"></div>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-zinc-500 mb-2">Avg. Handle Time</p>
                                <p className="text-4xl font-semibold text-zinc-900 tracking-tight">1m 12s</p>
                                <div className="w-full bg-zinc-100 h-1.5 rounded-full mt-4 overflow-hidden">
                                    <div className="bg-zinc-900 h-full rounded-full w-[45%]"></div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100">
                             <p className="text-sm font-semibold text-zinc-900 mb-6 uppercase tracking-wider">Live Activity</p>
                             <div className="space-y-5">
                                {[1,2,3].map(i => (
                                    <div key={i} className="flex items-center justify-between group cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-[10px] font-bold shadow-sm group-hover:scale-110 transition-transform">
                                                ORD
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-zinc-900">Order #292{i}</p>
                                                <p className="text-xs text-zinc-400">Completed via Phone</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-zinc-900 bg-white px-2 py-1 rounded-md border border-zinc-100 shadow-sm">$45.20</span>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPreview;
