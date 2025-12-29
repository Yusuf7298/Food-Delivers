import React, { useContext, useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FiList, FiShoppingBag, FiPlusCircle, FiMenu } from "react-icons/fi";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();
  const { token, admin, setToken, setAdmin } = useContext(StoreContext);

  const [collapsed, setCollapsed] = useState(false);


  useEffect(() => {
    setCollapsed(localStorage.getItem("adminSidebarCollapsed") === "true");
  }, []);

  
  const toggleCollapsed = () => {
    setCollapsed(prev => {
      localStorage.setItem("adminSidebarCollapsed", !prev);
      return !prev;
    });
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    setToken("");
    setAdmin(false);
    toast.success("Logout successfully");
    navigate("/");
  };

  // Sidebar menu config (clean & reusable)
  const menuItems = [
    { to: "add", label: "Add Items", icon: <FiPlusCircle /> },
    { to: "list", label: "List Items", icon: <FiList /> },
    { to: "orders", label: "Orders", icon: <FiShoppingBag /> },
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      
      {/* Header */}
      <div className="sidebar-header">
        {!collapsed && <span className="sidebar-title">Admin</span>}
        <button
          type="button"
          className="toggle-btn"
          onClick={toggleCollapsed}
          aria-label="Toggle sidebar"
        >
          <FiMenu />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-options">
        {menuItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-option ${isActive ? "active" : ""}`
            }
            title={label}
          >
            {icon}
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        {token && admin ? (
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        ) : (
          <button className="logout-btn" onClick={() => navigate("/")}>
            Login
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;

