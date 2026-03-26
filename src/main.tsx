import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { InterviewFlow } from "./Pages/InterviewFlow";
import "./styles/global.css";

// Корневой слой для вложенных маршрутов
const AppLayout: React.FC = () => <Outlet />;


const route = {
  path: "/",
  element: <AppLayout />,
  children: [{ index: true, element: <InterviewFlow /> }],
};

const router = createBrowserRouter([route]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
