import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { Star, ShoppingCart, ChevronLeft, Heart } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  SAMPLE_PRODUCT_IMAGES,
  STATIC_CATALOG_ENABLED,
  STATIC_CATALOG_PRODUCTS,
} from "@/utils/sampleData";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ProductDetail() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const productId = parseInt((params as any).id || "0");

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");

  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  // Fetch product details from API
  const { data: productData, isLoading: productLoading } =
    trpc.products.detail.useQuery({ id: productId }, {
      enabled: !STATIC_CATALOG_ENABLED,
    });
  const product = STATIC_CATALOG_ENABLED
    ? STATIC_CATALOG_PRODUCTS.find((item) => item.id === productId)
    : productData;

  // Fetch reviews
  const { data: reviews = [], isLoading: reviewsLoading } =
    trpc.reviews.list.useQuery({ productId: productId || 0, limit: 10 }, {
      enabled: !STATIC_CATALOG_ENABLED,
    });

  // Mutations
  const utils = trpc.useUtils();
  const addToCartMutation = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      utils.cart.getCart.invalidate();
      toast.success("Added to cart!");
    },
    onError: () => {
      toast.error("Failed to add to cart");
    },
  });

  const createReviewMutation = trpc.reviews.create.useMutation({
    onSuccess: () => {
      setReviewTitle("");
      setReviewContent("");
      setReviewRating(5);
      toast.success("Review submitted!");
    },
    onError: () => {
      toast.error("Failed to submit review");
    },
  });

  const handleAddToCart = () => {
    if (!product) return;
    addToCartMutation.mutate({ productId: product.id, quantity });
  };

  const handleSubmitReview = () => {
    if (!reviewTitle.trim()) return;
    createReviewMutation.mutate({
      productId,
      rating: reviewRating,
      title: reviewTitle,
      content: reviewContent,
    });
  };

  if (!STATIC_CATALOG_ENABLED && productLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-96 w-full mb-8" />
          <Skeleton className="h-12 w-1/2 mb-4" />
          <Skeleton className="h-8 w-1/3" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Product Not Found
            </h1>
            <p className="text-gray-600 mb-8">
              The product you're looking for doesn't exist.
            </p>
            <Button onClick={() => setLocation("/products")}>
              Back to Products
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const productImages = (product as any).images?.length
    ? (product as any).images 
    : [
        (product as any).image || SAMPLE_PRODUCT_IMAGES[0],
        SAMPLE_PRODUCT_IMAGES[1],
        SAMPLE_PRODUCT_IMAGES[2],
        SAMPLE_PRODUCT_IMAGES[3],
      ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => setLocation("/products")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8"
        >
          <ChevronLeft size={20} />
          Back to Products
        </button>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div>
            <div className="bg-gray-100 rounded-lg overflow-hidden mb-4 h-96 flex items-center justify-center">
              <img
                src={productImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {productImages.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`bg-gray-100 rounded-lg overflow-hidden h-20 border-2 transition ${
                    selectedImage === idx
                      ? "border-red-600"
                      : "border-transparent hover:border-gray-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className={
                      i < Math.floor(
                        typeof product.rating === 'string'
                          ? parseFloat(product.rating)
                          : product.rating || 0
                      )
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>
              <span className="text-gray-600">
                ({product.reviewCount || 0} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-bold text-gray-900">
                  ${product.discountPrice || product.price}
                </span>
                {product.discountPrice && (
                  <span className="text-lg text-gray-500 line-through">
                    ${product.price}
                  </span>
                )}
              </div>
              {product.discountPrice && (
                <p className="text-red-600 font-semibold mt-2">
                  Save ${
                    (
                      (typeof product.price === 'string' ? parseFloat(product.price) : product.price) -
                      (typeof product.discountPrice === 'string' ? parseFloat(product.discountPrice) : product.discountPrice)
                    ).toFixed(2)
                  }
                </p>
              )}
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              <p className="text-green-600 font-semibold">In Stock</p>
            </div>

            {/* Description */}
            <p className="text-gray-600 mb-6">
              {(product as any).description ||
                "Premium quality product with excellent features and durability."}
            </p>

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <span className="px-6 py-2 font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                {addToCartMutation.isPending ? "Adding..." : "Add To Cart"}
              </Button>
              <button
                onClick={() => {
                  if (isInWishlist(product.id)) {
                    removeFromWishlist(product.id);
                    toast.success("Removed from wishlist");
                  } else {
                    const wishlistItem = {
                      ...product,
                      image: (product as any).image || productImages[0],
                      price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
                      discountPrice: (product as any).discountPrice ? (typeof (product as any).discountPrice === 'string' ? parseFloat((product as any).discountPrice) : (product as any).discountPrice) : undefined,
                    };
                    addToWishlist(wishlistItem);
                    toast.success("Added to wishlist");
                  }
                }}
                className="p-3 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
              >
                <Heart
                  size={24}
                  className={
                    isInWishlist(product.id)
                      ? "fill-red-600 text-red-600"
                      : "text-gray-400"
                  }
                />
              </button>
            </div>

            {/* Product Info */}
            <div className="border-t pt-6 space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">SKU:</span>
                <span className="font-semibold">{(product as any).sku || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="font-semibold capitalize">
                  {(product as any).category || "General"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Availability:</span>
                <span className="font-semibold text-green-600">In Stock</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="border-t pt-12">
          <h2 className="text-2xl font-bold mb-8">Customer Reviews</h2>

          {/* Review Form */}
          <div className="bg-gray-50 p-8 rounded-lg mb-12">
            <h3 className="text-lg font-semibold mb-6">Leave a Review</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Rating
                </label>
                <Select
                  value={reviewRating.toString()}
                  onValueChange={(val) => setReviewRating(parseInt(val))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">⭐⭐⭐⭐⭐ Excellent</SelectItem>
                    <SelectItem value="4">⭐⭐⭐⭐ Good</SelectItem>
                    <SelectItem value="3">⭐⭐⭐ Average</SelectItem>
                    <SelectItem value="2">⭐⭐ Poor</SelectItem>
                    <SelectItem value="1">⭐ Terrible</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Review Title
                </label>
                <Input
                  placeholder="Summarize your experience..."
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Review Content
                </label>
                <Textarea
                  placeholder="Share your detailed thoughts..."
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  rows={4}
                />
              </div>

              <Button
                onClick={handleSubmitReview}
                disabled={createReviewMutation.isPending || !reviewTitle.trim()}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {createReviewMutation.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-6">
            {reviewsLoading ? (
              <p className="text-gray-600">Loading reviews...</p>
            ) : reviews.length > 0 ? (
              reviews.map((review: any) => (
                <div key={review.id} className="border-b pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold">{review.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={
                              i < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-2">{review.content}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-600">No reviews yet. Be the first to review!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
