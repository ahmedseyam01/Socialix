import { useState, useContext } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { Link, useNavigate } from "react-router-dom";
import * as usersApi from "../../api/users";
import { AuthContext } from "../../context/contexts";
import { toSafeErrorMessage } from "../../utils/apiErrors";
import { useToast } from "../ui/toastContext";
import Button from "../ui/Button";
import AuthLayout from "../Auth/AuthLayout";
import { rowVariants } from "../Auth/authMotion";
import FormField from "../Auth/FormField";

const schema = zod.object({
  email: zod.string().min(1, "Username is required"),
  // Strength rules belong to sign-up; on login just require a value
  password: zod.string().min(1, "Password is required"),
});

export default function Login() {
  const toast = useToast();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const markFailed = () => setFailedAttempts((count) => count + 1);

  const {
    handleSubmit,
    register,
    formState: { errors, touchedFields, dirtyFields },
  } = useForm({
    mode: "onChange",
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(schema),
  });

  const field = (name) => ({
    registration: register(name),
    error: errors[name]?.message,
    isDirty: Boolean(dirtyFields[name] || touchedFields[name]),
  });

  async function signIn(values) {
    setIsLoading(true);
    const result = await usersApi.signIn(values);
    setIsLoading(false);

    if (result.success && result.token) {
      toast.success("Logged in successfully!");
      login(result.token);
      navigate("/");
      return;
    }
    markFailed();
    // Generic on purpose: don't reveal which field was wrong, never echo the input
    toast.error(
      toSafeErrorMessage(result, {
        fallback: "Incorrect username or password.",
        showServerMessage: false,
      })
    );
  }

  return (
    <AuthLayout
      failedAttempts={failedAttempts}
      headline={
        <>
          Welcome Back! <br />
          Ready to <span className="text-primary-ink">Connect</span> and{" "}
          <span className="text-primary-ink">Share</span>?
        </>
      }
      description="Continue your journey with Socialix. Share your moments, connect with friends, and discover what's happening around you in real-time."
      title={
        <>
          Log in <span className="text-primary-ink">to Socialix</span>
        </>
      }
      subtitle="Log in to your account to continue your journey">
      <form onSubmit={handleSubmit(signIn, markFailed)} noValidate className="flex flex-col gap-6">
        <FormField
          label="Username"
          icon="fa-regular fa-user"
          autoComplete="username"
          {...field("email")}
        />
        <FormField
          label="Password"
          icon="fa-solid fa-key"
          type="password"
          autoComplete="current-password"
          {...field("password")}
        />

        <motion.div variants={rowVariants}>
          <Button type="submit" size="lg" fullWidth isLoading={isLoading} className="group mt-2">
            Login
            {!isLoading && (
              <i
                className="fa-solid fa-arrow-right text-sm transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            )}
          </Button>
        </motion.div>

        <motion.p
          variants={rowVariants}
          className="text-md text-ink-soft font-medium text-center mt-4 pt-5 border-t border-line">
          Don't have an account?{" "}
          <Link to="/register" className="text-primary-ink no-underline hover:underline font-bold">
            Sign up
          </Link>
        </motion.p>
      </form>
    </AuthLayout>
  );
}
