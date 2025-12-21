import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

type CheckoutStep = "shipping" | "billing" | "review" | "payment";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("shipping");

  // Form state
  const [shippingData, setShippingData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  const [billingData, setBillingData] = useState({
    firstName: "",
    lastName: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  const [shippingMethod, setShippingMethod] = useState<"standard" | "express" | "overnight">("standard");
  const [notes, setNotes] = useState("");
  const [sameAsBilling, setSameAsBilling] = useState(true);

  // Fetch cart for totals
  const { data: cart } = trpc.cart.getCart.useQuery();
  const utils = trpc.useUtils();

  // Mutations
  const validateShippingMutation = trpc.checkout.validateShippingAddress.useMutation();
  const validateBillingMutation = trpc.checkout.validateBillingAddress.useMutation();
  const createOrderMutation = trpc.checkout.createOrder.useMutation({
    onSuccess: () => {
      utils.cart.getCart.invalidate();
    },
  });

  const cartItems = cart?.items || [];
  const subtotal = cartItems.reduce(
    (sum, item: any) => sum + parseFloat(item.price) * item.quantity,
    0
  );
  const tax = subtotal * 0.1;
  const shippingCost =
    shippingMethod === "express" ? 25 : shippingMethod === "overnight" ? 50 : 10;
  const total = subtotal + tax + shippingCost;

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBillingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBillingData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContinueToShipping = async () => {
    const result = await validateShippingMutation.mutateAsync(shippingData);
    if (result.isValid) {
      setCurrentStep("billing");
    }
  };

  const handleContinueToBilling = async () => {
    const billingToValidate = sameAsBilling
      ? {
          firstName: shippingData.firstName,
          lastName: shippingData.lastName,
          street: shippingData.street,
          city: shippingData.city,
          state: shippingData.state,
          zipCode: shippingData.zipCode,
          country: shippingData.country,
        }
      : billingData;

    const result = await validateBillingMutation.mutateAsync(billingToValidate);
    if (result.isValid) {
      setCurrentStep("review");
    }
  };

  const handleCreateOrder = async () => {
    const billingToUse = sameAsBilling
      ? {
          firstName: shippingData.firstName,
          lastName: shippingData.lastName,
          street: shippingData.street,
          city: shippingData.city,
          state: shippingData.state,
          zipCode: shippingData.zipCode,
          country: shippingData.country,
        }
      : billingData;

    const orderResult = await createOrderMutation.mutateAsync({
      shippingAddress: shippingData,
      billingAddress: sameAsBilling ? undefined : billingToUse,
      shippingMethod,
      notes: notes || undefined,
    });

    if (orderResult) {
      // Navigate to payment
      setLocation(`/payment/${orderResult.orderId}`);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <button
          onClick={() => setLocation("/cart")}
          className="flex items-center text-red-600 hover:text-red-700 mb-6 font-medium"
        >
          <ChevronLeft size={20} />
          Back to Cart
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Step Indicator */}
            <div className="mb-8 flex items-center justify-between">
              {(["shipping", "billing", "review", "payment"] as const).map(
                (step, index) => (
                  <div key={step} className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                        currentStep === step
                          ? "bg-red-600 text-white"
                          : ["shipping", "billing", "review"].includes(
                              currentStep
                            ) &&
                              ["shipping", "billing", "review"].indexOf(
                                currentStep
                              ) > index
                            ? "bg-green-600 text-white"
                            : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {["shipping", "billing", "review"].indexOf(currentStep) >
                      index ? (
                        <Check size={20} />
                      ) : (
                        index + 1
                      )}
                    </div>
                    {index < 3 && (
                      <div
                        className={`w-16 h-1 mx-2 transition ${
                          ["shipping", "billing", "review"].indexOf(
                            currentStep
                          ) > index
                            ? "bg-green-600"
                            : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                )
              )}
            </div>

            {/* Shipping Address Step */}
            {currentStep === "shipping" && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Shipping Address
                </h2>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <Input
                    placeholder="First Name"
                    name="firstName"
                    value={shippingData.firstName}
                    onChange={handleShippingChange}
                  />
                  <Input
                    placeholder="Last Name"
                    name="lastName"
                    value={shippingData.lastName}
                    onChange={handleShippingChange}
                  />
                  <Input
                    placeholder="Email"
                    type="email"
                    name="email"
                    value={shippingData.email}
                    onChange={handleShippingChange}
                    className="col-span-2"
                  />
                  <Input
                    placeholder="Phone"
                    name="phone"
                    value={shippingData.phone}
                    onChange={handleShippingChange}
                    className="col-span-2"
                  />
                  <Input
                    placeholder="Street Address"
                    name="street"
                    value={shippingData.street}
                    onChange={handleShippingChange}
                    className="col-span-2"
                  />
                  <Input
                    placeholder="City"
                    name="city"
                    value={shippingData.city}
                    onChange={handleShippingChange}
                  />
                  <Input
                    placeholder="State"
                    name="state"
                    value={shippingData.state}
                    onChange={handleShippingChange}
                  />
                  <Input
                    placeholder="ZIP Code"
                    name="zipCode"
                    value={shippingData.zipCode}
                    onChange={handleShippingChange}
                  />
                  <Input
                    placeholder="Country"
                    name="country"
                    value={shippingData.country}
                    onChange={handleShippingChange}
                  />
                </div>

                <Button
                  onClick={handleContinueToShipping}
                  disabled={validateShippingMutation.isPending}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                >
                  {validateShippingMutation.isPending
                    ? "Validating..."
                    : "Continue to Billing"}
                </Button>
              </div>
            )}

            {/* Billing Address Step */}
            {currentStep === "billing" && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Billing Address
                </h2>

                <div className="mb-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsBilling}
                      onChange={(e) => setSameAsBilling(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-gray-700">
                      Same as shipping address
                    </span>
                  </label>
                </div>

                {!sameAsBilling && (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <Input
                      placeholder="First Name"
                      name="firstName"
                      value={billingData.firstName}
                      onChange={handleBillingChange}
                    />
                    <Input
                      placeholder="Last Name"
                      name="lastName"
                      value={billingData.lastName}
                      onChange={handleBillingChange}
                    />
                    <Input
                      placeholder="Street Address"
                      name="street"
                      value={billingData.street}
                      onChange={handleBillingChange}
                      className="col-span-2"
                    />
                    <Input
                      placeholder="City"
                      name="city"
                      value={billingData.city}
                      onChange={handleBillingChange}
                    />
                    <Input
                      placeholder="State"
                      name="state"
                      value={billingData.state}
                      onChange={handleBillingChange}
                    />
                    <Input
                      placeholder="ZIP Code"
                      name="zipCode"
                      value={billingData.zipCode}
                      onChange={handleBillingChange}
                    />
                    <Input
                      placeholder="Country"
                      name="country"
                      value={billingData.country}
                      onChange={handleBillingChange}
                    />
                  </div>
                )}

                <div className="space-y-3">
                  <Button
                    onClick={handleContinueToBilling}
                    disabled={validateBillingMutation.isPending}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                  >
                    {validateBillingMutation.isPending
                      ? "Validating..."
                      : "Continue to Review"}
                  </Button>
                  <Button
                    onClick={() => setCurrentStep("shipping")}
                    variant="outline"
                    className="w-full"
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}

            {/* Review Step */}
            {currentStep === "review" && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Review Order
                </h2>

                {/* Shipping Method */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Shipping Method
                  </h3>
                  <div className="space-y-2">
                    {(
                      [
                        {
                          value: "standard",
                          label: "Standard (5-7 days)",
                          cost: 10,
                        },
                        {
                          value: "express",
                          label: "Express (2-3 days)",
                          cost: 25,
                        },
                        {
                          value: "overnight",
                          label: "Overnight",
                          cost: 50,
                        },
                      ] as const
                    ).map((method) => (
                      <label
                        key={method.value}
                        className="flex items-center space-x-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={method.value}
                          checked={shippingMethod === method.value}
                          onChange={(e) =>
                            setShippingMethod(e.target.value as any)
                          }
                          className="w-4 h-4"
                        />
                        <span className="text-gray-700">
                          {method.label} - ${method.cost}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="mb-6">
                  <label className="text-sm font-medium text-gray-900 block mb-2">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any special instructions..."
                    rows={3}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>

                {/* Order Summary */}
                <div className="bg-gray-50 p-4 rounded mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">
                    Order Summary
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>${shippingCost.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={handleCreateOrder}
                    disabled={createOrderMutation.isPending}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                  >
                    {createOrderMutation.isPending
                      ? "Creating Order..."
                      : "Continue to Payment"}
                  </Button>
                  <Button
                    onClick={() => setCurrentStep("billing")}
                    variant="outline"
                    className="w-full"
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-20">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Order Summary
              </h3>

              <div className="space-y-3 mb-6 pb-6 border-b">
                {cartItems.map((item: any) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">
                      Product {item.productId} x {item.quantity}
                    </span>
                    <span className="font-medium">
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>${shippingCost.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t mt-4 pt-4 flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-red-600">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
