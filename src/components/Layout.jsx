import { Outlet } from "react-router-dom";
import NavBar from "./NavBar.jsx";

const Layout = () => {
  return (
    <div className="min-vh-100 d-flex flex-column app-shell">
      <NavBar />
      <main className="container my-4 flex-grow-1">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
