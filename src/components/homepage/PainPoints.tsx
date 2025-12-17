import React from 'react';

const PainPoints: React.FC = () => {
  return (
    <section className="py-32 bg-zinc-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-16 items-center">
                
                <div>
                    <h2 className="font-sans font-semibold text-5xl md:text-6xl tracking-tighter mb-8 text-white">
                        The old way is <span className="text-zinc-600">broken.</span>
                    </h2>
                    <p className="text-xl text-zinc-400 leading-relaxed max-w-lg">
                        Restaurants are facing a perfect storm of labor shortages and rising costs. Your most valuable employees are stuck on the phone instead of serving guests.
                    </p>
                </div>

                <div className="space-y-8">
                    <div className="group border-l-2 border-zinc-800 pl-8 py-2 hover:border-white transition-colors duration-500">
                        <h3 className="text-3xl font-medium mb-2 text-zinc-500 group-hover:text-white transition-colors">30%</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">of calls are missed during peak hours, leading to direct revenue loss.</p>
                    </div>
                    <div className="group border-l-2 border-zinc-800 pl-8 py-2 hover:border-white transition-colors duration-500">
                        <h3 className="text-3xl font-medium mb-2 text-zinc-500 group-hover:text-white transition-colors">$50k+</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">lost annually per location due to uncaptured phone orders.</p>
                    </div>
                    <div className="group border-l-2 border-zinc-800 pl-8 py-2 hover:border-white transition-colors duration-500">
                        <h3 className="text-3xl font-medium mb-2 text-zinc-500 group-hover:text-white transition-colors">Staff Burnout</h3>
                        <p className="text-zinc-400 group-hover:text-zinc-300 transition-colors">High turnover caused by stressful, multitasking environments.</p>
                    </div>
                </div>

            </div>
        </div>
    </section>
  );
};

export default PainPoints;