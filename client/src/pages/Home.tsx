import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ChevronRight, Star, Heart, Eye, Zap, Truck, Shield, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_PRODUCT_IMAGES,
  STATIC_CATALOG_ENABLED,
  STATIC_CATALOG_PRODUCTS,
  getCategoryIcon,
} from "@/utils/sampleData";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";
import HeroCarousel from "@/components/HeroCarousel";

function ProductCard({ product, onWishlistToggle, isWishlisted }: any) {
  const [, setLocation] = useLocation();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const utils = trpc.useUtils();
  const { mutate: addToCart } = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      utils.cart.getCart.invalidate();
      toast.success("Added to cart!");
    },
    onError: () => {
      toast.error("Failed to add to cart");
    },
  });

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAddingToCart(true);
    try {
      addToCart({
        productId: product.id,
        quantity: 1,
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="surface-interactive overflow-hidden">
      <div
        className="relative h-48 bg-muted/30 rounded-t-xl overflow-hidden cursor-pointer group"
        onClick={() => setLocation(`/products/${product.id}`)}
      >
        <img
          src={product.images?.[0] || SAMPLE_PRODUCT_IMAGES[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {product.discountPrice && (
          <div className="absolute top-4 right-4 bg-accent text-accent-foreground px-3 py-1.5 rounded-lg text-sm font-bold shadow-md">
            -{Math.round(((Number(product.price) - Number(product.discountPrice)) / Number(product.price)) * 100)}%
          </div>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWishlistToggle(product);
          }}
          className="absolute top-4 left-4 p-2.5 bg-card/80 backdrop-blur-sm rounded-full hover:bg-accent transition-all duration-300 group/wishlist"
        >
          <Heart
            size={20}
            className={
              isWishlisted
                ? "fill-accent text-accent"
                : "text-muted-foreground group-hover/wishlist:text-accent-foreground"
            }
          />
        </button>
      </div>

      <div className="p-5">
        <h3
          className="font-semibold cursor-pointer hover:text-accent transition-colors mb-2 text-base"
          onClick={() => setLocation(`/products/${product.id}`)}
        >
          {product.name}
        </h3>

        <div className="flex items-center gap-2 mt-2 mb-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={16}
                className={
                  i < Math.floor(product.rating || 0)
                    ? "fill-accent text-accent"
                    : "text-muted"
                }
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground">({product.reviewCount || 0})</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl font-bold">${product.discountPrice || product.price}</span>
          {product.discountPrice && (
            <span className="text-sm text-muted-foreground line-through">
              ${product.price}
            </span>
          )}
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={isAddingToCart}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-all duration-300 tap focus-ring"
        >
          {isAddingToCart ? "Adding..." : "Add To Cart"}
        </Button>
      </div>
    </div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 23, minutes: 19, seconds: 56 });
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  // Fetch products
  const { data: productsData } = trpc.products.list.useQuery({
    limit: 12,
    offset: 0,
  }, { enabled: !STATIC_CATALOG_ENABLED });
  
  // Fetch categories
  const { data: categoriesData } = trpc.categories.list.useQuery(undefined, {
    enabled: !STATIC_CATALOG_ENABLED,
  });

  const allProducts = STATIC_CATALOG_ENABLED
    ? STATIC_CATALOG_PRODUCTS
    : productsData || [];
  const categories = STATIC_CATALOG_ENABLED
    ? SAMPLE_CATEGORIES
    : categoriesData || [];

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { days, hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) {
          seconds = 59;
          minutes--;
        }
        if (minutes < 0) {
          minutes = 59;
          hours--;
        }
        if (hours < 0) {
          hours = 23;
          days--;
        }
        return { days, hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Flash Sale Section */}
      <section className="bg-background py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-4 h-10 bg-[#D4AF37] rounded"></div>
              <h2 className="text-2xl font-bold text-slate-900">Flash Sale</h2>
            </div>
            <div className="flex items-center gap-8">
              <div className="text-center">
                <p className="text-sm text-slate-600">Days</p>
                <p className="text-2xl font-bold">{String(timeLeft.days).padStart(2, '0')}</p>
              </div>
              <span className="text-2xl font-bold">:</span>
              <div className="text-center">
                <p className="text-sm text-gray-600">Hours</p>
                <p className="text-2xl font-bold">{String(timeLeft.hours).padStart(2, '0')}</p>
              </div>
              <span className="text-2xl font-bold">:</span>
              <div className="text-center">
                <p className="text-sm text-gray-600">Minutes</p>
                <p className="text-2xl font-bold">{String(timeLeft.minutes).padStart(2, '0')}</p>
              </div>
              <span className="text-2xl font-bold">:</span>
              <div className="text-center">
                <p className="text-sm text-gray-600">Seconds</p>
                <p className="text-2xl font-bold">{String(timeLeft.seconds).padStart(2, '0')}</p>
              </div>
            </div>
          </div>

          {/* Flash Sale Products */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {allProducts.slice(0, 4).map((product: any) => (
              <ProductCard
                key={product.id}
                product={product}
                onWishlistToggle={(item: any) => {
                  if (isInWishlist(item.id)) {
                    removeFromWishlist(item.id);
                    toast.success("Removed from wishlist");
                  } else {
                    addToWishlist(item);
                    toast.success("Added to wishlist");
                  }
                }}
                isWishlisted={isInWishlist(product.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="bg-background py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-4 h-10 bg-[#D4AF37] rounded"></div>
            <h2 className="text-2xl font-bold text-slate-900">Browse by Category</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category: any) => {
              const IconComponent = getCategoryIcon(category.name);
              return (
                <button
                  key={category.id}
                  onClick={() => setLocation(`/products?category=${category.name.toLowerCase()}`)}
                  className="flex flex-col items-center justify-center p-6 bg-white border border-slate-200 rounded-xl hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 transition-all duration-300 hover-lift"
                >
                  <div className="w-8 h-8 text-slate-700 mb-2">
                    {IconComponent}
                  </div>
                  <span className="text-sm font-medium text-slate-900 text-center">{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Best Selling Products */}
      <section className="bg-background py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-4 h-10 bg-[#D4AF37] rounded"></div>
              <h2 className="text-2xl font-bold text-slate-900">Best Selling Products</h2>
            </div>
            <Button
              onClick={() => setLocation("/products")}
              variant="outline"
              className="flex items-center gap-2"
            >
              View All <ChevronRight size={16} />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {allProducts.slice(4, 8).map((product: any) => (
              <ProductCard
                key={product.id}
                product={product}
                onWishlistToggle={(item: any) => {
                  if (isInWishlist(item.id)) {
                    removeFromWishlist(item.id);
                    toast.success("Removed from wishlist");
                  } else {
                    addToWishlist(item);
                    toast.success("Added to wishlist");
                  }
                }}
                isWishlisted={isInWishlist(product.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-background py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4 p-6 bg-white rounded-xl shadow-sm hover-lift">
              <div className="p-4 bg-[#D4AF37]/10 rounded-full">
                <Truck className="w-8 h-8 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">Free Delivery</h3>
                <p className="text-sm text-slate-600 mt-1">Free shipping on all orders over $140</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-white rounded-xl shadow-sm hover-lift">
              <div className="p-4 bg-[#D4AF37]/10 rounded-full">
                <Headphones className="w-8 h-8 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">24/7 Support</h3>
                <p className="text-sm text-slate-600 mt-1">Premium customer service anytime</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-white rounded-xl shadow-sm hover-lift">
              <div className="p-4 bg-[#D4AF37]/10 rounded-full">
                <Shield className="w-8 h-8 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">Money Back</h3>
                <p className="text-sm text-slate-600 mt-1">30-day money back guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
