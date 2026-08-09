import { useMemo, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import Navbar          from "../../components/Home/Navbar";
import Hero            from "../../components/Home/Hero";
import Categories      from "../../components/Home/Categories";
import PopularProducts from "../../components/Home/PopularProducts";
import HowItWorks      from "../../components/Home/HowItWorks";
import Benefits        from "../../components/Home/Benefits";
import Footer          from "../../components/Home/Footer";

import { getCatalog } from "../../services/rentalServise";

// Fallback static categories shown while API loads
import { categories as STATIC_CATEGORIES } from "../../data/homeData";

export default function Home() {
  const navigate = useNavigate();

  // =====================================================
  // API STATE
  // =====================================================

  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState(STATIC_CATEGORIES);
  const [apiLoading, setApiLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    setApiLoading(true);
    try {
      const res  = await getCatalog({ limit: 8, sort: "popular" });
      const data = res.data?.data || res.data || [];
      const list = Array.isArray(data) ? data : data.products || [];
      setProducts(list);

      // Derive unique categories from the returned products
      const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
      if (cats.length > 0) {
        setCategories(cats.map((c) => ({ name: c, icon: null })));
      }
    } catch {
      // On failure keep static fallback data silent — no error banner on homepage
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // =====================================================
  // SEARCH STATE
  // =====================================================

  const [search,        setSearch]        = useState("");
  const [startDate,     setStartDate]     = useState("");
  const [endDate,       setEndDate]       = useState("");
  const [category,      setCategory]      = useState("All Categories");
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
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
    });
  };

  // =====================================================
  // FILTER PRODUCTS (client-side preview for hero section)
  // =====================================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = search.trim().toLowerCase();
      const matchesSearch =
        searchText === "" ||
        (product.name  || "").toLowerCase().includes(searchText) ||
        (product.category || "").toLowerCase().includes(searchText);
      const matchesCategory =
        category === "All Categories" || product.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  // =====================================================
  // SEARCH — navigate to catalog with query params
  // =====================================================

  const handleSearch = () => {
    if (startDate && endDate && endDate < startDate) {
      setSearchMessage("End date cannot be before the start date.");
      return;
    }
    setSearchMessage("");
    const params = new URLSearchParams();
    if (search.trim())              params.set("search",    search.trim());
    if (startDate)                  params.set("startDate", startDate);
    if (endDate)                    params.set("endDate",   endDate);
    if (category !== "All Categories") params.set("category", category);
    navigate(params.toString() ? `/catalog?${params.toString()}` : "/catalog");
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/catalog?category=${encodeURIComponent(categoryName)}`);
  };

  const handleViewAll = () => navigate("/catalog");

  const handleRent = (product) => {
    navigate(`/product/${product.id || product._id}`);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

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

      <Categories
        onCategoryClick={handleCategoryClick}
        onViewAll={handleViewAll}
      />

      <PopularProducts
        products={filteredProducts}
        loading={apiLoading}
        onViewAll={handleViewAll}
        onRent={handleRent}
      />

      <HowItWorks />

      <Benefits />

      <Footer />
    </div>
  );
}