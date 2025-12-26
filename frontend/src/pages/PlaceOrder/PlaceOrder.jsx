import React, { useContext, useEffect, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom'

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { getTotalCartAmount, token, food_list, cartItems, url } = useContext(StoreContext);

  // 1. Updated Data Structure: Mapping Regions to Cities
  const REGION_DATA = {
    "Oromia": ["Adama", "Bishoftu", "Jimma", "Shashemene", "Nekemte"," Asella"," Bale Robe","Dukem","Gimbi","Holeta","Shegar"],
    "Amara": ["Bahir Dar", "Gondar", "Dessie", "Debre Berhan"," Debre Markos","Woldia","Kemise","Finote Selam"],
    "Tigray": ["Mekelle", "Adigrat", "Aksum", "Shire"," Axum","Wukro","Alamata","Hawzen","Raya Azebo","Maichew"],
    "Sidama": ["Hawassa", "Yirgalem", "Aleta Wendo", "Dilla", "Wondo Genet"],
    "Somali": ["Jijiga", "Gode", "Kebridahar", "Degehabur", "Dolo Odo", "Shilavo", "Babile", "Awbare", "Qabridahar"],
    "BenishangulGumuz": ["Assosa", "Kamashi", "Gilgel Beles", "Mendebo", "Sherkole", "Homosha", "Dangur", "Bambasi"],
    "Centeral Ethiopia": ["Hosanna", "Butajira", "Wolkite","Wechamo"],
    "Nation Nationality of Ethiopia": ["Arba Minch", "Dilla", "Sawla", "Konso","Jinka"],
    "Harari": ["Harar"],
    "Addis Ababa": ["Addis Ababa"],
    "Dire Dawa": ["Dire Dawa"]
  };

  const REGIONS = Object.keys(REGION_DATA);

  const COUNTRIES = [
    { name: "Select Country", code: "XX", dialCode: "" },
    { name: "Ethiopia", code: "ET", dialCode: "+251" }
  ];

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "", // Will be populated based on state
    state: "", // This represents the Region
    zipcode: "",
    country: COUNTRIES[0].name,
    dialCode: COUNTRIES[0].dialCode,
    phone: "",
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;

    setData((prev) => {
      const newData = { ...prev, [name]: value };
      
      // 2. Logic: If the Region (state) changes, reset the city to the first city of that region
      if (name === "state") {
        newData.city = REGION_DATA[value] ? REGION_DATA[value][0] : "";
      }
      return newData;
    });
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    let orderItems = [];
    food_list.map((item) => {
      if (cartItems[item._id] > 0) {
        let itemInfo = { ...item };
        itemInfo["quantity"] = cartItems[item._id];
        orderItems.push(itemInfo);
      }
    });

    let orderData = {
      address: { ...data, phone: `${data.dialCode} ${data.phone}` },
      items: orderItems,
      amount: getTotalCartAmount() + 2,
    };

    try {
      let response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });
      if (response.data.success) {
        const { session_url } = response.data;
        window.location.replace(session_url);
      } else {
        toast.error("Error processing order");
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    if (!token) {
      toast.error("Please Login first");
      navigate("/cart");
    } else if (getTotalCartAmount() === 0) {
      toast.error("Please Add Items to Cart");
      navigate("/cart");
    }
  }, [token]);

  return (
    <form className="place-order" onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input required name="firstName" value={data.firstName} onChange={onChangeHandler} type="text" placeholder="First name" />
          <input required name="lastName" value={data.lastName} onChange={onChangeHandler} type="text" placeholder="Last name" />
        </div>
        <input required name="email" value={data.email} onChange={onChangeHandler} type="text" placeholder="Email Address" />
        <div className="multi-fields">
          <select
            required
            name="country"
            value={data.country}
            onChange={(e) => {
              const selected = COUNTRIES.find(c => c.name === e.target.value);
              setData((prev) => ({
                ...prev,
                country: selected?.name || e.target.value,
                dialCode: selected?.dialCode || prev.dialCode,
              }));
            }}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        
        <div className="multi-fields">
          {/* 3. Region (State) Dropdown */}
          <select required name="state" value={data.state} onChange={onChangeHandler}>
            <option value="">Select Region</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          {/* 4. City Dropdown: Filtered by data.state */}
          <select required name="city" value={data.city} onChange={onChangeHandler} disabled={!data.state}>
            <option value="">Select City</option>
            {data.state && REGION_DATA[data.state].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input required name="zipcode" value={data.zipcode} onChange={onChangeHandler} type="text" placeholder="Zip Code" />
        </div>
        <input required name="street" value={data.street} onChange={onChangeHandler} type="text" placeholder="Street" />
        <div className="phone-field">
          <select
            className="dial-select"
            name="dialCode"
            value={data.dialCode}
            onChange={(e) => setData((prev) => ({ ...prev, dialCode: e.target.value }))}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.dialCode}>{c.dialCode}</option>
            ))}
          </select>
          <input required name="phone" value={data.phone} onChange={onChangeHandler} type="tel" placeholder="Phone number" />
        </div>
      </div>
      {/* ... Right side of the form (Cart Totals) remains the same ... */}
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details"><p>Subtotals</p><p>${getTotalCartAmount()}</p></div>
            <hr /><div className="cart-total-details"><p>Delivery Fee</p><p>${getTotalCartAmount() === 0 ? 0 : 2}</p></div>
            <hr /><div className="cart-total-details"><b>Total</b><b>${getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}</b></div>
          </div>
          <button type="submit">PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;