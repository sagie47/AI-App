
import React from 'react';

const Integrations: React.FC = () => {
  const integrations = [
    "Square", "Toast", "Clover", "Lightspeed", "UberEats", "DoorDash", "Resy", "OpenTable", "SevenRooms", "Stripe"
  ];

  return (
    <section id="integrations" className="py-20 bg-white border-t border-zinc-100 overflow-hidden">
        <div className="text-center mb-10">
            <h3 className="text-zinc-400 font-semibold uppercase tracking-widest text-xs">Seamlessly Integrated</h3>
        </div>
        
        <div className="relative flex overflow-x-hidden group">
             <div className="animate-marquee whitespace-nowrap flex space-x-16 px-16 group-hover:[animation-play-state:paused]">
                {integrations.concat(integrations).map((item, idx) => (
                    <span key={idx} className="text-2xl font-semibold text-zinc-300 hover:text-zinc-900 transition-colors cursor-default">
                        {item}
                    </span>
                ))}
             </div>
             
             {/* Fade edges */}
             <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-white to-transparent pointer-events-none"></div>
             <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-white to-transparent pointer-events-none"></div>
        </div>
        
        <style>{`
            .animate-marquee {
                animation: marquee 40s linear infinite;
            }
            @keyframes marquee {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
            }
        `}</style>
    </section>
  );
};

export default Integrations;
