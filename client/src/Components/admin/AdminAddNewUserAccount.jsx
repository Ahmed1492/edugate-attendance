import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Joi from "joi";
import { adminProfAccountAPI, studentAccountAPI } from "../../services/api";

export const AdminAddNewUserAccount = ({ setIsAddNewUserAccountMode, onAccountAdded }) => {
  const [allRoles, setAllRoles] = useState(["Admin", "Doctor", "Student"]);
  const [loading, setLoading] = useState(false);
  const [newUserAccount, setNewUserAccount] = useState({
    name: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "Doctor",
  });

  const getUserData = (e) => {
    const { id, value } = e.target;
    setNewUserAccount(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const getUserRole = (e) => {
    const { value } = e.target;
    setNewUserAccount(prev => ({
      ...prev,
      role: value
    }));
  };

  const addNewUserAccountToSystem = async () => {
    try {
      setLoading(true);

      let response;
      if (newUserAccount.role === "Student") {
        response = await studentAccountAPI.create({
          name: newUserAccount.name,
          username: newUserAccount.username,
          email: newUserAccount.email,
          phoneNumber: newUserAccount.phoneNumber,
          password: newUserAccount.password,
        });
      } else {
        response = await adminProfAccountAPI.create({
          name: newUserAccount.name,
          username: newUserAccount.username,
          email: newUserAccount.email,
          phoneNumber: newUserAccount.phoneNumber,
          password: newUserAccount.password,
          role: newUserAccount.role,
        });
      }

      if (response.success) {
        setIsAddNewUserAccountMode(false);
        if (onAccountAdded) {
          onAccountAdded();
        }

        await Swal.fire({
          icon: "success",
          title: "Account Created!",
          text: `${newUserAccount.name} has been added successfully.`,
          showConfirmButton: false,
          timer: 1500,
        });
      }
    } catch (error) {
      console.error("Error creating account:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to create account. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const schema = Joi.object({
      name: Joi.string().min(3).max(50).required().messages({
        "string.empty": "User Name is required.",
        "string.min": "User Name should have a minimum length of 3.",
      }),
      username: Joi.string().min(3).max(50).required().messages({
        "string.empty": "Username is required.",
        "string.min": "Username should have a minimum length of 3.",
      }),
      email: Joi.string()
        .min(5)
        .max(50)
        .email({ tlds: { allow: false } })
        .required()
        .messages({
          "string.empty": "Email is required.",
          "string.email": "Email must be a valid email address.",
        }),
      phoneNumber: Joi.string()
        .pattern(/^[0-9]{10,22}$/)
        .required()
        .messages({
          "string.empty": "Phone number is required.",
          "string.pattern.base": "Not a valid phone number.",
        }),
      password: Joi.string().min(6).required().messages({
        "string.empty": "Password is required.",
        "string.min": "Password must be at least 6 characters long.",
      }),
      role: Joi.string()
        .valid("Admin", "Student", "Doctor")
        .required()
        .messages({
          "any.only": "Not a valid role.",
          "string.empty": "Role is required.",
        }),
    });

    const resultOfValidation = schema.validate(newUserAccount, {
      abortEarly: true,
    });

    if (resultOfValidation.error) {
      Swal.fire({
        icon: "warning",
        title: "Oops...",
        html: resultOfValidation.error.details
          .map((error) => `<p>${error.message}</p>`)
          .join(""),
      });
    } else {
      addNewUserAccountToSystem();
    }
  };

  useEffect(() => {
    setAllRoles(["Admin", "Doctor", "Student"]);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-[4px] flex justify-center items-center">
      <div className="w-[28rem] bg-glass-modal backdrop-blur-[16px] border border-white/10 text-[#f8fafc] rounded-[20px] p-6 px-[30px] shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-8">
          <h4 className="text-2xl font-semibold">Create New User Account</h4>
          <div onClick={() => setIsAddNewUserAccountMode(false)} className="cursor-pointer hover:text-red-400 transition-colors">
            <i className="fa-solid fa-xmark text-2xl"></i>
          </div>
        </div>
        <div className="flex flex-col gap-1 w-full">
          <label className="mt-2 mb-1 text-[19px] font-medium" htmlFor="name">User Name</label>
          <input
            className="w-full py-3 px-4 bg-white/10 border border-white/10 rounded-xl text-[#f8fafc] outline-none focus:border-violet-500/50 transition-colors placeholder:text-white/50"
            onChange={getUserData}
            type="text"
            id="name"
            value={newUserAccount.name}
            placeholder="Please Enter Your Name"
            disabled={loading}
          />
          <label className="mt-4 mb-1 text-[19px] font-medium" htmlFor="username">Username</label>
          <input
            className="w-full py-3 px-4 bg-white/10 border border-white/10 rounded-xl text-[#f8fafc] outline-none focus:border-violet-500/50 transition-colors placeholder:text-white/50"
            onChange={getUserData}
            type="text"
            id="username"
            value={newUserAccount.username}
            placeholder="Please Enter Username"
            disabled={loading}
          />
          <label className="mt-4 mb-1 text-[19px] font-medium" htmlFor="email">User Email</label>
          <input
            className="w-full py-3 px-4 bg-white/10 border border-white/10 rounded-xl text-[#f8fafc] outline-none focus:border-violet-500/50 transition-colors placeholder:text-white/50"
            onChange={getUserData}
            type="email"
            id="email"
            value={newUserAccount.email}
            placeholder="Please Enter Your Email"
            disabled={loading}
          />
          <label className="mt-4 mb-1 text-[19px] font-medium" htmlFor="phoneNumber">User Phone</label>
          <input
            className="w-full py-3 px-4 bg-white/10 border border-white/10 rounded-xl text-[#f8fafc] outline-none focus:border-violet-500/50 transition-colors placeholder:text-white/50"
            onChange={getUserData}
            type="text"
            id="phoneNumber"
            value={newUserAccount.phoneNumber}
            placeholder="Please Enter Your Phone Number"
            disabled={loading}
          />
          <label className="mt-4 mb-1 text-[19px] font-medium" htmlFor="password">User Password</label>
          <input
            className="w-full py-3 px-4 bg-white/10 border border-white/10 rounded-xl text-[#f8fafc] outline-none focus:border-violet-500/50 transition-colors placeholder:text-white/50"
            onChange={getUserData}
            type="password"
            id="password"
            value={newUserAccount.password}
            placeholder="Please Enter Your Password"
            disabled={loading}
          />

          <label className="mt-4 mb-1 text-[19px] font-medium" htmlFor="role">Role </label>
          <select
            onChange={getUserRole}
            className="w-full py-3 px-4 bg-slate-900/90 text-[#f8fafc] border border-white/10 rounded-xl outline-none focus:border-violet-500/50 transition-colors cursor-pointer"
            id="role"
            value={newUserAccount.role}
            disabled={loading}
          >
            {allRoles?.map((role, index) => (
              <option key={index} value={role} className="bg-slate-800 text-white">{role}</option>
            ))}
          </select>
        </div>
        <div className="mt-12 w-full">
          <button 
            onClick={handleSubmit} 
            className="w-full py-4 px-3 border border-blue-500/50 rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-[#f8fafc] text-[17px] font-semibold transition-all hover:bg-white/10 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? "Adding..." : "Create Account"}
          </button>
        </div>
      </div>
    </div>
  );
};
