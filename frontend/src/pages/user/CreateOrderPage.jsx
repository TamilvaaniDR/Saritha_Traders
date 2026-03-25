import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/client";

const CreateOrderPage = () => {
  const [form, setForm] = useState({
    product_name: "",
    quantity_sold: 1,
    unit_price: 0,
    category: "",
    region: "",
    vehicle_type: "",
    sale_type: "",
    payment_method: "",
    customer_type: "regular",
    delivery_status: "pending",
    unit_cost: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const quantity = Number(form.quantity_sold || 0);
  const unitPrice = Number(form.unit_price || 0);
  const unitCost = Number(form.unit_cost || 0);
  const totalSales = quantity * unitPrice;
  const profit = totalSales - quantity * unitCost;

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await api.post("/sales", form);
      toast.success("Order created successfully");
      setMessage("Order created successfully.");
      setForm((prev) => ({ ...prev, product_name: "", quantity_sold: 1, unit_price: 0, unit_cost: 0 }));
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create order.";
      toast.error(msg);
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="max-w-2xl bg-white shadow rounded p-4 space-y-3">
      <h2 className="text-xl font-semibold">Create Order</h2>
      {message && <p className="text-sm">{message}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Object.keys(form).map((field) => (
          <input
            key={field}
            className="w-full border rounded p-2"
            name={field}
            value={form[field]}
            onChange={onChange}
            placeholder={field}
            type={["quantity_sold", "unit_price", "unit_cost"].includes(field) ? "number" : "text"}
          />
        ))}
      </div>
      <div className="rounded border bg-slate-50 p-3 text-sm">
        <p className="font-semibold mb-2">Order Preview</p>
        <p>Total Sales: {totalSales.toLocaleString()}</p>
        <p>Profit: {profit.toLocaleString()}</p>
      </div>
      <button className="bg-slate-900 text-white rounded py-2 px-4">{loading ? "Saving..." : "Create"}</button>
    </form>
  );
};

export default CreateOrderPage;
