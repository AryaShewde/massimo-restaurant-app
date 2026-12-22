import React from "react";
import Menu from "./Menu";
import Link from "next/link";
import CartIcon from "./CartIcon";
import UserLinks from "./UserLinks";

const Navbar = () => {
  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link href="/" className="brand" aria-label="Massimo home">
          MASSIMO
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/menu">The menu</Link>
        </nav>
        <div className="nav-actions">
          <UserLinks />
          <CartIcon />
        </div>
        <Menu />
      </div>
    </header>
  );
};

export default Navbar;
