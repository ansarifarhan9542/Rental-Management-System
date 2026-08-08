import {
  Bike,
  Smartphone,
  Laptop,
  Camera,
  Projector,
  Speaker,
  Wrench,
  Sofa,
  Gamepad2,
  WashingMachine,
  Tent,
  Package,
  Search,
  CalendarDays,
  CreditCard,
  Truck,
  RefreshCw,
} from "lucide-react";

/* =========================================================
   CATEGORIES
========================================================= */

export const categories = [
  {
    name: "Cars & Bikes",
    slug: "cars-bikes",
    count: "45+ items",
    icon: Bike,
  },
  {
    name: "Electronics",
    slug: "electronics",
    count: "150+ items",
    icon: Smartphone,
  },
  {
    name: "Laptops",
    slug: "laptops",
    count: "80+ items",
    icon: Laptop,
  },
  {
    name: "Cameras",
    slug: "cameras",
    count: "120+ items",
    icon: Camera,
  },
  {
    name: "Projectors",
    slug: "projectors",
    count: "60+ items",
    icon: Projector,
  },
  {
    name: "Audio",
    slug: "audio",
    count: "90+ items",
    icon: Speaker,
  },
  {
    name: "Tools",
    slug: "tools",
    count: "70+ items",
    icon: Wrench,
  },
  {
    name: "Furniture",
    slug: "furniture",
    count: "50+ items",
    icon: Sofa,
  },
  {
    name: "Gaming",
    slug: "gaming",
    count: "40+ items",
    icon: Gamepad2,
  },
  {
    name: "Home Appliances",
    slug: "home-appliances",
    count: "65+ items",
    icon: WashingMachine,
  },
  {
    name: "Outdoor",
    slug: "outdoor",
    count: "55+ items",
    icon: Tent,
  },
  {
    name: "Event Equipment",
    slug: "event-equipment",
    count: "110+ items",
    icon: Package,
  },
];

/* =========================================================
   PRODUCTS
========================================================= */

export const products = [
  {
    id: 1,
    name: "Royal Enfield Classic 350",
    category: "Cars & Bikes",
    price: 899,
    rating: 4.9,
    reviews: 142,
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Royal+Enfield+Classic+350",
  },

  {
    id: 2,
    name: "Honda Activa Scooter",
    category: "Cars & Bikes",
    price: 499,
    rating: 4.8,
    reviews: 126,
    image:
      "https://images.unsplash.com/photo-1558981285-6f0c94958bb6?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/fdf2f8/be185d?text=Honda+Activa",
  },

  {
    id: 3,
    name: "MacBook Air M2",
    category: "Laptops",
    price: 799,
    rating: 4.9,
    reviews: 218,
    image:
      "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=MacBook+Air+M2",
  },

  {
    id: 4,
    name: "iPhone 15 Pro",
    category: "Electronics",
    price: 699,
    rating: 4.9,
    reviews: 187,
    image:
      "https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f1f5f9/334155?text=iPhone+15+Pro",
  },

  {
    id: 5,
    name: "Canon EOS R50 Camera",
    category: "Cameras",
    price: 850,
    rating: 4.8,
    reviews: 104,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Canon+EOS+R50",
  },

  {
    id: 6,
    name: "4K Home Projector",
    category: "Projectors",
    price: 999,
    rating: 4.7,
    reviews: 76,
    image:
      "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/fdf2f8/be185d?text=4K+Projector",
  },

  {
    id: 7,
    name: "JBL Party Speaker",
    category: "Audio",
    price: 599,
    rating: 4.8,
    reviews: 92,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=JBL+Speaker",
  },

  {
    id: 8,
    name: "PlayStation 5",
    category: "Gaming",
    price: 749,
    rating: 4.9,
    reviews: 165,
    image:
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f1f5f9/334155?text=PlayStation+5",
  },

  {
    id: 9,
    name: "Bosch Professional Drill",
    category: "Tools",
    price: 349,
    rating: 4.8,
    reviews: 68,
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Power+Drill",
  },

  {
    id: 10,
    name: "4 Person Camping Tent",
    category: "Outdoor",
    price: 399,
    rating: 4.7,
    reviews: 54,
    image:
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f0fdf4/166534?text=Camping+Tent",
  },

  {
    id: 11,
    name: "Modern Office Chair",
    category: "Furniture",
    price: 299,
    rating: 4.6,
    reviews: 41,
    image:
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f8fafc/334155?text=Office+Chair",
  },

  {
    id: 12,
    name: "DJI Mini Drone",
    category: "Electronics",
    price: 899,
    rating: 4.9,
    reviews: 91,
    image:
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=DJI+Mini+Drone",
  },

  {
    id: 13,
    name: "Toyota Car Rental",
    category: "Cars & Bikes",
    price: 2499,
    rating: 4.8,
    reviews: 88,
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Car+Rental",
  },

  {
    id: 14,
    name: "Samsung Galaxy Smartphone",
    category: "Electronics",
    price: 499,
    rating: 4.8,
    reviews: 113,
    image:
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f1f5f9/334155?text=Samsung+Galaxy",
  },

  {
    id: 15,
    name: "Washing Machine",
    category: "Home Appliances",
    price: 699,
    rating: 4.7,
    reviews: 63,
    image:
      "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Washing+Machine",
  },

  {
    id: 16,
    name: "Sofa Set",
    category: "Furniture",
    price: 899,
    rating: 4.6,
    reviews: 52,
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f8fafc/334155?text=Sofa+Set",
  },
];

/* =========================================================
   HOW IT WORKS
========================================================= */

export const steps = [
  {
    number: 1,
    title: "Choose Product",
    description: "Browse and select the product you need.",
    icon: Search,
  },

  {
    number: 2,
    title: "Select Dates",
    description: "Pick your rental start and end dates.",
    icon: CalendarDays,
  },

  {
    number: 3,
    title: "Pay Securely",
    description: "Pay the deposit online securely.",
    icon: CreditCard,
  },

  {
    number: 4,
    title: "Collect or Delivery",
    description: "Collect from store or get it delivered.",
    icon: Truck,
  },

  {
    number: 5,
    title: "Use & Enjoy",
    description: "Use the product for your needs.",
    icon: Package,
  },

  {
    number: 6,
    title: "Return & Refund",
    description: "Return the product and get your deposit back.",
    icon: RefreshCw,
  },
];