import React, { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import HomeLayout from "../layouts/HomeLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import { Loading } from "../components/ui";
import Home from "../pages/Home";
import Shop from "../pages/Shop";
import TemplateDetail from "../pages/products/TemplateDetail";
import NotFound from "../pages/NotFound";

const Login = lazy(() => import("../pages/auth/Login"));
const Signup = lazy(() => import("../pages/auth/Signup"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const UserDashboard = lazy(() => import("../pages/user/UserDashboard"));
const Order = lazy(() => import("../pages/user/Order"));
const AccountSettings = lazy(() => import("../pages/AccountSettings"));
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminOrders = lazy(() => import("../pages/admin/AdminOrders"));
const ManageTemplates = lazy(() => import("../pages/admin/ManageTemplates"));
const ManageUsers = lazy(() => import("../pages/admin/ManageUsers"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

const userPage = (page) => <ProtectedRoute role="user">{page}</ProtectedRoute>;

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loading />}>
      <ScrollToTop />
      <Routes>
        <Route element={<HomeLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/template/:id" element={<TemplateDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/lupa-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/user" element={userPage(<UserDashboard />)} />
          <Route path="/user/order/:id" element={userPage(<Order />)} />
          <Route
            path="/user/profile"
            element={userPage(
              <div className="wadah py-10">
                <AccountSettings />
              </div>,
            )}
          />
          <Route path="/user/orders" element={<Navigate to="/user" replace />} />
          <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="templates" element={<ManageTemplates />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="settings" element={<AccountSettings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
