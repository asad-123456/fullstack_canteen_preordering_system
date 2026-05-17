import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Filter, 
  MoreVertical,
  CheckCircle2,
  XCircle,
  Loader2
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { api } from '@/lib/api';

const CATEGORIES = ['All', 'Desi', 'Fast Food', 'Snacks', 'Beverages'];

function AdminMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Desi',
    description: '',
    available: true,
    popular: false,
    image_url: ''
  });

  const fetchMenu = async () => {
    try {
      const res = await api.getMenu();
      setMenuItems(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const filteredMenu = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete/deactivate this item?')) {
      try {
        await api.deleteMenuItem(id);
        fetchMenu();
      } catch (err) {
        alert('Failed to delete item');
      }
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsMobileSheetOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      price: '',
      category: 'Desi',
      description: '',
      available: true,
      popular: false
    });
    setIsMobileSheetOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSubmit = {
        ...formData,
        price: parseFloat(formData.price)
      };
      if (editingItem) {
        await api.updateMenuItem(editingItem.id, dataToSubmit);
      } else {
        await api.addMenuItem(dataToSubmit);
      }
      setIsMobileSheetOpen(false);
      fetchMenu();
    } catch (err) {
      alert('Failed to save item');
    }
  };

  const handleUpdateStock = async (itemId, currentStock) => {
    const newStock = prompt('Enter new stock quantity:', currentStock);
    if (newStock === null || isNaN(newStock)) return;
    
    try {
      await api.updateStock(itemId, parseInt(newStock));
      fetchMenu();
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Menu Management
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 font-light">
            Add, update or remove items from the canteen menu.
          </p>
        </div>
        
        <Sheet open={isSheetOpen} onOpenChange={setIsMobileSheetOpen}>
          <SheetTrigger asChild>
            <Button onClick={handleAddNew} className="bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 gap-2 rounded-xl py-6 px-6 font-bold shadow-lg">
              <Plus size={18} /> Add New Item
            </Button>
          </SheetTrigger>
          <SheetContent className="sm:max-w-[440px] bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800">
            <SheetHeader>
              <SheetTitle className="text-2xl font-bold">{editingItem ? 'Edit Item' : 'Add New Item'}</SheetTitle>
              <SheetDescription>
                Fill in the details for the menu item below.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={handleSubmit} className="space-y-6 mt-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Item Name</label>
                <Input 
                  required
                  placeholder="e.g., Zinger Burger"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="py-6 border-zinc-200 dark:border-zinc-800 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Price (Rs.)</label>
                  <Input 
                    required
                    type="number"
                    placeholder="250"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="py-6 border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Category</label>
                  <select 
                    className="flex h-12 w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Description</label>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                  placeholder="Tell students about this dish..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-500 uppercase tracking-wider">Image URL</label>
                <Input 
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  className="py-6 border-zinc-200 dark:border-zinc-800 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-300"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                 <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                      checked={formData.available}
                      onChange={(e) => setFormData({...formData, available: e.target.checked})}
                    />
                    <span className="text-sm font-medium group-hover:text-zinc-900 transition-colors">Available</span>
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                      checked={formData.popular}
                      onChange={(e) => setFormData({...formData, popular: e.target.checked})}
                    />
                    <span className="text-sm font-medium group-hover:text-zinc-900 transition-colors">Popular Item</span>
                 </label>
              </div>

              <SheetFooter className="pt-8 gap-3 sm:flex-col">
                <Button type="submit" className="w-full bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900 py-6 font-bold text-lg">
                  {editingItem ? 'Update Item' : 'Add to Menu'}
                </Button>
                <SheetClose asChild>
                   <Button variant="outline" className="w-full py-6 border-zinc-200 dark:border-zinc-800">Cancel</Button>
                </SheetClose>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Filters & Search */}
      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Search items..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-6 border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            {CATEGORIES.map(category => (
              <Badge 
                key={category}
                variant={activeCategory === category ? 'default' : 'outline'}
                className={`cursor-pointer px-4 py-2 transition-all ${
                  activeCategory === category 
                    ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-900' 
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      {/* Menu Table */}
      <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800">
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Item Info</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest">Category</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-center">Status</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-center">Stock</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-center">Price</th>
                  <th className="p-4 font-bold text-zinc-500 uppercase text-[10px] tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
                {filteredMenu.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-800/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {item.image_url && (
                          <img src={item.image_url} alt={item.name} className="h-10 w-10 rounded-lg object-cover border border-zinc-100 dark:border-zinc-800" />
                        )}
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                            {item.name}
                            {item.popular && (
                              <Badge variant="outline" className="bg-orange-50 text-orange-600 dark:bg-orange-950/20 border-none text-[8px] h-4 font-black uppercase">Popular</Badge>
                            )}
                          </span>
                          <span className="text-xs text-zinc-500 mt-0.5 line-clamp-1 max-w-[200px]">{item.description}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                       <Badge variant="secondary" className="bg-zinc-100 dark:bg-zinc-800 border-none text-zinc-600 dark:text-zinc-400 font-bold uppercase text-[9px] tracking-tighter">
                         {item.category}
                       </Badge>
                    </td>
                    <td className="p-4 text-center">
                       <div className="flex justify-center">
                         {item.available ? (
                           <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] uppercase">
                             <CheckCircle2 size={12} /> Available
                           </div>
                         ) : (
                           <div className="flex items-center gap-1.5 text-red-500 font-bold text-[10px] uppercase">
                             <XCircle size={12} /> Out of Stock
                           </div>
                         )}
                       </div>
                    </td>
                    <td className="p-4 text-center">
                       <div className="flex flex-col items-center gap-1">
                          <span className={`font-bold ${item.stock > 0 ? 'text-zinc-900 dark:text-zinc-100' : 'text-red-500'}`}>
                            {item.stock}
                          </span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 px-2 text-[8px] uppercase font-black text-zinc-500 hover:text-zinc-900"
                            onClick={() => handleUpdateStock(item.id, item.stock)}
                          >
                            Update
                          </Button>
                       </div>
                    </td>
                    <td className="p-4 text-center font-black text-zinc-900 dark:text-zinc-100">
                      Rs. {item.price}
                    </td>
                    <td className="p-4 text-right">
                       <div className="flex justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
                            onClick={() => handleEdit(item)}
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-zinc-400 hover:text-red-600"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminMenu;
