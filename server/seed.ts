import { getDb } from "./db";
import { products, categories } from "../drizzle/schema";

const SAMPLE_CATEGORIES = [
  { name: "Electronics", description: "Latest electronic devices and gadgets", slug: "electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop" },
  { name: "Clothing", description: "Fashion and apparel", slug: "clothing", image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&h=400&fit=crop" },
  { name: "Accessories", description: "Watches, bags, and more", slug: "accessories", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop" },
  { name: "Furniture", description: "Home and office furniture", slug: "furniture", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop" },
  { name: "Sports", description: "Sports equipment and gear", slug: "sports", image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=400&fit=crop" },
  { name: "Books", description: "Books and educational materials", slug: "books", image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop" },
];

const SAMPLE_PRODUCTS = [
  { name: "Premium Wireless Headphones", description: "High-quality wireless headphones with noise cancellation", price: "199.99", discountPrice: "149.99", categoryId: 3, stock: 50, images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop"], sku: "WH-001", rating: "4.5", reviewCount: 128 },
  { name: "Smart Watch Pro", description: "Advanced smartwatch with fitness tracking", price: "299.99", discountPrice: "249.99", categoryId: 3, stock: 30, images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop"], sku: "SW-001", rating: "4.8", reviewCount: 256 },
  { name: "Designer Sunglasses", description: "Stylish sunglasses with UV protection", price: "149.99", discountPrice: "99.99", categoryId: 3, stock: 75, images: ["https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop"], sku: "SG-001", rating: "4.3", reviewCount: 89 },
  { name: "Portable Speaker", description: "Compact Bluetooth speaker with amazing sound", price: "79.99", discountPrice: "59.99", categoryId: 1, stock: 100, images: ["https://images.unsplash.com/photo-1598034989845-48532781987e?q=80&w=800&auto=format&fit=crop"], sku: "PS-001", rating: "4.6", reviewCount: 342 },
  { name: "Wireless Charger", description: "Fast wireless charging pad", price: "49.99", discountPrice: "39.99", categoryId: 3, stock: 150, images: ["https://images.unsplash.com/photo-1545235616-db3cd822ad8c?q=80&w=800&auto=format&fit=crop"], sku: "WC-001", rating: "4.4", reviewCount: 78 },
  { name: "Gaming Mouse", description: "High-precision gaming mouse with RGB", price: "89.99", categoryId: 1, stock: 60, images: ["https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop"], sku: "GM-001", rating: "4.7", reviewCount: 203 },
  { name: "Laptop Backpack", description: "Durable backpack for laptops up to 17 inches", price: "59.99", discountPrice: "49.99", categoryId: 3, stock: 80, images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop"], sku: "LB-001", rating: "4.5", reviewCount: 156 },
  { name: "Mechanical Keyboard", description: "RGB mechanical keyboard with blue switches", price: "129.99", categoryId: 1, stock: 45, images: ["https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop"], sku: "MK-001", rating: "4.9", reviewCount: 412 },
  { name: "4K Webcam", description: "Ultra HD webcam for streaming and video calls", price: "149.99", discountPrice: "119.99", categoryId: 1, stock: 35, images: ["https://images.unsplash.com/photo-1704364610940-52b509d3951f?q=80&w=800&auto=format&fit=crop"], sku: "WC-002", rating: "4.6", reviewCount: 98 },
  { name: "Desk Lamp", description: "LED desk lamp with adjustable brightness", price: "39.99", categoryId: 4, stock: 120, images: ["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop"], sku: "DL-001", rating: "4.2", reviewCount: 67 },
  { name: "Running Shoes", description: "Lightweight running shoes with cushioning", price: "119.99", discountPrice: "89.99", categoryId: 5, stock: 90, images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop"], sku: "RS-001", rating: "4.7", reviewCount: 289 },
  { name: "Yoga Mat", description: "Non-slip yoga mat for all exercises", price: "29.99", categoryId: 5, stock: 200, images: ["https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop"], sku: "YM-001", rating: "4.4", reviewCount: 145 },
  { name: "Water Bottle", description: "Insulated stainless steel water bottle", price: "24.99", categoryId: 5, stock: 150, images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop"], sku: "WB-001", rating: "4.5", reviewCount: 234 },
  { name: "Office Chair", description: "Ergonomic office chair with lumbar support", price: "299.99", discountPrice: "249.99", categoryId: 4, stock: 25, images: ["https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&h=400&fit=crop"], sku: "OC-001", rating: "4.8", reviewCount: 178 },
  { name: "Standing Desk", description: "Height-adjustable standing desk", price: "449.99", categoryId: 4, stock: 20, images: ["https://images.unsplash.com/photo-1611269154421-4e27233ac5c7?w=400&h=400&fit=crop"], sku: "SD-001", rating: "4.9", reviewCount: 156 },
  { name: "Coffee Table", description: "Modern coffee table with storage", price: "199.99", categoryId: 4, stock: 30, images: ["https://images.unsplash.com/photo-1605774337664-7a846e9cdf17?q=80&w=800&auto=format&fit=crop"], sku: "CT-001", rating: "4.6", reviewCount: 89 },
];

async function seed() {
  const db = await getDb();
  if (!db) {
    console.error("❌ Database not available");
    process.exit(1);
  }

  console.log("🌱 Seeding database...");

  try {
    // Insert categories
    console.log("📦 Inserting categories...");
    for (const category of SAMPLE_CATEGORIES) {
      await db.insert(categories).values(category);
    }
    console.log(`✅ Inserted ${SAMPLE_CATEGORIES.length} categories`);

    // Insert products
    console.log("🛍️  Inserting products...");
    for (const product of SAMPLE_PRODUCTS) {
      await db.insert(products).values(product);
    }
    console.log(`✅ Inserted ${SAMPLE_PRODUCTS.length} products`);

    console.log("🎉 Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();
