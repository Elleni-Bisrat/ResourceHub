import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoSearch } from "react-icons/io5";

const Search = ({
  onSearch,
  onChange,
  value,
  placeholder = "Search resources...",
  className = "",
}) => {
  const [internalQuery, setInternalQuery] = useState("");
  const navigate = useNavigate();
  const query = value !== undefined ? value : internalQuery;

  const setQuery = (next) => {
    if (value === undefined) setInternalQuery(next);
    if (onChange) onChange(next);
    if (onSearch) onSearch(next);
  };

  const handleSearch = (e) => {
    if (onSearch) {
      onSearch(query);
      return;
    }
    if (e.key === "Enter" && query.trim()) {
      navigate("/courses");
      setQuery("");
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      <IoSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-green-500 text-base" />
      <input
        type="text"
        placeholder={placeholder}
        aria-label={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleSearch}
        className="w-full h-9 pl-9 pr-3 rounded-full text-sm bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-colors"
      />
    </div>
  );
};

export default Search;
