import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { io } from "socket.io-client";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04", "#7c3aed", "#0891b2", "#6d28d9", "#ea580c"];
const shortLabel = (value = "", max = 10) => (String(value).length > max ? `${String(value).slice(0, max)}...` : String(value));
const numberTick = (value) => Number(value || 0).toLocaleString();

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await api.get("/dashboard");
    setData(res.data);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
    socket.on("sale:created", load);
    socket.on("order:status_updated", load);
    return () => {
      socket.off("sale:created", load);
      socket.off("order:status_updated", load);
    };
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;
  if (!data) return <EmptyState title="No dashboard data" subtitle="Start creating sales to see dashboard insights." />;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        <Card title="Total Sales" value={data.kpis.totalSales} />
        <Card title="Total Profit" value={data.kpis.totalProfit} />
        <Card title="Total Orders" value={data.kpis.totalOrders} />
        <Card title="Avg Order Value" value={data.kpis.avgOrderValue} />
        <Card title="Profit Margin %" value={data.kpis.profitMargin} suffix="%" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ChartCard title="Sales Trend">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.salesTrend || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={numberTick} width={90} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line dataKey="totalSales" stroke="#2563eb" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Category-wise Sales">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.categoryWise || []} dataKey="totalSales" nameKey="_id" outerRadius={90}>
                {(data.categoryWise || []).map((entry, i) => (
                  <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Vehicle-wise Sales">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.vehicleWise || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
              <YAxis tickFormatter={numberTick} width={90} />
              <Tooltip />
              <Bar dataKey="totalSales" fill="#0891b2" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Region-wise Sales">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.regionWise || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
              <YAxis tickFormatter={numberTick} width={90} />
              <Tooltip />
              <Bar dataKey="totalSales" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Payment Mode Distribution">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.paymentWise || []} dataKey="totalSales" nameKey="_id" outerRadius={90}>
                {(data.paymentWise || []).map((entry, i) => (
                  <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Profit vs Cost">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={[data.costVsProfit || { totalCost: 0, totalProfit: 0 }]} margin={{ top: 8, right: 12, left: 10, bottom: 12 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={() => "Overview"} />
              <YAxis tickFormatter={numberTick} width={90} />
              <Tooltip />
              <Bar dataKey="totalCost" fill="#f59e0b" />
              <Bar dataKey="totalProfit" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Top 10 Products">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={data.topProducts || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={numberTick} />
              <YAxis type="category" dataKey="_id" width={145} tickFormatter={(v) => shortLabel(v, 16)} />
              <Tooltip />
              <Bar dataKey="totalSales" fill="#6d28d9" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

const Card = ({ title, value, suffix = "" }) => (
  <div className="bg-white rounded shadow p-4">
    <p className="text-slate-500">{title}</p>
    <p className="text-2xl font-bold mt-1">
      {Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
      {suffix}
    </p>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="bg-white rounded shadow p-4">
    <h3 className="mb-3 text-base font-semibold">{title}</h3>
    {children}
  </div>
);

export default AdminDashboard;
