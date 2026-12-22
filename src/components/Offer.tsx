import Image from "next/image";
import React from "react";
import Link from "next/link";

const Offer = () => {
  return (
    <section className="offer-section">
      <div className="offer-copy">
        <span className="eyebrow">Gather around</span>
        <h2 className="section-heading">A good meal is always worth sharing.</h2>
        <p className="section-copy">
          From golden fries to our signature burgers, every plate is made for
          the moments that bring us together.
        </p>
        <Link href="/menu" className="button-primary">Find your favourite</Link>
      </div>
      <div className="offer-image">
        <Image
          src="/offerProduct.png"
          alt="A Massimo signature meal"
          fill
          sizes="(max-width: 600px) 100vw, 50vw"
          className="object-contain"
        />
      </div>
    </section>
  );
};

export default Offer;
