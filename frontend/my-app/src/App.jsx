
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProductDetails from "./pages/ProductDetails";

import Home from "./pages/Home";


import Signup from "./signup/Signup";
import Login from "./Login/Login";
import AddProduct from "./pages/AddProduct";
import MyProducts from "./pages/MyProducts";
import EditProduct from "./pages/EditProduct";
import MyOrders from "./pages/MyOrders";
import Navbar from "./pages/Navbar";
import './App.css'

const App =() => {
  return (
    <BrowserRouter>
    <Navbar/>
      <Routes>

        <Route path="/" element={<Home />} />
         <Route path="/product-details" element={<ProductDetails />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
          <Route path="/add-product" element={<AddProduct />} />
            <Route path="/my-products" element={<MyProducts />} />
            <Route path="/EditProduct/:id" element={<EditProduct />} />
            <Route path="my-orders" element={<MyOrders />} />





      </Routes>
    </BrowserRouter>
  );
}


export default App;

















        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
