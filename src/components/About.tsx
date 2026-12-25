import Image from "next/image";
import "./styles/About.css";

const About = () => {
  return (
    <section className="about-section" id="about">
      <div className="about-container">

        <div className="about-left-slot">
          <div className="portrait-3d-scene">
            
            <div className="portrait-3d-card">
              <Image
                src="/images/about-portrait.webp"
                alt="Ayesha Mughal, AI Agent Builder"
                className="portrait-3d-img"
                width={621}
                height={1024}
                sizes="(max-width: 768px) 260px, 310px"
              />
            </div>
          </div>
        </div>

        <div className="about-right-content">
          <div className="about-header">
            <h2 className="title">
              W<span className="hat-h2">HO</span>
              <div>
                &nbsp;I<span className="do-h2"> AM</span>
              </div>
            </h2>
          </div>

          <div className="about-body-narrative">
            <p className="about-lead-para">
              I’m Ayesha Mughal, an AI Agent Builder and Full-Stack Engineer based in Karachi, Pakistan. My philosophy is simple: code is proof. While the internet is flooded with AI hype, I focus on stress-testing LLMs, building autonomous agent tool loops, and engineering resilient software architectures.
            </p>

            <p className="about-secondary-para">
              Specializing in Python, FastAPI, Whisper speech interfaces, vector DB retrieval pipelines (RAG), and high-performance Next.js web applications. From winning Top 5 in international prompt engineering challenges to graduating Stanford CS106A Code in Place in the Experienced track.
            </p>

            <p className="about-secondary-para">
              Beyond writing code, I author technical breakdowns on Medium (In Plain English) with 1.4M+ cumulative views, demystifying LLM architectures, backend optimization, and production developer workflows.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
