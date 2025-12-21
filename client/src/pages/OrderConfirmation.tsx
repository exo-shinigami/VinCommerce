import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { CheckCircle, Download, Package, Truck, MapPin, Mail } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderConfirmation() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const orderId = parseInt((params as any).orderId || "0");

  // Fetch order details
  const { data: order, isLoading } = trpc.checkout.getOrder.useQuery({
    orderId,
  });

  useEffect(() => {
    // Scroll to top
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-2xl mx-auto px-4">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Order Not Found
            </h1>
            <Button onClick={() => setLocation("/")}>Back to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  const estimatedDelivery = new Date(order.createdAt);
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5); // 5 days delivery estimate

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleDownloadReceipt = () => {
    // In a real implementation, this would generate a PDF
    alert("Receipt download feature coming soon!");
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <CheckCircle size={64} className="text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Order Confirmed!
          </h1>
          <p className="text-xl text-gray-600">
            Thank you for your purchase. Your order has been received.
          </p>
        </div>

        {/* Order Number and Status */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Order Number */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Order Number</p>
              <p className="text-2xl font-bold text-gray-900">
                {order.orderNumber}
              </p>
            </div>

            {/* Order Date */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Order Date</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            {/* Estimated Delivery */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Estimated Delivery</p>
              <p className="text-2xl font-bold text-green-600">
                {estimatedDelivery.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Order Status Timeline */}
          <div className="border-t pt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Order Status
            </h3>
            <div className="space-y-4">
              {/* Order Placed */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <CheckCircle size={24} className="text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Order Placed</p>
                  <p className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Payment Confirmed */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {order.paymentStatus === "completed" ? (
                    <CheckCircle size={24} className="text-green-600" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    Payment {order.paymentStatus === "completed" ? "Confirmed" : "Processing"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {order.paymentStatus === "completed"
                      ? "Your payment has been successfully processed"
                      : "We are processing your payment"}
                  </p>
                </div>
              </div>

              {/* Processing */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {order.status === "processing" || order.status === "shipped" || order.status === "delivered" ? (
                    <CheckCircle size={24} className="text-green-600" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Processing</p>
                  <p className="text-sm text-gray-600">
                    Your order is being prepared for shipment
                  </p>
                </div>
              </div>

              {/* Shipped */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {order.status === "shipped" || order.status === "delivered" ? (
                    <CheckCircle size={24} className="text-green-600" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Shipped</p>
                  <p className="text-sm text-gray-600">
                    Your order is on its way to you
                  </p>
                </div>
              </div>

              {/* Delivered */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {order.status === "delivered" ? (
                    <CheckCircle size={24} className="text-green-600" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Delivered</p>
                  <p className="text-sm text-gray-600">
                    Expected by {estimatedDelivery.toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Items Ordered */}
            <div className="bg-white rounded-lg shadow p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                Items Ordered
              </h3>
              <div className="space-y-4">
                {order.items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center pb-4 border-b last:border-b-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        Product #{item.productId}
                      </p>
                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow p-8">
              <div className="flex items-center space-x-2 mb-6">
                <MapPin size={20} className="text-red-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Shipping Address
                </h3>
              </div>
              <div className="text-gray-700 space-y-1">
                <p className="font-medium">
                  {order.shippingAddress.firstName}{" "}
                  {order.shippingAddress.lastName}
                </p>
                <p>{order.shippingAddress.street}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.zipCode}
                </p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>

            {/* Billing Address */}
            {order.billingAddress && (
              <div className="bg-white rounded-lg shadow p-8">
                <div className="flex items-center space-x-2 mb-6">
                  <Mail size={20} className="text-red-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Billing Address
                  </h3>
                </div>
                <div className="text-gray-700 space-y-1">
                  <p className="font-medium">
                    {order.billingAddress.firstName}{" "}
                    {order.billingAddress.lastName}
                  </p>
                  <p>{order.billingAddress.street}</p>
                  <p>
                    {order.billingAddress.city}, {order.billingAddress.state}{" "}
                    {order.billingAddress.zipCode}
                  </p>
                  <p>{order.billingAddress.country}</p>
                </div>
              </div>
            )}
          </div>

          {/* Receipt Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-8 sticky top-20">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                Order Summary
              </h3>

              <div className="space-y-3 mb-6 pb-6 border-b text-sm">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>
                    ${(parseFloat(order.totalAmount) * 0.8).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (10%)</span>
                  <span>${(parseFloat(order.totalAmount) * 0.1).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>${(parseFloat(order.totalAmount) * 0.1).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-8">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-red-600">
                  ${parseFloat(order.totalAmount).toFixed(2)}
                </span>
              </div>

              {/* Payment Method */}
              <div className="mb-8 pb-8 border-b">
                <p className="text-sm text-gray-600 mb-2">Payment Method</p>
                <p className="font-semibold text-gray-900">
                  {order.paymentStatus === "completed" ? "Stripe" : "Pending"}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button
                  onClick={handlePrintReceipt}
                  className="w-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center space-x-2"
                >
                  <Download size={18} />
                  <span>Print Receipt</span>
                </Button>
                <Button
                  onClick={() => setLocation("/orders")}
                  variant="outline"
                  className="w-full"
                >
                  View All Orders
                </Button>
                <Button
                  onClick={() => setLocation("/products")}
                  variant="outline"
                  className="w-full"
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Email Confirmation Notice */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <Mail className="text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">
                Confirmation Email Sent
              </h4>
              <p className="text-sm text-blue-800">
                A confirmation email has been sent to your email address with order details and tracking information.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
