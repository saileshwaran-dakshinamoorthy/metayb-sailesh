import { Outlet, useRoutes } from "react-router-dom";

import Layout from "../layout";
import { allRoutes } from "./all.routes";

const WarperLayout = () => (
  <Layout>
    <Outlet />
  </Layout>
);

const publicRoutes = [
  {
    path: "/",
    element: <WarperLayout />,
    children: allRoutes,
  },
];

const AppRoutes = () => {
  const routes = publicRoutes;
  return useRoutes(routes);
};

export default AppRoutes;
