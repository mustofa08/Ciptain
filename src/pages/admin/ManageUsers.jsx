import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, Trash2 } from "lucide-react";
import { EmptyState, LoadError, Loading, PageHeader } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useFeedback } from "../../hooks/useFeedback";
import { fetchAll, mutate } from "../../lib/db";
import { formatDate } from "../../lib/format";
import { supabase } from "../../lib/supabaseClient";

export default function ManageUsers() {
  const { user: me } = useAuth();
  const { toast, confirm } = useFeedback();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      setUsers(
        await fetchAll(() =>
          supabase
            .from("profiles")
            .select("id, username, email, phone, role, created_at")
            .order("created_at", { ascending: false, nullsFirst: false })
            .order("id"),
        ),
      );
    } catch (err) {
      console.error("Gagal memuat pengguna:", err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();

    const channel = supabase
      .channel("profiles-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        ({ eventType, new: row, old }) => {
          setUsers((prev) => {
            if (eventType === "DELETE") return prev.filter((u) => u.id !== old.id);
            if (prev.some((u) => u.id === row.id)) {
              return prev.map((u) => (u.id === row.id ? { ...u, ...row } : u));
            }
            return eventType === "INSERT" ? [row, ...prev] : prev;
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchUsers]);

  const labelOf = (u) => u.username || u.email || "pengguna ini";

  const handleRoleChange = async (target) => {
    const role = target.role === "admin" ? "user" : "admin";
    const agreed = await confirm({
      title: `Jadikan ${labelOf(target)} ${role === "admin" ? "admin" : "pengguna biasa"}?`,
      text:
        role === "admin"
          ? "Admin bisa mengubah pesanan, template, dan pengguna lain."
          : "Akun ini tidak bisa lagi membuka halaman admin.",
      action: "Ubah peran",
    });
    if (!agreed) return;
    try {
      await mutate(supabase.from("profiles").update({ role }).eq("id", target.id));
      setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, role } : u)));
      toast("Peran diperbarui.");
    } catch (err) {
      console.error("Gagal mengubah peran:", err);
      toast("Peran gagal diubah.", "gagal");
    }
  };

  const handleDelete = async (target) => {
    const agreed = await confirm({
      title: `Hapus profil ${labelOf(target)}?`,
      text: "Profilnya hilang permanen dan orang ini tidak bisa memesan lagi. Akun masuknya masih ada di Supabase, di menu Authentication.",
      action: "Hapus profil",
      danger: true,
    });
    if (!agreed) return;
    try {
      await mutate(supabase.from("profiles").delete().eq("id", target.id));
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      toast("Profil dihapus.");
    } catch (err) {
      console.error("Gagal menghapus pengguna:", err);
      toast("Profil gagal dihapus.", "gagal");
    }
  };

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((u) =>
      [u.username, u.email, u.phone].join(" ").toLowerCase().includes(query),
    );
  }, [search, users]);

  return (
    <>
      <PageHeader title="Pengguna" text="Lihat pengguna dan atur siapa yang menjadi admin.">
        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className="btn btn-garis btn-kecil"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          Muat ulang
        </button>
      </PageHeader>

      <div className="relative mb-6 sm:max-w-md">
        <Search
          size={18}
          aria-hidden="true"
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />
        <input
          type="search"
          aria-label="Cari pengguna"
          placeholder="Nama, email, atau nomor"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="kolom rounded-full pl-11"
        />
      </div>

      {failed ? (
        <LoadError text="Pengguna gagal dimuat" onRetry={fetchUsers} />
      ) : loading && users.length === 0 ? (
        <Loading text="Memuat pengguna..." />
      ) : shown.length === 0 ? (
        <EmptyState title="Tidak ada pengguna yang cocok" />
      ) : (
        <ul className="panel divide-y">
          {shown.map((u) => (
            <li
              key={u.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {u.username || "Tanpa nama"}
                  <span
                    className={`ml-2 rounded-full px-3 py-1 text-xs font-semibold ${
                      u.role === "admin"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {u.role === "admin" ? "Admin" : "Pengguna"}
                  </span>
                </p>
                <p className="mt-1 break-words text-sm text-gray-600">
                  {[u.email, u.phone, `daftar ${formatDate(u.created_at)}`]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              {u.id === me.id ? (
                <span className="text-sm text-gray-600">Akunmu</span>
              ) : (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRoleChange(u)}
                    className="btn btn-garis btn-kecil"
                  >
                    {u.role === "admin" ? "Cabut admin" : "Jadikan admin"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(u)}
                    aria-label={`Hapus profil ${labelOf(u)}`}
                    className="btn-ikon text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
