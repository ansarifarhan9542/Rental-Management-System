import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/Home/Navbar";
import Hero from "../../components/Home/Hero";
import Categories from "../../components/Home/Categories";
import PopularProducts from "../../components/Home/PopularProducts";
import HowItWorks from "../../components/Home/HowItWorks";
import Footer from "../../components/Home/Footer";

import {
  categories,
  products,
} from "../../data/homeData";

export default function Home() {
  const navigate = useNavigate();

  // =====================================================
  // SEARCH STATE
  // =====================================================

  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [searchMessage, setSearchMessage] = useState("");

  // =====================================================
  // TODAY'S DATE
  // =====================================================

  const today = new Date().toISOString().split("T")[0];

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date + "T00:00:00").toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // FILTER PRODUCTS
  // =====================================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        searchText === "" ||
        product.name.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All Categories" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch = () => {
    if (startDate && endDate && endDate < startDate) {
      setSearchMessage(
        "End date cannot be before the start date."
      );

      return;
    }

    setSearchMessage("");

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (startDate) {
      params.set("startDate", startDate);
    }

    if (endDate) {
      params.set("endDate", endDate);
    }

    if (category !== "All Categories") {
      params.set("category", category);
    }

    const queryString = params.toString();

    if (queryString) {
      navigate(`/catalog?${queryString}`);
    } else {
      navigate("/catalog");
    }
  };

  // =====================================================
  // CATEGORY CLICK
  // =====================================================

  const handleCategoryClick = (categoryName) => {
    navigate(
      `/catalog?category=${encodeURIComponent(categoryName)}`
    );
  };

  // =====================================================
  // VIEW ALL PRODUCTS
  // =====================================================

  const handleViewAll = () => {
    navigate("/catalog");
  };

  // =====================================================
  // RENT PRODUCT
  // =====================================================

  const handleRent = (product) => {
    navigate(
      `/catalog?search=${encodeURIComponent(product.name)}`
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-white">

      {/* =================================================
          NAVBAR
      ================================================= */}

      <Navbar />

      {/* =================================================
          HERO
      ================================================= */}

      <Hero
        search={search}
        setSearch={setSearch}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        category={category}
        setCategory={setCategory}
        categories={categories}
        today={today}
        formatDate={formatDate}
        handleSearch={handleSearch}
        searchMessage={searchMessage}
      />

      {/* =================================================
          CATEGORIES
      ================================================= */}

      <Categories
        onCategoryClick={handleCategoryClick}
        onViewAll={handleViewAll}
      />

      {/* =================================================
          POPULAR PRODUCTS
      ================================================= */}

      <PopularProducts
        products={filteredProducts}
        onViewAll={handleViewAll}
        onRent={handleRent}
      />

      {/* =================================================
          HOW IT WORKS
      ================================================= */}

      <HowItWorks />

      {/* =================================================
          FOOTER
      ================================================= */}

      <Footer />

    </div>
  );
}