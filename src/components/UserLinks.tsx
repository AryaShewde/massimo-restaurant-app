"use client";

import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { toast } from "react-toastify";

const UserLinks = () => {
  const { data: session, status } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      console.error("Sign-out failed:", error);
      toast.error("We couldn't sign you out. Please try again.");
      setIsSigningOut(false);
    }
  };

  return (
    <div className="user-links">
      {status === "authenticated" ? (
        <>
          <Link href="/orders">Orders</Link>
          {session.user.isAdmin && <Link href="/add">Add product</Link>}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? "Signing out…" : "Sign out"}
          </button>
        </>
      ) : (
        <Link href="/login">Login</Link>
      )}
    </div>
  );
};

export default UserLinks;
