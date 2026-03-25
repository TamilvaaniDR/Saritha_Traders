import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Line,
  LineChart,
  CartesianGrid
} from "recharts";
import api from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#ca8a04", "#7c3aed"];
const shortLabel = (value = "", max = 10) => (String(value).length > max ? `${String(value).slice(0, max)}...` : String(value));
const numberTick = (value) => Number(value || 0).toLocaleString();

const ChartCard = ({ title, children }) => (
  <div className="rounded bg-white p-4 shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
    <h3 className="mb-3 font-semibold">{title}</h3>
    {children}
  </div>
);

const KpiCard = ({ title, value, suffix = "" }) => (
  <div className="rounded bg-white p-3 shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
    <p className="text-xs text-slate-500 dark:text-slate-400">{title}</p>
    <p className="mt-1 text-xl font-bold">
      {Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
      {suffix}
    </p>
  </div>
);

const Insight = ({ label, value }) => (
  <div className="rounded bg-white p-3 text-sm shadow dark:bg-slate-900 dark:ring-1 dark:ring-slate-700 dark:shadow-none">
    <p className="text-slate-500 dark:text-slate-400">{label}</p>
    <p className="text-lg font-semibold">{Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
  </div>
);

const FilterBasedAnalyticsPage = () => {
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    product: "",
    region: "",
    vehicle: "",
    payment: ""
  });
  const [data, setData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeParams = useMemo(() => {
    const params = {};
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    if (filters.product) params.product = filters.product;
    if (filters.region) params.region = filters.region;
    if (filters.vehicle) params.vehicle = filters.vehicle;
    if (filters.payment) params.payment = filters.payment;
    return params;
  }, [filters]);

  const loadForecast = async () => {
    try {
      const { data: f } = await api.get("/forecast");
      setForecast(f.forecast || []);
    } catch {
      setForecast([]);
    }
  };

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");
      const { data: res } = await api.get("/analytics", { params: activeParams });
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch analytics");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecast();
  }, []);

  // Debounce so typing in product doesn't spam the API.
  useEffect(() => {
    const t = setTimeout(() => {
      loadAnalytics();
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeParams]);

  const onChange = (e) => setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Filter Based Analytics</h2>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Updates automatically when you enter any filter
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded bg-white p-4 shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700 md:grid-cols-3 xl:grid-cols-6">
        <div>
          <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Start date</label>
          <input
            name="startDate"
            value={filters.startDate}
            onChange={onChange}
            className="w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-950"
            type="date"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">End date</label>
          <input
            name="endDate"
            value={filters.endDate}
            onChange={onChange}
            className="w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-950"
            type="date"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Product name</label>
          <input
            name="product"
            value={filters.product}
            onChange={onChange}
            className="w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-950"
            placeholder="e.g. Diesel"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Region</label>
          <input
            name="region"
            value={filters.region}
            onChange={onChange}
            className="w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-950"
            placeholder="e.g. Trichy"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Vehicle</label>
          <input
            name="vehicle"
            value={filters.vehicle}
            onChange={onChange}
            className="w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-950"
            placeholder="e.g. Truck"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Payment mode</label>
          <input
            name="payment"
            value={filters.payment}
            onChange={onChange}
            className="w-full rounded border border-slate-300 bg-white p-2 dark:border-slate-600 dark:bg-slate-950"
            placeholder="e.g. cash / card"
          />
        </div>
      </div>

      {loading && <LoadingSpinner text="Loading analytics..." />}
      {!loading && error && (
        <div className="space-y-3">
          <EmptyState title={error} subtitle="Please verify your filter values." />
          <button
            type="button"
            onClick={() => loadAnalytics()}
            className="rounded bg-slate-800 px-4 py-2 text-sm text-white dark:bg-slate-700"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <KpiCard title="Total Sales" value={data.kpis?.totalSales} />
            <KpiCard title="Total Profit" value={data.kpis?.totalProfit} />
            <KpiCard title="Total Orders" value={data.kpis?.totalOrders} />
            <KpiCard title="Avg Order Value" value={data.kpis?.avgOrderValue} />
            <KpiCard title="Profit Margin %" value={data.kpis?.profitMargin} suffix="%" />
            <KpiCard title="Repeat customers" value={data.customerAnalytics?.repeatCustomers} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Insight label="Turnover rate" value={data.inventoryInsights?.turnoverRate} />
            <Insight label="Avg stock on hand" value={data.inventoryInsights?.averageStockOnHand} />
            <Insight label="Est. days of cover" value={data.inventoryInsights?.estimatedDaysOfCover} />
          </div>

          {(data.salesInsights?.bestDay || data.salesInsights?.worstDay) && (
            <div className="grid grid-cols-1 gap-2 rounded bg-white p-4 text-sm shadow dark:bg-slate-900 dark:ring-1 dark:ring-slate-700 md:grid-cols-2">
              <p>
                <span className="font-medium">Best day: </span>
                {data.salesInsights.bestDay?.date || "—"} ({numberTick(data.salesInsights.bestDay?.totalSales)})
              </p>
              <p>
                <span className="font-medium">Worst day: </span>
                {data.salesInsights.worstDay?.date || "—"} ({numberTick(data.salesInsights.worstDay?.totalSales)})
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ChartCard title="Sales Trend (Daily)">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={data.salesTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={numberTick} width={90} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="totalSales" stroke="#2563eb" isAnimationActive animationDuration={600} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Orders Count Over Time">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={data.ordersTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={numberTick} width={70} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="totalOrders" stroke="#dc2626" isAnimationActive animationDuration={600} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Sales by Hour">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.salesInsights?.salesByHour || []} margin={{ top: 8, right: 12, left: 10, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" tickFormatter={(h) => `${h}h`} />
                  <YAxis tickFormatter={numberTick} width={90} />
                  <Tooltip labelFormatter={(h) => `${h}:00`} />
                  <Bar dataKey="totalSales" fill="#6366f1" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Top Customers">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data.customerAnalytics?.topCustomers || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={numberTick} />
                  <YAxis type="category" dataKey="name" width={100} tickFormatter={(v) => shortLabel(v, 12)} />
                  <Tooltip />
                  <Bar dataKey="totalSales" fill="#0ea5e9" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Category Distribution">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={data.categoryWise || []} dataKey="totalSales" nameKey="_id" outerRadius={90} isAnimationActive animationDuration={500}>
                    {(data.categoryWise || []).map((entry, i) => (
                      <Cell key={entry._id || i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Sales by Region">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.regionWise || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                  <YAxis tickFormatter={numberTick} width={90} />
                  <Tooltip />
                  <Bar dataKey="totalSales" fill="#16a34a" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Vehicle-wise Sales">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.vehicleWise || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                  <YAxis tickFormatter={numberTick} width={90} />
                  <Tooltip />
                  <Bar dataKey="totalSales" fill="#0891b2" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Top Products">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data.productWise?.top || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={numberTick} />
                  <YAxis type="category" dataKey="_id" width={145} tickFormatter={(v) => shortLabel(v, 16)} />
                  <Tooltip />
                  <Bar dataKey="totalSales" fill="#6d28d9" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Slow Moving Products">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data.productWise?.bottom || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={numberTick} />
                  <YAxis type="category" dataKey="_id" width={145} tickFormatter={(v) => shortLabel(v, 16)} />
                  <Tooltip />
                  <Bar dataKey="totalSales" fill="#f59e0b" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Profit Margin by Category">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.profitMarginByCategory || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                  <YAxis tickFormatter={numberTick} width={90} />
                  <Tooltip />
                  <Bar dataKey="profitMargin" fill="#22c55e" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Payment Mode Distribution">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={data.paymentWise || []} dataKey="totalSales" nameKey="_id" outerRadius={90} isAnimationActive animationDuration={500}>
                    {(data.paymentWise || []).map((entry, i) => (
                      <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <ChartCard title="Demand forecast (next 7 days)">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={forecast} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="product_name" interval={0} angle={-35} textAnchor="end" height={70} tickFormatter={(v) => shortLabel(v, 14)} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="predicted_demand" fill="#8b5cf6" name="Predicted demand" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </>
      )}
    </div>
  );
};

export default FilterBasedAnalyticsPage;

