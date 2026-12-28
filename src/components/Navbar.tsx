import Link from "next/link";
import { config } from "@/data/config";
import "./styles/Navbar.css";

const Navbar = () => {
  return (
    <>
      <div className="header">
        <Link href="/" className="navbar-title">
          AM
        </Link>
        <Link
          href="/contact"
          className="navbar-connect"
        >
          CONTACT
        </Link>
        <ul>
          <li>
            <Link href="/">
              HOME
            </Link>
          </li>
          <li>
            <Link href="/work">
              WORK
            </Link>
          </li>
          <li>
            <Link href="/journey" aria-label="Career and learning journey">
              JOURNEY
            </Link>
          </li>
          <li>
            <Link href="/blog">
              BLOG
            </Link>
          </li>
          <li>
            <Link href="/certifications">
              CERTS
            </Link>
          </li>
        </ul>
        <a
          href={config.contact.resume}
          download="Ayesha-Mughal-Resume.pdf"
          className="navbar-resume"
        >
          RESUME <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
