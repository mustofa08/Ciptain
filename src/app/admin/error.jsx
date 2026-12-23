"use client";
import { useEffect } from "react";
import { LoadError } from "@/components/ui";

export default function AdminError({ error }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="wadah py-16">
      <LoadError text="Halaman gagal dimuat" onRetry={() => window.location.reload()} />
    </div>
  );
}
