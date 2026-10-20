import "./App.css";
import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Auth from "./components/Layout/Auth";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import AuthProtectedRoute from "./components/AuthProtectedRoute/AuthProtectedRoute";

// Pages are code-split so the first load only downloads what it shows
const Home = lazy(() => import("./components/Home/Home"));
const Profile = lazy(() => import("./components/Profile/Profile"));
const Login = lazy(() => import("./components/Login/Login"));
const Register = lazy(() => import("./components/Register/Register"));
const NotFound = lazy(() => import("./components/NotFound/NotFound"));
const SinglePosts = lazy(() => import("./components/SinglePosts/SinglePosts"));
const ChangePassword = lazy(() => import("./components/ChangePassword/ChangePassword"));
const Suggestions = lazy(() => import("./components/Suggestions/Suggestions"));
const SavedPosts = lazy(() => import("./components/SavedPosts/SavedPosts"));
const MyPosts = lazy(() => import("./components/MyPosts/MyPosts"));
const Notifications = lazy(() => import("./components/Notifications/Notifications"));
const HelpCenter = lazy(() => import("./components/HelpCenter/HelpCenter"));
const ReportProblem = lazy(() => import("./components/ReportProblem/ReportProblem"));

const pageFallback = (
  <div className="flex justify-center py-20" role="status" aria-label="Loading">
    <i className="fa-solid fa-spinner fa-spin text-2xl text-primary-ink"></i>
  </div>
);

const page = (Component) => (
  <Suspense fallback={pageFallback}>
    <Component />
  </Suspense>
);

const routers = createBrowserRouter([
  {
    // Guard the whole layout, so the navbar/sidebars never render (or call the API) while logged out
    path: "",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: page(Home) },
      { path: "profile", element: page(Profile) },
      { path: "profile/:userId", element: page(Profile) },
      { path: "suggestions", element: page(Suggestions) },
      { path: "notifications", element: page(Notifications) },
      { path: "post/:id", element: page(SinglePosts) },
      { path: "change-password", element: page(ChangePassword) },
      { path: "saved", element: page(SavedPosts) },
      { path: "my-posts", element: page(MyPosts) },
      { path: "help", element: page(HelpCenter) },
      { path: "report", element: page(ReportProblem) },
      // Old URLs kept working
      { path: "bookmarks", element: <Navigate to="/saved" replace /> },
      { path: "myposts", element: <Navigate to="/my-posts" replace /> },
      { path: "community", element: <Navigate to="/suggestions" replace /> },
      { path: "settings", element: <Navigate to="/profile?tab=settings" replace /> },
    ],
  },
  {
    path: "",
    element: (
      <AuthProtectedRoute>
        <Auth />
      </AuthProtectedRoute>
    ),
    children: [
      { path: "register", element: page(Register) },
      { path: "login", element: page(Login) },
    ],
  },
  { path: "*", element: page(NotFound) },
]);

export default function App() {
  return <RouterProvider router={routers} />;
}
