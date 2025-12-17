import React from 'react';

const SocialProof: React.FC = () => {
  return (
    <section className="py-20 bg-white border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-12">
            Powering the world's best kitchens
        </p>
        
        {/* Logos using text for simplicity but styled as monochrome logos */}
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
             <span className="text-2xl font-bold font-sans tracking-tight">EATERY</span>
             <span className="text-2xl font-bold font-serif italic">Bistro.</span>
             <span className="text-xl font-bold font-mono">SHAKE SHACK</span>
             <span className="text-2xl font-extrabold font-sans">CAVA</span>
             <span className="text-xl font-semibold">sweetgreen</span>
        </div>
      </div>
    </section>
  );
};

export default SocialProof;