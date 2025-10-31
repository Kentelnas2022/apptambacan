"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/supabaseClient";
import AuthForm from "../components/AuthForm";

// === Official Components ===
import Header from "./components-official/Header";
import NavigationTabs from "./components-official/NavigationTabs";
import Dashboard from "./components-official/Dashboard";
import Schedule from "./components-official/Schedule";
import SMS from "./components-official/SMS";
import Reports from "./components-official/Reports";
import Education from "./components-official/Education";

// === Icons ===
const LogoIcon = ({ className = "w-16 h-16" }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="45" fill="currentColor" />
  </svg>
);

const ArrowRightIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
  </svg>
);

// === Splash Screen ===
function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white animate-fadeOut">
      <div className="animate-pulse">
        <LogoIcon className="w-24 h-24 text-blue-600" />
      </div>
    </div>
  );
}

// === Onboarding Slides ===
const onboardingSlides = [
  {
    image: "/img/welcome.png",
    title: "Check Your Collection Schedule",
    description: "Stay informed about your next waste collection day no more missed pickups!",
  },
  {
    image: "/img/recycle.png",
    title: "Segregate Waste Properly",
    description: "Learn proper waste segregation and contribute to a cleaner Tambacan community.",
  },
  {
    image: "/img/report.png",
    title: "Track Reports",
    description: "Report missed collections, view responses, and track the status of your requests.",
  },
];

// === Onboarding Screen ===
function OnboardingScreen({ onComplete }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slide = onboardingSlides[currentSlide];

  const handleNext = () => {
    if (currentSlide < onboardingSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="flex flex-col h-full p-6 bg-white">
      <div className="flex justify-end">
        <button
          onClick={onComplete}
          className="px-4 py-2 text-sm font-medium text-gray-500 rounded-lg"
        >
          Skip
        </button>
      </div>

      <div className="flex flex-col items-center justify-center flex-grow text-center">
        <img
          src={slide.image}
          alt={slide.title}
          className="w-64 h-64 mb-12 rounded-full"
          onError={(e) => (e.currentTarget.src = 'https://placehold.co/300x300?text=Image')}
        />
        <h2 className="text-2xl font-bold text-gray-800">{slide.title}</h2>
        <p className="mt-2 text-gray-500">{slide.description}</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          {onboardingSlides.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full ${index === currentSlide ? 'bg-blue-600' : 'bg-gray-300'}`}
            />
          ))}
        </div>
        <button
          onClick={handleNext}
          className="flex items-center justify-center w-16 h-16 text-white bg-blue-600 rounded-full shadow-lg"
        >
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}

// === MAIN COMBINED PAGE ===
export default function Page() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [view, setView] = useState("splash"); // splash | onboarding | auth
  const [isMobile, setIsMobile] = useState(false);

  // ✅ Detect if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // ✅ Show splash + onboarding only for mobile
  useEffect(() => {
    if (isMobile) {
      const timer = setTimeout(() => {
        setView("onboarding");
      }, 2000);
      return () => clearTimeout(timer);
    } else {
      // skip onboarding on desktop
      setView("auth");
    }
  }, [isMobile]);

  // ✅ Check session once logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;

        const user = session?.user;
        if (!user) {
          setLoading(false);
          return;
        }

        const { data: userRecord, error: userError } = await supabase
          .from("users")
          .select("email, role")
          .eq("email", user.email)
          .single();

        if (userError || !userRecord) {
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        // ✅ Allow access if official/admin
        if (["official", "admin"].includes(userRecord.role)) {
          setIsAuthorized(true);
        }
        setLoading(false);
      } catch (err) {
        console.error("Auth check failed:", err.message);
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // === MOBILE FLOW ===
  if (isMobile) {
    if (view === "splash") return <SplashScreen />;
    if (view === "onboarding") return <OnboardingScreen onComplete={() => setView("auth")} />;
    if (view === "auth") return <div className="h-screen"><AuthForm /></div>;
  }

  // === DESKTOP FLOW (Dashboard after auth) ===
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg font-semibold text-gray-700">Loading...</p>
      </div>
    );
  }

  if (!isAuthorized) return <div className="h-screen"><AuthForm /></div>;

  return (
    <div className="bg-white min-h-screen">
      <Header />
      <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="container mx-auto px-4 py-8 space-y-8">
        {activeTab === "Dashboard" && <Dashboard />}
        {activeTab === "Schedule" && <Schedule />}
        {activeTab === "SMS Alerts" && <SMS />}
        {activeTab === "Reports" && <Reports />}
        {activeTab === "Education" && <Education />}
      </main>
    </div>
  );
}
