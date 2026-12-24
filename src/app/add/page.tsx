"use client";

import { useSession } from "next-auth/react";
import { menu } from "@/data";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

type Inputs = {
  title: string;
  desc: string;
  price: number;
  catSlug: string;
  img: string;
};

type Option = {
  title: string;
  additionalPrice: number;
};

const AddPage = () => {
  const { data: session, status } = useSession();
  const [inputs, setInputs] = useState<Inputs>({
    title: "",
    desc: "",
    price: 0,
    catSlug: "",
    img: "",
  });

  const [option, setOption] = useState<Option>({
    title: "",
    additionalPrice: 0,
  });

  const [options, setOptions] = useState<Option[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated" || (status === "authenticated" && !session?.user.isAdmin)) {
      router.replace("/");
    }
  }, [router, session?.user.isAdmin, status]);

  if (status === "loading") {
    return <div className="page-shell"><p className="empty-state">Checking your access…</p></div>;
  }

  if (status !== "authenticated" || !session.user.isAdmin) {
    return (
      <div className="page-shell">
        <p className="empty-state">This page is available to restaurant administrators.</p>
      </div>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setInputs((prev) => {
      return {
        ...prev,
        [name]: name === "price" ? Number(value) : value,
      };
    });
  };
  const changeOption = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setOption((prev) => {
      return {
        ...prev,
        [name]: name === "additionalPrice" ? Number(value) : value,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...inputs, options }),
      });

      const responseText = await res.text();
      let data: { message?: string; id?: string };
      try {
        data = JSON.parse(responseText) as typeof data;
      } catch {
        if (res.ok) {
          throw new Error("The product service returned an invalid response.");
        }
        data = {};
      }

      if (!res.ok) {
        throw new Error(data.message || "Could not create product.");
      }

      if (!data.id) {
        throw new Error("The product was saved but no product ID was returned.");
      }
      router.push(`/product/${data.id}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not create product."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-shell">
      <section className="add-product-layout">
      <header className="page-header">
        <span className="eyebrow">Menu management</span>
        <h1 className="section-heading">Add a dish</h1>
        <p className="section-copy">Add the details below to bring a new favourite to the menu.</p>
      </header>
      <form onSubmit={handleSubmit} className="product-form">
        {formError && (
          <p className="form-error form-field-wide" role="alert">
            {formError}
          </p>
        )}
        <div className="form-field form-field-wide">
          <label className="form-label" htmlFor="img">Image URL</label>
          <input
            className="form-control"
            type="url"
            placeholder="https://example.com/image.jpg"
            name="img"
            id="img"
            value={inputs.img}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="title">Dish name</label>
          <input
            className="form-control"
            type="text"
            placeholder="Bella Napoli"
            name="title"
            id="title"
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-field form-field-wide">
          <label className="form-label" htmlFor="desc">Description</label>
          <textarea
            rows={3}
            className="form-control form-textarea"
            placeholder="A timeless favorite with a twist, showcasing a thin crust topped with sweet tomatoes, fresh basil and creamy mozzarella."
            name="desc"
            id="desc"
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="price">Price</label>
          <input
            className="form-control"
            type="number"
            placeholder="29"
            name="price"
            id="price"
            min="0.01"
            step="0.01"
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="catSlug">Category</label>
          <select
            className="form-control"
            name="catSlug"
            id="catSlug"
            value={inputs.catSlug}
            onChange={(e) =>
              setInputs((prev) => ({ ...prev, catSlug: e.target.value }))
            }
            required
          >
            <option value="" disabled>
              Select a category
            </option>
            {menu.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field form-field-wide">
          <label className="form-label">Options (optional)</label>
          <div className="option-entry">
            <input
              className="form-control"
              type="text"
              placeholder="Title"
              name="title"
              value={option.title}
              onChange={changeOption}
            />
            <input
              className="form-control"
              type="number"
              placeholder="Additional Price"
              name="additionalPrice"
              min="0"
              step="0.01"
              value={option.additionalPrice}
              onChange={changeOption}
            />
            <button
              type="button"
              className="button-secondary"
              disabled={!option.title.trim()}
              onClick={() => {
                setOptions((prev) => [
                  ...prev,
                  { ...option, title: option.title.trim() },
                ]);
                setOption({ title: "", additionalPrice: 0 });
              }}
            >
              Add Option
            </button>
          </div>
          <div className="option-chip-list">
            {options.map((opt) => (
              <div key={opt.title} className="option-chip">
                <span>{opt.title} (+${opt.additionalPrice.toFixed(2)})</span>
                <button
                  type="button"
                  aria-label={`Remove ${opt.title} option`}
                  onClick={() =>
                  setOptions((prev) =>
                    prev.filter((item) => item.title !== opt.title)
                  )
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="button-primary add-submit"
          disabled={isSaving}
        >
          {isSaving ? "Saving dish…" : "Save dish"}
        </button>
      </form>
      </section>
    </div>
  );
};

export default AddPage;
