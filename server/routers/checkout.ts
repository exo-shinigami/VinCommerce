import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import {
  createPaymentIntent,
  retrievePaymentIntent,
} from "../stripe";
import { orders, orderItems, carts, cartItems } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

const shippingAddressSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(10),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zipCode: z.string().min(5),
  country: z.string().min(1),
});

const billingAddressSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zipCode: z.string().min(5),
  country: z.string().min(1),
});

export const checkoutRouter = router({
  // Create payment intent for order
  createPaymentIntent: protectedProcedure
    .input(
      z.object({
        amount: z.number().positive(),
        orderId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await createPaymentIntent(input.amount, "usd", {
        orderId: input.orderId.toString(),
        userId: ctx.user.id.toString(),
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      return {
        clientSecret: result.clientSecret,
        paymentIntentId: result.paymentIntentId,
      };
    }),

  // Get payment intent status
  getPaymentStatus: protectedProcedure
    .input(z.object({ paymentIntentId: z.string() }))
    .query(async ({ input }) => {
      const result = await retrievePaymentIntent(input.paymentIntentId);

      if (!result.success) {
        throw new Error(result.error);
      }

      return {
        status: result.status,
        amount: result.amount,
        currency: result.currency,
      };
    }),

  // Validate shipping address
  validateShippingAddress: publicProcedure
    .input(shippingAddressSchema)
    .mutation(async ({ input }) => {
      // Basic validation - in production, use a real address validation service
      const isValid =
        input.street &&
        input.city &&
        input.state &&
        input.zipCode &&
        input.country;

      return {
        isValid,
        message: isValid
          ? "Address is valid"
          : "Please fill in all required fields",
      };
    }),

  // Validate billing address
  validateBillingAddress: publicProcedure
    .input(billingAddressSchema)
    .mutation(async ({ input }) => {
      const isValid =
        input.street &&
        input.city &&
        input.state &&
        input.zipCode &&
        input.country;

      return {
        isValid,
        message: isValid
          ? "Address is valid"
          : "Please fill in all required fields",
      };
    }),

  // Create order from cart
  createOrder: protectedProcedure
    .input(
      z.object({
        shippingAddress: shippingAddressSchema,
        billingAddress: billingAddressSchema.optional(),
        shippingMethod: z.enum(["standard", "express", "overnight"]),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        // Get user's cart
        const userCart = await db
          .select()
          .from(carts)
          .where(eq(carts.userId, ctx.user.id))
          .limit(1);

        if (userCart.length === 0) {
          throw new Error("Cart not found");
        }

        const cart = userCart[0];

        // Get cart items
        const items = await db
          .select()
          .from(cartItems)
          .where(eq(cartItems.cartId, cart.id));

        if (items.length === 0) {
          throw new Error("Cart is empty");
        }

        // Calculate totals
        const subtotal = items.reduce(
          (sum, item) => sum + parseFloat(item.price.toString()) * item.quantity,
          0
        );
        const tax = subtotal * 0.1;
        const shippingCost =
          input.shippingMethod === "express"
            ? 25
            : input.shippingMethod === "overnight"
              ? 50
              : 10;
        const total = subtotal + tax + shippingCost;

        // Create order
        const orderNumber = `ORD-${nanoid(10).toUpperCase()}`;
        const [orderResult] = await db.insert(orders).values({
          userId: ctx.user.id,
          orderNumber,
          status: "pending",
          totalAmount: total.toString() as any,
          shippingAddress: input.shippingAddress as any,
          billingAddress: (input.billingAddress || input.shippingAddress) as any,
          paymentMethod: "stripe",
          paymentStatus: "pending",
          notes: input.notes,
        });

        // Get the inserted order ID
        const orderId = (orderResult as any).insertId || (orderResult as any).id;

        // Add order items
        for (const item of items) {
          await db.insert(orderItems).values({
            orderId: orderId || 1,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price.toString() as any,
          });
        }

        // Clear cart
        await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));

        return {
          orderId: orderId || 1,
          orderNumber,
          total,
          subtotal,
          tax,
          shippingCost,
        };
      } catch (error) {
        console.error("Error creating order:", error);
        throw error;
      }
    }),

  // Confirm payment and update order
  confirmPayment: protectedProcedure
    .input(
      z.object({
        orderId: z.number(),
        paymentIntentId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        // Get payment status
        const paymentStatus = await retrievePaymentIntent(input.paymentIntentId);

        if (!paymentStatus.success) {
          throw new Error("Failed to retrieve payment status");
        }

        // Update order with payment status
        const orderStatus =
          paymentStatus.status === "succeeded" ? "processing" : "pending";
        const paymentStatusValue =
          paymentStatus.status === "succeeded" ? "completed" : "failed";

        await db
          .update(orders)
          .set({
            status: orderStatus,
            paymentStatus: paymentStatusValue,
            stripePaymentIntentId: input.paymentIntentId,
          })
          .where(eq(orders.id, input.orderId));

        return {
          success: paymentStatus.status === "succeeded",
          status: orderStatus,
          paymentStatus: paymentStatusValue,
        };
      } catch (error) {
        console.error("Error confirming payment:", error);
        throw error;
      }
    }),

  // Get order details
  getOrder: protectedProcedure
    .input(z.object({ orderId: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.orderId))
        .limit(1);

      if (order.length === 0) {
        throw new Error("Order not found");
      }

      const orderData = order[0];

      // Verify user owns this order
      if (orderData.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }

      // Get order items
      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, input.orderId));

      return {
        id: orderData.id,
        orderNumber: orderData.orderNumber,
        status: orderData.status,
        paymentStatus: orderData.paymentStatus,
        totalAmount: orderData.totalAmount,
        shippingAddress: orderData.shippingAddress,
        billingAddress: orderData.billingAddress,
        items,
        createdAt: orderData.createdAt,
      };
    }),
});
