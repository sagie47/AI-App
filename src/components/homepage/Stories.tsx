import React from 'react';
import { Star, Quote } from 'lucide-react';

const Stories: React.FC = () => {
  return (
    <section id="stories" className="py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-20">
          <h2 className="font-sans font-semibold text-4xl md:text-5xl tracking-tighter text-zinc-900 mb-6">
            Loved by locals.<br />
            <span className="text-zinc-400">Trusted by chains.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Main Story Card */}
          <div className="md:col-span-2 bg-zinc-950 rounded-[2.5rem] p-10 md:p-16 text-white relative overflow-hidden group">
            <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex gap-1 mb-6">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={20} fill="currentColor" className="text-yellow-500" />
                  ))}
                </div>
                <blockquote className="text-3xl md:text-4xl font-medium tracking-tight leading-tight mb-8">
                  "It’s like having our best employee answer every single call, 24/7. Our takeout revenue is up 30% simply because we stopped missing calls."
                </blockquote>
                <div>
                  <p className="text-lg font-semibold">David Chang</p>
                  <p className="text-zinc-400">Owner, Momofuku Group</p>
                </div>
              </div>
              
              {/* Abstract Visual representation of volume/peace */}
              <div className="h-full min-h-[300px] w-full bg-zinc-900 rounded-3xl p-6 relative overflow-hidden flex items-center justify-center group-hover:bg-zinc-800 transition-colors duration-500">
                 <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 opacity-50"></div>
                 
                 <div className="relative text-center">
                    <p className="text-6xl font-bold tracking-tighter mb-2">0</p>
                    <p className="text-zinc-400 uppercase tracking-widest text-sm">Missed Orders</p>
                    <div className="w-full h-px bg-zinc-700 my-6"></div>
                    <p className="text-6xl font-bold tracking-tighter mb-2 text-green-400">+$12k</p>
                    <p className="text-zinc-400 uppercase tracking-widest text-sm">Monthly Revenue</p>
                 </div>
              </div>
            </div>
            
            {/* Background Glow */}
            <div className="absolute -top-[200px] -right-[200px] w-[500px] h-[500px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none"></div>
          </div>

          {/* Secondary Story 1 */}
          <div className="bg-zinc-50 rounded-[2.5rem] p-10 border border-zinc-100 flex flex-col justify-between hover:shadow-xl transition-shadow duration-300">
             <div>
                <Quote className="text-zinc-300 mb-6" size={40} />
                <p className="text-xl text-zinc-700 leading-relaxed mb-8 font-medium">
                  "The setup was incredibly fast. We were live in 15 minutes. Vexal handled our Friday night rush perfectly without a single hiccup."
                </p>
             </div>
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold">
                    BB
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-900">Sarah Jenkins</p>
                  <p className="text-xs text-zinc-500 font-medium">GM, Burger Bar NYC</p>
                </div>
             </div>
          </div>

          {/* Secondary Story 2 */}
          <div className="bg-zinc-50 rounded-[2.5rem] p-10 border border-zinc-100 flex flex-col justify-between hover:shadow-xl transition-shadow duration-300">
             <div>
                <Quote className="text-zinc-300 mb-6" size={40} />
                <p className="text-xl text-zinc-700 leading-relaxed mb-8 font-medium">
                   "Finally, my host staff can focus on the guests in front of them instead of being glued to the phone. The hospitality upgrade is palpable."
                </p>
             </div>
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold">
                    OL
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-900">Marco Rossi</p>
                  <p className="text-xs text-zinc-500 font-medium">Owner, Osteria Luca</p>
                </div>
             </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Stories;