import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LoadError, Loading, PageHeader, StatTile, StatusBadge } from "../../components/ui";
import { fetchAll } from "../../lib/db";
import { displayPrice, formatDate, formatRupiah, parsePrice } from "../../lib/format";
import { ORDER_STATUS } from "../../lib/orders";
import { supabase } from "../../lib/supabaseClient";

async function countRows(table, filters = {}) {
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  for (const [column, value] of Object.entries(filters)) query = query.eq(column, value);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

async function loadDashboard() {
  const [users, admins, templates, orders, pending, paidOrders, recent] = await Promise.all([
    countRows("profiles", { role: "user" }),
    countRows("profiles", { role: "admin" }),
    countRows("templates"),
    countRows("orders"),
    countRows("orders", { status: ORDER_STATUS.PENDING }),
    fetchAll(() =>
      supabase.from("orders").select("id, price").eq("status", ORDER_STATUS.DONE).order("id"),
    ),
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(10),
  ]);
  if (recent.error) throw recent.error;
  const revenue = paidOrders.reduce((sum, order) => sum + parsePrice(order.price), 0);
  return { users, admins, templates, orders, pending, revenue, recent: recent.data };
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setData(await loadDashboard());
    } catch (err) {
      console.error("Gagal memuat ringkasan:", err);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) return <LoadError text="Ringkasan gagal dimuat" onRetry={load} />;
  if (!data) return <Loading text="Memuat ringkasan..." />;

  return (
    <>
      <PageHeader title="Ringkasan" text="Pesanan, template, dan pengguna Ciptain." />

      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatTile
          label="Pendapatan (selesai)"
          value={formatRupiah(data.revenue)}
          className="col-span-2 from-emerald-700 to-teal-700 lg:col-span-1"
        />
        <StatTile label="Total pesanan" value={data.orders} />
        <StatTile
          label="Menunggu pembayaran"
          value={data.pending}
          className="from-amber-700 to-orange-700"
        />
        <StatTile label="Template" value={data.templates} />
        <StatTile label="Pengguna" value={data.users} />
        <StatTile label="Admin" value={data.admins} />
      </div>

      <section className="panel p-5 md:p-7">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg">Pesanan terbaru</h2>
          <Link to="/admin/orders" className="py-2 font-semibold text-utama hover:underline">
            Lihat semua
          </Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="py-8 text-center text-gray-600">Belum ada pesanan masuk.</p>
        ) : (
          <ul className="divide-y">
            {data.recent.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{order.customer_name}</p>
                  <p className="text-sm text-gray-600">
                    {order.template_name}, {formatDate(order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold tabular-nums">{displayPrice(order.price)}</span>
                  <StatusBadge status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
