import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

interface FAQItemProps {
  question: string;
  answer: string;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-zinc-100 last:border-0">
            <button 
                className="w-full py-8 flex justify-between items-center text-left group"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="text-lg md:text-xl font-medium text-zinc-900 group-hover:text-zinc-600 transition-colors">{question}</span>
                <span className="text-zinc-400 group-hover:text-zinc-900 transition-colors">
                    {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                </span>
            </button>
            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-48 mb-8 opacity-100' : 'max-h-0 opacity-0'}`}>
                <p className="text-zinc-500 leading-relaxed text-lg max-w-2xl">{answer}</p>
            </div>
        </div>
    )
}

const FAQ: React.FC = () => {
  const faqs = [
    {
        question: "How does Vexal handle background noise?",
        answer: "Our proprietary audio processing engine filters out kitchen clamor and dining room chatter, ensuring the AI hears the customer perfectly every time."
    },
    {
        question: "Can I customize the voice?",
        answer: "Yes. Choose from our library of 50+ hyper-realistic voices, or clone your own voice to maintain your brand's unique personality."
    },
    {
        question: "Does it integrate with my POS?",
        answer: "Vexal pushes orders directly to Toast, Square, Clover, and other major POS systems. No manual entry required."
    },
     {
        question: "What is the pricing model?",
        answer: "We charge a flat monthly platform fee plus a small usage fee per minute. Volume discounts are available for franchise groups."
    }
  ];

  return (
    <section className="py-32 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-sans font-semibold text-4xl tracking-tighter mb-16 text-zinc-900">Common questions</h2>
        <div className="border-t border-zinc-100">
            {faqs.map((faq, idx) => (
                <FAQItem key={idx} question={faq.question} answer={faq.answer} />
            ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;