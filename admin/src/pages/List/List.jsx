import React, { useEffect, useState } from "react";
import "./List.css";
import axios from "axios";
import { toast } from "react-toastify";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const List = ({ url }) => {
  const navigate = useNavigate();
  const { token,admin } = useContext(StoreContext);
  const [list, setList] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [sortOption, setSortOption] = useState("name-asc");

  const fetchList = async () => {
    const response = await axios.get(`${url}/api/food/list`);
    if (response.data.success) {
      setList(response.data.data);
    } else {
      toast.error("Error");
    }
  };

  const removeFood = async (foodId) => {
    const response = await axios.post(
      `${url}/api/food/remove`,
      { id: foodId },
      { headers: { token } }
    );
    await fetchList();
    if (response.data.success) {
      toast.success(response.data.message);
    } else {
      toast.error("Error");
    }
  };
  useEffect(() => {
    if (!admin && !token) {
      toast.error("Please Login First");
      navigate("/");
    }
    fetchList();
    // Load persisted filters
    const savedText = localStorage.getItem("adminListFilterText");
    const savedCat = localStorage.getItem("adminListFilterCategory");
    const savedSort = localStorage.getItem("adminListSortOption");
    if (savedText !== null) setFilterText(savedText);
    if (savedCat !== null) setFilterCategory(savedCat);
    if (savedSort !== null) setSortOption(savedSort);
  }, []);

  useEffect(() => {
    localStorage.setItem("adminListFilterText", filterText);
  }, [filterText]);
  useEffect(() => {
    localStorage.setItem("adminListFilterCategory", filterCategory);
  }, [filterCategory]);
  useEffect(() => {
    localStorage.setItem("adminListSortOption", sortOption);
  }, [sortOption]);

  return (
    <div className="list add flex-col">
      <p>All Food List</p>
      <div className="list-toolbar">
        <input
          type="text"
          placeholder="Search by name"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="">All categories</option>
          <option value="Salad">Salad</option>
          <option value="Rolls">Rolls</option>
          <option value="Deserts">Deserts</option>
          <option value="Sandwich">Sandwich</option>
          <option value="Cake">Cake</option>
          <option value="Pure Veg">Pure Veg</option>
          <option value="Pasta">Pasta</option>
          <option value="Noodles">Noodles</option>
        </select>
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="name-asc">Name ↑</option>
          <option value="name-desc">Name ↓</option>
          <option value="price-asc">Price ↑</option>
          <option value="price-desc">Price ↓</option>
        </select>
      </div>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Action</b>
        </div>
        {list
          .filter((item) =>
            (!filterCategory || item.category === filterCategory) &&
            (!filterText || item.name.toLowerCase().includes(filterText.toLowerCase()))
          )
          .slice()
          .sort((a, b) => {
            if (sortOption.startsWith("name")) {
              const dir = sortOption.endsWith("desc") ? -1 : 1;
              return a.name.localeCompare(b.name) * dir;
            }
            if (sortOption.startsWith("price")) {
              const dir = sortOption.endsWith("desc") ? -1 : 1;
              return (a.price - b.price) * dir;
            }
            return 0;
          })
          .map((item, index) => {
          return (
            <div key={index} className="list-table-format">
              <img src={`${url}/images/` + item.image} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>${item.price}</p>
              <p onClick={() => removeFood(item._id)} className="cursor">
                X
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default List;
