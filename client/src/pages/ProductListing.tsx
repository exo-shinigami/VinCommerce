import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { Star, Heart, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import {
  SAMPLE_CATEGORIES,
  STATIC_CATALOG_ENABLED,
  STATIC_CATALOG_PRODUCTS,
} from "@/utils/sampleData";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";

export default function ProductListing() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [sortBy, setSortBy] = useState("newest");
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  // Handle URL query parameters for category and search filtering
  useEffect(() => {
    const params = new URLSearchParams(location.split('?')[1] || '');
    const categoryParam = params.get('category');
    const searchParam = params.get('search');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    if (searchParam) {
      setSearchQuery(decodeURIComponent(searchParam));
    }
  }, [location]);

  // Fetch products and categories
  const { data: productsData, isLoading: productsLoading } = trpc.products.list.useQuery({
    limit: 50,
    offset: 0,
  }, { enabled: !STATIC_CATALOG_ENABLED });

  const { data: categoriesData, isLoading: categoriesLoading } = trpc.categories.list.useQuery(
    undefined,
    { enabled: !STATIC_CATALOG_ENABLED },
  );

  const allProducts = STATIC_CATALOG_ENABLED
    ? STATIC_CATALOG_PRODUCTS
    : productsData || [];
  const categories = STATIC_CATALOG_ENABLED
    ? SAMPLE_CATEGORIES
    : categoriesData || [];

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = allProducts.filter((product: any) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      const matchesPrice =
        product.price >= priceRange.min && product.price <= priceRange.max;

      return matchesSearch && matchesCategory && matchesPrice;
    });

    // Sort products
    if (sortBy === "price-low") {
      filtered.sort((a: any, b: any) => a.price - b.price);
    } else if (sortBy === "price-high") {
      filtered.sort((a: any, b: any) => b.price - a.price);
    } else if (sortBy === "rating") {
      filtered.sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0));
    }

    return filtered;
  }, [allProducts, searchQuery, selectedCategory, priceRange, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-background border-b border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600 mt-2">
            {filteredProducts.length} products found
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 space-y-6">
              {/* Search */}
              <div>
                <label className="block text-sm font-semibold mb-3">Search</label>
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-semibold mb-3">Category</label>
                <select
                  value={selectedCategory || ""}
                  onChange={(e) => setSelectedCategory(e.target.value || null)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                >
                  <option value="">All Categories</option>
                  {categories.map((category: any) => (
                    <option key={category.id} value={category.name.toLowerCase()}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-semibold mb-3">Price Range</label>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-gray-600">Min: ${priceRange.min}</label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={priceRange.min}
                      onChange={(e) =>
                        setPriceRange({
                          ...priceRange,
                          min: parseInt(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Max: ${priceRange.max}</label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={priceRange.max}
                      onChange={(e) =>
                        setPriceRange({
                          ...priceRange,
                          max: parseInt(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Clear Filters */}
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory(null);
                  setPriceRange({ min: 0, max: 1000 });
                  setSortBy("newest");
                }}
                variant="outline"
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {/* Sort Bar */}
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600"></p>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 text-sm"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* Products */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">No products found</p>
                <Button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                    setPriceRange({ min: 0, max: 1000 });
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product: any) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onWishlistToggle={(item) => {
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Product Card Component
function ProductCard({
  product,
  onWishlistToggle,
  isWishlisted,
}: {
  product: any;
  onWishlistToggle: (item: any) => void;
  isWishlisted: boolean;
}) {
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
    <div className="surface-interactive overflow-hidden group">
      {/* Image Container */}
      <div
        className="relative bg-muted/30 h-48 overflow-hidden cursor-pointer"
        onClick={() => setLocation(`/products/${product.id}`)}
      >
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />

        {/* Discount Badge */}
        {product.discountPrice && (
          <div className="absolute top-4 left-4 bg-accent text-accent-foreground px-3 py-1 rounded text-sm font-semibold shadow-sm">
            -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
          </div>
        )}

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onWishlistToggle(product);
            }}
            className={`p-2 rounded transition ${
              isWishlisted
                ? "bg-accent text-accent-foreground"
                : "bg-card/80 text-foreground hover:bg-accent hover:text-accent-foreground backdrop-blur-sm"
            }`}
          >
            <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLocation(`/products/${product.id}`);
            }}
            className="bg-card/80 text-foreground p-2 rounded hover:bg-accent hover:text-accent-foreground transition-colors backdrop-blur-sm"
          >
            <Eye size={20} />
          </button>
        </div>

        {/* Add to Cart Button */}
        <button 
          onClick={handleAddToCart}
          disabled={isAddingToCart}
          className="absolute bottom-0 left-0 right-0 bg-primary text-primary-foreground py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-primary/90 disabled:opacity-60"
        >
          {isAddingToCart ? "Adding..." : "Add To Cart"}
        </button>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3
          className="font-semibold text-sm mb-2 line-clamp-2 cursor-pointer hover:text-accent transition-colors"
          onClick={() => setLocation(`/products/${product.id}`)}
        >
          {product.name}
        </h3>

        {/* Price */}
        <div className="flex items-center gap-2 mb-2">
          <span className="font-bold">${product.discountPrice || product.price}</span>
          {product.discountPrice && (
            <span className="text-muted-foreground line-through text-sm">${product.price}</span>
          )}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex">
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
      </div>
    </div>
  );
}
