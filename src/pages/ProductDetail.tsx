import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { Star, Heart, ShoppingCart, Store, Shield } from "lucide-react";
import { toast } from "sonner";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    const { data } = await supabase
      .from("products")
      .select(`
        *,
        vendor:vendors(*),
        images:product_images(image_url, display_order),
        reviews(rating, comment, user:profiles(full_name))
      `)
      .eq("id", id)
      .single();

    if (data) {
      setProduct(data);
      // Sort images by display order
      data.images?.sort((a: any, b: any) => a.display_order - b.display_order);
    }
  };

  const handleAddToCart = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please sign in to add items to cart");
      navigate("/auth");
      return;
    }

    setLoading(true);

    // Get or create cart
    let { data: cart } = await supabase
      .from("cart")
      .select("id")
      .eq("user_id", session.user.id)
      .single();

    if (!cart) {
      const { data: newCart } = await supabase
        .from("cart")
        .insert({ user_id: session.user.id })
        .select("id")
        .single();
      cart = newCart;
    }

    if (cart) {
      const { error } = await supabase
        .from("cart_items")
        .insert({
          cart_id: cart.id,
          product_id: id,
          quantity: quantity
        });

      if (error) {
        toast.error("Failed to add to cart");
      } else {
        toast.success("Added to cart!");
      }
    }

    setLoading(false);
  };

  const handleAddToWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please sign in to add to wishlist");
      navigate("/auth");
      return;
    }

    const { error } = await supabase
      .from("wishlists")
      .insert({
        user_id: session.user.id,
        product_id: id
      });

    if (error) {
      if (error.code === "23505") {
        toast.info("Already in wishlist");
      } else {
        toast.error("Failed to add to wishlist");
      }
    } else {
      toast.success("Added to wishlist!");
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-muted rounded-lg mb-4" />
            <div className="h-8 bg-muted rounded w-3/4 mb-2" />
            <div className="h-4 bg-muted rounded w-1/2" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-4">
              {product.images?.[selectedImage]?.image_url && (
                <img
                  src={product.images[selectedImage].image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === idx ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Vendor */}
            <div className="flex items-center space-x-2">
              <Store className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {product.vendor?.store_name}
              </span>
              {product.vendor?.is_verified && (
                <Badge variant="secondary" className="text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>

            {/* Title */}
            <div>
              <h1 className="font-display text-4xl font-bold mb-2">
                {product.name}
              </h1>
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <Star className="w-5 h-5 fill-gold text-gold mr-1" />
                  <span className="font-semibold">{product.rating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    ({product.review_count} reviews)
                  </span>
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline space-x-3">
              <div className="text-4xl font-bold text-primary">
                ${product.base_price}
              </div>
              {product.compare_at_price && (
                <>
                  <div className="text-2xl text-muted-foreground line-through">
                    ${product.compare_at_price}
                  </div>
                  <Badge variant="destructive">
                    Save {Math.round((1 - product.base_price / product.compare_at_price) * 100)}%
                  </Badge>
                </>
              )}
            </div>

            {/* Stock */}
            <div>
              {product.stock_quantity > 0 ? (
                <Badge variant="secondary" className="bg-accent/20 text-accent">
                  In Stock ({product.stock_quantity} available)
                </Badge>
              ) : (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <div className="flex items-center border border-border rounded-lg">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </Button>
                <span className="px-4 font-semibold">{quantity}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                >
                  +
                </Button>
              </div>
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0 || loading}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleAddToWishlist}
              >
                <Heart className="w-5 h-5" />
              </Button>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="description" className="mt-8">
              <TabsList className="w-full">
                <TabsTrigger value="description" className="flex-1">Description</TabsTrigger>
                <TabsTrigger value="reviews" className="flex-1">Reviews</TabsTrigger>
                <TabsTrigger value="shipping" className="flex-1">Shipping</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-6">
                <div className="prose max-w-none">
                  <p>{product.description || "No description available."}</p>
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6 space-y-4">
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((review: any, idx: number) => (
                    <Card key={idx}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold">{review.user?.full_name}</div>
                          <div className="flex items-center">
                            <Star className="w-4 h-4 fill-gold text-gold mr-1" />
                            {review.rating}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                )}
              </TabsContent>

              <TabsContent value="shipping" className="mt-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Standard Delivery</span>
                    <span className="font-semibold">5-7 business days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Express Delivery</span>
                    <span className="font-semibold">2-3 business days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Same-Day Delivery</span>
                    <span className="font-semibold">Available in major cities</span>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
