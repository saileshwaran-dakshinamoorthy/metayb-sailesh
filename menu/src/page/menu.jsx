import { Button } from "@/components/ui/button";
import { menuAPI } from "@/services/api";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import FloatingCart from "../components/custom/floating.card";

const MenuPage = () => {
  const { tableNumber } = useParams();
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartItems, setCartItems] = useState([]);

  const currentTableNumber = tableNumber || "1";

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        const data = await menuAPI.getMenu();
        setMenuData(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching menu:", err);
        setError("Failed to load menu. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  const addItem = (item) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeItem = (itemId) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const getItemCount = (itemId) => {
    const item = cartItems.find((i) => i.id === itemId);
    return item ? item.qty : 0;
  };

  const FoodTypeIcon = ({ isVeg }) => {
    return (
      <div
        className={`inline-flex w-3 h-3 border ${
          isVeg ? "border-green-500" : "border-red-500"
        } items-center justify-center flex-shrink-0`}
      >
        <div
          className={`w-1 h-1 rounded-full ${
            isVeg ? "bg-green-400" : "bg-red-400"
          }`}
        />
      </div>
    );
  };

  const removeItemCompletely = (itemId) => {
    setCartItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading menu...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  if (!menuData || !menuData[0]) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">No menu available</p>
        </div>
      </div>
    );
  }

  const menuList = menuData[0];

  return (
    <div className="flex items-center justify-center min-h-screen py-4 sm:py-6">
      <div
        className={`w-full max-w-xl px-3 sm:px-4 md:px-6 ${
          cartItems.length > 0 ? "pb-28 sm:pb-32 md:pb-36" : "pb-4"
        }`}
      >
        {menuList.categories.map((category, categoryKey) => {
          if (!category.items || category.items.length === 0) return null;

          return (
            <div key={categoryKey} className="mb-4 sm:mb-6">
              <h6 className="text-start underline font-['Comic_Sans_MS','Chalkboard_SE','cursive'] mb-2 sm:mb-3 text-base sm:text-lg">
                {category.name.toUpperCase()}
              </h6>
              <div className="space-y-3 sm:space-y-4">
                {category.items.map((foodItem, foodKey) => {
                  if (!foodItem.isAvailable) return null;

                  const itemCount = getItemCount(foodItem.id);
                  const isInCart = itemCount > 0;
                  return (
                    <div
                      key={foodKey}
                      className="flex justify-between items-start gap-2 sm:gap-3"
                    >
                      <div className="flex items-start gap-1.5 sm:gap-2 flex-1 min-w-0">
                        <div className="flex-1 min-w-0">
                          <h6 className="text-start font-normal flex items-center gap-1 sm:gap-1.5 text-sm sm:text-base">
                            <FoodTypeIcon isVeg={foodItem.isVeg} />
                            <span className="truncate">{foodItem.name}</span>
                          </h6>
                          <small className="text-start text-gray-400 font-light block text-xs sm:text-sm line-clamp-2">
                            {foodItem.description}
                          </small>
                          <p className="text-start text-xs sm:text-sm font-medium mt-0.5 sm:mt-1">
                            ₹{foodItem.price}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1.5 sm:gap-2 items-center flex-shrink-0">
                        <Button
                          onClick={() => removeItem(foodItem.id)}
                          size="sm"
                          variant="outline"
                          className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                          disabled={itemCount === 0}
                        >
                          -
                        </Button>
                        <span className="min-w-6 sm:min-w-8 text-center font-medium text-sm sm:text-base">
                          {itemCount}
                        </span>
                        <Button
                          className={
                            isInCart
                              ? "bg-primary text-primary-foreground hover:bg-primary/90 h-7 w-7 sm:h-8 sm:w-8 p-0"
                              : "cursor-pointer h-7 w-7 sm:h-8 sm:w-8 p-0"
                          }
                          onClick={() => addItem(foodItem)}
                          size="sm"
                          variant={isInCart ? "default" : "outline"}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {/* Table Number Display */}
      {currentTableNumber && (
        <div className="fixed top-4 left-4 z-40 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          <p className="text-sm font-semibold">Table #{currentTableNumber}</p>
        </div>
      )}

      <div>
        <FloatingCart
          cartItems={cartItems}
          onAddItem={addItem}
          onReduceItem={removeItem}
          onRemoveItem={removeItemCompletely}
          onOrderComplete={() => setCartItems([])}
          tableNumber={currentTableNumber}
        />
      </div>
    </div>
  );
};

export default MenuPage;
