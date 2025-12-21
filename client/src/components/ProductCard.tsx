import { useLocation } from "wouter";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface ProductCardProps {
  id: number;
  name: string;
  price: string;
  discountPrice?: string;
  image?: string;
  rating?: number;
  reviewCount?: number;
  onAddToCart?: () => void;
}

export default function ProductCard({
  id,
  name,
  price,
  discountPrice,
  image,
  rating = 0,
  reviewCount = 0,
  onAddToCart,
}: ProductCardProps) {
  const [, setLocation] = useLocation();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAddingToCart(true);
    try {
      if (onAddToCart) {
        await onAddToCart();
      }
    } finally {
      setIsAddingToCart(false);
    }
  };

  const discount = discountPrice
    ? Math.round(((parseFloat(price) - parseFloat(discountPrice)) / parseFloat(price)) * 100)
    : 0;

  return (
    <div
      onClick={() => setLocation(`/products/${id}`)}
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden cursor-pointer group"
    >
      {/* Image Container */}
      <div className="relative bg-gray-200 h-48 overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold">
            -{discount}%
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Product Name */}
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2">
          {name}
        </h3>

        {/* Rating */}
        {rating > 0 && (
          <div className="flex items-center space-x-1 mb-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={
                    i < Math.round(rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }
                />
              ))}
            </div>
            <span className="text-xs text-gray-600">({reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center space-x-2 mb-4">
          {discountPrice ? (
            <>
              <span className="text-lg font-bold text-red-600">
                ${discountPrice}
              </span>
              <span className="text-sm text-gray-500 line-through">
                ${price}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-gray-900">${price}</span>
          )}
        </div>

        {/* Add to Cart Button */}
        <Button
          onClick={handleAddToCart}
          disabled={isAddingToCart}
          className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center space-x-2"
          size="sm"
        >
          <ShoppingCart size={16} />
          <span>{isAddingToCart ? "Adding..." : "Add to Cart"}</span>
        </Button>
      </div>
    </div>
  );
}
