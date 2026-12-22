import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { Analytics } from "@vercel/analytics/react";

import Layout from "./components/Layout";
import Home from "./pages/Home";
import Soon from "./pages/Soon";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="*" element={<Soon />} />
        </Route>
      </Routes>
    </BrowserRouter>
    <Analytics />
  </StrictMode>,
);
