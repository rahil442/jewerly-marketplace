import React from "react";
import "../pagescss/AddProduct.css"


import { useState } from "react";

import axios from "axios";
import { useNavigate } from "react-router-dom";


const AddProduct = () => {
    const [form, setForm] = useState({ name: "", price: "", description: "", image_url: "" });
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("authToken");
        if (!token) {
            setMessage("You must log in first");
            return;
        }

        try {
            await axios.post("http://localhost:3000/api/products", form, {
                headers: { Authorization: `Bearer ${token}   ` }
            });
            navigate("/"); 
        } catch (error) {
            console.error("Error while adding product:", error);
            setMessage("Failed to add product");
        }
    };

    return (
        <div className="addproducts">
            <h2>Add Product</h2>
            {message && <p style={{ color: "red" }}>{message}</p>}
            <form  className="addproductform" onSubmit={handleSubmit}>
 
               <input  className="forminput" type="text" name="name" placeholder="Name" onChange={handleChange} />
                <input       className="forminput"                   type="number" name="price" placeholder="Price" onChange={handleChange} />
                <textarea    className="forminput"   name="description" placeholder="Description" onChange={handleChange}></textarea>
                <label>image_url(optional)
                    <input  className="forminput"  type="text" name="image_url" value={form.image_url} onChange={handleChange} />


                </label>
                {form.image_url && (
                    <div className="image" style={{ marginTop: "10px" }}>
                        <img
                            src={form.image_url}
                            alt="Preview"
                            style={{ width: "200px", height: "auto", border: "1px solid #ccc" }}
                        />
                    </div>
                )}

                <button className="addbutton"type="submit">Add</button>
            </form>
        </div>
    );
};

export default AddProduct;