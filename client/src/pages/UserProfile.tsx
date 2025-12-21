import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { User, LogOut, ShoppingBag, MapPin, Settings, ChevronRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type ProfileTab = "overview" | "orders" | "addresses" | "settings";

export default function UserProfile() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [isEditing, setIsEditing] = useState(false);

  // Fetch user's orders
  const { data: orders, isLoading: ordersLoading } = trpc.orders.list.useQuery({
    limit: 50,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Please Sign In
            </h1>
            <p className="text-gray-600 mb-6">
              You need to be signed in to view your profile.
            </p>
            <Button
              onClick={() => setLocation("/login")}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <User size={32} className="text-red-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {user.name || "User"}
                </h1>
                <p className="text-gray-600">{user.email}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`w-full text-left px-6 py-4 font-medium transition ${
                    activeTab === "overview"
                      ? "bg-red-50 text-red-600 border-l-4 border-red-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <User size={20} />
                    <span>Overview</span>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("orders")}
                  className={`w-full text-left px-6 py-4 font-medium transition ${
                    activeTab === "orders"
                      ? "bg-red-50 text-red-600 border-l-4 border-red-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <ShoppingBag size={20} />
                    <span>Orders</span>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("addresses")}
                  className={`w-full text-left px-6 py-4 font-medium transition ${
                    activeTab === "addresses"
                      ? "bg-red-50 text-red-600 border-l-4 border-red-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <MapPin size={20} />
                    <span>Addresses</span>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("settings")}
                  className={`w-full text-left px-6 py-4 font-medium transition ${
                    activeTab === "settings"
                      ? "bg-red-50 text-red-600 border-l-4 border-red-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Settings size={20} />
                    <span>Settings</span>
                  </div>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Profile Information */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Profile Information
                    </h2>
                    <Button
                      onClick={() => setIsEditing(!isEditing)}
                      variant="outline"
                      size="sm"
                    >
                      {isEditing ? "Cancel" : "Edit"}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        First Name
                      </label>
                      <Input
                        type="text"
                        value={user.name?.split(" ")[0] || ""}
                        disabled={!isEditing}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Last Name
                      </label>
                      <Input
                        type="text"
                        value={user.name?.split(" ")[1] || ""}
                        disabled={!isEditing}
                        className="w-full"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        value={user.email || ""}
                        disabled={true}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {isEditing && (
                    <div className="mt-6 flex space-x-3">
                      <Button className="bg-red-600 hover:bg-red-700 text-white">
                        Save Changes
                      </Button>
                      <Button
                        onClick={() => setIsEditing(false)}
                        variant="outline"
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <p className="text-gray-600 text-sm mb-2">Total Orders</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {orders?.length || 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <p className="text-gray-600 text-sm mb-2">Total Spent</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${orders?.reduce((sum: number, order: any) => sum + parseFloat(order.totalAmount || "0"), 0).toFixed(2) || "0"}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6 text-center">
                    <p className="text-gray-600 text-sm mb-2">Member Since</p>
                    <p className="text-3xl font-bold text-gray-900">
                      2025
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === "orders" && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Order History
                </h2>

                {ordersLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : orders && orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order: any) => (
                      <div
                        key={order.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                        onClick={() => setLocation(`/order-confirmation/${order.id}`)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">
                              {order.orderNumber}
                            </p>
                            <p className="text-sm text-gray-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right mr-4">
                            <p className="font-semibold text-gray-900">
                              ${parseFloat(order.totalAmount).toFixed(2)}
                            </p>
                            <span
                              className={`text-sm font-medium px-2 py-1 rounded ${
                                order.status === "delivered"
                                  ? "bg-green-100 text-green-800"
                                  : order.status === "shipped"
                                    ? "bg-blue-100 text-blue-800"
                                    : order.status === "processing"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <ChevronRight className="text-gray-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <ShoppingBag size={48} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No orders yet</p>
                    <Button
                      onClick={() => setLocation("/products")}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      Start Shopping
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === "addresses" && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Saved Addresses
                  </h2>
                  <Button className="bg-red-600 hover:bg-red-700 text-white">
                    Add New Address
                  </Button>
                </div>

                <div className="text-center py-12">
                  <MapPin size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No saved addresses yet</p>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div className="space-y-6">
                {/* Password Settings */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Change Password
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Current Password
                      </label>
                      <Input type="password" placeholder="••••••••" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        New Password
                      </label>
                      <Input type="password" placeholder="••••••••" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Confirm Password
                      </label>
                      <Input type="password" placeholder="••••••••" />
                    </div>
                    <Button className="bg-red-600 hover:bg-red-700 text-white">
                      Update Password
                    </Button>
                  </div>
                </div>

                {/* Notification Settings */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    Notification Preferences
                  </h3>
                  <div className="space-y-4">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="w-4 h-4" />
                      <span className="text-gray-700">
                        Email me about order updates
                      </span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="w-4 h-4" />
                      <span className="text-gray-700">
                        Email me about promotions and special offers
                      </span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4" />
                      <span className="text-gray-700">
                        Email me about product recommendations
                      </span>
                    </label>
                  </div>
                </div>

                {/* Account Deletion */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-red-900 mb-2">
                    Delete Account
                  </h3>
                  <p className="text-red-800 mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                  <Button variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
                    Delete Account
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
