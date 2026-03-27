import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { InterviewFlow } from "./Pages/InterviewFlow";
import InterviewPage from "./Pages/Interview";
import { MediaProvider } from "./components/context/MediaContext";
import "./styles/global.css";

// Корневой слой для вложенных маршрутов
const AppLayout: React.FC = () => (
  <MediaProvider>
    <Outlet />
  </MediaProvider>
);


const route = {
  path: "/",
  element: <AppLayout />,
  children: [
    { index: true, element: <InterviewFlow /> },
    { path: "interview", element: <InterviewPage /> },
  ],
};

const router = createBrowserRouter([route]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
