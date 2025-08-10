import React from "react";
import { useState , useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../pagescss/productdetails.css"


const ProductDetails = () => {
  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

 
  const productId = localStorage.getItem("selectedProductId");


  useEffect(() => {
    if (!productId) {
      navigate("/");
    }
  }, [productId, navigate]);


  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(` http://localhost:3000/api/product/${productId}  `);

        setProduct(response.data.data);
      } catch (error) {
        console.error("Error while fetching product details:", error);
        setMessage("Failed to load product details");
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  if (!product) {
    return <p>Loading product details...</p>;
  }

  return (
  <div  className="details">
  <h2>Product Details</h2>
  <div  className="divdetails">
     <p><strong>Name:</strong> {product.name}</p>
  <p><strong>Price:</strong> DA{product.price}</p>
  <p><strong>Description:</strong> {product.description}</p>

  {product.image_url && (
    <img src={product.image_url} alt="Product" style={{ width: "200px" }} />
  )}


  {product.users && (
    <div>
      <h4>Owner Info</h4>
      <p><strong>Name:</strong> {product.users.first_name || "No name"} {product.users.last_name || ""}</p>
      <p><strong>Email:</strong> {product.users.email}</p>
    </div>
  )}
  </div>
 
</div>
  );
};

export default ProductDetails;