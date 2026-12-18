"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  AdminUser,
  ContactMessage,
  Customer,
  InquiryStatus,
  KitchenSettings,
  MealPlan,
  Order,
  OrderStatus,
  Recipe,
  Review,
} from "@/types/admin";
import {
  DEMO_ADMIN,
  INITIAL_CUSTOMERS,
  INITIAL_INQUIRIES,
  INITIAL_MEAL_PLANS,
  INITIAL_ORDERS,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from "@/lib/mock-data";
import { slugify } from "@/lib/utils";

interface AdminDataContextValue {
  admin: AdminUser | null;
  authReady: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;

  orders: Order[];
  recipes: Recipe[];
  mealPlans: MealPlan[];
  customers: Customer[];
  reviews: Review[];
  inquiries: ContactMessage[];
  settings: KitchenSettings;

  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  updateOrderTemp: (orderId: number, temp: string) => void;

  createRecipe: (
    payload: Omit<Recipe, "id" | "slug" | "rating" | "reviews_count" | "created_at">
  ) => void;
  updateRecipe: (recipeId: number, updates: Partial<Recipe>) => void;
  deleteRecipe: (recipeId: number) => void;

  toggleMealPlanPause: (planId: number) => void;

  toggleReviewApproval: (reviewId: number) => void;
  deleteReview: (reviewId: number) => void;

  updateInquiryStatus: (inquiryId: number, status: InquiryStatus) => void;

  updateSettings: (updates: Partial<KitchenSettings>) => void;

  resetDemoData: () => void;
}

const AdminDataContext = createContext<AdminDataContextValue | undefined>(undefined);

const AUTH_STORAGE_KEY = "wayora_admin_session_v1";

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(DEMO_ADMIN);
  const [authReady, setAuthReady] = useState(false);

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [recipes, setRecipes] = useState<Recipe[]>(INITIAL_RECIPES);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>(INITIAL_MEAL_PLANS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [inquiries, setInquiries] = useState<ContactMessage[]>(INITIAL_INQUIRIES);
  const [settings, setSettings] = useState<KitchenSettings>(INITIAL_SETTINGS);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved === "logged_out") {
        setAdmin(null);
      } else if (saved) {
        setAdmin(JSON.parse(saved) as AdminUser);
      } else {
        setAdmin(DEMO_ADMIN);
      }
    } catch {
      setAdmin(DEMO_ADMIN);
    } finally {
      setAuthReady(true);
    }
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, error: "Please enter both email and password." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const user: AdminUser =
      cleanEmail === DEMO_ADMIN.email
        ? DEMO_ADMIN
        : {
            id: 2,
            name: cleanEmail
              .split("@")[0]
              .replace(/[._-]+/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase()),
            email: cleanEmail,
            role: "Nutrition Ops",
            avatarInitials: cleanEmail.slice(0, 2).toUpperCase(),
          };

    setAdmin(user);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
    return { ok: true };
  };

  const logout = () => {
    setAdmin(null);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, "logged_out");
    } catch {
      // ignore storage errors
    }
  };

  const updateOrderStatus = (orderId: number, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const updateOrderTemp = (orderId: number, temp: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, chilled_temp: temp } : order
      )
    );
  };

  const createRecipe = (
    payload: Omit<Recipe, "id" | "slug" | "rating" | "reviews_count" | "created_at">
  ) => {
    setRecipes((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1;
      const newRecipe: Recipe = {
        ...payload,
        id: nextId,
        slug: slugify(payload.name),
        rating: "5.0",
        reviews_count: 0,
        created_at: new Date().toISOString(),
      };
      return [newRecipe, ...prev];
    });
  };

  const updateRecipe = (recipeId: number, updates: Partial<Recipe>) => {
    setRecipes((prev) =>
      prev.map((recipe) =>
        recipe.id === recipeId
          ? {
              ...recipe,
              ...updates,
              slug: updates.name ? slugify(updates.name) : recipe.slug,
            }
          : recipe
      )
    );
  };

  const deleteRecipe = (recipeId: number) => {
    setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId));
  };

  const toggleMealPlanPause = (planId: number) => {
    setMealPlans((prev) =>
      prev.map((plan) =>
        plan.id === planId ? { ...plan, is_paused: !plan.is_paused } : plan
      )
    );
  };

  const toggleReviewApproval = (reviewId: number) => {
    setReviews((prev) =>
      prev.map((review) =>
        review.id === reviewId
          ? { ...review, is_approved: !review.is_approved }
          : review
      )
    );
  };

  const deleteReview = (reviewId: number) => {
    setReviews((prev) => prev.filter((review) => review.id !== reviewId));
  };

  const updateInquiryStatus = (inquiryId: number, status: InquiryStatus) => {
    setInquiries((prev) =>
      prev.map((item) => (item.id === inquiryId ? { ...item, status } : item))
    );
  };

  const updateSettings = (updates: Partial<KitchenSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const resetDemoData = () => {
    setOrders(INITIAL_ORDERS);
    setRecipes(INITIAL_RECIPES);
    setMealPlans(INITIAL_MEAL_PLANS);
    setCustomers(INITIAL_CUSTOMERS);
    setReviews(INITIAL_REVIEWS);
    setInquiries(INITIAL_INQUIRIES);
    setSettings(INITIAL_SETTINGS);
  };

  const value = useMemo<AdminDataContextValue>(
    () => ({
      admin,
      authReady,
      login,
      logout,
      orders,
      recipes,
      mealPlans,
      customers,
      reviews,
      inquiries,
      settings,
      updateOrderStatus,
      updateOrderTemp,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      toggleMealPlanPause,
      toggleReviewApproval,
      deleteReview,
      updateInquiryStatus,
      updateSettings,
      resetDemoData,
    }),
    [admin, authReady, orders, recipes, mealPlans, customers, reviews, inquiries, settings]
  );

  return (
    <AdminDataContext.Provider value={value}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) {
    throw new Error("useAdminData must be used inside AdminDataProvider");
  }
  return ctx;
}
