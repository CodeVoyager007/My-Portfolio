import Link from "next/link";
import { config } from "@/data/config";
import "./styles/CallToAction.css";

const CallToAction = () => {
  return (
    <div className="cta-section">
      <div className="cta-buttons">
        <Link href="/blog" className="cta-btn cta-btn-play">
          Read Articles →
        </Link>
        <a 
          href={`mailto:${config.contact.email}`} 
          className="cta-btn cta-btn-hire"
        >
          Get In Touch →
        </a>
      </div>
    </div>
  );
};

export default CallToAction;
