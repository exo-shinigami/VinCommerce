import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import {
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  Eye,
  ChevronDown,
} from "lucide-react";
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
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type AdminTab = "products" | "orders" | "users" | "analytics";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    discountPrice: "",
    categoryId: "1",
    stock: "0",
    sku: "",
    images: "",
  });

  const utils = trpc.useUtils();

  // Fetch data (hooks must be called before any conditional returns)
  const { data: products, isLoading: productsLoading } = trpc.products.list.useQuery({
    limit: 100,
    search: searchQuery,
  });

  const { data: orders, isLoading: ordersLoading } = trpc.orders.list.useQuery({
    limit: 100,
  });

  const { data: categories } = trpc.categories.list.useQuery();

  const { data: topProducts } = trpc.analytics.topProducts.useQuery({ limit: 5 });

  // Product mutations
  const createProductMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      toast.success("Product created successfully");
      setProductDialogOpen(false);
      resetProductForm();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create product");
    },
  });

  const updateProductMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      toast.success("Product updated successfully");
      setProductDialogOpen(false);
      resetProductForm();
      setEditingProduct(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update product");
    },
  });

  // Product mutations
  const deleteProductMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      toast.success("Product deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete product");
    },
  });

  // Order mutations
  const updateOrderStatusMutation = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.orders.list.invalidate();
      toast.success("Order status updated");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update order status");
    },
  });

  const handleDeleteProduct = async (productId: number, productName: string) => {
    if (confirm(`Are you sure you want to delete "${productName}"?`)) {
      deleteProductMutation.mutate({ id: productId });
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled") => {
    updateOrderStatusMutation.mutate({ id: orderId, status: newStatus });
  };

  const filteredOrders = filterStatus === "all" 
    ? orders 
    : orders?.filter((order: any) => order.status === filterStatus);

  const resetProductForm = () => {
    setProductForm({
      name: "",
      description: "",
      price: "",
      discountPrice: "",
      categoryId: "1",
      stock: "0",
      sku: "",
      images: "",
    });
    setEditingProduct(null);
  };

  const handleOpenAddProduct = () => {
    resetProductForm();
    setProductDialogOpen(true);
  };

  const handleOpenEditProduct = (product: any) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      discountPrice: product.discountPrice || "",
      categoryId: product.categoryId?.toString() || "1",
      stock: product.stock?.toString() || "0",
      sku: product.sku || "",
      images: Array.isArray(product.images) ? product.images.join(", ") : "",
    });
    setProductDialogOpen(true);
  };

  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price || !productForm.sku) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Parse images from comma-separated URLs
    const imageUrls = productForm.images
      .split(",")
      .map(url => url.trim())
      .filter(url => url.length > 0);

    if (editingProduct) {
      updateProductMutation.mutate({
        id: editingProduct.id,
        name: productForm.name,
        description: productForm.description,
        price: productForm.price,
        discountPrice: productForm.discountPrice,
        categoryId: parseInt(productForm.categoryId),
        stock: parseInt(productForm.stock),
        images: imageUrls.length > 0 ? imageUrls : undefined,
      });
    } else {
      createProductMutation.mutate({
        name: productForm.name,
        description: productForm.description,
        price: productForm.price,
        discountPrice: productForm.discountPrice,
        categoryId: parseInt(productForm.categoryId),
        stock: parseInt(productForm.stock),
        sku: productForm.sku,
        images: imageUrls.length > 0 ? imageUrls : undefined,
      });
    }
  };

  // Check if user is admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Access Denied
            </h1>
            <p className="text-gray-600 mb-6">
              You do not have permission to access the admin dashboard.
            </p>
            <Button onClick={() => setLocation("/")}>Back to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-background border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <Button
              onClick={() => setLocation("/")}
              variant="outline"
            >
              Back to Store
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Products</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {products?.length || 0}
                </p>
              </div>
              <Package className="text-red-600" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Orders</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {orders?.length || 0}
                </p>
              </div>
              <ShoppingCart className="text-blue-600" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  ${orders?.reduce((sum: number, order: any) => sum + parseFloat(order.totalAmount || "0"), 0).toFixed(2) || "0"}
                </p>
              </div>
              <BarChart3 className="text-green-600" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Pending Orders</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {orders?.filter((o: any) => o.status === "pending").length || 0}
                </p>
              </div>
              <Users className="text-yellow-600" size={32} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200 flex">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                activeTab === "products"
                  ? "border-red-600 text-red-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              Products
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                activeTab === "orders"
                  ? "border-red-600 text-red-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-6 py-4 font-medium text-sm border-b-2 transition ${
                activeTab === "analytics"
                  ? "border-red-600 text-red-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              Analytics
            </button>
          </div>

          {/* Products Tab */}
          {activeTab === "products" && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Product Management
                </h2>
                <Button 
                  onClick={handleOpenAddProduct}
                  className="bg-red-600 hover:bg-red-700 text-white flex items-center space-x-2"
                >
                  <Plus size={18} />
                  <span>Add Product</span>
                </Button>
              </div>

              <div className="mb-6">
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {productsLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Product Name
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Price
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Stock
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Rating
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {products?.map((product: any) => (
                        <tr
                          key={product.id}
                          className="border-b border-gray-200 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 text-gray-900">
                            {product.name}
                          </td>
                          <td className="py-3 px-4 text-gray-900">
                            ${parseFloat(product.price).toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-gray-900">
                            {product.stock}
                          </td>
                          <td className="py-3 px-4 text-gray-900">
                            {product.rating || "N/A"}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => setLocation(`/products/${product.id}`)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                title="View product"
                              >
                                <Eye size={18} />
                              </button>
                              <button 
                                onClick={() => handleOpenEditProduct(product)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded"
                                title="Edit product"
                              >
                                <Edit size={18} />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(product.id, product.name)}
                                disabled={deleteProductMutation.isPending}
                                className="p-2 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                                title="Delete product"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === "orders" && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Order Management
                </h2>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {ordersLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Order Number
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Customer
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Total
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Status
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Date
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders?.map((order: any) => (
                        <tr
                          key={order.id}
                          className="border-b border-gray-200 hover:bg-gray-50"
                        >
                          <td className="py-3 px-4 text-gray-900 font-medium">
                            {order.orderNumber}
                          </td>
                          <td className="py-3 px-4 text-gray-900">
                            Customer #{order.userId}
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-semibold">
                            ${parseFloat(order.totalAmount).toFixed(2)}
                          </td>
                          <td className="py-3 px-4">
                            <Select 
                              value={order.status} 
                              onValueChange={(value) => handleUpdateOrderStatus(order.id, value as any)}
                              disabled={updateOrderStatusMutation.isPending}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue>
                                  <span
                                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                                      order.status === "delivered"
                                        ? "bg-green-100 text-green-800"
                                        : order.status === "shipped"
                                          ? "bg-blue-100 text-blue-800"
                                          : order.status === "processing"
                                            ? "bg-yellow-100 text-yellow-800"
                                            : order.status === "cancelled"
                                              ? "bg-red-100 text-red-800"
                                              : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    {order.status}
                                  </span>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="processing">Processing</SelectItem>
                                <SelectItem value="shipped">Shipped</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="py-3 px-4 text-gray-900 text-sm">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => toast.info(`Order details for ${order.orderNumber} coming soon`)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                                title="View order details"
                              >
                                <Eye size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Sales Analytics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Revenue Chart Placeholder */}
                <div className="bg-gray-50 rounded p-6 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Monthly Revenue
                  </h3>
                  <div className="h-64 flex items-center justify-center text-gray-500">
                    <p>Revenue chart coming soon</p>
                  </div>
                </div>

                {/* Orders Chart Placeholder */}
                <div className="bg-gray-50 rounded p-6 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Monthly Orders
                  </h3>
                  <div className="h-64 flex items-center justify-center text-gray-500">
                    <p>Orders chart coming soon</p>
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-gray-50 rounded p-6 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Top Products by Sales
                  </h3>
                  <div className="space-y-3">
                    {topProducts?.map((product: any, index: number) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between"
                      >
                        <span className="text-gray-700">
                          {index + 1}. {product.name}
                        </span>
                        <span className="font-semibold text-gray-900">
                          {product.totalSold} sold
                        </span>
                      </div>
                    ))}
                    {(!topProducts || topProducts.length === 0) && (
                      <p className="text-gray-500 text-sm text-center py-4">
                        No sales data yet
                      </p>
                    )}
                  </div>
                </div>

                {/* Order Status Breakdown */}
                <div className="bg-gray-50 rounded p-6 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Order Status Breakdown
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        status: "Pending",
                        count: orders?.filter((o: any) => o.status === "pending").length || 0,
                        color: "bg-gray-200",
                      },
                      {
                        status: "Processing",
                        count: orders?.filter((o: any) => o.status === "processing").length || 0,
                        color: "bg-yellow-200",
                      },
                      {
                        status: "Shipped",
                        count: orders?.filter((o: any) => o.status === "shipped").length || 0,
                        color: "bg-blue-200",
                      },
                      {
                        status: "Delivered",
                        count: orders?.filter((o: any) => o.status === "delivered").length || 0,
                        color: "bg-green-200",
                      },
                    ].map((item) => (
                      <div key={item.status} className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded ${item.color}`} />
                        <span className="text-gray-700">{item.status}</span>
                        <span className="ml-auto font-semibold text-gray-900">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Add/Edit Dialog */}
      <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct ? "Update product information" : "Fill in the details to create a new product"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                placeholder="Premium Wireless Headphones"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                placeholder="High-quality wireless headphones with noise cancellation"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  placeholder="199.99"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountPrice">Discount Price</Label>
                <Input
                  id="discountPrice"
                  type="number"
                  step="0.01"
                  value={productForm.discountPrice}
                  onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                  placeholder="149.99"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={productForm.categoryId} onValueChange={(value) => setProductForm({ ...productForm, categoryId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat: any) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock *</Label>
                <Input
                  id="stock"
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  placeholder="100"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                value={productForm.sku}
                onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                placeholder="WH-001"
                disabled={!!editingProduct}
              />
              {editingProduct && (
                <p className="text-xs text-gray-500">SKU cannot be changed after creation</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="images">Product Images (URLs)</Label>
              <Textarea
                id="images"
                value={productForm.images}
                onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                placeholder="Enter image URLs separated by commas, e.g.&#10;https://images.unsplash.com/photo-1.jpg,&#10;https://images.unsplash.com/photo-2.jpg"
                rows={3}
              />
              <p className="text-xs text-gray-500">
                Enter one or more image URLs separated by commas. First image will be the main product image.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setProductDialogOpen(false);
                resetProductForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveProduct}
              disabled={createProductMutation.isPending || updateProductMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {createProductMutation.isPending || updateProductMutation.isPending
                ? "Saving..."
                : editingProduct
                  ? "Update Product"
                  : "Create Product"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
