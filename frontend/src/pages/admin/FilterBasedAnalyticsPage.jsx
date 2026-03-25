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

const ANALYTICS_OPTIONS = [
  { id: 'kpis', name: 'KPIs (Total Sales, Profit, Orders)', type: 'kpi' },
  { id: 'salesTrend', name: 'Sales Trend (Daily)', type: 'line' },
  { id: 'ordersTrend', name: 'Orders Count Over Time', type: 'line' },
  { id: 'salesByHour', name: 'Sales by Hour', type: 'bar' },
  { id: 'topCustomers', name: 'Top Customers', type: 'bar' },
  { id: 'categoryWise', name: 'Category Distribution', type: 'pie' },
  { id: 'regionWise', name: 'Sales by Region', type: 'bar' },
  { id: 'vehicleWise', name: 'Vehicle-wise Sales', type: 'bar' },
  { id: 'topProducts', name: 'Top Products', type: 'bar' },
  { id: 'bottomProducts', name: 'Slow Moving Products', type: 'bar' },
  { id: 'profitMarginByCategory', name: 'Profit Margin by Category', type: 'bar' },
  { id: 'paymentWise', name: 'Payment Mode Distribution', type: 'pie' },
  { id: 'inventoryInsights', name: 'Inventory Insights', type: 'insight' },
  { id: 'salesInsights', name: 'Sales Insights (Best/Worst Day)', type: 'insight' },
  { id: 'forecast', name: 'Demand Forecast', type: 'bar' }
];

const FilterBasedAnalyticsPage = () => {
  const [selectedAnalytics, setSelectedAnalytics] = useState('');
  const [showFilters, setShowFilters] = useState(false);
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

  useEffect(() => {
    if (selectedAnalytics) {
      loadAnalytics();
    }
  }, [selectedAnalytics, activeParams]);

  const onChange = (e) => setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const applyFilters = () => {
    loadAnalytics();
  };

  const clearFilters = () => {
    setFilters({
      startDate: "",
      endDate: "",
      product: "",
      region: "",
      vehicle: "",
      payment: ""
    });
  };

  const renderAnalyticsComponent = (option) => {
    if (!data) return <div className="text-center p-8 text-slate-500">Loading data...</div>;

    // Check if data has the required properties for the selected analytics
    const hasData = data && (data.kpis || data.salesTrend || data.ordersTrend || data.categoryWise || data.regionWise || data.vehicleWise || data.productWise || data.paymentWise || data.customerAnalytics || data.salesInsights || data.inventoryInsights || forecast?.length > 0);
    
    if (!hasData) {
      return <div className="text-center p-8 text-slate-500">No data available for the selected filters</div>;
    }

    switch (option.id) {
      case 'kpis':
        return (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <KpiCard title="Total Sales" value={data.kpis?.totalSales} />
            <KpiCard title="Total Profit" value={data.kpis?.totalProfit} />
            <KpiCard title="Total Orders" value={data.kpis?.totalOrders} />
            <KpiCard title="Avg Order Value" value={data.kpis?.avgOrderValue} />
            <KpiCard title="Profit Margin %" value={data.kpis?.profitMargin} suffix="%" />
            <KpiCard title="Repeat customers" value={data.customerAnalytics?.repeatCustomers} />
          </div>
        );

      case 'salesTrend':
        return (
          <ChartCard title="Sales Trend (Daily)">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={data.salesTrend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={numberTick} width={90} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="totalSales" stroke="#2563eb" isAnimationActive animationDuration={600} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'ordersTrend':
        return (
          <ChartCard title="Orders Count Over Time">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={data.ordersTrend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" interval="preserveStartEnd" minTickGap={24} tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={numberTick} width={70} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="totalOrders" stroke="#dc2626" isAnimationActive animationDuration={600} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'salesByHour':
        return (
          <ChartCard title="Sales by Hour">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.salesInsights?.salesByHour || []} margin={{ top: 8, right: 12, left: 10, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" tickFormatter={(h) => `${h}h`} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip labelFormatter={(h) => `${h}:00`} />
                <Bar dataKey="totalSales" fill="#6366f1" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'topCustomers':
        return (
          <ChartCard title="Top Customers">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.customerAnalytics?.topCustomers || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={numberTick} />
                <YAxis type="category" dataKey="name" width={100} tickFormatter={(v) => shortLabel(v, 12)} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#0ea5e9" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'categoryWise':
        return (
          <ChartCard title="Category Distribution">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie data={data.categoryWise || []} dataKey="totalSales" nameKey="_id" outerRadius={120} isAnimationActive animationDuration={500}>
                  {(data.categoryWise || []).map((entry, i) => (
                    <Cell key={entry._id || i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'regionWise':
        return (
          <ChartCard title="Sales by Region">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.regionWise || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#16a34a" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'vehicleWise':
        return (
          <ChartCard title="Vehicle-wise Sales">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.vehicleWise || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#0891b2" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'topProducts':
        return (
          <ChartCard title="Top Products">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.productWise?.top || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={numberTick} />
                <YAxis type="category" dataKey="_id" width={145} tickFormatter={(v) => shortLabel(v, 16)} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#6d28d9" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'bottomProducts':
        return (
          <ChartCard title="Slow Moving Products">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.productWise?.bottom || []} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={numberTick} />
                <YAxis type="category" dataKey="_id" width={145} tickFormatter={(v) => shortLabel(v, 16)} />
                <Tooltip />
                <Bar dataKey="totalSales" fill="#f59e0b" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'profitMarginByCategory':
        return (
          <ChartCard title="Profit Margin by Category">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.profitMarginByCategory || []} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" interval={0} angle={-25} textAnchor="end" height={52} tickFormatter={(v) => shortLabel(v, 12)} />
                <YAxis tickFormatter={numberTick} width={90} />
                <Tooltip />
                <Bar dataKey="profitMargin" fill="#22c55e" isAnimationActive animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'paymentWise':
        return (
          <ChartCard title="Payment Mode Distribution">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie data={data.paymentWise || []} dataKey="totalSales" nameKey="_id" outerRadius={120} isAnimationActive animationDuration={500}>
                  {(data.paymentWise || []).map((entry, i) => (
                    <Cell key={`${entry._id}-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        );

      case 'inventoryInsights':
        return (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Insight label="Turnover rate" value={data.inventoryInsights?.turnoverRate} />
            <Insight label="Avg stock on hand" value={data.inventoryInsights?.averageStockOnHand} />
            <Insight label="Est. days of cover" value={data.inventoryInsights?.estimatedDaysOfCover} />
          </div>
        );

      case 'salesInsights':
        return (
          (data.salesInsights?.bestDay || data.salesInsights?.worstDay) ? (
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
          ) : (
            <div className="text-center p-8 text-slate-500">No sales insights data available</div>
          )
        );

      case 'forecast':
        return (
          forecast && forecast.length > 0 ? (
            <ChartCard title="Demand forecast (next 7 days)">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={forecast} margin={{ top: 8, right: 12, left: 10, bottom: 42 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="product_name" interval={0} angle={-35} textAnchor="end" height={70} tickFormatter={(v) => shortLabel(v, 14)} />
                  <YAxis tickFormatter={numberTick} width={90} />
                  <Tooltip />
                  <Bar dataKey="predicted_demand" fill="#8b5cf6" name="Predicted demand" isAnimationActive animationDuration={500} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          ) : (
            <div className="text-center p-8 text-slate-500">No forecast data available</div>
          )
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Dynamic Analytics</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Select Analytics
          </label>
          <select
            value={selectedAnalytics}
            onChange={(e) => setSelectedAnalytics(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white p-3 dark:border-slate-600 dark:bg-slate-950"
          >
            <option value="">Choose an analytics to view...</option>
            {ANALYTICS_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="w-full rounded bg-slate-600 px-4 py-3 text-sm text-white hover:bg-slate-500"
          >
            {showFilters ? 'Hide Filters' : 'Customize with Filters'}
          </button>
        </div>
      </div>

      {showFilters && (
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
      )}

      {showFilters && (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={applyFilters}
            disabled={loading}
            className="rounded bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
          >
            {loading ? "Applying..." : "Apply Filters"}
          </button>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded bg-slate-600 px-4 py-2 text-sm text-white hover:bg-slate-500"
          >
            Clear Filters
          </button>
        </div>
      )}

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

      {!loading && !error && selectedAnalytics && (
        <div>
          {(() => {
            const option = ANALYTICS_OPTIONS.find(opt => opt.id === selectedAnalytics);
            return option ? renderAnalyticsComponent(option) : <div className="text-center p-8 text-slate-500">Analytics option not found</div>;
          })()}
          {data && (
            <div className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
              Analytics loaded successfully • {Object.keys(activeParams).length > 0 ? `${Object.keys(activeParams).length} filter(s) applied` : 'No filters applied'}
            </div>
          )}
        </div>
      )}

      {!loading && !error && !selectedAnalytics && (
        <div className="rounded bg-white p-8 text-center shadow dark:bg-slate-900 dark:shadow-none dark:ring-1 dark:ring-slate-700">
          <p className="text-slate-500 dark:text-slate-400">
            Select an analytics from the dropdown above to view
          </p>
        </div>
      )}
    </div>
  );
};

export default FilterBasedAnalyticsPage;

