import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");

const STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

const AdminOrdersPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const limit = 15;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit, search: search || undefined, status: statusFilter || undefined };
      const { data } = await api.get("/sales", { params });
      setItems(data.items || []);
      setTotalPages(data.totalPages || 0);
    } catch {
      toast.error("Failed to load orders");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onRefresh = () => load();
    socket.on("sale:created", onRefresh);
    socket.on("order:status_updated", onRefresh);
    return () => {
      socket.off("sale:created", onRefresh);
      socket.off("order:status_updated", onRefresh);
    };
  }, [load]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/sales/${id}/status`, { status });
      toast.success("Order status updated");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Order management</h2>
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <div className="flex-1">
          <label className="text-xs text-slate-500 dark:text-slate-400">Search</label>
          <input
            className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-900"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Product or order ID"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 dark:text-slate-400">Status</label>
          <select
            className="mt-1 w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-900 md:w-48"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <LoadingSpinner text="Loading orders..." />}
      {!loading && !items.length && <EmptyState title="No orders found" subtitle="Try different filters or create a sale." />}
      {!loading && !!items.length && (
        <div className="overflow-auto rounded bg-white shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="p-2 text-left">Order ID</th>
                <th className="p-2 text-left">Product</th>
                <th className="p-2 text-left">Customer</th>
                <th className="p-2 text-left">Total</th>
                <th className="p-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((o) => (
                <tr key={o._id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="p-2 font-mono text-xs">{o.order_id}</td>
                  <td className="p-2">{o.product_name}</td>
                  <td className="p-2">{o.user_id?.name || o.user_id?.email || "—"}</td>
                  <td className="p-2">{Number(o.total_sales || 0).toLocaleString()}</td>
                  <td className="p-2">
                    <select
                      className="w-full max-w-[160px] rounded border border-slate-300 bg-white p-1 text-xs dark:border-slate-600 dark:bg-slate-950"
                      value={o.status || "Pending"}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            className="rounded bg-slate-800 px-3 py-1 text-white disabled:opacity-40 dark:bg-slate-700"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span className="text-sm">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            className="rounded bg-slate-800 px-3 py-1 text-white disabled:opacity-40 dark:bg-slate-700"
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
