import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Analytics } from "@vercel/analytics/react";

import Layout from "./components/Layout";
import Connect from "./pages/Connect";
import Home from "./pages/Home";
import Info from "./pages/Info";
import Resume from "./pages/Resume";
import NotFound from "./pages/NotFound";
import Work from "./pages/Work";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="work" element={<Work />} />
          <Route path="info" element={<Info />} />
          <Route path="resume" element={<Resume />} />
          <Route path="connect" element={<Connect />} />
          <Route path="about" element={<Navigate to="/info" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    <Analytics />
  </StrictMode>,
);
