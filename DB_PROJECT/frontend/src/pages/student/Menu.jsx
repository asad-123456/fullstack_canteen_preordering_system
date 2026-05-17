import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Minus, ShoppingCart, Filter, ArrowRight, Zap, Loader2, Star } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';

function Menu() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { cartItems, updateQuantity, cartCount, cartTotal } = useCart();

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const data = await api.getMenu();
        setMenuItems(data.filter(item => item.available));
      } catch (err) {
        console.error("Failed to fetch menu:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const CATEGORIES = useMemo(() => {
    const cats = new Set(menuItems.map(item => item.category));
    return ['All', ...cats];
  }, [menuItems]);

  // Filter logic
  const filteredMenu = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const popularItems = menuItems.filter(item => item.popular);

  const handleRate = async (itemId, rating) => {
    if (!user) return;
    try {
      await api.submitFeedback(itemId, user.id, rating);
      // Refresh menu to show new average
      const data = await api.getMenu();
      setMenuItems(data.filter(item => item.available));
    } catch (err) {
      console.error("Failed to submit rating:", err);
    }
  };

  const handleQuickOrder = (item) => {
    updateQuantity(item, 1);
    navigate('/student/cart');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="flex-1 w-full max-w-[64rem] mx-auto p-4 md:p-8 space-y-8 relative">
      
      {/* Page Header & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Canteen Menu
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1 font-light">
              Order ahead to skip the queue.
            </p>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <Input 
              placeholder="Search for food..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            <Filter className="h-4 w-4 text-zinc-500 hidden sm:block mr-1" />
            {CATEGORIES.map(category => (
              <Badge 
                key={category}
                variant={activeCategory === category ? 'default' : 'outline'}
                className={`cursor-pointer whitespace-nowrap px-4 py-1.5 transition-colors ${
                  activeCategory === category 
                    ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200' 
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Items - Quick Order Row */}
      {activeCategory === 'All' && !searchQuery && popularItems.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500 fill-orange-500" />
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Most Popular</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
             {popularItems.map(item => (
                <div key={`pop-${item.id}`} className="bg-zinc-900 dark:bg-zinc-50 p-2 pl-4 rounded-2xl flex items-center justify-between group hover:scale-[1.02] transition-transform cursor-pointer shadow-lg" onClick={() => handleQuickOrder(item)}>
                   <div className="flex items-center gap-3">
                      {item.image_url && (
                        <img src={item.image_url} alt={item.name} className="h-12 w-12 rounded-xl object-cover border border-zinc-800 dark:border-zinc-200" />
                      )}
                      <div className="flex flex-col">
                        <span className="text-zinc-50 dark:text-zinc-900 font-bold">{item.name}</span>
                        <span className="text-zinc-400 dark:text-zinc-500 text-xs">Rs. {item.price}</span>
                      </div>
                   </div>
                   <Button size="sm" variant="secondary" className="bg-zinc-800 dark:bg-zinc-200 text-zinc-50 dark:text-zinc-900 border-none group-hover:bg-orange-500 group-hover:text-white transition-colors mr-2">
                      Quick Order
                   </Button>
                </div>
             ))}
          </div>
        </div>
      )}

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenu.map((item) => {
          const quantity = cartItems[item.id]?.quantity || 0;

          return (
            <Card key={item.id} className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col justify-between overflow-hidden group">
              {item.image_url && (
                <div className="h-48 w-full overflow-hidden relative">
                  <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <p className="text-white text-xs font-medium">{item.description}</p>
                  </div>
                </div>
              )}
              <CardHeader className="p-5 pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 border-none font-medium text-xs">
                    {item.category}
                  </Badge>
                  {item.popular && (
                    <span className="text-xs font-semibold text-orange-600 dark:text-orange-500 bg-orange-50 dark:bg-orange-950/30 px-2 py-0.5 rounded-full">
                      Popular
                    </span>
                  )}
                </div>
                <CardTitle className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {item.name}
                </CardTitle>
                <CardDescription className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                  {item.description}
                </CardDescription>

                {/* Rating System */}
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star}
                        size={14}
                        className={`cursor-pointer transition-colors ${
                          star <= (item.rating || 0) 
                            ? 'fill-orange-400 text-orange-400' 
                            : 'text-zinc-300 dark:text-zinc-700'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRate(item.id, star);
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">
                    {item.ratingCount > 0 ? `${item.rating.toFixed(1)} (${item.ratingCount})` : 'No ratings'}
                  </span>
                </div>
              </CardHeader>
              
              <CardFooter className="p-5 pt-0 flex flex-col gap-3 mt-4">
                <div className="flex items-center justify-between w-full">
                  <div className="flex flex-col">
                    <span className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50">
                      Rs. {item.price}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-tighter ${item.stock > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {item.stock > 0 ? `${item.stock} in stock` : 'Out of Stock'}
                    </span>
                  </div>
                  
                  {quantity === 0 ? (
                    <Button 
                      size="sm" 
                      disabled={item.stock === 0}
                      onClick={() => updateQuantity(item, 1)}
                      className="bg-zinc-100 text-zinc-900 hover:bg-zinc-900 hover:text-zinc-50 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-50 dark:hover:text-zinc-900 transition-colors"
                    >
                      <Plus className="h-4 w-4 mr-1" /> Add
                    </Button>
                  ) : (
                    <div className="flex items-center gap-3 bg-zinc-100 dark:bg-zinc-800 rounded-md p-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 rounded shadow-sm"
                        onClick={() => updateQuantity(item, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="font-semibold text-sm w-4 text-center text-zinc-900 dark:text-zinc-50">
                        {quantity}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        disabled={quantity >= item.stock}
                        className="h-7 w-7 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700 rounded shadow-sm"
                        onClick={() => updateQuantity(item, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>

                <Button 
                  variant="outline" 
                  disabled={item.stock === 0}
                  className="w-full gap-2 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-orange-500 hover:text-orange-500 dark:hover:border-orange-400 dark:hover:text-orange-400 transition-all group"
                  onClick={() => handleQuickOrder(item)}
                >
                  <Zap className="h-3.5 w-3.5 group-hover:fill-orange-500 transition-colors" />
                  Quick Order
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {filteredMenu.length === 0 && (
        <div className="text-center py-20">
          <ShoppingCart className="h-12 w-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">No items found</h3>
          <p className="text-zinc-500 dark:text-zinc-400">Try adjusting your search or category filter.</p>
        </div>
      )}

      {/* Floating Checkout Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[40rem] z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 rounded-2xl shadow-2xl p-4 flex items-center justify-between border border-zinc-800 dark:border-zinc-200">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 bg-zinc-800 dark:bg-zinc-200 rounded-full flex items-center justify-center relative">
                <ShoppingCart size={18} />
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center ring-2 ring-zinc-900 dark:ring-zinc-50">
                  {cartCount}
                </span>
              </div>
              <div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Items in Cart</p>
                <p className="font-bold text-lg">Rs. {cartTotal}</p>
              </div>
            </div>
            
            <Link to="/student/cart">
              <Button size="lg" className="rounded-xl bg-white text-zinc-900 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800 px-6 font-bold gap-2">
                Checkout <ArrowRight size={18} />
              </Button>
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}

export default Menu;
