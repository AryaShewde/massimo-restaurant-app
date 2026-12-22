"use client";

import React, { useState } from "react";
import Link from "next/link";
import CartIcon from "./CartIcon";
import UserLinks from "./UserLinks";

const Menu = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="mobile-menu-button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">{open ? "×" : "☰"}</span>
      </button>
      {open && (
        <nav className="mobile-menu-panel" aria-label="Mobile navigation">
          <Link href="/" onClick={() => setOpen(false)}>Home</Link>
          <Link href="/menu" onClick={() => setOpen(false)}>The menu</Link>
          <UserLinks />
          <div onClick={() => setOpen(false)}>
            <CartIcon />
          </div>
        </nav>
      )}
    </>
  );
};

export default Menu;
