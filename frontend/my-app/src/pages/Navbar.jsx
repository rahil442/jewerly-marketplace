import { Link, useNavigate, useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "../pagescss/Navbar.css";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("authToken");
  const user = JSON.parse(localStorage.getItem("user"));

  const isHomepage = location.pathname === "/";

  useEffect(() => {
    if (!isHomepage) return;

    const handleScroll = () => {
      const heroSection = document.querySelector(".hero-section");
      const heroHeight = heroSection?.offsetHeight || 500;

      if (window.scrollY > heroHeight - 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomepage]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const navbarClass =
    isHomepage && !isScrolled
      ? "navbar transparent-navbar"
      : "navbar scroll-navbar visible";

  return (
    <div className={navbarClass}>
      <div className="nav-links">
        <Link className="listitem" to="/">Home Page</Link>
        {!token ? (
          <>
            <Link className="listitem" to="/signup">Sign Up</Link>
            <Link className="listitem" to="/login">Login</Link>
          </>
        ) : (
          <>
            <Link className="listitem" to="/add-product">Add Product</Link>
            <Link className="listitem" to="/my-products">My Products</Link>
            {user && <Link className="listitem" to="/my-orders">My Orders</Link>}
            <button className="listitem logout" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
   
    </div>
  );
};

export default Navbar;


















































