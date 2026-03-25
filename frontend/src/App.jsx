import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import FilterBasedAnalyticsPage from "./pages/admin/FilterBasedAnalyticsPage";
import InventoryPage from "./pages/admin/InventoryPage";
import CreateOrderPage from "./pages/user/CreateOrderPage";
import MyOrdersPage from "./pages/user/MyOrdersPage";
import ProductsPage from "./pages/user/ProductsPage";
import { useAuth } from "./context/AuthContext";
import { defaultRoute, STAFF_ROLES } from "./utils/defaultRoute";

const App = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          user ? <Navigate to={defaultRoute(user.role)} replace /> : <Navigate to="/login" replace />
        }
      />
      <Route
        element={
          <ProtectedRoute roles={["admin", "manager", ...STAFF_ROLES]}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute roles={["admin", "manager"]}>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/filter-analytics"
          element={
            <ProtectedRoute roles={["admin", "manager"]}>
              <FilterBasedAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/inventory"
          element={
            <ProtectedRoute roles={["admin", "manager"]}>
              <InventoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/create-order"
          element={
            <ProtectedRoute roles={STAFF_ROLES}>
              <CreateOrderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/my-orders"
          element={
            <ProtectedRoute roles={STAFF_ROLES}>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/products"
          element={
            <ProtectedRoute roles={STAFF_ROLES}>
              <ProductsPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
};

export default App;
