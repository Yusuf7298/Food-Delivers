import React, { useContext, useState } from "react";
import { FaShoppingCart, FaClipboardList, FaSearch, FaUserCircle } from "react-icons/fa";

import "./Navbar.css";
import { assets } from "../../assets/frontend_assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const [showSearch, setShowSearch] = useState(false);
  const { getTotalCartAmount, token, setToken, searchQuery, setSearchQuery, searchFoods } = useContext(StoreContext);
  const navigate=useNavigate();

  const logout=()=>{
    localStorage.removeItem("token");
    setToken("");
    toast.success("Logout Successfully")
    navigate("/");
  }
  return (
    <div className="navbar">
      <Link to="/">
        <h1>Family Food</h1>
      </Link>
      <ul className="navbar-menu">
        <Link
          to="/"
          onClick={() => setMenu("home")}
          className={menu === "home" ? "active" : ""}
        >
          Home
        </Link>
        <a
          href="#explore-menu"
          onClick={() => setMenu("menu")}
          className={menu === "menu" ? "active" : ""}
        >
          Menu
        </a>
        <a
          href="#footer"
          onClick={() => setMenu("contact-us")}
          className={menu === "contact-us" ? "active" : ""}
        >
          Contact Us
        </a>
      </ul>
      <div className="navbar-right">
        <FaSearch className="icon" onClick={() => setShowSearch((s)=>!s)} />
        {showSearch && (
          <div className="navbar-search" role="search">
            <input
              type="text"
              className="navbar-search-input"
              placeholder="Search dishes, categories..."
              value={searchQuery}
              onChange={(e)=>setSearchQuery(e.target.value)}
              onKeyDown={(e)=>{ if(e.key==='Enter'){ searchFoods(searchQuery); } }}
            />
            <button className="navbar-search-btn" onClick={()=>searchFoods(searchQuery)}>Search</button>
            <button className="navbar-search-close" aria-label="Close search" onClick={()=>{ setShowSearch(false); setSearchQuery(""); searchFoods(""); }}>
              <img src={assets.cross_icon} alt="Close" />
            </button>
          </div>
        )}
        <div className="navbar-search-icon">
          <Link to="/cart">
          <FaShoppingCart className="icon" />
          </Link>
          <div className={getTotalCartAmount() === 0 ? "" : "dot"}></div>
        </div>
        {!token ? (
          <button onClick={() => setShowLogin(true)}>sign in</button>
        ) : (
          <div className="navbar-profile">
            <FaUserCircle className="profile-icon" />
            <ul className="nav-profile-dropdown">
              <li onClick={()=>navigate("/myorders")}><FaClipboardList /><p>Orders</p></li>
              <hr />
              <li onClick={logout}><img src={assets.logout_icon} alt="" /><p>Logout</p></li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
