import React from "react";
import "./Navbar.css";
import { assets } from "../../assets/assets";
import { FiUserCheck } from "react-icons/fi";


const Navbar = () => {
  return (
    <div className="navbar">
      <h1>Family <br></br>Food</h1>
      <FiUserCheck className="profile" title="Admin Profile"/>
    </div>
  );
};

export default Navbar;
