import { useEffect, useState } from "react";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/products");
      
      // Get unique products and use first occurrence for image consistency
      const uniqueProducts = [];
      const seenProducts = new Set();
      
      data.data?.forEach(item => {
        if (!seenProducts.has(item.product_name)) {
          seenProducts.add(item.product_name);
          uniqueProducts.push({
            name: item.product_name,
            price: item.unit_price,
            category: item.category,
            image: getProductImage(item.product_name, item.category)
          });
        }
      });
      
      console.log("Unique products:", uniqueProducts);
      
      // Take first 12 products for display
      setProducts(uniqueProducts.slice(0, 12));
    } catch (err) {
      console.error("Products API error:", err);
      setError(err.response?.data?.message || "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (productName, category) => {
    const name = productName.toLowerCase();
    const cat = category.toLowerCase();
    
    // Product-specific images
    if (name.includes('cardboard')) return 'https://images.unsplash.com/photo-1604187714067-2a1d4a3d9f4d?w=400&h=300&fit=crop';
    if (name.includes('fabric') || name.includes('woven')) return 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=400&h=300&fit=crop';
    if (name.includes('cover') || name.includes('hp')) return 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=300&fit=crop';
    if (name.includes('paper')) return 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop';
    if (name.includes('film') || name.includes('touch')) return 'https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=400&h=300&fit=crop';
    if (name.includes('ink')) return 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop';
    if (name.includes('plastic')) return 'https://images.unsplash.com/photo-1532938912079-1b3a24d69e23?w=400&h=300&fit=crop';
    
    // Category-based fallback images
    if (cat.includes('box')) return 'https://images.unsplash.com/photo-1569392248692-3824c2b5d9e4?w=400&h=300&fit=crop';
    if (cat.includes('fabric')) return 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=400&h=300&fit=crop';
    if (cat.includes('paper')) return 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop';
    if (cat.includes('plastic')) return 'https://images.unsplash.com/photo-1532938912079-1b3a24d69e23?w=400&h=300&fit=crop';
    if (cat.includes('cover')) return 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=300&fit=crop';
    
    // Default product image
    return 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop';
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Products</h2>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          Showing {products.length} products
        </div>
      </div>

      {loading && <LoadingSpinner text="Loading products..." />}
      
      {!loading && error && (
        <div className="space-y-3">
          <EmptyState title={error} subtitle="Please try again later." />
          <button
            type="button"
            onClick={loadProducts}
            className="rounded bg-slate-800 px-4 py-2 text-sm text-white dark:bg-slate-700"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl bg-white shadow-lg transition-all duration-300 hover:shadow-2xl hover:scale-105 dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700"
            >
              {/* Product Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=300&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                {/* Category Badge */}
                <div className="absolute top-3 left-3 rounded-full bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
                  {product.category}
                </div>
              </div>

              {/* Product Details */}
              <div className="p-4">
                <h3 className="mb-2 truncate font-semibold text-slate-900 dark:text-white">
                  {product.name}
                </h3>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Price</p>
                    <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                      ${Number(product.price || 0).toFixed(2)}
                    </p>
                  </div>
                  
                  <button className="rounded-lg bg-slate-100 p-2 text-slate-600 transition-colors duration-200 hover:bg-emerald-100 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-emerald-900 dark:hover:text-emerald-400">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.403 2.31L7 13z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Hover Effect Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="text-center text-white">
                  <svg className="mx-auto mb-2 h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <p className="text-sm font-medium">View Details</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <EmptyState 
          title="No products found" 
          subtitle="Check back later for new products." 
        />
      )}
    </div>
  );
};

export default ProductsPage;
