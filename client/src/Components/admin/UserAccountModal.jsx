import React, { useState } from "react";
import Swal from "sweetalert2";
import Joi from "joi";
import { adminProfAccountAPI, studentAccountAPI } from "../../services/api";

// ── Trigger button shown on the dashboard ──────────────────────────────────
export const UserAccountButton = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && <UserAccountModal onClose={() => setOpen(false)} />}
      <button
        onClick={() => setOpen(true)}
        className="w-full flex flex-col items-center justify-center gap-2.5 rounded-lg t-card border-2 border-dashed border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-all cursor-pointer group h-full min-h-[10rem] bg-white"
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-800 text-white group-hover:bg-gray-600 transition-all text-white">
          <i className="fa-solid fa-plus text-base" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-500 group-hover:text-gray-700 transition-colors leading-tight">
            Create New
          </p>
          <p className="text-sm font-semibold text-gray-500 group-hover:text-gray-700 transition-colors leading-tight">
            User Account
          </p>
        </div>
      </button>
    </>
  );
};

// ── Field Component (moved outside to prevent recreation) ──────────────────
const Field = ({ id, label, type = "text", placeholder, value, onChange, disabled }) => (
  <div>
    <label
      className="block text-xs font-semibold t-text-muted mb-1.5"
      htmlFor={id}
    >
      {label}
    </label>
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="w-full py-2.5 px-3.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
    />
  </div>
);

// ── Modal ──────────────────────────────────────────────────────────────────
export const UserAccountModal = ({ onClose, onAccountAdded }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "Doctor",
  });

  const update = (e) =>
    setForm((p) => ({ ...p, [e.target.id]: e.target.value }));
  const updateRole = (e) => setForm((p) => ({ ...p, role: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const schema = Joi.object({
      name: Joi.string().min(3).max(50).required().messages({
        "string.empty": "Name is required.",
        "string.min": "Name min 3 chars.",
      }),
      username: Joi.string()
        .min(3)
        .max(50)
        .required()
        .messages({ "string.empty": "Username is required." }),
      email: Joi.string()
        .min(5)
        .max(50)
        .email({ tlds: { allow: false } })
        .required()
        .messages({
          "string.empty": "Email is required.",
          "string.email": "Invalid email.",
        }),
      phoneNumber: Joi.string()
        .pattern(/^[0-9]{10,22}$/)
        .required()
        .messages({
          "string.empty": "Phone is required.",
          "string.pattern.base": "Invalid phone.",
        }),
      password: Joi.string().min(6).required().messages({
        "string.empty": "Password is required.",
        "string.min": "Min 6 chars.",
      }),
      role: Joi.string().valid("Admin", "Student", "Doctor").required(),
    });

    const { error } = schema.validate(form, { abortEarly: true });
    if (error) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        html: error.details.map((e) => `<p>${e.message}</p>`).join(""),
      });
      return;
    }

    try {
      setLoading(true);
      const api =
        form.role === "Student" ? studentAccountAPI : adminProfAccountAPI;
      const payload =
        form.role === "Student"
          ? {
              name: form.name,
              username: form.username,
              email: form.email,
              phoneNumber: form.phoneNumber,
              password: form.password,
            }
          : { ...form };
      const res = await api.create(payload);
      if (res.success) {
        onClose();
        if (onAccountAdded) onAccountAdded();
        await Swal.fire({
          icon: "success",
          title: "Account Created!",
          text: `${form.name} added.`,
          showConfirmButton: false,
          timer: 1500,
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "Failed to create account.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-900/40 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-[26rem]  rounded-lg t-card shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h4 className="text-base font-bold ">Create Account</h4>
            <p className="text-xs t-text-muted mt-0.5">
              Add a new user to the system
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg t-card t-icon-btn t-text-muted transition-all cursor-pointer border-none bg-transparent"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <Field 
            id="name" 
            label="Full Name" 
            placeholder="Enter full name"
            value={form.name}
            onChange={update}
            disabled={loading}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field 
              id="username" 
              label="Username" 
              placeholder="username"
              value={form.username}
              onChange={update}
              disabled={loading}
            />
            <Field 
              id="phoneNumber" 
              label="Phone" 
              placeholder="01XXXXXXXXX"
              value={form.phoneNumber}
              onChange={update}
              disabled={loading}
            />
          </div>
          <Field
            id="email"
            label="Email"
            type="email"
            placeholder="user@edugate.com"
            value={form.email}
            onChange={update}
            disabled={loading}
          />
          <Field
            id="password"
            label="Password"
            type="password"
            placeholder="Min 6 characters"
            value={form.password}
            onChange={update}
            disabled={loading}
          />

          <div>
            <label className="block text-xs font-semibold t-text-muted mb-1.5">
              Role
            </label>
            <div className="flex gap-2">
              {["Admin", "Doctor", "Student"].map((r) => (
                <label
                  key={r}
                  className={`flex-1 flex items-center justify-center py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${form.role === r ? "bg-blue-500 border-blue-500 text-white" : "t-muted t-border t-text-muted hover:border-blue-300 hover:text-blue-500"}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={form.role === r}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, role: e.target.value }))
                    }
                    className="hidden"
                  />
                  {r}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold mt-1 transition-all active:scale-[0.98] disabled:opacity-50 text-sm cursor-pointer border-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <i className="fa-solid fa-user-plus text-xs" />
            )}
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
};
