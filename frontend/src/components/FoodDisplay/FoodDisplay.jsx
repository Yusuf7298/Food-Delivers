import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category }) => {
  const { food_list, searchQuery, searchResults } = useContext(StoreContext);
  const list = searchQuery ? searchResults : food_list;
  return (
    <div className="food-display" id="food-display">
      <h2>{searchQuery ? `Search results for "${searchQuery}"` : "Top dishes near you"}</h2>
      <div className="food-display-list">
        {list.length === 0 && (
          <p style={{color: "#49557e"}}>No dishes found. Try a different search.</p>
        )}
        {list.map((item, index) => {
          if (!searchQuery && !(category === "All" || category === item.category)) return null;
          return (
            <FoodItem
              key={index}
              id={item._id}
              name={item.name}
              description={item.description}
              price={item.price}
              image={item.image}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FoodDisplay;
