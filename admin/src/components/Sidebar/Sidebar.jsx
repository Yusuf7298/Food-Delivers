import React, { useEffect, useState } from 'react'
import './Sidebar.css'
import { assets } from '../../assets/assets'
import { NavLink } from 'react-router-dom'

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('adminSidebarCollapsed');
    if (saved === 'true') setCollapsed(true);
  }, []);
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem('adminSidebarCollapsed', String(next));
      return next;
    });
  };

  return (
    <div className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-header">
        <span className="sidebar-title">Admin</span>
        <button
          type="button"
          className="toggle-btn"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          ☰
        </button>
      </div>
      <div className="sidebar-options">
        <NavLink
          to='add'
          className={({ isActive }) => `sidebar-option ${isActive ? 'active' : ''}`}
          title="Add Items"
        >
          <img src={assets.add_icon} alt="Add" />
          <p>Add Items</p>
        </NavLink>
        <NavLink
          to='list'
          className={({ isActive }) => `sidebar-option ${isActive ? 'active' : ''}`}
          title="List Items"
        >
          <img src={assets.order_icon} alt="List" />
          <p>List Items</p>
        </NavLink>
        <NavLink
          to='orders'
          className={({ isActive }) => `sidebar-option ${isActive ? 'active' : ''}`}
          title="Orders"
        >
          <img src={assets.order_icon} alt="Orders" />
          <p>Orders</p>
        </NavLink>
      </div>
    </div>
  )
}

export default Sidebar
