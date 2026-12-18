"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AdminUser,
  ContactMessage,
  Customer,
  InquiryStatus,
  MealPlan,
  Order,
  OrderStatus,
  Recipe,
  Review,
} from "@/types/admin";
import { ApiError, adminApiRequest } from "@/lib/api";
import {
  INITIAL_CUSTOMERS,
  INITIAL_INQUIRIES,
  INITIAL_MEAL_PLANS,
  INITIAL_ORDERS,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
} from "@/lib/mock-data";
import { slugify } from "@/lib/utils";

export interface ToastMessage {
  message: string;
  type: "success" | "error";
}

interface DashboardResponse {
  success: boolean;
  orders: Order[];
  recipes: Recipe[];
  mealPlans: MealPlan[];
  customers: Customer[];
  reviews: Review[];
  inquiries: ContactMessage[];
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AdminDataContextValue {
  admin: AdminUser | null;
  token: string | null;
  authReady: boolean;
  loadingData: boolean;
  apiConnected: boolean;
  apiError: string | null;
  clearApiError: () => void;
  toast: ToastMessage | null;
  dismissToast: () => void;

  login: (email: string, password: string) => Promise<ActionResult>;
  logout: () => void;
  refreshDashboard: () => Promise<void>;

  orders: Order[];
  recipes: Recipe[];
  mealPlans: MealPlan[];
  customers: Customer[];
  reviews: Review[];
  inquiries: ContactMessage[];

  updateOrderStatus: (orderId: number, status: OrderStatus) => Promise<ActionResult>;
  updateOrderTemp: (orderId: number, temp: string) => Promise<ActionResult>;

  createRecipe: (
    payload: Omit<Recipe, "id" | "slug" | "rating" | "reviews_count" | "created_at">
  ) => Promise<ActionResult>;
  updateRecipe: (
    recipeId: number,
    updates: Partial<Recipe>
  ) => Promise<ActionResult>;
  deleteRecipe: (recipeId: number) => Promise<ActionResult>;

  toggleMealPlanPause: (planId: number) => Promise<ActionResult>;

  toggleReviewApproval: (reviewId: number) => Promise<ActionResult>;
  deleteReview: (reviewId: number) => Promise<ActionResult>;

  updateInquiryStatus: (
    inquiryId: number,
    status: InquiryStatus
  ) => Promise<ActionResult>;
}

const AdminDataContext = createContext<AdminDataContextValue | undefined>(
  undefined
);

const TOKEN_KEY = "wayora_admin_token_v1";
const USER_KEY = "wayora_admin_user_v1";

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [recipes, setRecipes] = useState<Recipe[]>(INITIAL_RECIPES);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>(INITIAL_MEAL_PLANS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [inquiries, setInquiries] = useState<ContactMessage[]>(INITIAL_INQUIRIES);

  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      setToast({ message, type });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.type === "error" ? 4200 : 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const logout = useCallback(() => {
    setAdmin(null);
    setToken(null);
    setApiConnected(false);
    setApiError(null);
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleApiFailure = useCallback(
    (err: unknown, fallback: string): string => {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        const msg = "Your admin session expired. Please sign in again.";
        showToast(msg, "error");
        return msg;
      }
      const msg = err instanceof Error ? err.message : fallback;
      showToast(msg, "error");
      return msg;
    },
    [logout, showToast]
  );

  const fetchDashboard = useCallback(
    async (authToken: string): Promise<boolean> => {
      setLoadingData(true);
      try {
        const data = await adminApiRequest<DashboardResponse>("/dashboard", {
          token: authToken,
        });
        setOrders(Array.isArray(data.orders) ? data.orders : []);
        setRecipes(Array.isArray(data.recipes) ? data.recipes : []);
        setMealPlans(Array.isArray(data.mealPlans) ? data.mealPlans : []);
        setCustomers(Array.isArray(data.customers) ? data.customers : []);
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setInquiries(Array.isArray(data.inquiries) ? data.inquiries : []);
        setApiConnected(true);
        setApiError(null);
        return true;
      } catch (err) {
        setApiConnected(false);
        if (err instanceof ApiError && err.status === 401) {
          logout();
          showToast("Session expired. Please sign in again.", "error");
        } else {
          setApiError(
            err instanceof Error
              ? err.message
              : "Could not load live data from Wayora Admin API."
          );
        }
        return false;
      } finally {
        setLoadingData(false);
      }
    },
    [logout, showToast]
  );

  useEffect(() => {
    try {
      const savedToken = window.localStorage.getItem(TOKEN_KEY);
      const savedUser = window.localStorage.getItem(USER_KEY);
      if (savedToken && savedUser) {
        const parsedUser = JSON.parse(savedUser) as AdminUser;
        setToken(savedToken);
        setAdmin(parsedUser);
        fetchDashboard(savedToken);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setAuthReady(true);
    }
  }, [fetchDashboard]);

  const refreshDashboard = useCallback(async () => {
    if (!token) return;
    const ok = await fetchDashboard(token);
    if (ok) {
      showToast("Dashboard synced with wayora_db", "success");
    } else {
      showToast("Failed to sync with backend API", "error");
    }
  }, [token, fetchDashboard, showToast]);

  const login = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      try {
        const res = await adminApiRequest<{
          success: boolean;
          token: string;
          admin: AdminUser;
        }>("/login", {
          method: "POST",
          body: { email, password },
        });
        setToken(res.token);
        setAdmin(res.admin);
        setApiConnected(true);
        setApiError(null);
        try {
          window.localStorage.setItem(TOKEN_KEY, res.token);
          window.localStorage.setItem(USER_KEY, JSON.stringify(res.admin));
        } catch {
          // ignore
        }
        await fetchDashboard(res.token);
        showToast(`Welcome back, ${res.admin.name.split(" ")[0]}!`, "success");
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : "Could not sign in. Ensure backend is running on port 8001.",
        };
      }
    },
    [fetchDashboard, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: number, status: OrderStatus): Promise<ActionResult> => {
      const snapshot = orders;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/orders/${orderId}`, {
            method: "PATCH",
            token,
            body: { status },
          });
          showToast(`Order status updated to ${status.replace("_", " ")}`, "success");
          return { ok: true };
        } catch (err) {
          setOrders(snapshot);
          const error = handleApiFailure(err, "Failed to update order status.");
          return { ok: false, error };
        }
      }

      showToast(`Order status updated to ${status.replace("_", " ")}`, "success");
      return { ok: true };
    },
    [orders, token, apiConnected, showToast, handleApiFailure]
  );

  const updateOrderTemp = useCallback(
    async (orderId: number, chilled_temp: string): Promise<ActionResult> => {
      const snapshot = orders;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, chilled_temp } : o))
      );

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/orders/${orderId}`, {
            method: "PATCH",
            token,
            body: { chilled_temp },
          });
          return { ok: true };
        } catch (err) {
          setOrders(snapshot);
          const error = handleApiFailure(err, "Failed to save box temperature.");
          return { ok: false, error };
        }
      }
      return { ok: true };
    },
    [orders, token, apiConnected, handleApiFailure]
  );

  const createRecipe = useCallback(
    async (
      payload: Omit<
        Recipe,
        "id" | "slug" | "rating" | "reviews_count" | "created_at"
      >
    ): Promise<ActionResult> => {
      if (token && apiConnected) {
        try {
          const res = await adminApiRequest<{ success: boolean; recipe: Recipe }>(
            "/recipes",
            { method: "POST", token, body: payload }
          );
          setRecipes((prev) => [res.recipe, ...prev]);
          showToast(`Created recipe "${res.recipe.name}"`, "success");
          return { ok: true };
        } catch (err) {
          const error = handleApiFailure(err, "Could not create recipe.");
          return { ok: false, error };
        }
      }

      setRecipes((prev) => {
        const nextId = prev.length ? Math.max(...prev.map((r) => r.id)) + 1 : 1;
        return [
          {
            ...payload,
            id: nextId,
            slug: slugify(payload.name),
            rating: "5.0",
            reviews_count: 0,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ];
      });
      showToast(`Created recipe "${payload.name}"`, "success");
      return { ok: true };
    },
    [token, apiConnected, showToast, handleApiFailure]
  );

  const updateRecipe = useCallback(
    async (recipeId: number, updates: Partial<Recipe>): Promise<ActionResult> => {
      const snapshot = recipes;
      setRecipes((prev) =>
        prev.map((r) =>
          r.id === recipeId
            ? {
                ...r,
                ...updates,
                slug: updates.name ? slugify(updates.name) : r.slug,
              }
            : r
        )
      );

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/recipes/${recipeId}`, {
            method: "PATCH",
            token,
            body: updates,
          });
          showToast("Recipe updated", "success");
          return { ok: true };
        } catch (err) {
          setRecipes(snapshot);
          const error = handleApiFailure(err, "Failed to update recipe.");
          return { ok: false, error };
        }
      }

      showToast("Recipe updated", "success");
      return { ok: true };
    },
    [recipes, token, apiConnected, showToast, handleApiFailure]
  );

  const deleteRecipe = useCallback(
    async (recipeId: number): Promise<ActionResult> => {
      const snapshot = recipes;
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/recipes/${recipeId}`, {
            method: "DELETE",
            token,
          });
          showToast("Recipe removed", "success");
          return { ok: true };
        } catch (err) {
          setRecipes(snapshot);
          const error = handleApiFailure(err, "Failed to delete recipe.");
          return { ok: false, error };
        }
      }

      showToast("Recipe removed", "success");
      return { ok: true };
    },
    [recipes, token, apiConnected, showToast, handleApiFailure]
  );

  const toggleMealPlanPause = useCallback(
    async (planId: number): Promise<ActionResult> => {
      const snapshot = mealPlans;
      const target = mealPlans.find((p) => p.id === planId);
      if (!target) return { ok: false, error: "Meal plan not found." };
      const nextPaused = !target.is_paused;

      setMealPlans((prev) =>
        prev.map((p) => (p.id === planId ? { ...p, is_paused: nextPaused } : p))
      );

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/meal-plans/${planId}`, {
            method: "PATCH",
            token,
            body: { is_paused: nextPaused },
          });
          showToast(
            nextPaused ? "Meal plan paused" : "Meal plan resumed",
            "success"
          );
          return { ok: true };
        } catch (err) {
          setMealPlans(snapshot);
          const error = handleApiFailure(err, "Failed to update meal plan.");
          return { ok: false, error };
        }
      }

      showToast(nextPaused ? "Meal plan paused" : "Meal plan resumed", "success");
      return { ok: true };
    },
    [mealPlans, token, apiConnected, showToast, handleApiFailure]
  );

  const toggleReviewApproval = useCallback(
    async (reviewId: number): Promise<ActionResult> => {
      const snapshot = reviews;
      const target = reviews.find((r) => r.id === reviewId);
      if (!target) return { ok: false, error: "Review not found." };
      const nextApproved = !target.is_approved;

      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, is_approved: nextApproved } : r
        )
      );

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/reviews/${reviewId}`, {
            method: "PATCH",
            token,
            body: { is_approved: nextApproved },
          });
          showToast(
            nextApproved ? "Review published" : "Review hidden",
            "success"
          );
          return { ok: true };
        } catch (err) {
          setReviews(snapshot);
          const error = handleApiFailure(err, "Failed to update review.");
          return { ok: false, error };
        }
      }

      showToast(nextApproved ? "Review published" : "Review hidden", "success");
      return { ok: true };
    },
    [reviews, token, apiConnected, showToast, handleApiFailure]
  );

  const deleteReview = useCallback(
    async (reviewId: number): Promise<ActionResult> => {
      const snapshot = reviews;
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/reviews/${reviewId}`, {
            method: "DELETE",
            token,
          });
          showToast("Review deleted", "success");
          return { ok: true };
        } catch (err) {
          setReviews(snapshot);
          const error = handleApiFailure(err, "Failed to delete review.");
          return { ok: false, error };
        }
      }

      showToast("Review deleted", "success");
      return { ok: true };
    },
    [reviews, token, apiConnected, showToast, handleApiFailure]
  );

  const updateInquiryStatus = useCallback(
    async (inquiryId: number, status: InquiryStatus): Promise<ActionResult> => {
      const snapshot = inquiries;
      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiryId ? { ...i, status } : i))
      );

      if (token && apiConnected) {
        try {
          await adminApiRequest(`/inquiries/${inquiryId}`, {
            method: "PATCH",
            token,
            body: { status },
          });
          showToast(`Inquiry marked ${status.replace("_", " ")}`, "success");
          return { ok: true };
        } catch (err) {
          setInquiries(snapshot);
          const error = handleApiFailure(err, "Failed to update inquiry.");
          return { ok: false, error };
        }
      }

      showToast(`Inquiry marked ${status.replace("_", " ")}`, "success");
      return { ok: true };
    },
    [inquiries, token, apiConnected, showToast, handleApiFailure]
  );

  const value = useMemo<AdminDataContextValue>(
    () => ({
      admin,
      token,
      authReady,
      loadingData,
      apiConnected,
      apiError,
      clearApiError: () => setApiError(null),
      toast,
      dismissToast: () => setToast(null),
      login,
      logout,
      refreshDashboard,
      orders,
      recipes,
      mealPlans,
      customers,
      reviews,
      inquiries,
      updateOrderStatus,
      updateOrderTemp,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      toggleMealPlanPause,
      toggleReviewApproval,
      deleteReview,
      updateInquiryStatus,
    }),
    [
      admin,
      token,
      authReady,
      loadingData,
      apiConnected,
      apiError,
      toast,
      login,
      logout,
      refreshDashboard,
      orders,
      recipes,
      mealPlans,
      customers,
      reviews,
      inquiries,
      updateOrderStatus,
      updateOrderTemp,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      toggleMealPlanPause,
      toggleReviewApproval,
      deleteReview,
      updateInquiryStatus,
    ]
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
