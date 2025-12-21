import { useLocation } from "wouter";
import { Truck, Shield, Headphones, Award } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function About() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-background text-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl font-bold mb-4">About VinCommerce</h1>
          <p className="text-xl text-muted-foreground">
            Your trusted online shopping destination for quality products and exceptional service.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6">Our Story</h2>
            <p className="text-gray-600 mb-4">
              VinCommerce was founded with a simple mission: to make quality products accessible to everyone, everywhere. We believe that shopping should be convenient, affordable, and enjoyable.
            </p>
            <p className="text-gray-600 mb-4">
              Since our inception, we've grown to become a trusted platform for millions of customers worldwide. Our commitment to excellence, customer satisfaction, and innovation drives everything we do.
            </p>
            <p className="text-gray-600">
              Today, VinCommerce offers a wide range of products across multiple categories, from electronics to fashion, home goods to beauty products. We're dedicated to providing the best shopping experience possible.
            </p>
          </div>
          <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              <Award size={64} className="text-red-600 mx-auto mb-4" />
              <p className="text-gray-600 font-semibold">Premium Quality Products</p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="bg-background py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold mb-12 text-center">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-lg transition">
              <div className="flex justify-center mb-4">
                <Truck size={48} className="text-red-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-center">Fast Delivery</h3>
              <p className="text-gray-600 text-center">
                We ensure quick and reliable delivery to your doorstep.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-lg transition">
              <div className="flex justify-center mb-4">
                <Shield size={48} className="text-red-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-center">Secure Shopping</h3>
              <p className="text-gray-600 text-center">
                Your data and transactions are protected with advanced security.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-lg transition">
              <div className="flex justify-center mb-4">
                <Headphones size={48} className="text-red-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-center">24/7 Support</h3>
              <p className="text-gray-600 text-center">
                Our customer service team is always ready to help you.
              </p>
            </div>

            <div className="bg-white p-8 rounded-lg shadow-sm hover:shadow-lg transition">
              <div className="flex justify-center mb-4">
                <Award size={48} className="text-red-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-center">Quality Assured</h3>
              <p className="text-gray-600 text-center">
                All products are carefully selected and quality checked.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-4xl font-bold mb-12 text-center">Why Choose VinCommerce?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-red-600 text-white">
                <span className="text-xl font-bold">✓</span>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Wide Selection</h3>
              <p className="text-gray-600">
                Browse thousands of products from trusted brands and sellers.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-red-600 text-white">
                <span className="text-xl font-bold">✓</span>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Competitive Prices</h3>
              <p className="text-gray-600">
                Get the best deals and exclusive offers on your favorite products.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-red-600 text-white">
                <span className="text-xl font-bold">✓</span>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Easy Returns</h3>
              <p className="text-gray-600">
                Hassle-free returns within 30 days of purchase.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-red-600 text-white">
                <span className="text-xl font-bold">✓</span>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Secure Payments</h3>
              <p className="text-gray-600">
                Multiple payment options with industry-leading security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-red-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">Start Shopping Today</h2>
          <p className="text-xl mb-8">
            Discover thousands of products at unbeatable prices.
          </p>
          <Button
            onClick={() => setLocation("/products")}
            className="bg-white text-red-600 hover:bg-gray-100 px-8 py-3 font-semibold"
          >
            Browse Products
          </Button>
        </div>
      </section>
    </div>
  );
}
