"use client";
import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { deleteUser, setUserRole } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import { EmptyState, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { callAction } from "@/lib/panggil";

export default function DaftarPengguna({ myId, users }) {
  const { toast, confirm } = useFeedback();
  const [search, setSearch] = useState("");

  const save = async (done, action, ...args) => {
    const { error } = await callAction(action, ...args);
    toast(error || done, error ? "gagal" : "sukses");
  };

  const handleRoleChange = async (target) => {
    const role = target.role === "admin" ? "user" : "admin";
    const agreed = await confirm({
      title: `Jadikan ${target.name} ${role === "admin" ? "admin" : "pengguna biasa"}?`,
      text:
        role === "admin"
          ? "Admin bisa mengubah pesanan, template, dan pengguna lain."
          : "Akun ini tidak bisa lagi membuka halaman admin.",
      action: "Ubah peran",
    });
    if (agreed) save("Peran diperbarui.", setUserRole, target.id, role);
  };

  const handleDelete = async (target) => {
    const agreed = await confirm({
      title: `Hapus akun ${target.name}?`,
      text: "Orang ini tidak bisa masuk lagi dengan akun itu. Undangan dan daftar tamunya ikut terhapus permanen. Riwayat pesanannya tetap tersimpan.",
      action: "Hapus akun",
      danger: true,
    });
    if (agreed) save("Akun dihapus.", deleteUser, target.id);
  };

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((u) => [u.name, u.email, u.phone].join(" ").toLowerCase().includes(query));
  }, [search, users]);

  return (
    <>
      <PageHeader title="Pengguna" text="Lihat pengguna dan atur siapa yang menjadi admin." />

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

      {shown.length === 0 ? (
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
                  {u.name}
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
                  {[u.email, u.phone, `daftar ${formatDate(u.createdAt)}`]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              {u.id === myId ? (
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
                    aria-label={`Hapus akun ${u.name}`}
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
