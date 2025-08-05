import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ShoppingCart, MessageCircle, Star } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

interface Product {
  id: string;
  title: string;
  description: string;
  price: string;
  originalPrice?: string;
  condition: string;
  stock: number;
  images: string[];
  isFeatured: boolean;
  rating?: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [imageError, setImageError] = useState(false);

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/cart", {
        productId: product.id,
        quantity: 1,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Added to Cart",
        description: `${product.title} has been added to your cart`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Login Required",
          description: "Please login to add items to cart",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1000);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    },
  });

  const handleWhatsAppOrder = async () => {
    try {
      const response = await fetch(`/api/whatsapp/${product.id}`);
      const data = await response.json();
      
      if (data.url) {
        window.open(data.url, "_blank");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate WhatsApp link",
        variant: "destructive",
      });
    }
  };

  const getStockStatus = () => {
    if (product.stock === 0) {
      return { text: "Out of Stock", variant: "destructive" as const, class: "status-out-of-stock" };
    } else if (product.stock <= 5) {
      return { text: `${product.stock} Left`, variant: "secondary" as const, class: "status-low-stock" };
    } else {
      return { text: "In Stock", variant: "default" as const, class: "status-in-stock" };
    }
  };

  const stockStatus = getStockStatus();
  const hasImages = product.images && product.images.length > 0;
  const primaryImage = hasImages && !imageError ? product.images[0] : null;

  // Default placeholder image
  const placeholderImage = "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300";

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition border border-gray-100 card-hover">
      {/* Product Image */}
      <div className="product-image rounded-t-xl h-48 overflow-hidden">
        <img
          src={primaryImage || placeholderImage}
          alt={product.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={() => setImageError(true)}
        />
      </div>
      
      <div className="p-4">
        {/* Badges */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex gap-2">
            {product.isFeatured && (
              <Badge className="bg-accent text-accent-foreground">Featured</Badge>
            )}
            {product.condition && (
              <Badge variant="outline" className="text-xs">
                {product.condition.replace("_", " ")}
              </Badge>
            )}
          </div>
          <Badge variant={stockStatus.variant} className={`text-xs ${stockStatus.class}`}>
            {stockStatus.text}
          </Badge>
        </div>
        
        {/* Product Info */}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
          {product.title}
        </h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {product.description}
        </p>
        
        {/* Price and Rating */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-gray-900">
              KSh {parseFloat(product.price).toLocaleString()}
            </span>
            {product.originalPrice && parseFloat(product.originalPrice) > parseFloat(product.price) && (
              <span className="text-gray-500 line-through text-sm">
                KSh {parseFloat(product.originalPrice).toLocaleString()}
              </span>
            )}
          </div>
          {product.rating && parseFloat(product.rating) > 0 && (
            <div className="flex items-center text-yellow-400">
              <Star className="w-4 h-4 fill-current" />
              <span className="text-gray-600 text-sm ml-1">
                {parseFloat(product.rating).toFixed(1)}
              </span>
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button
            onClick={() => addToCartMutation.mutate()}
            disabled={product.stock === 0 || addToCartMutation.isPending || !isAuthenticated}
            className="flex-1 text-sm"
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            {!isAuthenticated ? "Login to Buy" : addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
          </Button>
          <Button
            onClick={handleWhatsAppOrder}
            variant="outline"
            size="sm"
            className="bg-whatsapp hover:bg-whatsapp text-white border-0"
          >
            <MessageCircle className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
