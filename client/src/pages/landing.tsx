import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, Shield, Truck, Headphones, Star, Plus, MessageCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import CategoryGrid from "@/components/category-grid";
import ProductCard from "@/components/product-card";
import SellItemForm from "@/components/sell-item-form";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export default function Landing() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showSellForm, setShowSellForm] = useState(false);

  const { data: featuredProducts = [] } = useQuery({
    queryKey: ["/api/products", { featured: true }],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const handleSearch = () => {
    // Navigate to products page with search params
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (selectedCategory && selectedCategory !== "all") params.append("category", selectedCategory);
    window.location.href = `/products?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <section className="gradient-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-shadow">
            Find Quality Second-Hand Items
          </h1>
          <p className="text-xl mb-8 opacity-90">
            Discover amazing deals on electronics, fashion, furniture and more
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto search-container p-2">
            <div className="flex flex-col md:flex-row gap-2">
              <Input
                type="text"
                placeholder="Search for items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 border-0 focus:ring-2 focus:ring-primary"
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              />
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="md:w-48 border-0 focus:ring-2 focus:ring-primary">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category: any) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90">
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
          </div>

          {/* Signup Call to Action */}
          <div className="mt-8 text-center">
            <p className="text-lg mb-4 opacity-90">New to Kamkunji Ndogo?</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => window.location.href = "/api/login"}
                size="lg"
                className="bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3"
              >
                Sign Up to Start Shopping
              </Button>
              <Button
                onClick={() => window.location.href = "/api/login"}
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-primary"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Shop by Category
          </h2>
          <CategoryGrid categories={categories} />
        </div>
      </section>

      {/* Featured Deals */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Featured Deals</h2>
            <Link href="/products">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Sell Your Item CTA */}
      <section className="py-16 gradient-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Got Items to Sell?</h2>
          <p className="text-xl mb-8 opacity-90">
            Turn your unused items into cash. Submit your items and we'll help you sell them.
          </p>
          <Button
            onClick={() => setShowSellForm(true)}
            className="bg-white text-accent px-8 py-4 text-lg font-semibold hover:bg-gray-100"
          >
            <Plus className="w-5 h-5 mr-2" />
            Sell Your Item
          </Button>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Secure Transactions
              </h3>
              <p className="text-gray-600">
                Safe and secure payment processing with buyer protection
              </p>
            </div>
            
            <div className="p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Fast Delivery
              </h3>
              <p className="text-gray-600">
                Quick and reliable delivery to your doorstep
              </p>
            </div>
            
            <div className="p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Headphones className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                24/7 Support
              </h3>
              <p className="text-gray-600">
                Round-the-clock customer support via WhatsApp
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Sell Item Form Modal */}
      {showSellForm && (
        <SellItemForm onClose={() => setShowSellForm(false)} />
      )}
    </div>
  );
}
