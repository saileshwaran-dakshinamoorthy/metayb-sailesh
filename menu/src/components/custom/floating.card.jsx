import { Button } from "@/components/ui/button";
import { orderAPI } from "@/services/api";
import { useEffect, useRef, useState } from "react";

const FloatingCart = ({
  cartItems,
  onRemoveItem,
  onAddItem,
  onReduceItem,
  onOrderComplete,
  tableNumber,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null); // null, 'pending', 'accepted', 'preparing', 'ready', 'completed'
  const [feedback, setFeedback] = useState({ rating: 0, comment: "" });
  const [orderNumber, setOrderNumber] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [waiterName, setWaiterName] = useState(null);
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    if (orderId && orderStatus !== "completed") {
      pollingIntervalRef.current = setInterval(async () => {
        try {
          const order = await orderAPI.getOrder(orderId);
          const newStatus = order.status;

          const statusMap = {
            pending: "pending",
            accepted: "accepted",
            preparing: "preparing",
            ready: "ready",
            completed: "completed",
          };

          setOrderStatus(statusMap[newStatus] || newStatus);

          if (order.waiterName) {
            setWaiterName(order.waiterName);
          }

          if (newStatus === "completed") {
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
            }
          }
        } catch (error) {
          console.error("Error fetching order status:", error);
        }
      }, 3000);

      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };
    }
  }, [orderId, orderStatus]);

  // Early return must come AFTER all hooks
  if (cartItems.length === 0 && !orderStatus) return null;

  const totalItems = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  // Veg/Non-Veg Icon Component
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

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;

    try {
      setLoading(true);

      // Prepare order items
      const orderItems = cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        isVeg: item.isVeg,
        price: item.price,
        itemId: item.id,
      }));

      // Create order via API (waiter will be assigned from kitchen dashboard)
      const order = await orderAPI.createOrder({
        items: orderItems,
        tableNumber: tableNumber || "1",
      });

      setOrderNumber(order.orderNumber);
      setOrderId(order.id);
      setOrderStatus(order.status === "pending" ? "pending" : order.status);
      setIsExpanded(true);
    } catch (error) {
      console.error("Error placing order:", error);
      alert(`Failed to place order: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReceived = async () => {
    try {
      if (orderId) {
        await orderAPI.completeOrder(orderId);
        setOrderStatus("completed");
        // Stop polling
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      }
    } catch (error) {
      console.error("Error confirming order received:", error);
      alert(`Failed to confirm order: ${error.message}`);
    }
  };

  const handleSubmitFeedback = async () => {
    if (feedback.rating === 0) {
      alert("Please provide a rating");
      return;
    }

    try {
      if (orderId) {
        await orderAPI.submitFeedback(orderId, {
          rating: feedback.rating,
          comment: feedback.comment || "",
        });
      }

      alert("Thank you for your feedback!");

      // Reset everything
      setOrderStatus(null);
      setFeedback({ rating: 0, comment: "" });
      setOrderNumber(null);
      setOrderId(null);
      setWaiterName(null);
      setIsExpanded(false);

      // Stop polling if still active
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }

      // Clear cart
      if (onOrderComplete) {
        onOrderComplete();
      }
    } catch (error) {
      console.error("Error submitting feedback:", error);
      alert(`Failed to submit feedback: ${error.message}`);
    }
  };

  const getStatusInfo = () => {
    const statuses = {
      pending: {
        icon: "⏳",
        title: "Order Pending",
        message: "Your order has been received and is waiting to be accepted.",
        color: "text-yellow-600 dark:text-yellow-400",
        bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
      },
      accepted: {
        icon: "✓",
        title: "Order Accepted",
        message: "Your order has been accepted and will be prepared soon.",
        color: "text-blue-600 dark:text-blue-400",
        bgColor: "bg-blue-100 dark:bg-blue-900/30",
      },
      preparing: {
        icon: "👨‍🍳",
        title: "Being Prepared",
        message: "Our chef is preparing your delicious meal.",
        color: "text-orange-600 dark:text-orange-400",
        bgColor: "bg-orange-100 dark:bg-orange-900/30",
      },
      ready: {
        icon: "🍽️",
        title: "Order Ready",
        message: "Your food is ready! Please collect your order.",
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-900/30",
      },
      completed: {
        icon: "⭐",
        title: "Enjoy Your Meal!",
        message: "We hope you enjoyed your food. Please share your feedback.",
        color: "text-purple-600 dark:text-purple-400",
        bgColor: "bg-purple-100 dark:bg-purple-900/30",
      },
    };
    return statuses[orderStatus] || statuses.pending;
  };

  // If order is placed, show order tracking
  if (orderStatus) {
    const statusInfo = getStatusInfo();

    return (
      <div
        className={`
          fixed 
          left-3 right-3 sm:left-4 sm:right-4 mx-auto
          w-full max-w-md
          bg-gray-100 dark:bg-gray-800
          text-gray-900 dark:text-white
          rounded-xl sm:rounded-2xl shadow-2xl
          transition-all duration-500 ease-out
          backdrop-blur-sm
          border border-gray-300/50 dark:border-gray-600/30
          z-50
          ${
            isExpanded
              ? "bottom-0 rounded-b-none max-h-[80vh]"
              : "bottom-4 sm:bottom-6"
          }
        `}
      >
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[75vh]">
          {/* Order Number and Table */}
          <div className="text-center mb-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">
              Order Number
            </p>
            <p className="text-xl sm:text-2xl font-bold">#{orderNumber}</p>
            {tableNumber && (
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2">
                Table #{tableNumber}
              </p>
            )}
          </div>

          {/* Status Display */}
          <div
            className={`${statusInfo.bgColor} rounded-xl p-4 sm:p-6 mb-4 text-center`}
          >
            <div className="text-4xl sm:text-5xl mb-3">{statusInfo.icon}</div>
            <h3
              className={`text-lg sm:text-xl font-bold mb-2 ${statusInfo.color}`}
            >
              {statusInfo.title}
            </h3>
            <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
              {statusInfo.message}
            </p>
            {waiterName && orderStatus !== "pending" && (
              <p className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 mt-2 font-medium">
                👤 Your Waiter: {waiterName}
              </p>
            )}
          </div>

          {/* Order Progress Timeline */}
          {orderStatus !== "completed" && (
            <div className="mb-6">
              <div className="flex justify-between items-center relative">
                {/* Progress Line */}
                <div className="absolute top-5 left-0 right-0 h-1 bg-gray-300 dark:bg-gray-600 -z-10">
                  <div
                    className="h-full bg-green-500 transition-all duration-1000"
                    style={{
                      width:
                        orderStatus === "pending"
                          ? "25%"
                          : orderStatus === "accepted"
                          ? "50%"
                          : orderStatus === "preparing"
                          ? "75%"
                          : "100%",
                    }}
                  ></div>
                </div>

                {/* Status Points */}
                {["pending", "accepted", "preparing", "ready"].map(
                  (status, index) => {
                    const statusOrder = [
                      "pending",
                      "accepted",
                      "preparing",
                      "ready",
                    ];
                    const currentIndex = statusOrder.indexOf(orderStatus);
                    const isActive = currentIndex >= index && currentIndex >= 0;

                    return (
                      <div
                        key={status}
                        className="flex flex-col items-center z-10"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-300 ${
                            isActive
                              ? "bg-green-500 text-white scale-110"
                              : "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          {index === 0
                            ? "⏳"
                            : index === 1
                            ? "✓"
                            : index === 2
                            ? "👨‍🍳"
                            : "🍽️"}
                        </div>
                        <p className="text-[10px] sm:text-xs mt-2 text-center max-w-[70px]">
                          {status === "pending"
                            ? "Pending"
                            : status === "accepted"
                            ? "Accepted"
                            : status === "preparing"
                            ? "Preparing"
                            : "Ready"}
                        </p>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Order Items Summary */}
          <div className="mb-4">
            <h4 className="font-bold text-sm sm:text-base mb-2">
              Order Summary
            </h4>
            <div className="space-y-2">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center text-xs sm:text-sm bg-gray-200/50 dark:bg-white/5 rounded-lg p-2"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <FoodTypeIcon isVeg={item.isVeg} />
                    <span className="truncate">{item.name}</span>
                    <span className="text-gray-600 dark:text-gray-400">
                      ×{item.qty}
                    </span>
                  </div>
                  <span className="font-semibold">
                    ₹{(item.price * item.qty).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center text-sm sm:text-base font-bold pt-2 border-t border-gray-300 dark:border-gray-600">
                <span>Total</span>
                <span>₹{totalPrice.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {orderStatus === "ready" && (
            <Button
              onClick={handleConfirmReceived}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3"
            >
              Confirm Order Received
            </Button>
          )}

          {/* Feedback Section */}
          {orderStatus === "completed" && (
            <div className="space-y-4">
              <h4 className="font-bold text-sm sm:text-base">
                Rate Your Experience
              </h4>

              {/* Star Rating */}
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setFeedback({ ...feedback, rating: star })}
                    className="text-3xl sm:text-4xl transition-transform hover:scale-110"
                  >
                    {star <= feedback.rating ? "⭐" : "☆"}
                  </button>
                ))}
              </div>

              {/* Comment Box */}
              <textarea
                value={feedback.comment}
                onChange={(e) =>
                  setFeedback({ ...feedback, comment: e.target.value })
                }
                placeholder="Tell us about your experience..."
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
                rows={4}
              />

              {/* Submit Feedback Button */}
              <Button
                onClick={handleSubmitFeedback}
                disabled={feedback.rating === 0}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-bold py-3"
              >
                Submit Feedback
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Regular cart view (before order is placed)
  return (
    <div
      className={`
        fixed 
        left-3 right-3 sm:left-4 sm:right-4 mx-auto
        w-full max-w-md
        bg-gray-100 dark:bg-gray-800
        text-gray-900 dark:text-white
        rounded-xl sm:rounded-2xl shadow-2xl
        transition-all duration-500 ease-out
        hover:shadow-gray-400/50 dark:hover:shadow-gray-700/50
        backdrop-blur-sm
        border border-gray-300/50 dark:border-gray-600/30
        z-50
        ${isExpanded ? "bottom-0 rounded-b-none" : "bottom-4 sm:bottom-6"}
      `}
      style={{
        maxHeight: isExpanded ? "80vh" : "auto",
      }}
    >
      {/* Collapsed View */}
      <div className="px-3 py-3 sm:px-5 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <div className="bg-gray-200/80 dark:bg-white/20 backdrop-blur-md rounded-lg sm:rounded-xl p-2 sm:p-2.5 min-w-[36px] sm:min-w-[44px] flex items-center justify-center flex-shrink-0">
              <span className="text-base sm:text-xl font-bold">
                {totalItems}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-xs sm:text-base truncate">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </p>
              <p className="text-base sm:text-lg font-bold tracking-tight">
                ₹{totalPrice.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <Button
            onClick={() => setIsExpanded(!isExpanded)}
            className="
              bg-gray-900 dark:bg-white text-white dark:text-gray-900
              font-bold px-3 py-2 sm:px-5 sm:py-2.5 
              rounded-lg sm:rounded-xl
              shadow-lg
              hover:shadow-xl hover:scale-105
              active:scale-95
              transition-all duration-200
              whitespace-nowrap
              flex items-center gap-1.5 sm:gap-2
              text-xs sm:text-base
              flex-shrink-0
              hover:bg-gray-800 dark:hover:bg-gray-100
            "
          >
            <span className="hidden sm:inline">
              {isExpanded ? "Hide" : "View Cart"}
            </span>
            <span className="inline sm:hidden">
              {isExpanded ? "Hide" : "View"}
            </span>
            <svg
              className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-300 ${
                isExpanded ? "rotate-90" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Button>
        </div>
      </div>

      {/* Expanded View */}
      <div
        className={`
          overflow-hidden transition-all duration-500 ease-out
          ${isExpanded ? "max-h-[60vh] opacity-100" : "max-h-0 opacity-0"}
        `}
      >
        <div className="px-3 sm:px-5 pb-4 overflow-y-auto max-h-[50vh]">
          {/* Divider */}
          <div className="border-t border-gray-300 dark:border-white/30 mb-4"></div>

          {/* Cart Items */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm sm:text-base mb-3">Your Order</h3>
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-start gap-3 bg-gray-200/80 dark:bg-white/10 backdrop-blur-sm rounded-lg p-2.5 sm:p-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <FoodTypeIcon isVeg={item.isVeg} />
                    <p className="font-semibold text-xs sm:text-sm truncate">
                      {item.name}
                    </p>
                  </div>
                  <p className="text-[10px] sm:text-xs text-gray-600 dark:text-white/80 line-clamp-1">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <p className="text-xs sm:text-sm font-medium">
                      ₹{item.price} × {item.qty}
                    </p>
                    <p className="text-sm sm:text-base font-bold">
                      ₹{(item.price * item.qty).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Item Controls */}
                <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-1.5 bg-gray-300/50 dark:bg-black/20 rounded-lg p-1">
                    <button
                      onClick={() => onReduceItem && onReduceItem(item.id)}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold min-w-[20px] text-center">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => onAddItem && onAddItem(item)}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-sm font-bold"
                    >
                      +
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => onRemoveItem && onRemoveItem(item.id)}
                    className="text-[10px] sm:text-xs text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 font-medium underline transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Total Section */}
          <div className="mt-4 pt-4 border-t border-gray-300 dark:border-white/30">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm sm:text-base font-semibold">
                Total Amount
              </span>
              <span className="text-xl sm:text-2xl font-bold">
                ₹{totalPrice.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Place Order Button */}
            <Button
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePlaceOrder}
              disabled={loading || cartItems.length === 0}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FloatingCart;
