import { getDb } from "./server/db";

const updates = [
  { name: "Portable Speaker", image: "https://images.unsplash.com/photo-1598034989845-48532781987e?q=80&w=800&auto=format&fit=crop" },
  { name: "Wireless Charger", image: "https://images.unsplash.com/photo-1545235616-db3cd822ad8c?q=80&w=800&auto=format&fit=crop" },
  { name: "4K Webcam", image: "https://images.unsplash.com/photo-1704364610940-52b509d3951f?q=80&w=800&auto=format&fit=crop" },
  { name: "Standing Desk", image: "https://images.unsplash.com/photo-1611269154421-4e27233ac5c7?w=400&h=400&fit=crop" },
  { name: "Coffee Table", image: "https://images.unsplash.com/photo-1605774337664-7a846e9cdf17?q=80&w=800&auto=format&fit=crop" }
];

async function updateImages() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    process.exit(1);
  }

  console.log("📸 Updating product images...");
  
  for (const update of updates) {
    const query = `UPDATE products SET images = '${JSON.stringify([update.image])}' WHERE name = '${update.name}'`;
    await db.execute(query);
    console.log(`✅ Updated ${update.name}`);
  }
  
  console.log("✨ All images updated!");
  process.exit(0);
}

updateImages();
