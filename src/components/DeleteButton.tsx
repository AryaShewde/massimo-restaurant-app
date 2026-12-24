"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useState } from "react";

const DeleteButton = ({ id }: { id: string }) => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  if (status === "loading") {
    return <p>Loading...</p>;
  }

  if (status === "unauthenticated" || !session?.user.isAdmin) {
    return;
  }

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("The product has been deleted!");
        router.push("/menu");
      } else {
        const data = await res
          .json()
          .catch((): { message?: string } => ({}));
        toast.error(data.message || `Product deletion failed (HTTP ${res.status}).`);
      }
    } catch (error) {
      console.error("Product deletion request failed:", error);
      toast.error("We couldn't delete the product. Check your connection and try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      className="delete-button"
      type="button"
      aria-label={isDeleting ? "Deleting product" : "Delete product"}
      disabled={isDeleting}
      onClick={handleDelete}
    >
      {isDeleting ? "Deleting…" : <Image src="/delete.png" alt="" width={20} height={20} />}
    </button>
  );
};

export default DeleteButton;
