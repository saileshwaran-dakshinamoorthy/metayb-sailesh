import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";
import { orderAPI } from "@/services/api";

const KitchenDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [waiterModal, setWaiterModal] = useState({ isOpen: false, orderId: null, waiterName: "" });
  const previousOrdersCountRef = useRef(0);
  const [audio] = useState(
    new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVqzn77BdGAg+ltryxnMpBSp+zPLaizsIGGS57OihUBELTKXh8bllHAU2jdXzyn0vBSd6y/LajDwJFmm+7eSaSwwOUqvp7q5aFgo7k9jxxXIpBSyAzfPXiDcIF2e+7OShTxEKSaLg8bllHAU1jdXzyH0vBSh7y/LajDwJFmq/7eSaTAwOUqzq7q5aFgo7lNjxxXIqBSp/zfPWiDcIF2e+7OShTxEKSaLg8bllHAU1jdXzyH0vBSh7y/LajDwJFmq/7eSaTAwOUqzq7q5aFgo7lNjxxXIqBSp/zfPWiDcIF2e+7OShTxEKSaLg8bllHAU1jdXzyH0vBSh7y/LajDwJFmq/7eSaTAwOUqzq7q5aFgo7lNjxxXIqBSp/zfPWiDcIF2e+7OShTxEKSaLg8bllHAU1jdXzyH0vBSh7y/LajDwJFmq/7eSaTAwOUqzq7q5aFgo7lNjxxXIqBQ=="
    )
  );

  // Veg/Non-Veg Icon Component
  const FoodTypeIcon = ({ isVeg }) => {
    return (
      <div
        className={`inline-flex w-4 h-4 border-2 ${
          isVeg ? "border-green-500" : "border-red-500"
        } items-center justify-center flex-shrink-0`}
      >
        <div
          className={`w-2 h-2 rounded-full ${
            isVeg ? "bg-green-500" : "bg-red-500"
          }`}
        />
      </div>
    );
  };

  // Fetch orders from API
  const fetchOrders = async () => {
    try {
      const fetchedOrders = await orderAPI.getOrders();
      
      // Filter out completed orders for active orders
      const activeOrders = fetchedOrders.filter(
        (order) => order.status !== "completed"
      );

      // Transform orders to match expected format
      const transformedOrders = activeOrders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        timestamp: order.timestamp || order.createdAt,
        items: order.items,
        totalPrice: order.totalPrice,
      }));

      setOrders(transformedOrders);
      setError(null);

      // Check for new orders and show notification
      const currentPendingCount = transformedOrders.filter(
        (o) => o.status === "pending"
      ).length;
      
      if (currentPendingCount > previousOrdersCountRef.current) {
        const newPendingOrders = transformedOrders.filter(
          (o) => o.status === "pending"
        );
        if (newPendingOrders.length > 0) {
          const latestOrder = newPendingOrders[0];
          showNotification(latestOrder);
          playNotificationSound();
        }
      }

      previousOrdersCountRef.current = currentPendingCount;
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // Fetch recent orders (including completed)
  const fetchRecentOrders = async () => {
    try {
      const allOrders = await orderAPI.getOrders();
      
      // Get recent orders (last 20, sorted by most recent)
      const recent = allOrders
        .map((order) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          timestamp: order.timestamp || order.createdAt,
          items: order.items,
          totalPrice: order.totalPrice,
          tableNumber: order.tableNumber,
          waiterName: order.waiterName,
          waiterId: order.waiterId,
        }))
        .sort((a, b) => {
          const dateA = new Date(a.timestamp);
          const dateB = new Date(b.timestamp);
          return dateB - dateA; // Most recent first
        })
        .slice(0, 20); // Get last 20 orders

      setRecentOrders(recent);
    } catch (err) {
      console.error("Error fetching recent orders:", err);
    }
  };

  // Initial fetch and polling setup
  useEffect(() => {
    fetchOrders();
    fetchRecentOrders();

    // Poll for new orders every 3 seconds
    const interval = setInterval(() => {
      fetchOrders();
      fetchRecentOrders();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const showNotification = (order) => {
    setNotification({
      orderNumber: order.orderNumber,
      itemCount: order.items.reduce((sum, item) => sum + item.qty, 0),
    });

    // Hide notification after 5 seconds
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const playNotificationSound = () => {
    audio.play().catch((e) => console.log("Audio play failed:", e));
  };

  const handleAcceptOrder = (orderId) => {
    // Open waiter modal instead of directly accepting
    setWaiterModal({ isOpen: true, orderId, waiterName: "" });
  };

  const handleSubmitWaiter = async () => {
    if (!waiterModal.waiterName.trim()) {
      alert("Please enter waiter name");
      return;
    }

    try {
      await orderAPI.acceptOrder(waiterModal.orderId, {
        waiterName: waiterModal.waiterName.trim(),
      });
      await fetchOrders(); // Refresh orders
      await fetchRecentOrders(); // Refresh recent orders
      setWaiterModal({ isOpen: false, orderId: null, waiterName: "" });
      setSelectedOrder(null);
    } catch (error) {
      console.error("Error accepting order:", error);
      alert(`Failed to accept order: ${error.message}`);
    }
  };

  const handleStartPreparing = async (orderId) => {
    try {
      await orderAPI.startPreparing(orderId);
      await fetchOrders(); // Refresh orders
    } catch (error) {
      console.error("Error starting to prepare order:", error);
      alert(`Failed to start preparing order: ${error.message}`);
    }
  };

  const handleMarkReady = async (orderId) => {
    try {
      await orderAPI.markReady(orderId);
      await fetchOrders(); // Refresh orders
    } catch (error) {
      console.error("Error marking order as ready:", error);
      alert(`Failed to mark order as ready: ${error.message}`);
    }
  };

  const handleCompleteOrder = async (orderId) => {
    try {
      await orderAPI.completeOrder(orderId);
      await fetchOrders(); // Refresh orders (will remove completed orders)
      await fetchRecentOrders(); // Refresh recent orders list
    } catch (error) {
      console.error("Error completing order:", error);
      alert(`Failed to complete order: ${error.message}`);
    }
  };

  const getOrdersByStatus = (status) => {
    return orders.filter((order) => order.status === status);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending:
        "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700",
      accepted:
        "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700",
      preparing:
        "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-700",
      ready:
        "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-300 dark:border-green-700",
    };
    return colors[status] || colors.pending;
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getTimeSince = (timestamp) => {
    if (!timestamp) return "Just now";
    const now = new Date();
    const orderTime = new Date(timestamp);
    if (isNaN(orderTime.getTime())) return "Just now";
    
    const diffMinutes = Math.floor((now - orderTime) / 60000);

    if (diffMinutes < 1) return "Just now";
    if (diffMinutes === 1) return "1 min ago";
    return `${diffMinutes} mins ago`;
  };

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Kitchen Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Manage incoming orders
              </p>
              {error && (
                <p className="text-xs text-red-500 mt-2">{error}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Active Orders
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {orders.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl">
                👨‍🍳
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 animate-[slideDown_0.3s_ease-out]">
          <div className="bg-red-500 text-white rounded-lg shadow-2xl p-4 min-w-[280px] border-2 border-red-600">
            <div className="flex items-start gap-3">
              <div className="text-3xl">🔔</div>
              <div className="flex-1">
                <p className="font-bold text-lg">New Order!</p>
                <p className="text-sm">Order #{notification.orderNumber}</p>
                <p className="text-xs opacity-90 mt-1">
                  {notification.itemCount} item(s)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Columns */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pending Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">
                Pending
              </h2>
              <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {getOrdersByStatus("pending").length}
              </span>
            </div>
            <div className="space-y-3">
              {getOrdersByStatus("pending").map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAccept={() => handleAcceptOrder(order.id)}
                  onClick={() => setSelectedOrder(order)}
                  formatTime={formatTime}
                  getTimeSince={getTimeSince}
                  getStatusColor={getStatusColor}
                />
              ))}
              {getOrdersByStatus("pending").length === 0 && (
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
                  No pending orders
                </p>
              )}
            </div>
          </div>

          {/* Accepted Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">
                Accepted
              </h2>
              <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {getOrdersByStatus("accepted").length}
              </span>
            </div>
            <div className="space-y-3">
              {getOrdersByStatus("accepted").map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onStartPreparing={() => handleStartPreparing(order.id)}
                  onClick={() => setSelectedOrder(order)}
                  formatTime={formatTime}
                  getTimeSince={getTimeSince}
                  getStatusColor={getStatusColor}
                />
              ))}
              {getOrdersByStatus("accepted").length === 0 && (
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
                  No accepted orders
                </p>
              )}
            </div>
          </div>

          {/* Preparing Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">
                Preparing
              </h2>
              <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {getOrdersByStatus("preparing").length}
              </span>
            </div>
            <div className="space-y-3">
              {getOrdersByStatus("preparing").map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onMarkReady={() => handleMarkReady(order.id)}
                  onClick={() => setSelectedOrder(order)}
                  formatTime={formatTime}
                  getTimeSince={getTimeSince}
                  getStatusColor={getStatusColor}
                />
              ))}
              {getOrdersByStatus("preparing").length === 0 && (
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
                  No orders preparing
                </p>
              )}
            </div>
          </div>

          {/* Ready Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">
                Ready
              </h2>
              <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {getOrdersByStatus("ready").length}
              </span>
            </div>
            <div className="space-y-3">
              {getOrdersByStatus("ready").map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onComplete={() => handleCompleteOrder(order.id)}
                  onClick={() => setSelectedOrder(order)}
                  formatTime={formatTime}
                  getTimeSince={getTimeSince}
                  getStatusColor={getStatusColor}
                />
              ))}
              {getOrdersByStatus("ready").length === 0 && (
                <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
                  No ready orders
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="max-w-7xl mx-auto mt-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Recent Orders
            </h2>
            <span className="bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {recentOrders.length}
            </span>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {recentOrders.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
                No recent orders
              </p>
            ) : (
              recentOrders.map((order) => (
                <RecentOrderItem
                  key={order.id}
                  order={order}
                  onClick={() => setSelectedOrder(order)}
                  formatTime={formatTime}
                  getTimeSince={getTimeSince}
                  FoodTypeIcon={FoodTypeIcon}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Waiter Assignment Modal */}
      {waiterModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Assign Waiter
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Waiter Name
                </label>
                <input
                  type="text"
                  value={waiterModal.waiterName}
                  onChange={(e) =>
                    setWaiterModal({ ...waiterModal, waiterName: e.target.value })
                  }
                  placeholder="Enter waiter name"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSubmitWaiter();
                    } else if (e.key === "Escape") {
                      setWaiterModal({ isOpen: false, orderId: null, waiterName: "" });
                    }
                  }}
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  onClick={() =>
                    setWaiterModal({ isOpen: false, orderId: null, waiterName: "" })
                  }
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitWaiter}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Accept Order
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          FoodTypeIcon={FoodTypeIcon}
        />
      )}
    </div>
  );
};

// Order Card Component
const OrderCard = ({
  order,
  onAccept,
  onStartPreparing,
  onMarkReady,
  onComplete,
  onClick,
  formatTime,
  getTimeSince,
  getStatusColor,
}) => {
  const totalItems = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div
      onClick={onClick}
      className={`${getStatusColor(
        order.status
      )} border-2 rounded-lg p-3 cursor-pointer hover:shadow-lg transition-all`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm">#{order.orderNumber}</span>
          {order.tableNumber && (
            <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded">
              Table {order.tableNumber}
            </span>
          )}
        </div>
        <span className="text-xs">{formatTime(order.timestamp || order.createdAt)}</span>
      </div>

      <div className="text-xs mb-2 opacity-75">
        {totalItems} item(s) • ₹{order.totalPrice}
      </div>

      {order.waiterName && (
        <div className="text-xs mb-2 font-medium text-purple-600 dark:text-purple-400">
          👤 Waiter: {order.waiterName}
        </div>
      )}

      <div className="text-xs font-medium mb-3">
        {getTimeSince(order.timestamp || order.createdAt)}
      </div>

      {order.status === "pending" && onAccept && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onAccept();
          }}
          className="w-full bg-green-600 hover:bg-green-700 text-white text-xs py-2"
        >
          Accept Order
        </Button>
      )}

      {order.status === "accepted" && onStartPreparing && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onStartPreparing();
          }}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white text-xs py-2"
        >
          Start Preparing
        </Button>
      )}

      {order.status === "preparing" && onMarkReady && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onMarkReady();
          }}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-2"
        >
          Mark as Ready
        </Button>
      )}

      {order.status === "ready" && onComplete && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className="w-full bg-gray-600 hover:bg-gray-700 text-white text-xs py-2"
        >
          Order Picked Up
        </Button>
      )}
    </div>
  );
};

// Recent Order Item Component
const RecentOrderItem = ({
  order,
  onClick,
  formatTime,
  getTimeSince,
  FoodTypeIcon,
}) => {
  const totalItems = order.items.reduce((sum, item) => sum + item.qty, 0);

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      accepted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      preparing: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
      ready: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      completed: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    };
    return badges[status] || badges.pending;
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "Pending",
      accepted: "Accepted",
      preparing: "Preparing",
      ready: "Ready",
      completed: "Completed",
    };
    return labels[status] || status;
  };

  return (
    <div
      onClick={onClick}
      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors border border-gray-200 dark:border-gray-600"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
              #{order.orderNumber.toString().slice(-3)}
            </span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-semibold text-sm text-gray-900 dark:text-white">
              Order #{order.orderNumber}
            </span>
            {order.tableNumber && (
              <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded">
                Table {order.tableNumber}
              </span>
            )}
            {order.waiterName && (
              <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded">
                👤 {order.waiterName}
              </span>
            )}
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusBadge(
                order.status
              )}`}
            >
              {getStatusLabel(order.status)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <span>{totalItems} item(s)</span>
            <span>•</span>
            <span>₹{order.totalPrice}</span>
            <span>•</span>
            <span>{getTimeSince(order.timestamp || order.createdAt)}</span>
          </div>
        </div>
      </div>
      <div className="flex-shrink-0 ml-4">
        <div className="text-right">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {formatTime(order.timestamp || order.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
};

// Order Detail Modal Component
const OrderDetailModal = ({ order, onClose, FoodTypeIcon }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Order #{order.orderNumber}
              </h3>
              {order.tableNumber && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Table #{order.tableNumber}
                </p>
              )}
              {order.waiterName && (
                <p className="text-sm text-purple-600 dark:text-purple-400 mt-1 font-medium">
                  👤 Waiter: {order.waiterName}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
              >
                <FoodTypeIcon isVeg={item.isVeg} />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {item.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Quantity: {item.qty}
                  </p>
                </div>
                <p className="font-bold text-gray-900 dark:text-white">
                  ₹{item.price * item.qty}
                </p>
              </div>
            ))}

            <div className="border-t border-gray-300 dark:border-gray-600 pt-4">
              <div className="flex justify-between items-center text-lg font-bold text-gray-900 dark:text-white">
                <span>Total</span>
                <span>₹{order.totalPrice}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KitchenDashboard;
