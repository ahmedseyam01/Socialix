import { useState, useContext } from "react";
import Button from "../ui/Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { sendChangePasswordData } from "../../api/users";
import { toSafeErrorMessage } from "../../utils/apiErrors";
import { useToast } from "../ui/toastContext";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../Context/contexts";

const schema = zod
  .object({
    password: zod.string().min(1, "Current password is required"),
    newPassword: zod
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
    rePassword: zod.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.rePassword, {
    message: "Passwords don't match",
    path: ["rePassword"],
  });

export default function ChangePassword() {
  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, touchedFields, dirtyFields },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      password: "",
      newPassword: "",
      rePassword: "",
    },
    resolver: zodResolver(schema),
  });

  const getInputClass = (fieldName) => {
    const baseClass =
      "w-full rounded-xl border bg-surface-muted py-3 pl-11 pr-4 text-sm text-ink outline-none transition-colors duration-300 focus:bg-surface";
    if (errors[fieldName]) {
      return `${baseClass} border-red-500 focus:border-red-500`;
    } else if (dirtyFields[fieldName] || touchedFields[fieldName]) {
      return `${baseClass} border-primary focus:border-primary`;
    }
    return `${baseClass} border-line-strong focus:border-primary`;
  };

  async function submitPasswordChange(values) {
    setIsLoading(true);

    const response = await sendChangePasswordData(values);
    setIsLoading(false);

    const newToken = response?.token || response?.data?.token;
    if (newToken) {
      // The old token is invalidated by the server; keep the session alive with the new one
      localStorage.setItem("token", newToken);
      toast.success("Password changed successfully!");
      reset();
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } else if (response?.success || response?.message === "success") {
      toast.success("Password changed successfully! Please login again.");
      reset();
      // logout() updates auth state, so the route guard sends the user to /login
      setTimeout(logout, 2000);
    } else {
      toast.error(
        toSafeErrorMessage(response, {
          fallback: "Couldn't change the password. Check your current password and try again.",
          secrets: [values.password, values.newPassword, values.rePassword],
        })
      );
    }
  }

  return (
    <>

      <div className="bg-surface-muted min-h-screen text-center flex justify-center items-center py-10 px-4">
        <div className="w-full sm:w-3/4 md:w-2/3 lg:w-1/2 max-w-[25rem] m-auto p-6 md:p-8 bg-surface shadow-xl rounded-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-primary-ink mb-1">Change Password</h1>
            <p className="text-ink-muted text-sm font-medium">Update to a strong and secure password</p>
          </div>

          <form onSubmit={handleSubmit(submitPasswordChange)}>
            <div className="flex flex-col gap-4">
              {/* Current Password Field */}
              <div className="flex flex-col w-full">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-key-round"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1
                      0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"
                      ></path>
                      <circle cx="16.5" cy="7.5" r=".5" fill="currentColor"></circle>
                    </svg>
                  </span>
                  <input
                    placeholder="Current Password"
                    {...register("password")}
                    className={getInputClass("password")}
                    type="password"
                    name="password"
                  />
                </div>
                {errors.password?.message && <p className="text-red-500 text-xs mt-1 text-left font-medium">{errors.password?.message}</p>}
              </div>

              {/* New Password Field */}
              <div className="flex flex-col w-full">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-shield-check"
                      aria-hidden="true"
                    >
                      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2-1 4-3 4-3s2 2 4 3c1 0 1 1 1 1v7z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <input
                    placeholder="New Password"
                    {...register("newPassword")}
                    className={getInputClass("newPassword")}
                    type="password"
                    name="newPassword"
                  />
                </div>
                {errors.newPassword?.message && (
                  <p className="text-red-500 text-xs mt-1 text-left font-medium">{errors.newPassword?.message}</p>
                )}
              </div>

              {/* Confirm New Password Field */}
              <div className="flex flex-col w-full">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="lucide lucide-shield-check"
                      aria-hidden="true"
                    >
                      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2-1 4-3 4-3s2 2 4 3c1 0 1 1 1 1v7z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <input
                    placeholder="Confirm New Password"
                    {...register("rePassword")}
                    className={getInputClass("rePassword")}
                    type="password"
                    name="rePassword"
                  />
                </div>
                {errors.rePassword?.message && (
                  <p className="text-red-500 text-xs mt-1 text-left font-medium">{errors.rePassword?.message}</p>
                )}
              </div>

              <Button type="submit" size="lg" fullWidth isLoading={isLoading} className="mt-2">
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
