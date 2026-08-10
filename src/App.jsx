import "./App.css";
import Layout from "./components/Layout/Layout";
import Home from "./components/Home/Home";
import Profile from "./components/Profile/Profile";
import Login from "./components/Login/Login";
import Register from "./components/Register/Register";
import NotFound from "./components/NotFound/NotFound";
import SinglePosts from "./components/SinglePosts/SinglePosts";
import ChangePassword from "./components/ChangePassword/ChangePassword";
import Suggestions from "./components/Suggestions/Suggestions";
import SavedPosts from "./components/SavedPosts/SavedPosts";
import MyPosts from "./components/MyPosts/MyPosts";
import Notifications from "./components/Notifications/Notifications";
import Auth from "./components/Layout/Auth";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { HeroUIProvider } from "@heroui/react";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import AuhProtectedRoute from "./components/AuthProtectedRoute/AuthProtectedRoute";

const routers = createBrowserRouter([
  {
    path: "",
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile/:userId",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "suggestions",
        element: (
          <ProtectedRoute>
            <Suggestions />
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications",
        element: (
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        ),
      },
      {
        path: "post/:id",
        element: (
          <ProtectedRoute>
            <SinglePosts />
          </ProtectedRoute>
        ),
      },
      {
        path: "change-password",
        element: (
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        ),
      },
      {
        path: "saved",
        element: (
          <ProtectedRoute>
            <SavedPosts />
          </ProtectedRoute>
        ),
      },
      {
        path: "bookmarks",
        element: (
          <ProtectedRoute>
            <SavedPosts />
          </ProtectedRoute>
        ),
      },
      {
        path: "my-posts",
        element: (
          <ProtectedRoute>
            <MyPosts />
          </ProtectedRoute>
        ),
      },
      {
        path: "myposts",
        element: (
          <ProtectedRoute>
            <MyPosts />
          </ProtectedRoute>
        ),
      },
      {
        path: "*",
        element: (
          <ProtectedRoute>
            <NotFound />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "",
    element: <Auth />,
    children: [
      {
        path: "register",
        element: (
          <AuhProtectedRoute>
            <Register />
          </AuhProtectedRoute>
        ),
      },
      {
        path: "login",
        element: (
          <AuhProtectedRoute>
            <Login />
          </AuhProtectedRoute>
        ),
      },
    ],
  },
]);

function App() {
  return (
    <>
      <HeroUIProvider>
        <RouterProvider router={routers} />
      </HeroUIProvider>
    </>
  );
}

export default App;
