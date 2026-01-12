import KitchenDashboard from "../page/kitchen";
import MenuPage from "../page/menu";

const menuRoutes = [
  {
    element: <MenuPage />,
    path: "/table/:tableNumber",
  },
  {
    element: <KitchenDashboard />,
    path: "/kitchen",
  },
];

export const allRoutes = [...menuRoutes];
