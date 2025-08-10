import React from "react";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "../pagescss/Editproduct.css"


const EditProduct = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [product, setProduct] = useState({
    name: "",
    price: "",
    description: "",
    image_url: "",
  });
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("authToken");


  useEffect(() => {
   

    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/products/${id} `, {
          headers: {
            Authorization: `  Bearer ${token}     `,
          },
        });

        const fetchedProduct = response.data.data;

        setProduct({
          name: fetchedProduct.name || "",
          price: fetchedProduct.price || "",
          description: fetchedProduct.description || "",
          image_url: fetchedProduct.image_url || ""

        });

      } catch (error) {
        console.error("Error fetching product:", error);
        setMessage("Error fetching product details.");
      }
    };

    fetchProduct();
  }, [id, token]);

  const handleChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:3000/api/products/myproducts/${id} `, product, {
        headers: {
          Authorization: ` Bearer ${token}   `,
        },
      });
      setMessage("Product updated successfully.");
      navigate("/my-products");
    } catch (error) {
      console.error("Error updating product:", error);
      setMessage("Error updating product.");
    }
  };

  return (
    <div className="editproduct">
      <h2>Edit Product</h2>
      {message && <p style={{ color: "red" }}>{message}</p>}

      <form className="editform" onSubmit={handleUpdate}>
        <label className="editlabel" >
          Name:
          <input 
            name="name"  className="editinput"
            value={product.name}
            onChange={handleChange}
            required
          />
        </label>
        <br />

        <label  className="editlabel" >
          Price:
          <input  className="editinput"
            name="price"
            type="number"
            value={product.price}
            onChange={handleChange}
            required
          />
        </label>
        <br />

        <label className="editlabel"   >
          Description:
          <textarea  className="editinput"
            name="description"
            value={product.description}
            onChange={handleChange}
            required
          />
        </label>
        <br />

        <label className="editlabel" >
          Image URL:
          <input  className="editinput"
            name="image_url"
            type="text"
            value={product.image_url}
            onChange={handleChange}
          />
        </label >
        <br />

        {product.image_url && (
          <div>
            <img
              src={product.image_url}
              alt="Preview"
              style={{ width: "150px", marginTop: "10px" }}
            />
          </div>
        )}

        <button className="updatebutton" type="submit">Update</button>
      </form>
    </div>
  );
};

export default EditProduct;