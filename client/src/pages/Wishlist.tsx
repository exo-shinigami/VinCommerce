import { useLocation } from "wouter";
import { Trash2, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/contexts/WishlistContext";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Wishlist() {
  const [, setLocation] = useLocation();
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const utils = trpc.useUtils();
  const addToCartMutation = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      utils.cart.getCart.invalidate();
    },
    onError: () => {
      toast.error("Failed to add to cart");
    },
  });

  const handleAddToCart = async (item: any) => {
    try {
      await addToCartMutation.mutateAsync({
        productId: item.id,
        quantity: 1,
      });
      removeFromWishlist(item.id);
      setLocation("/cart");
    } catch (error) {
      // Error already handled by mutation's onError callback
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Wishlist</h1>
            <p className="text-gray-600 mt-2">
              {wishlist.length} item{wishlist.length !== 1 ? "s" : ""} in your wishlist
            </p>
          </div>
          {wishlist.length > 0 && (
            <Button
              onClick={clearWishlist}
              variant="outline"
              className="text-red-600 border-red-600 hover:bg-red-50"
            >
              Clear Wishlist
            </Button>
          )}
        </div>

        {/* Wishlist Items */}
        {wishlist.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💔</div>
            <h2 className="text-2xl font-bold mb-4">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-8">
              Start adding items to your wishlist and they will appear here
            </p>
            <Button
              onClick={() => setLocation("/products")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground tap focus-ring"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <div
                key={item.id}
                className="surface-interactive overflow-hidden"
              >
                {/* Image */}
                <div className="relative bg-muted/30 h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-sm mb-2 line-clamp-2 cursor-pointer hover:text-accent transition-colors" onClick={() => setLocation(`/products/${item.id}`)}>
                    {item.name}
                  </h3>

                  {/* Price */}
                  <div className="mb-4">
                    <span className="font-bold text-lg">${item.price}</span>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button
                      onClick={() => handleAddToCart(item)}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2 tap focus-ring"
                      disabled={addToCartMutation.isPending}
                    >
                      <ShoppingCart size={18} />
                      {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                    </Button>
                    <Button
                      onClick={() => removeFromWishlist(item.id)}
                      variant="outline"
                      className="w-full text-destructive border-destructive/40 hover:bg-destructive/10 flex items-center justify-center gap-2 focus-ring"
                    >
                      <Trash2 size={18} />
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Continue Shopping */}
        {wishlist.length > 0 && (
          <div className="mt-12 text-center">
            <Button
              onClick={() => setLocation("/products")}
              variant="outline"
              className="border-accent text-accent hover:bg-accent/10 focus-ring"
            >
              Continue Shopping
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
