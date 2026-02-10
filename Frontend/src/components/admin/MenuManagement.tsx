import { useState,useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card.tsx';
import { Button } from '../ui/button.tsx';
import { Input } from '../ui/input.tsx';
import { Label } from '../ui/label.tsx';
import { Badge } from '../ui/badge.tsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { getMenu, saveMenu } from '../../lib/menuApi';
import { UtensilsCrossed, Edit, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MenuDay } from '../../types/MenuDay';

export function MenuManagement() {
  const [menu, setMenu] = useState<MenuDay[]>([]);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedDay, setSelectedDay] = useState<MenuDay | null>(null);
  const [menuItems, setMenuItems] = useState<string[]>([]);
  const [rate, setRate] = useState(50);
  const [newItem, setNewItem] = useState('');

   // Load menu from server
  useEffect(() => {
    (async () => {
      try {
        const data = await getMenu();
        setMenu(data);
      } catch  {
        toast.error('Failed to load menu');
      }
    })();
  }, []);

  const openEditDialog = (day: MenuDay) => {
    setSelectedDay(day);
    setMenuItems([...day.items]);
    setRate(day.rate);
    setShowEditDialog(true);
  };

  const handleAddItem = () => {
    if (newItem.trim()) {
      setMenuItems([...menuItems, newItem.trim()]);
      setNewItem('');
    }
  };

  const handleRemoveItem = (index: number) => {
    setMenuItems(menuItems.filter((_, i) => i !== index));
  };

  const handleSaveMenu = async () => {
    if (!selectedDay) return;

    if (menuItems.length === 0) {
      toast.error('Please add at least one menu item');
      return;
    }

    if (rate <= 0) {
      toast.error('Rate must be greater than 0');
      return;
    }

    const updatedMenu = menu.map(m => 
      m.menuId === selectedDay.menuId
        ? { ...m, items: menuItems, rate }
        : m
    );

    setMenu(updatedMenu);
    try {
      await saveMenu({ Id: selectedDay.menuId, Rate: selectedDay.rate, Items: menuItems });
      toast.success('Menu updated successfully');
    } catch {
      toast.error('Failed to save menu');
    }
    setShowEditDialog(false);
    setSelectedDay(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3>Menu Management</h3>
        <p className="text-sm text-gray-600">Configure weekly menu and rates</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Menu Plan</CardTitle>
          <CardDescription>Set daily menu items and rates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {menu.map((day) => (
              <div key={day.menuId} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4>{day.day}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-600">Rs{day.rate}/day</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(day)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {day.items.map((item, idx) => (
                    <Badge key={idx} variant="secondary">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Menu Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Menu - {selectedDay?.day}</DialogTitle>
            <DialogDescription>
              Update menu items and daily rate
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rate">Daily Rate (Rs)</Label>
              <Input
                id="rate"
                type="number"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                min="1"
              />
            </div>

            <div className="space-y-2">
              <Label>Menu Items</Label>
              <div className="flex gap-2">
                <Input
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Enter menu item"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                />
                <Button type="button" onClick={handleAddItem}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {menuItems.length === 0 ? (
                <p className="text-center text-gray-500 py-4">No items added</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {menuItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <UtensilsCrossed className="w-4 h-4 text-gray-400" />
                        <span>{item}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button onClick={handleSaveMenu} className="w-full bg-blue-600 hover:bg-blue-700">
              Save Menu
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
