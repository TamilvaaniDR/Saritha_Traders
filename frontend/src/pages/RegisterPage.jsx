import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { defaultRoute } from "../utils/defaultRoute";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await register(form);
      navigate(defaultRoute(form.role));
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <form onSubmit={onSubmit} className="bg-white shadow rounded p-6 w-full max-w-sm space-y-4">
        <h2 className="text-xl font-semibold">Register</h2>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input className="w-full border p-2 rounded" name="name" placeholder="Name" value={form.name} onChange={onChange} />
        <input className="w-full border p-2 rounded" name="email" placeholder="Email" value={form.email} onChange={onChange} />
        <input
          className="w-full border p-2 rounded"
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={onChange}
        />
        <select className="w-full border p-2 rounded dark:bg-slate-900 dark:border-slate-600" name="role" value={form.role} onChange={onChange}>
          <option value="staff">Staff</option>
          <option value="user">User (legacy)</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select>
        <button className="w-full bg-slate-900 text-white rounded py-2">{loading ? "Loading..." : "Register"}</button>
        <p className="text-sm">
          Already have an account? <Link to="/login" className="text-blue-600">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
