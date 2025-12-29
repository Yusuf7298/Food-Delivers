import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const url = import.meta.env.VITE_API_URL || "http://localhost:4001";
  const [token, setToken] = useState("");
  const [food_list, setFoodList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const addToCart = async (itemId) => {
    const previous = cartItems;
    const next = {
      ...cartItems,
      [itemId]: (cartItems[itemId] || 0) + 1,
    };
    setCartItems(next);

    if (!token) return;

    try {
      const response = await axios.post(
        url + "/api/cart/add",
        { itemId },
        { headers: { token } }
      );

      if (!response.data.success) {
        throw new Error("Cart add failed");
      }
      toast.success("Item added to cart");
    } catch (error) {
      setCartItems(previous);
      toast.error("Unable to add item. Rolled back.");
    }
  };

  const removeFromCart = async (itemId) => {
    const previous = cartItems;
    const currentCount = cartItems[itemId] || 0;
    if (currentCount <= 0) return;

    const next = { ...cartItems, [itemId]: currentCount - 1 };
    setCartItems(next);

    if (!token) return;

    try {
      const response = await axios.post(
        url + "/api/cart/remove",
        { itemId },
        { headers: { token } }
      );

      if (!response.data.success) {
        throw new Error("Cart remove failed");
      }
      toast.success("Item removed from cart");
    } catch (error) {
      setCartItems(previous);
      toast.error("Unable to remove item. Rolled back.");
    }
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo && itemInfo.price) {
          totalAmount += itemInfo.price * cartItems[item];
        }
      }
    }
    return totalAmount;
  };

  const fetchFoodList = async () => {
    const response = await axios.get(url + "/api/food/list");
    if (response.data.success) {
      setFoodList(response.data.data);
    } else {
      alert("Error! Products are not fetching..");
    }
  };

  const searchFoods = async (query) => {
    const q = (query || "").trim();
    setSearchQuery(q);
    if (!q) {
      setSearchResults([]);
      return;
    }
    try {
      const response = await axios.get(url + "/api/food/search", {
        params: { q },
      });
      if (response.data.success) {
        setSearchResults(response.data.data || []);
      } else {
        setSearchResults([]);
      }
    } catch (err) {
      setSearchResults([]);
    }
  };

  const loadCardData = async (token) => {
    try {
      const response = await axios.post(
        url + "/api/cart/get",
        {},
        { headers: { token } }
      );
      if (response.data && response.data.success && response.data.cartData) {
        setCartItems(response.data.cartData);
      } else {
        setCartItems({});
      }
    } catch (err) {
      setCartItems({});
    }
  };

  useEffect(() => {
    async function loadData() {
      await fetchFoodList();
      if (localStorage.getItem("token")) {
        setToken(localStorage.getItem("token"));
        await loadCardData(localStorage.getItem("token"));
      }
    }
    loadData();
  }, []);

  // Lightweight re-sync on window focus to reduce staleness
  useEffect(() => {
    const onFocus = () => {
      if (token) {
        fetchFoodList();
        loadCardData(token);
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [token]);

  const contextValue = {
    food_list,
    searchQuery,
    searchResults,
    searchFoods,
    setSearchQuery,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
  };
  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};
export default StoreContextProvider;
