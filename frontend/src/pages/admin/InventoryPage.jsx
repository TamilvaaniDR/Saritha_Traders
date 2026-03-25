import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");

const InventoryPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;

  const loadInventory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/inventory", { params: { page, limit, search: search || undefined } });
      setData(res.data);
    } catch {
      toast.error("Failed to load inventory");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  useEffect(() => {
    const onInv = () => loadInventory();
    socket.on("inventory:updated", onInv);
    socket.on("sale:created", onInv);
    return () => {
      socket.off("inventory:updated", onInv);
      socket.off("sale:created", onInv);
    };
  }, [loadInventory]);

  if (loading && !data) return <LoadingSpinner text="Loading inventory..." />;
  if (!loading && !data) {
    return (
      <div className="space-y-4">
        <EmptyState title="Could not load inventory" subtitle="Check your connection and try again." />
        <button type="button" onClick={() => loadInventory()} className="rounded bg-slate-800 px-4 py-2 text-white dark:bg-slate-700">
          Retry
        </button>
      </div>
    );
  }
  if (!loading && !data?.products?.length && page === 1 && !search) {
    return <EmptyState title="No inventory records" subtitle="Add products or import sales to monitor stock." />;
  }

  const statusClass = {
    low: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-100",
    high: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-100"
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Inventory</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Low stock alerts: {data?.lowStockCount ?? 0}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            className="min-w-[200px] rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-900"
            placeholder="Search product or category"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <button
            type="button"
            onClick={() => loadInventory()}
            className="rounded bg-slate-800 px-3 py-2 text-sm text-white hover:bg-slate-700 dark:bg-slate-700"
          >
            Retry
          </button>
        </div>
      </div>

      <div className="rounded bg-white p-4 shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
        <h3 className="mb-2 font-semibold">Alerts</h3>
        {data?.lowStockItems?.length ? (
          <div className="flex flex-wrap gap-2">
            {data.lowStockItems.map((item) => (
              <span key={item._id} className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700 dark:bg-red-900/40 dark:text-red-200">
                {item.name} ({item.stock})
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">No low stock alerts.</p>
        )}
      </div>

      {loading && data && <p className="text-sm text-slate-500">Refreshing…</p>}

      {!data?.products?.length && !loading ? (
        <EmptyState title="No rows for this page" subtitle="Try another search or page." />
      ) : (
        <div className="overflow-auto rounded bg-white shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="p-2 text-left">Product</th>
                <th className="p-2 text-left">Category</th>
                <th className="p-2 text-left">Stock</th>
                <th className="p-2 text-left">Reorder Level</th>
                <th className="p-2 text-left">Stock Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.products?.map((p) => (
                <tr key={p._id} className={p.stockStatus === "low" ? "bg-red-50 dark:bg-red-950/20" : ""}>
                  <td className="p-2">{p.name}</td>
                  <td className="p-2">{p.category}</td>
                  <td className="p-2">{p.stock}</td>
                  <td className="p-2">{p.reorderLevel}</td>
                  <td className="p-2">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusClass[p.stockStatus] || ""}`}>
                      {p.stockStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(data?.totalPages || 0) > 1 && (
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
            Page {page} / {data.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= (data.totalPages || 1)}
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

export default InventoryPage;
