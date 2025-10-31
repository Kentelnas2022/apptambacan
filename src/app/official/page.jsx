"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/supabaseClient";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

// --- Mga Component sa SULOD sa dashboard ---
// (Mao ra gihapon ni gikan sa imong components-official folder)
import Dashboard from "./components-official/Dashboard";
import Schedule from "./components-official/Schedule";
import SMS from "./components-official/SMS";
import Reports from "./components-official/Reports";
import Education from "./components-official/Education";

// --- Bag-ong Icons para sa Sidebar ---
import {
  LayoutDashboard,
  Calendar,
  MessageSquare,
  FileText,
  BookOpen,
  LogOut,
  Menu,
  X,
  UserCircle, // Placeholder for user icon
} from "lucide-react";

// --- Data para sa atong Sidebar ---
const navItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Schedule", icon: Calendar },
  { name: "SMS Alerts", icon: MessageSquare },
  { name: "Reports", icon: FileText },
  { name: "Education", icon: BookOpen },
];

/**
 * 🎨 Main Dashboard Page
 * Kini na ang mopuli sa imong tibuok Home() function file.
 */
export default function DashboardPage() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const router = useRouter();

  // --- AUTH LOGIC (Wala gi-usab, sakto na ni) ---
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session) {
          router.replace("/login"); // Assumes login page is at /login
          return;
        }
        
        const user = session.user;
        const { data: userRecord, error: userError } = await supabase
          .from("users")
          .select("role")
          .eq("email", user.email)
          .single();

        if (userError || !userRecord || !["official", "admin"].includes(userRecord.role)) {
          await supabase.auth.signOut();
          router.replace("/login");
          return;
        }

        setIsAuthorized(true);
        setLoading(false);
      } catch (err) {
        console.error("Unexpected error during auth check:", err);
        router.replace("/login");
      }
    };
    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  const handlePageChange = (pageName) => {
    setActivePage(pageName);
    setIsSidebarOpen(false); // Close mobile menu after selection
  };

  // --- Loading State ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">Loading Dashboard...</p>
      </div>
    );
  }

  // --- Unauthorized State (dili na ni maabtan pero good practice) ---
  if (!isAuthorized) return null;

  // --- Ang Bag-ong Layout ---
  return (
    <div className="flex min-h-screen bg-gray-100/50 font-inter">
      
      {/* --- Sidebar Component --- */}
      <Sidebar
        activePage={activePage}
        onPageChange={handlePageChange}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        handleLogout={handleLogout}
      />

      {/* --- Main Content Area --- */}
      <div className="flex-1 flex flex-col lg:ml-64">
        
        {/* --- Top Header (Mobile Header + Desktop Content Title) --- */}
        <Header
          activePageTitle={activePage}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* --- Page Content (The part that changes) --- */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activePage === "Dashboard" && <Dashboard />}
          {activePage === "Schedule" && <Schedule />}
          {activePage === "SMS Alerts" && <SMS />}
          {activePage === "Reports" && <Reports />}
          {activePage === "Education" && <Education />}
        </main>
      </div>
    </div>
  );
}

/**
 * 🎨 Sidebar Component
 * Nag-handle sa mobile (overlay) ug desktop (static) view.
 */
function Sidebar({ activePage, onPageChange, isSidebarOpen, setIsSidebarOpen, handleLogout }) {
  return (
    <>
      {/* Mobile: Backdrop (mo-appear kung open ang sidebar) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar (Mobile and Desktop) */}
      <motion.aside
        className="fixed lg:sticky inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0"
        initial={{ x: "-100%" }}
        animate={{ x: isSidebarOpen || window.innerWidth >= 1024 ? "0%" : "-100%" }}
        transition={{ type: "tween", ease: "circOut", duration: 0.3 }}
      >
        {/* Logo/Header */}
        <div className="flex items-center justify-between h-20 p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-800">apptambacan</h1>
          <button
            className="lg:hidden text-gray-500 hover:text-gray-800"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavItem
              key={item.name}
              item={item}
              isActive={activePage === item.name}
              onClick={() => onPageChange(item.name)}
            />
          ))}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-150"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}

/**
 * 🎨 NavItem Component
 * Ang individual link sa sidebar, naay indicator.
 */
function NavItem({ item, isActive, onClick }) {
  const { name, icon: Icon } = item;
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center w-full px-4 py-3 rounded-lg font-medium transition-colors duration-150
        ${
          isActive
            ? "bg-blue-50 text-blue-700" // Active state
            : "text-gray-600 hover:bg-gray-100" // Inactive state
        }`}
    >
      {/* --- ANG PROPER INDICATOR --- */}
      <div
        className={`absolute left-0 w-1 h-6 rounded-r-lg transition-all
s        ${isActive ? "bg-blue-600" : "bg-transparent"}`}
      />
      <Icon className="w-5 h-5 mr-3" />
      <span>{name}</span>
    </button>
  );
}

/**
 * 🎨 Header Component
 * Ang top bar. Naay burger menu sa mobile, ug user info.
 */
function Header({ activePageTitle, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8 bg-white/70 backdrop-blur-sm border-b border-gray-200">
      {/* Mobile Menu Button & Page Title */}
      <div className="flex items-center">
        <button
          className="lg:hidden mr-3 text-gray-600 hover:text-gray-900"
          onClick={onMenuClick}
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl lg:text-3xl font-bold text-gray-800">
          {activePageTitle}
        </h1>
      </div>
      
      {/* User Profile (Placeholder) */}
      <div className="flex items-center">
        <UserCircle className="w-8 h-8 text-gray-400" />
      </div>
    </header>
  );
}