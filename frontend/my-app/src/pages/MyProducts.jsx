import React from "react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../pagescss/Myproducts.css"



const MyProducts = () => {
    const navigate = useNavigate();
    const [myProducts, setMyProducts] = useState([]);
    const [message, setMessage] = useState("");

    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("authToken");

    useEffect(() => {
      
        const fetchMyProducts = async () => {
            try {
                const response = await axios.get("http://localhost:3000/api/products/myproducts", {
                    headers: {
                        Authorization: ` Bearer ${token} `,
                    },
                });
                setMyProducts(response.data.data.products || []);
            } catch (error) {
                console.error("Error fetching your products:", error);
            }
        };

        fetchMyProducts();
    }, []);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:3000/api/products/myproducts/${id}`, {
                headers: {
                    Authorization: ` Bearer ${token} `,
                },
            });

            setMyProducts(myProducts.filter((p) => p.id !== id));
            setMessage("Product deleted successfully.");
             setTimeout(() => setMessage(""), 5000);
        } catch (error) {
            console.error("Error deleting product:", error);
        }
    };

    return (
        <div className="divproducts">
            <h2 className="h2myproducts">My Products</h2>

            {message && <p style={{ color: "red" }}>{message}</p>}

            {(() => {
                if (!user || !token) {
                    return <p style={{ color: "red" }}>You must log in to view your products.</p>;
                }

                if (myProducts.length === 0) {
                    return <p>You don't have any products yet.</p>;
                }

                return (
                    <ul>
                        {myProducts.map((product) => {
                            let productStatus = "";

                            if (product.is_sold) {
                                productStatus = "Sold";
                            } else {
                                productStatus = "Available";
                            }

                            return (

                                <li className="liproduct" key={product.id}>
                                    <p><strong>Name:</strong> {product.name}</p>
                                    <p><strong>Price:</strong> DA{product.price}</p>
                                    <p><strong>Description:</strong> {product.description}</p>
                                    <p>
                                        <strong>Image:</strong>{" "}
                                        {product.image_url ? (
                                            <a href={product.image_url} target="_blank" rel="noopener noreferrer">
                                                View Image
                                            </a>
                                        ) : (
                                            "No image"
                                        )}
                                    </p>

                                    <p><strong>Product Status:</strong> {productStatus}</p>
                                    <div  className="deleteedit" >
                                        <button   onClick={() => handleDelete(product.id)}>Delete</button>
                                        <button onClick={() => navigate(`/EditProduct/${product.id}`)}>Edit</button>
                              </div>

                                </li>
                            );
                        })}
                    </ul>
                );
            })()}
        </div>
    );



}


export default MyProducts


