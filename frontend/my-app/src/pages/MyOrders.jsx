import React, { useEffect, useState } from "react";
import axios from "axios";
import "../pagescss/Myorders.css"

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("authToken");

  useEffect(() => {
   

    const fetchOrders = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/products/purchased", {
          headers: {
            Authorization:` Bearer ${token} ` ,
          },
        });
        setOrders(res.data.data || []);
      } catch (error) {
        setMessage("Failed to load orders.");
      }
    };

    fetchOrders();
  }, [token]);

  const handleCancel = async (id) => {
    try {
      const res = await axios.post(
       `http://localhost:3000/api/products/myproducts/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.code === 200) {
      
        setOrders((prev) => prev.filter((order) => order.id !== id));
        setMessage("Order canceled successfully.");
         setTimeout(() => setMessage(""), 5000);
      } else {
        setMessage("Failed to cancel the order.");
      }
    } catch (error) {
      setMessage("An error occurred while canceling the order.");
    }
  };

  return (
    <div className="myorders">
      <h2>My Orders</h2>
      {message && <p style={{ color: "red" }}>{message}</p>}
      {orders.length === 0 ? (
        <p>You have not purchased any products yet.</p>
      ) : (
        <ul className="orders-list">
          {orders.map((order) => (
            <li className="order-card"
              key={order.id}
            
            >
              <p><strong>Name:</strong> {order.name}</p>
              <p><strong>Price:</strong> DA{order.price}</p>
              <p><strong>Description:</strong> {order.description}</p>
             <p>
                <strong>Image :</strong> 
                {order.image_url && (
              <a href={order.image_url} target="_blank" rel="noreferrer">view image</a>
              )}
              </p>
              <p><strong>status:</strong> purchased</p>
              <div  className="buttoncancel">
                <button onClick={() => handleCancel(order.id)}>Cancel Order</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyOrders;