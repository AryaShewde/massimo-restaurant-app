"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

const UserLinks = () => {
  const { data: session, status } = useSession();
  return (
    <div className="user-links">
      {status === "authenticated" ? (
        <>
          <Link href="/orders">Orders</Link>
          {session.user.isAdmin && <Link href="/add">Add product</Link>}
          <button type="button" onClick={() => signOut()}>
            Sign out
          </button>
        </>
      ) : (
        <Link href="/login">Login</Link>
      )}
    </div>
  );
};

export default UserLinks;
