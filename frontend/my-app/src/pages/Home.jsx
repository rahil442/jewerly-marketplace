import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../pagescss/Home.css"

const Home = () => {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");
    const [visibleproduct, setVisibleproduct] = useState(6)
    const [nameFilter, setNameFilter] = useState("");
    const [priceFilter, setPriceFilter] = useState("");
    const navigate = useNavigate();
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"></link>

    const fetchProducts = async () => {
        try {
            const response = await axios.get("http://localhost:3000/api/product/allproducts", {
                params: {
                    name: nameFilter,
                    price: priceFilter
                }
            });
            setProducts(response.data);
        } catch (error) {
            console.error("Error while fetching products:", error);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleshowmore = () => {
        setVisibleproduct((prev) => prev + 6);
    };

    const handleFilter = async () => {
        try {
            const params = {};

            if (nameFilter.trim() !== "") {
                params.name = nameFilter;
            }

            if (priceFilter.trim() !== "") {
                params.price = priceFilter;
            }

            const response = await axios.get("http://localhost:3000/api/product", {
                params: params
            });

            setProducts(response.data.data);
        } catch (error) {
            console.error("Error while fetching products:", error);
        }
    };

    const handleBuy = async (productId) => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            setMessage("You must log in first");
            setTimeout(() => setMessage(""), 5000);
            return;
        }

        try {
            await axios.post(
                `   http://localhost:3000/api/products/${productId}/buyproducts  `,
                {},
                {
                    headers: {
                        Authorization: `   Bearer ${token}   `,
                    },
                }
            );
            setMessage("Purchase successful");
            setTimeout(() => setMessage(""), 5000);
            fetchProducts();
        } catch (error) {
            console.error("Error while buying product:", error);
        }
    };

    const handleCancelBuy = async (productId) => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            setMessage("You must log in first");
            setTimeout(() => setMessage(""), 5000);
            return;
        }

        try {
            await axios.post(
                `   http://localhost:3000/api/products/myproducts/${productId}/cancel   `,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setMessage("Purchase cancelled");
            setTimeout(() => setMessage(""), 5000);
            fetchProducts();
        } catch (error) {
            console.error("Error while cancelling purchase:", error);
        }
    };
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.scrollY > 300); 
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleDetails = (id) => {
        localStorage.setItem("selectedProductId", id);
        navigate("/product-details");
    };

    return (
        <div className="content">



            <div className="hero-section">
                <img src="/images/hero3.jpg" alt="hero" className="hero-image" />

                <div className="hero-content">
                    <h1>Joy of Jewelry</h1>
                    <p>Curated. Coveted. Conscious. The jewelry destination where self-expression shines.</p>
                    <button onClick={() => {
                        const productList = document.querySelector(".productlist");
                        productList?.scrollIntoView({ behavior: "smooth" });
                    }}>
                        Shop Now
                    </button>
                </div>
            </div>

            <div className="homepage">

                <div className="productlist">   <h1 >Jewerly Collection</h1>                </div> 

                {message && (
                    <div style={{
                        position: "fixed",
                        bottom: "20px",
                        right: "20px",
                        backgroundColor: "#333",
                        color: "#fff",
                        padding: "12px 16px",
                        borderRadius: "8px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                        zIndex: 9999,
                    }}>
                        {message}
                    </div>
                )}

                <div className="filter" >
                    <input className="fname"
                        type="text"
                        placeholder="Filter by name"
                        value={nameFilter}
                        onChange={(e) => setNameFilter(e.target.value)}

                    />
                    <input className="fprice"
                        type="text"
                        placeholder="Filter by price"
                        value={priceFilter}
                        onChange={(e) => setPriceFilter(e.target.value)}

                    />
                    <br />
                    <button className="filterbutton " onClick={handleFilter}>Filter</button>
                </div>



                {products.length === 0 ? (
                    <p style={{ color: "red" }}>no product match your filter</p>
                ) : (
                    <div className="list">
                        <ul className="container">
                            {products.slice(0, visibleproduct).map((product) => {
                                const currentUser = JSON.parse(localStorage.getItem("user"));
                                const isMyProduct = currentUser && product.user_id === currentUser.id;
                                const isMyPurchase = currentUser && product.purchaser_id === currentUser.id;

                                let actionElement;

                                if (product.is_sold) {
                                    actionElement = (
                                        <div>
                                            <p style={{ color: "red" }}>Sold</p>
                                            {isMyPurchase && (
                                                <button onClick={() => handleCancelBuy(product.id)}>Cancel Purchase</button>
                                            )}
                                        </div>
                                    );
                                } else if (isMyProduct) {
                                    actionElement = <p style={{ color: "gray" }}>Your Product</p>;
                                } else {
                                    actionElement = (
                                        <div>
                                            <button onClick={() => handleBuy(product.id)}>Buy</button>
                                        </div>
                                    );
                                }

                                return (
                                    <li className="item" key={product.id}>
                                        <div className="item-container">
                                            <div className="image-container">
                                                {product.image_url ? (
                                                    <img className="product-image"
                                                        src={product.image_url}
                                                        alt="product"

                                                    />
                                                ) : (
                                                    <span className="no-image">No image has been added</span>
                                                )}</div>
                                        </div>

                                        <div className="item-content">
                                            <p><strong>Name:</strong> {product.name}</p>
                                            <p><strong>Price:</strong> {product.price}DA</p>

                                            {product.is_sold ? (
                                                <p className="status-text status-sold">Sold</p>
                                            ) : isMyProduct ? (
                                                <p className="status-text status-own">Your Product</p>
                                            ) : null}
                                        </div>

                                        <div className="item-buttons">
                                            {!product.is_sold && !isMyProduct && (
                                                <button onClick={() => handleBuy(product.id)}>Buy</button>
                                            )}

                                            {product.is_sold && isMyPurchase && (
                                                <button onClick={() => handleCancelBuy(product.id)}>Cancel</button>
                                            )}

                                            <button onClick={() => handleDetails(product.id)}>Details</button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="showmore">
                            {visibleproduct < products.length && (
                                <button onClick={handleshowmore}>Show More</button>
                            )}
                        </div>

                    </div>



                )}

            </div>
            {showScrollTop && (
                <button className="scroll-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                    ↑
                </button>
            )}

            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            />
            <div className="separator"></div>

            <nav className="nav3">
                <h1 className="h11">Buy. Sell. Shine.</h1>
                <h3 className="p">Your trusted place for timeless accessories</h3>

                <div className="icons">
                    <div className="icon">
                        <a href="https://www.instagram.com/yourprofile" target="_blank" rel="noreferrer">
                            <i className="fab fa-instagram"></i>
                        </a>
                    </div>
                    <div className="icon">
                        <a href="https://www.facebook.com/yourpage" target="_blank" rel="noreferrer">
                            <i className="fab fa-facebook"></i>
                        </a>
                    </div>
                    <div className="icon">
                        <a href="mailto:your@email.com">
                            <i className="fas fa-envelope"></i>
                        </a>
                        <span className="send-mail-text">Send a mail</span>
                    </div>
                </div>
            </nav>






        </div>
    );
};

export default Home