import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { EmptyState, Loading } from "./ui";

export default function ProtectedRoute({ children, role }) {
  const { user, profile, loading, reloadProfile, logout } = useAuth();
  const location = useLocation();

  if (loading) return <Loading text="Memeriksa akun..." />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  // Tanpa layar ini, akun yang profilnya gagal dimuat akan menunggu selamanya.
  if (!profile) {
    return (
      <div className="wadah py-16">
        <EmptyState
          title="Profil akunmu belum bisa dimuat"
          text="Coba lagi sebentar. Kalau masih gagal, keluar lalu masuk kembali, atau hubungi admin."
        >
          <button type="button" className="btn btn-utama" onClick={reloadProfile}>
            Coba lagi
          </button>
          <button type="button" className="btn btn-garis" onClick={logout}>
            Keluar
          </button>
        </EmptyState>
      </div>
    );
  }

  if (role && profile.role !== role) {
    return <Navigate to={profile.role === "admin" ? "/admin" : "/user"} replace />;
  }
  return children;
}
