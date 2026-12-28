import About from "./About";
import CallToAction from "./CallToAction";
import Career from "./Career";
import Contact from "./Contact";
import Landing from "./Landing";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import TechStack from "./TechStack";
import WhatIDo from "./WhatIDo";
import Work from "./Work";

const MainContainer = () => (
  <div className="container-main">
    <Navbar />
    <SocialIcons />
    <main className="main-content">
      <Landing />
      <About />
      <WhatIDo />
      <Career />
      <Work />
      <TechStack />
      <CallToAction />
      <Contact />
    </main>
  </div>
);

export default MainContainer;
