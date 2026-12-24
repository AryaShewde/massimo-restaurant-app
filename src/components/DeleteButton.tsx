"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const DeleteButton = ({ id }: { id: string }) => {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return <p>Loading...</p>;
  }

  if (status === "unauthenticated" || !session?.user.isAdmin) {
    return;
  }

  const handleDelete = async () => {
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
    } catch {
      toast.error("We couldn't delete the product. Please try again.");
    }
  };

  return (
    <button
      className="delete-button"
      onClick={handleDelete}
    >
      <Image src="/delete.png" alt="" width={20} height={20} />
    </button>
  );
};

export default DeleteButton;
