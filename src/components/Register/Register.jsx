import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { sendRegisterData } from "../../api/users";
import { toSafeErrorMessage } from "../../utils/apiErrors";
import { useToast } from "../ui/toastContext";
import Button from "../ui/Button";
import AuthLayout from "../Auth/AuthLayout";
import FormField from "../Auth/FormField";
import { registerSchema, registerDefaults } from "./registerSchema";

export default function Register() {
  const toast = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    handleSubmit,
    register,
    control,
    formState: { errors, touchedFields, dirtyFields },
  } = useForm({ mode: "onChange", defaultValues: registerDefaults, resolver: zodResolver(registerSchema) });

  const dateOfBirthValue = useWatch({ control, name: "dateOfBirth" });

  // Shared props for every field: error text + "touched" styling + the registration
  const field = (name) => ({
    registration: register(name),
    error: errors[name]?.message,
    isDirty: Boolean(dirtyFields[name] || touchedFields[name]),
  });

  async function signUp(values) {
    setIsLoading(true);
    const response = await sendRegisterData(values);
    setIsLoading(false);

    if (response?.success || response?.message === "success") {
      toast.success("Account created successfully!");
      navigate("/login");
      return;
    }
    toast.error(
      toSafeErrorMessage(response, {
        fallback: "Registration failed. Please check your details and try again.",
        secrets: [values.password, values.rePassword],
      })
    );
  }

  return (
    <AuthLayout
      cardClassName="max-w-[480px]"
      headline={
        <>
          Join Socialix Today! <br />
          Ready to <span className="text-primary-ink">Connect</span> and <span className="text-primary-ink">Share</span>?
        </>
      }
      description="Create an account and start connecting with people who matter. Share your thoughts, grow your network, and be part of something amazing."
      title={
        <>
          Create <span className="text-primary-ink">New Account</span>
        </>
      }
      subtitle="Join our community and start sharing your moments"
    >
      <form onSubmit={handleSubmit(signUp)} noValidate className="flex flex-col gap-5">
        <FormField label="Full name" icon="fa-regular fa-user" autoComplete="name" {...field("name")} />
        <FormField label="Username" icon="fa-solid fa-at" autoComplete="username" {...field("username")} />
        <FormField label="Email address" icon="fa-regular fa-envelope" type="email" autoComplete="email" {...field("email")} />

        <div className="flex flex-col sm:flex-row gap-5 w-full min-w-0">
          <FormField as="select" label="Gender" icon="fa-solid fa-venus-mars" className="cursor-pointer" {...field("gender")}>
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </FormField>

          <FormField
            label="Date of birth"
            icon="fa-regular fa-calendar"
            type="date"
            className="cursor-pointer"
            {...field("dateOfBirth")}
            overlay={
              !dateOfBirthValue && (
                <span className="pointer-events-none absolute left-11 top-1/2 -translate-y-1/2 text-sm text-ink-faint z-10" aria-hidden="true">
                  Date of birth
                </span>
              )
            }
          />
        </div>

        <FormField label="Password" icon="fa-solid fa-key" type="password" autoComplete="new-password" {...field("password")} />
        <FormField label="Confirm password" icon="fa-solid fa-key" type="password" autoComplete="new-password" {...field("rePassword")} />

        <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
          Register
        </Button>
        <p className="text-center text-ink-soft font-medium m-0">
          Already have an account?{" "}
          <Link to="/login" className="text-primary-ink no-underline hover:underline font-bold">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
