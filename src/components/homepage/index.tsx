import React from "react";
import Navbar from "./Navbar";
import Hero from "./Hero";
import SocialProof from "./SocialProof";
import Features from "./Features";
import PainPoints from "./PainPoints";
import Integrations from "./Integrations";
import Stories from "./Stories";
import Pricing from "./Pricing";
import FAQ from "./FAQ";
import Footer from "./Footer";

interface HomepageProps {
  onNavigate: (route: string) => void;
}

const Homepage: React.FC<HomepageProps> = ({ onNavigate }) => {
  return (
    <div>
      <Navbar onNavigate={onNavigate} scrolled={false} />
      <Hero onNavigate={onNavigate} />
      <SocialProof />
      <Features />
      <PainPoints />
      <Integrations />
      <Stories />
      <Pricing onNavigate={onNavigate} />
      <FAQ />
      <Footer onNavigate={onNavigate} />
    </div>
  );
};

export default Homepage;