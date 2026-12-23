import { useState } from "react";
import { motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import * as usersApi from "../../api/users";
import { toSafeErrorMessage } from "../../utils/apiErrors";
import { useToast } from "../ui/toastContext";
import Button from "../ui/Button";
import AuthLayout from "../Auth/AuthLayout";
import { rowVariants } from "../Auth/authMotion";
import FormField from "../Auth/FormField";
import { registerSchema, registerDefaults } from "./registerSchema";

export default function Register() {
  const toast = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const markFailed = () => setFailedAttempts((count) => count + 1);

  const {
    handleSubmit,
    register,
    control,
    formState: { errors, touchedFields, dirtyFields },
  } = useForm({
    mode: "onChange",
    defaultValues: registerDefaults,
    resolver: zodResolver(registerSchema),
  });

  const [dateOfBirthValue, password, rePassword] = useWatch({
    control,
    name: ["dateOfBirth", "password", "rePassword"],
  });

  // Shared props for every field: error text + "touched" styling + the registration
  const field = (name) => ({
    registration: register(name),
    error: errors[name]?.message,
    isDirty: Boolean(dirtyFields[name] || touchedFields[name]),
  });

  // Text fields also get a check mark once their value passes validation
  const checkedField = (name) => ({
    ...field(name),
    isValid: Boolean(dirtyFields[name]) && !errors[name],
  });

  async function signUp(values) {
    setIsLoading(true);
    const result = await usersApi.signUp(values);
    setIsLoading(false);

    if (result.success) {
      toast.success("Account created successfully!");
      navigate("/login");
      return;
    }
    markFailed();
    toast.error(
      toSafeErrorMessage(result, {
        fallback: "Registration failed. Please check your details and try again.",
        secrets: [values.password, values.rePassword],
      })
    );
  }

  return (
    <AuthLayout
      failedAttempts={failedAttempts}
      cardClassName="max-w-[480px]"
      headline={
        <>
          Join Socialix Today! <br />
          Ready to <span className="text-primary-ink">Connect</span> and{" "}
          <span className="text-primary-ink">Share</span>?
        </>
      }
      description="Create an account and start connecting with people who matter. Share your thoughts, grow your network, and be part of something amazing."
      title={
        <>
          Create <span className="text-primary-ink">New Account</span>
        </>
      }
      subtitle="Join our community and start sharing your moments">
      <form onSubmit={handleSubmit(signUp, markFailed)} noValidate className="flex flex-col gap-5">
        <FormField
          label="Full name"
          icon="fa-regular fa-user"
          autoComplete="name"
          {...checkedField("name")}
        />
        <FormField
          label="Username"
          icon="fa-solid fa-at"
          autoComplete="username"
          {...checkedField("username")}
        />
        <FormField
          label="Email address"
          icon="fa-regular fa-envelope"
          type="email"
          autoComplete="email"
          {...checkedField("email")}
        />

        <div className="flex flex-col sm:flex-row gap-5 w-full min-w-0">
          <FormField
            as="select"
            label="Gender"
            icon="fa-solid fa-venus-mars"
            className="cursor-pointer"
            {...field("gender")}>
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </FormField>

          <FormField
            label="Date of birth"
            icon="fa-regular fa-calendar"
            type="date"
            // Hide the native mm/dd/yyyy while our own placeholder is showing
            className={`cursor-pointer ${dateOfBirthValue ? "" : "not-focus-within:[&::-webkit-datetime-edit]:text-transparent"}`}
            {...field("dateOfBirth")}
            overlay={
              !dateOfBirthValue && (
                <span
                  className="pointer-events-none group-focus-within:hidden absolute left-11 top-1/2 -translate-y-1/2 text-sm text-ink-faint z-10"
                  aria-hidden="true">
                  Date of birth
                </span>
              )
            }
          />
        </div>

        <FormField
          label="Password"
          icon="fa-solid fa-key"
          type="password"
          autoComplete="new-password"
          {...checkedField("password")}
        />
        <FormField
          label="Confirm password"
          icon="fa-solid fa-key"
          type="password"
          autoComplete="new-password"
          {...field("rePassword")}
          // The schema only compares passwords once every other field is valid, so compare them here
          isValid={Boolean(rePassword) && rePassword === password && !errors.rePassword}
        />

        <motion.div variants={rowVariants}>
          <Button type="submit" size="lg" fullWidth isLoading={isLoading} className="group">
            Register
            {!isLoading && (
              <i
                className="fa-solid fa-arrow-right text-sm transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            )}
          </Button>
        </motion.div>
        <motion.p variants={rowVariants} className="text-center text-ink-soft font-medium m-0">
          Already have an account?{" "}
          <Link to="/login" className="text-primary-ink no-underline hover:underline font-bold">
            Sign in
          </Link>
        </motion.p>
      </form>
    </AuthLayout>
  );
}
