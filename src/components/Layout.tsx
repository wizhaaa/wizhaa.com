import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import GlowField from "./GlowField";

export default function Layout() {
  return (
    <div className="shell">
      <GlowField />
      <Header />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
