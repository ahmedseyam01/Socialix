import * as zod from "zod";

const MIN_AGE = 18;

function ageFrom(dateString) {
  const birthDate = new Date(dateString);
  if (isNaN(birthDate.getTime())) return -1;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
}

export const registerSchema = zod
  .object({
    name: zod
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(15, "Name cannot exceed 15 characters")
      .regex(/^[A-Za-z\s]+$/, "Name must contain only letters and spaces"),
    username: zod
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username can be at most 20 characters")
      .regex(/^[a-zA-Z0-9_]+$/, "Username must contain only letters, numbers, and underscores"),
    email: zod.string().min(1, "Email is required").email("Invalid email format"),
    gender: zod.enum(["male", "female"], { error: "Please select a gender" }),
    dateOfBirth: zod
      .string()
      .min(1, "Date of birth is required")
      .refine((value) => ageFrom(value) >= MIN_AGE, { message: `You must be at least ${MIN_AGE} years old` }),
    password: zod
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
    rePassword: zod.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords don't match",
    path: ["rePassword"],
  });

export const registerDefaults = {
  name: "",
  username: "",
  email: "",
  dateOfBirth: "",
  gender: "",
  password: "",
  rePassword: "",
};
