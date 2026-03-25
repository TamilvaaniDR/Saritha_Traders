import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    return api.get("/sales/my-orders").then((res) => setOrders(res.data));
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    const onStatus = () => load();
    socket.on("order:status_updated", onStatus);
    return () => socket.off("order:status_updated", onStatus);
  }, [load]);

  if (loading) return <LoadingSpinner text="Loading your orders..." />;
  if (!orders.length) return <EmptyState title="No orders yet" subtitle="Create your first order to start tracking sales." />;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">My Orders</h2>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2 text-left">Order ID</th>
              <th className="p-2 text-left">Product</th>
              <th className="p-2 text-left">Quantity</th>
              <th className="p-2 text-left">Total</th>
              <th className="p-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="p-2">{o.order_id}</td>
                <td className="p-2">{o.product_name}</td>
                <td className="p-2">{o.quantity_sold}</td>
                <td className="p-2">{o.total_sales}</td>
                <td className="p-2 capitalize">{o.status || o.order_status || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyOrdersPage;
