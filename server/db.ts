import { eq, and, like, desc, asc, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  products,
  categories,
  carts,
  cartItems,
  orders,
  orderItems,
  reviews,
  notifications,
  userBehavior,
  Product,
  Category,
  Cart,
  CartItem,
  Order,
  OrderItem,
  Review,
  Notification,
  UserBehavior,
  InsertProduct,
  InsertCategory,
  InsertCart,
  InsertCartItem,
  InsertOrder,
  InsertOrderItem,
  InsertReview,
  InsertNotification,
  InsertUserBehavior,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function createUser(user: {
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
}) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const result = await db.insert(users).values({
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      lastSignedIn: new Date(),
    });

    const insertedUser = await db
      .select()
      .from(users)
      .where(eq(users.id, Number(result[0].insertId)))
      .limit(1);

    return insertedUser[0];
  } catch (error) {
    console.error("[Database] Failed to create user:", error);
    throw error;
  }
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;

  try {
    const results = await db.select().from(users).where(eq(users.email, email));
    return results[0] ?? null;
  } catch (error) {
    console.warn("[Database] Failed to get user by email:", error);
    return null;
  }
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return null;

  try {
    const results = await db.select().from(users).where(eq(users.id, id));
    return results[0] ?? null;
  } catch (error) {
    console.warn("[Database] Failed to get user by id:", error);
    return null;
  }
}

export async function updateUserLastSignIn(userId: number) {
  const db = await getDb();
  if (!db) return;

  try {
    await db
      .update(users)
      .set({ lastSignedIn: new Date() })
      .where(eq(users.id, userId));
  } catch (error) {
    console.warn("[Database] Failed to update user last sign in:", error);
  }
}

// ============ PRODUCT QUERIES ============

export async function getProducts({
  limit = 20,
  offset = 0,
  categoryId,
  search,
  sortBy = "createdAt",
  sortOrder = "desc",
}: {
  limit?: number;
  offset?: number;
  categoryId?: number;
  search?: string;
  sortBy?: "price" | "rating" | "createdAt" | "name";
  sortOrder?: "asc" | "desc";
} = {}) {
  const db = await getDb();
  if (!db) return [];

  let conditions = [eq(products.isActive, true)];

  if (categoryId) {
    conditions.push(eq(products.categoryId, categoryId));
  }

  if (search) {
    conditions.push(like(products.name, `%${search}%`));
  }

  const orderColumn = {
    price: products.price,
    rating: products.rating,
    createdAt: products.createdAt,
    name: products.name,
  }[sortBy] || products.createdAt;

  const orderedQuery = db
    .select()
    .from(products)
    .where(and(...conditions))
    .orderBy(
      sortOrder === "asc" ? asc(orderColumn) : desc(orderColumn)
    ) as any;

  return orderedQuery.limit(limit).offset(offset);
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(products).where(eq(products.id, id));
}

// ============ CATEGORY QUERIES ============

export async function getCategories() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(categories);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createCategory(data: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(categories).values(data);
}

export async function updateCategory(id: number, data: Partial<InsertCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(categories).set(data).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(categories).where(eq(categories.id, id));
}

// ============ CART QUERIES ============

export async function getOrCreateCart(userId: number | null) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // For guest users (null), create a new cart each time or use session-based approach
  // For now, we'll query for null userId (guest carts)
  const existing = await db
    .select()
    .from(carts)
    .where(userId === null ? sql`${carts.userId} IS NULL` : eq(carts.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const result = await db.insert(carts).values({ userId });
  const cartId = (result as any).insertId || 0;
  return { id: cartId as number, userId, createdAt: new Date(), updatedAt: new Date() };
}

export async function getCartWithItems(cartId: number) {
  const db = await getDb();
  if (!db) return null;

  const cart = await db.select().from(carts).where(eq(carts.id, cartId)).limit(1);
  if (cart.length === 0) return null;

  // Join cart items with product details
  const items = await db
    .select({
      id: cartItems.id,
      cartId: cartItems.cartId,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      price: cartItems.price,
      product: products,
    })
    .from(cartItems)
    .leftJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.cartId, cartId));

  return { ...cart[0], items };
}

export async function addToCart(cartId: number, productId: number, quantity: number, price: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId)))
    .limit(1);

  if (existing.length > 0) {
    return db
      .update(cartItems)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItems.id, existing[0].id));
  }

  return db.insert(cartItems).values({ cartId, productId, quantity, price });
}

export async function removeFromCart(cartItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}

export async function updateCartItemQuantity(cartItemId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (quantity <= 0) {
    return removeFromCart(cartItemId);
  }

  return db.update(cartItems).set({ quantity }).where(eq(cartItems.id, cartItemId));
}

// ============ ORDER QUERIES ============

export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(orders).values(data);
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const order = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (order.length === 0) return null;

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));

  return { ...order[0], items };
}

export async function getUserOrders(userId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateOrderStatus(orderId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(orders).set({ status: status as any }).where(eq(orders.id, orderId));
}

export async function updatePaymentStatus(orderId: number, paymentStatus: string, stripePaymentIntentId?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { paymentStatus: paymentStatus as any };
  if (stripePaymentIntentId) {
    updateData.stripePaymentIntentId = stripePaymentIntentId;
  }

  return db.update(orders).set(updateData).where(eq(orders.id, orderId));
}

export async function addOrderItems(orderId: number, items: InsertOrderItem[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(orderItems).values(items);
}

// ============ REVIEW QUERIES ============

export async function getProductReviews(productId: number, limit = 10, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(reviews)
    .where(and(eq(reviews.productId, productId), eq(reviews.isApproved, true)))
    .orderBy(desc(reviews.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(reviews).values(data);
}

export async function updateReviewApproval(reviewId: number, isApproved: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(reviews).set({ isApproved }).where(eq(reviews.id, reviewId));
}

// ============ NOTIFICATION QUERIES ============

export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(notifications).values(data);
}

export async function getUserNotifications(userId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

// ============ USER BEHAVIOR QUERIES ============

export async function trackUserBehavior(data: InsertUserBehavior) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(userBehavior).values(data);
}

export async function getUserBehaviorForRecommendations(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(userBehavior)
    .where(eq(userBehavior.userId, userId))
    .orderBy(desc(userBehavior.createdAt))
    .limit(limit);
}

export async function getRecommendedProducts(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];

  // Get user's viewed and purchased products
  const userActions = await db
    .select({ productId: userBehavior.productId })
    .from(userBehavior)
    .where(eq(userBehavior.userId, userId));

  const uniqueProductIds = new Set<number>();
  userActions.forEach((a: any) => uniqueProductIds.add(a.productId));
  const viewedProductIds = Array.from(uniqueProductIds);

  if (viewedProductIds.length === 0) {
    // Return top-rated products if no history
    return db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(desc(products.rating))
      .limit(limit);
  }

  // Return similar products from same categories
  const userProducts = await db
    .select({ categoryId: products.categoryId })
    .from(products)
    .where(inArray(products.id, viewedProductIds));

  const categoryIds = userProducts.map((p: any) => p.categoryId);

  const recommendedQuery = db
    .select()
    .from(products)
    .where(
      and(
        inArray(products.categoryId, categoryIds),
        eq(products.isActive, true)
      )
    )
    .orderBy(desc(products.rating)) as any;

  return recommendedQuery.limit(limit);
}

// ============ ANALYTICS QUERIES ============

export async function getTopProductsBySales(limit = 10) {
  const db = await getDb();
  if (!db) return [];

  // Get products with their total sales quantity from orderItems
  const topProducts = await db
    .select({
      id: products.id,
      name: products.name,
      price: products.price,
      totalSold: sql<number>`COALESCE(SUM(${orderItems.quantity}), 0)`,
    })
    .from(products)
    .leftJoin(orderItems, eq(products.id, orderItems.productId))
    .groupBy(products.id, products.name, products.price)
    .orderBy(desc(sql`COALESCE(SUM(${orderItems.quantity}), 0)`))
    .limit(limit);

  return topProducts;
}
