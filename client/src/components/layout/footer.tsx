import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary">Kamkunji Ndogo</h3>
            <p className="text-gray-400">
              Your trusted marketplace for second-hand items. Quality goods at unbeatable prices.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/products">
                  <span className="hover:text-white transition cursor-pointer">Products</span>
                </Link>
              </li>
              <li>
                <Link href="/sell">
                  <span className="hover:text-white transition cursor-pointer">Sell Your Item</span>
                </Link>
              </li>
              <li>
                <Link href="/how-it-works">
                  <span className="hover:text-white transition cursor-pointer">How It Works</span>
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <span className="hover:text-white transition cursor-pointer">Contact Us</span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/products?category=electronics">
                  <span className="hover:text-white transition cursor-pointer">Electronics</span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=fashion">
                  <span className="hover:text-white transition cursor-pointer">Fashion</span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=furniture">
                  <span className="hover:text-white transition cursor-pointer">Furniture</span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=books">
                  <span className="hover:text-white transition cursor-pointer">Books</span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Contact Info</h4>
            <ul className="space-y-2 text-gray-400">
              <li className="flex items-center">
                <span>📞 +254 700 123456</span>
              </li>
              <li className="flex items-center">
                <span>✉️ info@kamkunjindogo.com</span>
              </li>
              <li className="flex items-center">
                <span>💬 WhatsApp Support</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Kamkunji Ndogo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
