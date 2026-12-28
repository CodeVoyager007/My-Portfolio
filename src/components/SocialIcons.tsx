import Link from "next/link";
import { FaGithub, FaLinkedinIn, FaMedium, FaXTwitter } from "react-icons/fa6";
import { TbNotes } from "react-icons/tb";
import { config } from "@/data/config";
import "./styles/SocialIcons.css";

const links = [
  { label: "GitHub", href: config.social.github, Icon: FaGithub },
  { label: "LinkedIn", href: config.social.linkedin, Icon: FaLinkedinIn },
  { label: "X", href: config.social.twitter, Icon: FaXTwitter },
  { label: "Medium", href: config.social.medium, Icon: FaMedium },
];

const SocialIcons = () => (
  <div className="icons-section">
    <div className="social-icons">
      {links.map(({ label, href, Icon }) => (
        <span key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
            <Icon aria-hidden="true" />
          </a>
        </span>
      ))}
    </div>
    <Link href="/contact" className="resume-button">
      CONTACT
      <span aria-hidden="true">
        <TbNotes />
      </span>
    </Link>
  </div>
);

export default SocialIcons;
