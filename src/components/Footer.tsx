import Link from "next/link";
import React from "react";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link href="/" className="footer-brand">MASSIMO</Link>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/menu">Menu</Link>
          <Link href="/cart">Your cart</Link>
          <Link href="/login">Account</Link>
        </nav>
        <p>© {new Date().getFullYear()} Massimo. Made with care.</p>
      </div>
    </footer>
  );
};

export default Footer;
