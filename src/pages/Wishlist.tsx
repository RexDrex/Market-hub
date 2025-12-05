import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Trash2 } from "lucide-react";
import { toast } from "sonner";

const Wishlist = () => {
  const navigate = useNavigate();
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    const { data } = await supabase
      .from("wishlists")
      .select(`
        *,
        product:products(
          id,
          name,
          base_price,
          images:product_images(image_url)
        )
      `)
      .eq("user_id", session.user.id);

    if (data) setWishlistItems(data);
  };

  const removeItem = async (id: string) => {
    const { error } = await supabase.from("wishlists").delete().eq("id", id);
    if (error) {
      toast.error("Failed to remove item");
    } else {
      setWishlistItems(items => items.filter(item => item.id !== id));
      toast.success("Removed from wishlist");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="font-display text-3xl font-bold mb-8 flex items-center">
          <Heart className="w-8 h-8 mr-3 fill-primary text-primary" />
          My Wishlist
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistItems.map((item) => (
            <Card key={item.id} className="group hover:shadow-medium transition-all">
              <CardContent className="p-4">
                <Link to={`/products/${item.product.id}`}>
                  <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-3">
                    {item.product.images?.[0]?.image_url && (
                      <img src={item.product.images[0].image_url} alt={item.product.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <h3 className="font-semibold mb-2">{item.product.name}</h3>
                  <p className="text-lg font-bold text-primary">${item.product.base_price}</p>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)} className="w-full mt-2">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Wishlist;
