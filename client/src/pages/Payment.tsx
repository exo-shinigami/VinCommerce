import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { ChevronLeft, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function Payment() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const orderId = parseInt((params as any).orderId || "0");

  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvc: "",
    cardholderName: "",
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch order details
  const { data: order, isLoading: orderLoading } = trpc.checkout.getOrder.useQuery({
    orderId,
  });

  const utils = trpc.useUtils();

  // Mutations
  const createPaymentIntentMutation = trpc.checkout.createPaymentIntent.useMutation();
  const confirmPaymentMutation = trpc.checkout.confirmPayment.useMutation({
    onSuccess: () => {
      utils.cart.getCart.invalidate();
    },
  });

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s/g, "");
    value = value.replace(/(\d{4})/g, "$1 ").trim();
    setCardData((prev) => ({ ...prev, cardNumber: value }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length >= 2) {
      value = value.slice(0, 2) + "/" + value.slice(2, 4);
    }
    setCardData((prev) => ({ ...prev, expiryDate: value }));
  };

  const handleCVCChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setCardData((prev) => ({ ...prev, cvc: value }));
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsProcessing(true);

    try {
      if (!order) {
        throw new Error("Order not found");
      }

      // Validate card data
      if (
        !cardData.cardNumber ||
        !cardData.expiryDate ||
        !cardData.cvc ||
        !cardData.cardholderName
      ) {
        throw new Error("Please fill in all card details");
      }

      // In a real implementation, you would:
      // 1. Create a payment intent on the backend
      // 2. Confirm the payment with Stripe using the card token
      // 3. Update the order status based on payment result

      // For now, we'll simulate the payment flow
      const paymentIntentResult = await createPaymentIntentMutation.mutateAsync({
        amount: parseFloat(order.totalAmount || "0"),
        orderId,
      });

      if (!paymentIntentResult.clientSecret) {
        throw new Error("Failed to create payment intent");
      }

      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Confirm payment
      const confirmResult = await confirmPaymentMutation.mutateAsync({
        orderId,
        paymentIntentId: paymentIntentResult.paymentIntentId || "",
      });

      if (confirmResult.success) {
        setSuccess(true);
        setTimeout(() => {
          setLocation(`/order-confirmation/${orderId}`);
        }, 2000);
      } else {
        throw new Error("Payment failed. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment processing failed");
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-2xl mx-auto px-4">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Order Not Found
            </h1>
            <Button onClick={() => setLocation("/cart")}>Back to Cart</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <button
          onClick={() => setLocation("/checkout")}
          className="flex items-center text-red-600 hover:text-red-700 mb-6 font-medium"
        >
          <ChevronLeft size={20} />
          Back to Checkout
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Payment</h1>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800 font-medium">
              Payment successful! Redirecting to order confirmation...
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Payment Details
              </h2>

              <form onSubmit={handleProcessPayment} className="space-y-6">
                {/* Cardholder Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Cardholder Name
                  </label>
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={cardData.cardholderName}
                    onChange={(e) =>
                      setCardData((prev) => ({
                        ...prev,
                        cardholderName: e.target.value,
                      }))
                    }
                    disabled={isProcessing}
                  />
                </div>

                {/* Card Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Card Number
                  </label>
                  <Input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={cardData.cardNumber}
                    onChange={handleCardNumberChange}
                    maxLength={19}
                    disabled={isProcessing}
                  />
                </div>

                {/* Expiry and CVC */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Expiry Date
                    </label>
                    <Input
                      type="text"
                      placeholder="MM/YY"
                      value={cardData.expiryDate}
                      onChange={handleExpiryChange}
                      maxLength={5}
                      disabled={isProcessing}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      CVC
                    </label>
                    <Input
                      type="text"
                      placeholder="123"
                      value={cardData.cvc}
                      onChange={handleCVCChange}
                      maxLength={4}
                      disabled={isProcessing}
                    />
                  </div>
                </div>

                {/* Security Notice */}
                <div className="bg-blue-50 border border-blue-200 rounded p-4">
                  <p className="text-sm text-blue-800">
                    Your payment information is encrypted and secure. We use
                    industry-standard SSL encryption to protect your data.
                  </p>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isProcessing || success}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3 text-lg font-semibold"
                >
                  {isProcessing
                    ? "Processing Payment..."
                    : `Pay $${parseFloat(order.totalAmount || "0").toFixed(2)}`}
                </Button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-20">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Order Summary
              </h3>

              <div className="space-y-3 mb-6 pb-6 border-b text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-700">Order Number</span>
                  <span className="font-medium">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Items</span>
                  <span className="font-medium">{order.items.length}</span>
                </div>
              </div>

              <div className="space-y-2 text-sm mb-6 pb-6 border-b">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>
                    $
                    {(
                      parseFloat(order.totalAmount) -
                      (parseFloat(order.totalAmount) * 0.1 +
                        (order.items.length > 0 ? 10 : 0))
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (10%)</span>
                  <span>
                    ${(parseFloat(order.totalAmount) * 0.1).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>$10.00</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-red-600">
                  ${parseFloat(order.totalAmount).toFixed(2)}
                </span>
              </div>

              {/* Shipping Address */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold text-gray-900 mb-2">
                  Shipping Address
                </h4>
                <p className="text-sm text-gray-700">
                  {order.shippingAddress.firstName}{" "}
                  {order.shippingAddress.lastName}
                  <br />
                  {order.shippingAddress.street}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.zipCode}
                  <br />
                  {order.shippingAddress.country}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
