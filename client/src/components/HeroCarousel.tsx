import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SAMPLE_PRODUCT_IMAGES } from "@/utils/sampleData";

interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  buttonAction: () => void;
}

const heroSlides: HeroSlide[] = [
  {
    id: 1,
    title: "Summer Collection",
    subtitle: "New Arrivals",
    description: "Up to 10% off Voucher",
    image: SAMPLE_PRODUCT_IMAGES[0],
    buttonText: "Shop Now",
    buttonAction: () => {},
  },
  {
    id: 2,
    title: "Premium Electronics",
    subtitle: "Tech Deals",
    description: "Save on Latest Gadgets",
    image: SAMPLE_PRODUCT_IMAGES[3],
    buttonText: "Explore",
    buttonAction: () => {},
  },
  {
    id: 3,
    title: "Exclusive Offers",
    subtitle: "Limited Time",
    description: "Flash Sale - 50% Off",
    image: SAMPLE_PRODUCT_IMAGES[1],
    buttonText: "View Deals",
    buttonAction: () => {},
  },
  {
    id: 4,
    title: "New Accessories",
    subtitle: "Latest Trends",
    description: "Premium Quality Products",
    image: SAMPLE_PRODUCT_IMAGES[2],
    buttonText: "Discover",
    buttonAction: () => {},
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  // Auto-rotate slides every 5 seconds
  useEffect(() => {
    if (!isAutoPlay) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlay]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlay(false);
    // Resume auto-play after 10 seconds of inactivity
    setTimeout(() => setIsAutoPlay(true), 10000);
  };

  const nextSlide = () => {
    goToSlide((currentSlide + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    goToSlide((currentSlide - 1 + heroSlides.length) % heroSlides.length);
  };

  const slide = heroSlides[currentSlide];

  return (
    <div className="relative w-full h-96 bg-black overflow-hidden rounded-lg">
      {/* Slides Container */}
      <div className="relative w-full h-full">
        {heroSlides.map((s, index) => (
          <div
            key={s.id}
            className={`absolute w-full h-full transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* Background Image */}
            <img
              src={s.image}
              alt={s.title}
              className="w-full h-full object-cover"
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/40"></div>

            {/* Content */}
            <div className="absolute inset-0 flex items-center justify-start px-8 sm:px-12 lg:px-16">
              <div className="max-w-md text-white">
                <p className="text-red-500 font-semibold text-sm mb-2 uppercase tracking-wider">
                  {s.subtitle}
                </p>
                <h2 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
                  {s.title}
                </h2>
                <p className="text-lg text-gray-200 mb-6">{s.description}</p>
                <button
                  onClick={s.buttonAction}
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded font-semibold transition"
                >
                  {s.buttonText}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition"
        aria-label="Previous slide"
      >
        <ChevronLeft size={24} />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition"
        aria-label="Next slide"
      >
        <ChevronRight size={24} />
      </button>

      {/* Dot Indicators */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition ${
              index === currentSlide
                ? "bg-red-600 w-8"
                : "bg-white/50 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide Counter */}
      <div className="absolute top-4 right-4 z-10 bg-black/50 text-white px-4 py-2 rounded text-sm font-semibold">
        {currentSlide + 1} / {heroSlides.length}
      </div>
    </div>
  );
}
