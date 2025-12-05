import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import heroImage from "@/assets/hero-marketplace.jpg";
import { ArrowRight, TrendingUp, Shield, Zap, Users, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchCategories();
    fetchFeaturedProducts();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order")
      .limit(8);
    if (data) setCategories(data);
  };

  const fetchFeaturedProducts = async () => {
    const { data } = await supabase
      .from("products")
      .select(`
        *,
        vendor:vendors(store_name),
        images:product_images(image_url)
      `)
      .eq("is_featured", true)
      .eq("is_active", true)
      .limit(8);
    if (data) setFeaturedProducts(data);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[600px] overflow-hidden">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${heroImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/60" />
          </div>
          
          <div className="relative container mx-auto px-4 h-full flex items-center">
            <div className="max-w-2xl space-y-6 animate-in fade-in slide-in-from-left duration-1000">
              <Badge variant="secondary" className="mb-2">
                <TrendingUp className="w-4 h-4 mr-1" />
                Africa's #1 Marketplace
              </Badge>
              <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight">
                Discover Amazing{" "}
                <span className="bg-gradient-hero bg-clip-text text-transparent">
                  Products
                </span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Shop from thousands of verified vendors across Africa. Quality products, secure payments, fast delivery.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="shadow-strong">
                    Start Shopping <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/vendor">
                  <Button size="lg" variant="outline">
                    Become a Vendor
                  </Button>
                </Link>
              </div>
              
              {/* Stats */}
              <div className="flex flex-wrap gap-8 pt-8">
                <div>
                  <div className="text-3xl font-bold text-foreground">1M+</div>
                  <div className="text-sm text-muted-foreground">Products</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">50K+</div>
                  <div className="text-sm text-muted-foreground">Vendors</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">5M+</div>
                  <div className="text-sm text-muted-foreground">Happy Customers</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">Secure Payment</h3>
                  <p className="text-sm text-muted-foreground">
                    100% secure transactions with buyer protection
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">Fast Delivery</h3>
                  <p className="text-sm text-muted-foreground">
                    Same-day delivery in major cities
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">Verified Vendors</h3>
                  <p className="text-sm text-muted-foreground">
                    All sellers are verified and trusted
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-soft hover:shadow-medium transition-all duration-300">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">Quality Products</h3>
                  <p className="text-sm text-muted-foreground">
                    Only the best products make it to our marketplace
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="font-display text-4xl font-bold mb-4">Shop by Category</h2>
              <p className="text-lg text-muted-foreground">
                Explore millions of products across popular categories
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Link key={category.id} to={`/products?category=${category.slug}`}>
                  <Card className="group hover:shadow-medium transition-all duration-300 cursor-pointer border-0 overflow-hidden">
                    <div className="aspect-square bg-gradient-card relative">
                      <div className="absolute inset-0 bg-gradient-hero opacity-0 group-hover:opacity-10 transition-opacity" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <h3 className="font-semibold text-lg text-center px-4">
                          {category.name}
                        </h3>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="font-display text-4xl font-bold mb-4">Featured Products</h2>
                <p className="text-lg text-muted-foreground">
                  Hand-picked products from our best vendors
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <Link key={product.id} to={`/products/${product.id}`}>
                    <Card className="group hover:shadow-medium transition-all duration-300 overflow-hidden border-0">
                      <div className="aspect-square bg-muted relative overflow-hidden">
                        {product.images?.[0]?.image_url && (
                          <img 
                            src={product.images[0].image_url} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        {product.compare_at_price && (
                          <Badge className="absolute top-2 right-2 bg-destructive">
                            Sale
                          </Badge>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <div className="text-sm text-muted-foreground mb-1">
                          {product.vendor?.store_name}
                        </div>
                        <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-lg font-bold text-primary">
                              ${product.base_price}
                            </div>
                            {product.compare_at_price && (
                              <div className="text-sm text-muted-foreground line-through">
                                ${product.compare_at_price}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center text-sm">
                            <Star className="w-4 h-4 fill-gold text-gold mr-1" />
                            {product.rating.toFixed(1)}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>

              <div className="text-center mt-8">
                <Link to="/products">
                  <Button size="lg" variant="outline">
                    View All Products <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <Card className="bg-gradient-hero border-0 shadow-strong overflow-hidden">
              <CardContent className="p-12 text-center text-primary-foreground">
                <h2 className="font-display text-4xl font-bold mb-4">
                  Start Selling Today
                </h2>
                <p className="text-xl mb-8 opacity-90">
                  Join thousands of successful vendors on Africa's largest marketplace
                </p>
                <Link to="/vendor">
                  <Button size="lg" variant="secondary">
                    Become a Vendor <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
