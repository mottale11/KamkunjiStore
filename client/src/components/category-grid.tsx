import { Link } from "wouter";

interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  productCount?: number;
}

interface CategoryGridProps {
  categories: Category[];
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  // Default category images and counts for visual appeal
  const defaultCategoryData = {
    Electronics: {
      image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: 124
    },
    Fashion: {
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: 89
    },
    Furniture: {
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: 56
    },
    Books: {
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: 203
    },
    Sports: {
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: 42
    },
    "Home & Garden": {
      image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: 78
    }
  };

  const getCategoryData = (category: Category) => {
    const defaultData = (defaultCategoryData as any)[category.name];
    return {
      image: category.imageUrl || defaultData?.image || "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
      count: category.productCount || defaultData?.count || 0
    };
  };

  if (categories.length === 0) {
    return (
      <div className="grid-categories">
        {/* Show skeleton loading or empty state */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="category-card p-6 text-center cursor-pointer animate-pulse">
            <div className="w-16 h-16 bg-gray-200 rounded-lg mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid-categories">
      {categories.map((category) => {
        const categoryData = getCategoryData(category);
        
        return (
          <Link key={category.id} href={`/products?category=${category.id}`}>
            <div className="category-card card-hover p-6 text-center cursor-pointer">
              <img
                src={categoryData.image}
                alt={`${category.name} category`}
                className="w-16 h-16 mx-auto mb-4 rounded-lg object-cover"
                loading="lazy"
              />
              <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
              <p className="text-sm text-gray-600">
                {categoryData.count} items
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
