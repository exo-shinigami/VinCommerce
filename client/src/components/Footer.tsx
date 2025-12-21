import { Facebook, Twitter, Instagram, Linkedin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Column 1: Exclusive */}
          <div>
            <h3 className="text-xl font-bold mb-4">
              Vin<span className="text-[#D4AF37]">Commerce</span>
            </h3>
            <div className="space-y-4">
              <p className="text-slate-400 text-sm font-medium">Subscribe & Save</p>
              <p className="text-slate-400 text-sm">Get 10% off your first premium purchase</p>
              <div className="flex">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 focus:border-[#D4AF37] rounded-l-lg rounded-r-none"
                />
                <Button
                  size="icon"
                  className="bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0F172A] rounded-l-none"
                >
                  <Send size={20} />
                </Button>
              </div>
            </div>
          </div>

          {/* Column 2: Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <p>111 Bijoy sarani, Dhaka,</p>
                <p>DH 1515, Bangladesh.</p>
              </li>
              <li>
                <a href="mailto:exclusive@gmail.com" className="hover:text-[#D4AF37] transition">
                  exclusive@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:+8801568888999" className="hover:text-[#D4AF37] transition">
                  +88015-88888-9999
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Account */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Account</h3>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <a href="/profile" className="hover:text-[#D4AF37] transition">
                  My Account
                </a>
              </li>
              <li>
                <a href="/login" className="hover:text-[#D4AF37] transition">
                  Login / Register
                </a>
              </li>
              <li>
                <a href="/cart" className="hover:text-[#D4AF37] transition">
                  Cart
                </a>
              </li>
              <li>
                <a href="/wishlist" className="hover:text-[#D4AF37] transition">
                  Wishlist
                </a>
              </li>
              <li>
                <a href="/products" className="hover:text-[#D4AF37] transition">
                  Shop
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Quick Link */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Link</h3>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <a href="/privacy" className="hover:text-[#D4AF37] transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-[#D4AF37] transition">
                  Terms Of Use
                </a>
              </li>
              <li>
                <a href="/faq" className="hover:text-[#D4AF37] transition">
                  FAQ
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:text-[#D4AF37] transition">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Download App */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Download App</h3>
            <p className="text-slate-400 text-sm mb-3">Premium Shopping Experience</p>
            <div className="space-y-2">
              <div className="bg-white p-2 rounded-lg w-24">
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext x='50' y='50' text-anchor='middle' dy='.3em' font-size='12' fill='%23000'%3EQR Code%3C/text%3E%3C/svg%3E"
                  alt="QR Code"
                  className="w-full"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="text-white border-slate-600 hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:text-[#0F172A] text-xs transition-all">
                  Google Play
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="text-white border-slate-600 hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:text-[#0F172A] text-xs transition-all">
                  App Store
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="border-t border-slate-800 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center gap-6">
          <a href="#" className="text-slate-400 hover:text-[#D4AF37] transition-colors">
            <Facebook size={24} />
          </a>
          <a href="#" className="text-slate-400 hover:text-[#D4AF37] transition-colors">
            <Twitter size={24} />
          </a>
          <a href="#" className="text-slate-400 hover:text-[#D4AF37] transition-colors">
            <Instagram size={24} />
          </a>
          <a href="#" className="text-slate-400 hover:text-[#D4AF37] transition-colors">
            <Linkedin size={24} />
          </a>
        </div>
      </div>

      {/* Copyright */}
      <div className="bg-[#0A0F1C] border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-slate-500 text-sm">
          <p>© Copyright VinCommerce, 2022 - 2025. All rights reserved</p>
        </div>
      </div>
    </footer>
  );
}
