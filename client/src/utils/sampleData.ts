// Sample product images from Unsplash and Pexels
export const SAMPLE_PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&h=400&fit=crop",
];

// Category icons mapping
export const CATEGORY_ICONS: Record<string, string> = {
  electronics: "📱",
  phones: "📱",
  laptops: "💻",
  tablets: "📱",
  accessories: "🎧",
  gaming: "🎮",
  smartwatch: "⌚",
  headphones: "🎧",
  cameras: "📷",
  watches: "⌚",
  shoes: "👟",
  clothing: "👕",
  furniture: "🛋️",
  books: "📚",
  sports: "⚽",
  toys: "🧸",
  beauty: "💄",
  health: "💊",
  home: "🏠",
  kitchen: "🍳",
};

// Sample products with real images
// Sample categories
export const SAMPLE_CATEGORIES = [
  { id: 1, name: "Electronics", icon: "📱" },
  { id: 2, name: "Clothing", icon: "👕" },
  { id: 3, name: "Accessories", icon: "🎧" },
  { id: 4, name: "Furniture", icon: "🛋️" },
  { id: 5, name: "Sports", icon: "⚽" },
  { id: 6, name: "Books", icon: "📚" },
];

export const SAMPLE_PRODUCTS = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    price: 199.99,
    discountPrice: 149.99,
    image: SAMPLE_PRODUCT_IMAGES[0],
    category: "accessories",
    rating: 4.5,
    reviewCount: 128,
  },
  {
    id: 2,
    name: "Smart Watch Pro",
    price: 299.99,
    discountPrice: 249.99,
    image: SAMPLE_PRODUCT_IMAGES[1],
    category: "smartwatch",
    rating: 4.8,
    reviewCount: 256,
  },
  {
    id: 3,
    name: "Designer Sunglasses",
    price: 149.99,
    discountPrice: 99.99,
    image: SAMPLE_PRODUCT_IMAGES[2],
    category: "accessories",
    rating: 4.3,
    reviewCount: 89,
  },
  {
    id: 4,
    name: "Portable Speaker",
    price: 79.99,
    discountPrice: 59.99,
    image: SAMPLE_PRODUCT_IMAGES[3],
    category: "electronics",
    rating: 4.6,
    reviewCount: 342,
  },
  {
    id: 5,
    name: "Wireless Charger",
    price: 49.99,
    discountPrice: 39.99,
    image: SAMPLE_PRODUCT_IMAGES[4],
    category: "accessories",
    rating: 4.4,
    reviewCount: 198,
  },
  {
    id: 6,
    name: "USB-C Cable Pack",
    price: 29.99,
    discountPrice: 19.99,
    image: SAMPLE_PRODUCT_IMAGES[5],
    category: "accessories",
    rating: 4.7,
    reviewCount: 512,
  },
  {
    id: 7,
    name: "Gaming Mouse",
    price: 89.99,
    discountPrice: 69.99,
    image: SAMPLE_PRODUCT_IMAGES[6],
    category: "gaming",
    rating: 4.5,
    reviewCount: 276,
  },
  {
    id: 8,
    name: "Mechanical Keyboard",
    price: 129.99,
    discountPrice: 99.99,
    image: SAMPLE_PRODUCT_IMAGES[7],
    category: "gaming",
    rating: 4.9,
    reviewCount: 445,
  },
  {
    id: 9,
    name: "4K Webcam",
    price: 159.99,
    discountPrice: 129.99,
    image: SAMPLE_PRODUCT_IMAGES[8],
    category: "electronics",
    rating: 4.6,
    reviewCount: 167,
  },
  {
    id: 10,
    name: "Phone Stand",
    price: 24.99,
    discountPrice: 14.99,
    image: SAMPLE_PRODUCT_IMAGES[9],
    category: "accessories",
    rating: 4.3,
    reviewCount: 234,
  },
  {
    id: 11,
    name: "Laptop Cooling Pad",
    price: 49.99,
    discountPrice: 34.99,
    image: SAMPLE_PRODUCT_IMAGES[10],
    category: "electronics",
    rating: 4.5,
    reviewCount: 156,
  },
  {
    id: 12,
    name: "Monitor Light Bar",
    price: 99.99,
    discountPrice: 79.99,
    image: SAMPLE_PRODUCT_IMAGES[11],
    category: "electronics",
    rating: 4.7,
    reviewCount: 289,
  },
];

export const STATIC_CATALOG_ENABLED = import.meta.env.VITE_STATIC_CATALOG === "true";

export const STATIC_CATALOG_PRODUCTS = SAMPLE_PRODUCTS.map((product) => ({
  ...product,
  images: [product.image],
}));

export function getProductImage(productId: number): string {
  return SAMPLE_PRODUCT_IMAGES[productId % SAMPLE_PRODUCT_IMAGES.length];
}

export function getCategoryIcon(categoryName: string): string {
  const normalized = categoryName.toLowerCase().replace(/\s+/g, "");
  return CATEGORY_ICONS[normalized] || "📦";
}
