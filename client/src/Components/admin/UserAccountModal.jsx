import React, { useState } from "react";
import Swal from "sweetalert2";
import Joi from "joi";
import { adminProfAccountAPI, studentAccountAPI } from "../../services/api";
import { PillButton } from "./editorial/AdminLayout";
import {
  DialogShell,
  FieldLabel,
  DialogInput,
  FieldError,
  PillChoice,
  Spinner,
} from "./editorial/Dialog";

// ── Trigger button shown on the dashboard ──────────────────────────────────
export const UserAccountButton = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open && <UserAccountModal onClose={() => setOpen(false)} />}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full h-full min-h-[10rem] flex flex-col items-center justify-center gap-2.5 rounded-md border-[1.5px] border-dashed border-ed-line bg-ed-paper text-ed-muted hover:border-ed-ink hover:text-ed-ink transition-colors cursor-pointer"
      >
        <span className="w-10 h-10 rounded-full flex items-center justify-center bg-ed-ink text-ed-bg">
          <i className="fa-solid fa-plus text-base" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold leading-tight text-center">
          Create New
          <br />
          User Account
        </span>
      </button>
    </>
  );
};

const ROLES = ["Admin", "Doctor", "Student"];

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

// ── One labelled text field (defined at module level, not inside render) ───
const Field = ({ id, label, type = "text", placeholder, value, onChange, disabled, error }) => (
  <div>
    <FieldLabel htmlFor={id}>{label}</FieldLabel>
    <DialogInput
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
    />
    <FieldError id={`${id}-error`}>{error}</FieldError>
  </div>
);

// ── Modal ──────────────────────────────────────────────────────────────────
export const UserAccountModal = ({ onClose, onAccountAdded }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "Doctor",
  });

  const update = (e) => {
    const { id, value } = e.target;
    setForm((p) => ({ ...p, [id]: value }));
    setErrors((p) => (p[id] ? { ...p, [id]: undefined } : p));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Collect every field's first message for the inline errors; the Swal
    // still shows the first problem, as before.
    const { error } = schema.validate(form, { abortEarly: false });
    if (error) {
      const next = {};
      error.details.forEach((d) => {
        const key = d.path[0];
        if (!next[key]) next[key] = d.message;
      });
      setErrors(next);
      Swal.fire({
        icon: "warning",
        title: "Validation",
        html: `<p>${error.details[0].message}</p>`,
      });
      return;
    }
    setErrors({});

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
    <DialogShell
      id="dlg-new-account"
      kicker="Accounts"
      title="New account"
      subtitle="Add a new user to the system"
      onClose={onClose}
      busy={loading}
      as="form"
      onSubmit={handleSubmit}
      footer={
        <>
          <PillButton variant="quiet" onClick={onClose} disabled={loading}>
            Cancel
          </PillButton>
          <PillButton variant="solid" type="submit" disabled={loading}>
            {loading ? <Spinner /> : <i className="fa-solid fa-user-plus text-xs" aria-hidden="true" />}
            {loading ? "Creating…" : "Create account"}
          </PillButton>
        </>
      }
    >
      <Field
        id="name"
        label="Full name"
        placeholder="Enter full name"
        value={form.name}
        onChange={update}
        disabled={loading}
        error={errors.name}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
        <Field
          id="username"
          label="Username"
          placeholder="username"
          value={form.username}
          onChange={update}
          disabled={loading}
          error={errors.username}
        />
        <Field
          id="phoneNumber"
          label="Phone"
          placeholder="01XXXXXXXXX"
          value={form.phoneNumber}
          onChange={update}
          disabled={loading}
          error={errors.phoneNumber}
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
        error={errors.email}
      />
      <Field
        id="password"
        label="Password"
        type="password"
        placeholder="Min 6 characters"
        value={form.password}
        onChange={update}
        disabled={loading}
        error={errors.password}
      />
      <fieldset className="border-0 p-0 m-0">
        <legend className="text-xs font-semibold text-ed-muted mb-2">Role</legend>
        <PillChoice
          options={ROLES}
          value={form.role}
          onChange={(role) => {
            setForm((p) => ({ ...p, role }));
            setErrors((p) => (p.role ? { ...p, role: undefined } : p));
          }}
          disabled={loading}
        />
        <FieldError id="role-error">{errors.role}</FieldError>
      </fieldset>
    </DialogShell>
  );
};
