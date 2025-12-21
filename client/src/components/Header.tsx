import { useState } from "react";
import { useLocation } from "wouter";
import { Search, ShoppingCart, User, Menu, X, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useWishlist } from "@/contexts/WishlistContext";

export default function Header() {
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, logout } = useAuth();
  const { wishlist } = useWishlist();
  
  // Fetch cart to get item count
  const { data: cart } = trpc.cart.getCart.useQuery();
  const cartItemCount = cart?.items?.length || 0;
  const wishlistCount = wishlist.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  return (
    <>
      {/* Top Promo Bar */}
      <div className="bg-primary text-primary-foreground text-center py-2.5 text-sm">
        <p className="font-light tracking-wide">
          Premium Collection — Free Express Delivery &{" "}
          <span className="font-semibold text-accent">50% OFF</span> on Select Items
        </p>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-50 glass border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-3">
            {/* Left: Logo + Desktop Navigation */}
            <div className="flex items-center gap-8 min-w-0">
              {/* Logo */}
              <div
                className="flex-shrink-0 cursor-pointer group"
                onClick={() => setLocation("/")}
              >
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                  Vin<span className="text-accent">Commerce</span>
                </h1>
              </div>

              {/* Desktop Navigation (hide until lg to prevent crowding) */}
              <nav className="hidden lg:flex items-center gap-8">
                <button
                  onClick={() => setLocation("/")}
                  className="text-muted-foreground hover:text-accent font-medium transition-colors duration-200 text-sm tracking-wide uppercase focus-ring"
                >
                  Home
                </button>
                <button
                  onClick={() => setLocation("/products")}
                  className="text-muted-foreground hover:text-accent font-medium transition-colors duration-200 text-sm tracking-wide uppercase focus-ring"
                >
                  Products
                </button>
                <button
                  onClick={() => setLocation("/about")}
                  className="text-muted-foreground hover:text-accent font-medium transition-colors duration-200 text-sm tracking-wide uppercase focus-ring"
                >
                  About
                </button>
              </nav>
            </div>

            {/* Center: Search Bar (xl+ to avoid overlap on smaller widths) */}
            <form
              onSubmit={handleSearch}
              className="hidden xl:flex flex-1 min-w-0 max-w-md"
            >
              <div className="relative w-full">
                <Input
                  type="text"
                  placeholder="Search for premium products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-background/60 border-input pr-10 py-2.5 rounded-lg transition-all focus-ring"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-accent transition-colors focus-ring"
                >
                  <Search size={20} />
                </button>
              </div>
            </form>

            {/* Right Side Actions */}
            <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
              {/* Wishlist Icon */}
              <button
                onClick={() => setLocation("/wishlist")}
                className="relative p-2 text-muted-foreground hover:text-accent transition-colors duration-200 focus-ring"
              >
                <Heart size={24} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Cart Icon */}
              <button
                onClick={() => setLocation("/cart")}
                className="relative p-2 text-muted-foreground hover:text-accent transition-colors duration-200 focus-ring"
              >
                <ShoppingCart size={24} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>

              {/* User Menu */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-accent transition-colors focus-ring"
                    >
                      <User size={24} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-4 py-2 border-b">
                      <p className="text-sm font-medium">
                        {user.name || user.email}
                      </p>
                    </div>
                    <DropdownMenuItem onClick={() => setLocation("/profile")}>
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLocation("/profile")}>
                      My Orders
                    </DropdownMenuItem>
                    {user.role === "admin" && (
                      <DropdownMenuItem onClick={() => setLocation("/admin")}>
                        Admin Dashboard
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-destructive"
                    >
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  {/* Mobile/compact: single account icon to prevent overlap */}
                  <Button
                    onClick={() => setLocation("/login")}
                    variant="ghost"
                    size="icon"
                    className="sm:hidden text-muted-foreground hover:text-accent transition-colors focus-ring"
                    aria-label="Login"
                  >
                    <User size={24} />
                  </Button>

                  {/* Larger screens */}
                  <div className="hidden sm:flex items-center gap-2">
                    <Button
                      onClick={() => setLocation("/login")}
                      variant="ghost"
                      className="text-muted-foreground hover:text-foreground focus-ring"
                    >
                      Login
                    </Button>
                    <Button
                      onClick={() => setLocation("/signup")}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground tap focus-ring"
                    >
                      Sign Up
                    </Button>
                  </div>
                </>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors focus-ring"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="md:hidden pb-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="What are you looking for?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-background/60 border-input pr-10 py-2 rounded focus-ring"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-accent transition-colors focus-ring"
              >
                <Search size={20} />
              </button>
            </div>
          </form>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4 border-t border-border">
              <nav className="space-y-2">
                <button
                  onClick={() => {
                    setLocation("/");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground rounded transition-colors focus-ring"
                >
                  Home
                </button>
                <button
                  onClick={() => {
                    setLocation("/products");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground rounded transition-colors focus-ring"
                >
                  Products
                </button>
                <button
                  onClick={() => {
                    setLocation("/about");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground rounded transition-colors focus-ring"
                >
                  About
                </button>

                {!user && (
                  <button
                    onClick={() => {
                      setLocation("/login");
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground rounded transition-colors focus-ring"
                  >
                    Login
                  </button>
                )}

                <button
                  onClick={() => {
                    setLocation("/signup");
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground rounded transition-colors focus-ring"
                >
                  Sign Up
                </button>
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
