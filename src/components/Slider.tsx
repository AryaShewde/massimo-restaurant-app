"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const data = [
  {
    id: 1,
    eyebrow: "Made with care, served with joy",
    title: "Burgers, pasta, and pizza from Massimo.",
    description:
      "Explore our Italian-inspired restaurant and takeaway menu, view dish details and prices, and order online.",
    image: "/slide1.png",
  },
  {
    id: 2,
    eyebrow: "Your table, wherever you are",
    title: "Good food has a way of bringing us together.",
    description: "Order your favourites and enjoy Massimo at home.",
    image: "/slide2.png",
  },
  {
    id: 3,
    eyebrow: "A reason to gather",
    title: "Pass the pizza. Pour another glass.",
    description: "Slow-made classics and generous plates for sharing.",
    image: "/slide3.jpg",
  },
];

const Slider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(
      () =>
        setCurrentSlide((prev) => (prev === data.length - 1 ? 0 : prev + 1)),
      4000
    );
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="home-hero" aria-roledescription="carousel">
      <div className="hero-copy">
        <span className="eyebrow">{data[currentSlide].eyebrow}</span>
        <h1 className="hero-title">{data[currentSlide].title}</h1>
        <p>{data[currentSlide].description}</p>
        <Link href="/menu" className="button-primary">Explore the menu</Link>
        <div className="hero-indicators" aria-label="Choose a featured slide">
          {data.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className="hero-indicator"
              aria-label={`Show slide ${index + 1}`}
              aria-current={currentSlide === index}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </div>
      <div className="hero-image">
        <Image
          src={data[currentSlide].image}
          alt="A freshly prepared Italian meal"
          fill
          priority
          sizes="(max-width: 900px) 100vw, 54vw"
          className="object-cover"
        />
      </div>
    </section>
  );
};

export default Slider;
