import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { authRouter } from "./_core/authRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { checkoutRouter } from "./routers/checkout";

// ============ PRODUCT ROUTER ============

const productRouter = router({
  list: publicProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
        categoryId: z.number().optional(),
        search: z.string().optional(),
        sortBy: z.enum(["price", "rating", "createdAt", "name"]).default("createdAt"),
        sortOrder: z.enum(["asc", "desc"]).default("desc"),
      })
    )
    .query(async ({ input }) => {
      return db.getProducts(input);
    }),

  detail: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getProductById(input.id);
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        price: z.string(),
        discountPrice: z.string().optional(),
        categoryId: z.number(),
        stock: z.number(),
        images: z.array(z.string()).optional(),
        sku: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      return db.createProduct({
        ...input,
        images: input.images || [],
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.string().optional(),
        discountPrice: z.string().optional(),
        categoryId: z.number().optional(),
        stock: z.number().optional(),
        images: z.array(z.string()).optional(),
        sku: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      const { id, ...data } = input;
      return db.updateProduct(id, data);
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      return db.deleteProduct(input.id);
    }),
});

// ============ CATEGORY ROUTER ============

const categoryRouter = router({
  list: publicProcedure.query(async () => {
    return db.getCategories();
  }),

  detail: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return db.getCategoryById(input.id);
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        slug: z.string(),
        image: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      return db.createCategory(input);
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        slug: z.string().optional(),
        image: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      const { id, ...data } = input;
      return db.updateCategory(id, data);
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      return db.deleteCategory(input.id);
    }),
});
// ============ ANALYTICS ROUTER ============

const analyticsRouter = router({
  topProducts: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      return db.getTopProductsBySales(input.limit);
    }),
});
// ============ CART ROUTER ============

const cartRouter = router({
  getCart: publicProcedure.query(async ({ ctx }) => {
    // If user is logged in, get their cart; otherwise use null for guest users
    const userId = ctx.user?.id ?? null; // null for guest users
    const cart = await db.getOrCreateCart(userId);
    return db.getCartWithItems(cart.id);
  }),

  addItem: publicProcedure
    .input(
      z.object({
        productId: z.number(),
        quantity: z.number().min(1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user?.id ?? null; // null for guest users
      const cart = await db.getOrCreateCart(userId);
      const product = await db.getProductById(input.productId);
      if (!product) throw new Error("Product not found");

      await db.addToCart(cart.id, input.productId, input.quantity, product.price);
      return db.getCartWithItems(cart.id);
    }),

  removeItem: publicProcedure
    .input(z.object({ cartItemId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await db.removeFromCart(input.cartItemId);
      const userId = ctx.user?.id ?? null; // null for guest users
      const cart = await db.getOrCreateCart(userId);
      return db.getCartWithItems(cart.id);
    }),

  updateQuantity: publicProcedure
    .input(
      z.object({
        cartItemId: z.number(),
        quantity: z.number().min(0),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await db.updateCartItemQuantity(input.cartItemId, input.quantity);
      const userId = ctx.user?.id ?? null; // null for guest users
      const cart = await db.getOrCreateCart(userId);
      return db.getCartWithItems(cart.id);
    }),

  clear: publicProcedure.mutation(async ({ ctx }) => {
    const userId = ctx.user?.id ?? null; // null for guest users
    const cart = await db.getOrCreateCart(userId);
    const cartWithItems = await db.getCartWithItems(cart.id);
    if (cartWithItems?.items) {
      for (const item of cartWithItems.items) {
        await db.removeFromCart(item.id);
      }
    }
    return { success: true };
  }),
});

// ============ ORDER ROUTER ============

const orderRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        shippingAddress: z.object({
          firstName: z.string(),
          lastName: z.string(),
          street: z.string(),
          city: z.string(),
          state: z.string(),
          zipCode: z.string(),
          country: z.string(),
        }),
        billingAddress: z.object({
          firstName: z.string(),
          lastName: z.string(),
          street: z.string(),
          city: z.string(),
          state: z.string(),
          zipCode: z.string(),
          country: z.string(),
        }).optional(),
        paymentMethod: z.string(),
        items: z.array(
          z.object({
            productId: z.number(),
            quantity: z.number(),
            price: z.string(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Calculate total
      const total = input.items.reduce((sum, item) => {
        return sum + parseFloat(item.price) * item.quantity;
      }, 0);

      // Create order
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const result = await db.createOrder({
        userId: ctx.user!.id,
        orderNumber,
        status: "pending",
        totalAmount: total.toString(),
        shippingAddress: input.shippingAddress,
        billingAddress: input.billingAddress || input.shippingAddress,
        paymentMethod: input.paymentMethod,
        paymentStatus: "pending",
      });

      const orderId = (result as any).insertId || 0;

      // Add order items
      const orderItems = input.items.map((item) => ({
        orderId,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      }));

      await db.addOrderItems(orderId, orderItems);

      // Clear cart
      const cart = await db.getOrCreateCart(ctx.user!.id);
      const cartWithItems = await db.getCartWithItems(cart.id);
      if (cartWithItems?.items) {
        for (const item of cartWithItems.items) {
          await db.removeFromCart(item.id);
        }
      }

      return { orderId, orderNumber, total };
    }),

  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      return db.getUserOrders(ctx.user!.id, input.limit, input.offset);
    }),

  detail: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const order = await db.getOrderById(input.id);
      if (order?.userId !== ctx.user!.id && ctx.user?.role !== "admin") {
        throw new Error("Unauthorized");
      }
      return order;
    }),

  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      await db.updateOrderStatus(input.id, input.status);

      // Create notification for user
      const order = await db.getOrderById(input.id);
      if (order) {
        await db.createNotification({
          userId: order.userId,
          orderId: input.id,
          type: "order_status",
          title: `Order ${input.status}`,
          message: `Your order ${order.orderNumber} has been ${input.status}.`,
        });
      }

      return { success: true };
    }),

  updatePaymentStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        paymentStatus: z.enum(["pending", "completed", "failed", "refunded"]),
        stripePaymentIntentId: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      await db.updatePaymentStatus(input.id, input.paymentStatus, input.stripePaymentIntentId);
      return { success: true };
    }),
});

// ============ REVIEW ROUTER ============

const reviewRouter = router({
  list: publicProcedure
    .input(
      z.object({
        productId: z.number(),
        limit: z.number().default(10),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      return db.getProductReviews(input.productId, input.limit, input.offset);
    }),

  create: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        title: z.string(),
        content: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return db.createReview({
        productId: input.productId,
        userId: ctx.user!.id,
        rating: input.rating,
        title: input.title,
        content: input.content,
        isApproved: false,
      });
    }),

  approve: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      return db.updateReviewApproval(input.id, true);
    }),

  reject: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin only");
      }
      return db.updateReviewApproval(input.id, false);
    }),
});

// ============ NOTIFICATION ROUTER ============

const notificationRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      return db.getUserNotifications(ctx.user!.id, input.limit, input.offset);
    }),

  markAsRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return db.markNotificationAsRead(input.id);
    }),
});

// ============ RECOMMENDATION ROUTER ============

const recommendationRouter = router({
  getRecommended: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input, ctx }) => {
      return db.getRecommendedProducts(ctx.user!.id, input.limit);
    }),

  trackView: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      return db.trackUserBehavior({
        userId: ctx.user!.id,
        productId: input.productId,
        actionType: "view",
      });
    }),

  trackAddToCart: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      return db.trackUserBehavior({
        userId: ctx.user!.id,
        productId: input.productId,
        actionType: "add_to_cart",
      });
    }),

  trackPurchase: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      return db.trackUserBehavior({
        userId: ctx.user!.id,
        productId: input.productId,
        actionType: "purchase",
      });
    }),
});

// ============ MAIN APP ROUTER ============

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  products: productRouter,
  categories: categoryRouter,
  cart: cartRouter,
  orders: orderRouter,
  reviews: reviewRouter,
  notifications: notificationRouter,
  recommendations: recommendationRouter,
  checkout: checkoutRouter,
  analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;
