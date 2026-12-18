"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useAdminData } from "@/context/AdminDataContext";
import { Badge } from "@/components/ui/Badge";
import { cn, formatCurrency } from "@/lib/utils";
import type { PetType, Recipe } from "@/types/admin";

const CATEGORIES = ["All", "Cats", "Dogs", "Kittens & Puppies"] as const;

interface RecipeFormState {
  name: string;
  category: Recipe["category"];
  pet_type: PetType;
  badge: string;
  protein: string;
  moisture: string;
  calories: string;
  price: string;
  superfoods: string;
  image: string;
  description: string;
  is_active: boolean;
}

const EMPTY_FORM: RecipeFormState = {
  name: "",
  category: "Cats",
  pet_type: "cat",
  badge: "Chef Special",
  protein: "42% Protein",
  moisture: "78% Moisture",
  calories: "390 kcal / cup",
  price: "25.00",
  superfoods: "Wild Salmon, Organic Pumpkin, Flaxseed",
  image:
    "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=85",
  description: "",
  is_active: true,
};

export default function RecipesPage() {
  const { recipes, createRecipe, updateRecipe, deleteRecipe } = useAdminData();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RecipeFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (category !== "All" && r.category !== category) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.badge || "").toLowerCase().includes(q) ||
        r.superfoods.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [recipes, search, category]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (recipe: Recipe) => {
    setEditingId(recipe.id);
    setFormError(null);
    setForm({
      name: recipe.name,
      category: recipe.category,
      pet_type: recipe.pet_type,
      badge: recipe.badge || "",
      protein: recipe.protein,
      moisture: recipe.moisture,
      calories: recipe.calories,
      price: recipe.price.toFixed(2),
      superfoods: recipe.superfoods.join(", "),
      image: recipe.image,
      description: recipe.description,
      is_active: recipe.is_active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedPrice = Number.parseFloat(form.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError("Please enter a valid non-negative price.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      pet_type: form.pet_type,
      badge: form.badge.trim() || null,
      protein: form.protein.trim(),
      moisture: form.moisture.trim(),
      calories: form.calories.trim(),
      price: parsedPrice,
      superfoods: form.superfoods
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image.trim() || EMPTY_FORM.image,
      description: form.description.trim(),
      is_active: form.is_active,
    };

    setSaving(true);
    const result = editingId
      ? await updateRecipe(editingId, payload)
      : await createRecipe(payload);
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error || "Could not save recipe. Please try again.");
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="rounded-3xl bg-white border border-[#F7D4E3] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer",
                category === cat
                  ? "bg-[#2A1621] text-white"
                  : "bg-[#FFF0F5] text-[#5B4756] hover:bg-[#FFE0EC]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-[#E8457A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipes or superfoods..."
              className="w-full rounded-2xl border border-[#F7D4E3] bg-[#FFF8FB] pl-10 pr-4 py-2 text-sm outline-none focus:border-[#E8457A] focus:bg-white transition"
            />
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8457A] to-[#D43F73] hover:brightness-105 text-white px-4 py-2.5 text-xs font-semibold shadow-sm shadow-[#E8457A]/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Recipe
          </button>
        </div>
      </div>

      {/* Recipes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredRecipes.map((recipe) => (
          <div
            key={recipe.id}
            className={cn(
              "rounded-3xl bg-white border border-[#F7D4E3] overflow-hidden flex flex-col hover:shadow-md hover:shadow-[#E8457A]/10 transition-shadow",
              !recipe.is_active && "opacity-75"
            )}
          >
            <div className="relative h-44 bg-[#FFE8F1]">
              <img
                src={recipe.image}
                alt={recipe.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                {recipe.badge && <Badge variant="dark">{recipe.badge}</Badge>}
                <Badge variant={recipe.is_active ? "emerald" : "rose"}>
                  {recipe.is_active ? "Live" : "Hidden"}
                </Badge>
              </div>
              <div className="absolute bottom-3 right-3 rounded-full bg-white/95 backdrop-blur-xs px-3 py-1 text-xs font-bold text-[#2A1621] shadow-xs">
                {formatCurrency(recipe.price)}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between text-[11px] text-[#7D6E85] mb-1">
                  <span className="font-semibold uppercase tracking-wider text-[#E8457A]">
                    {recipe.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#2A1621]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {recipe.rating} ({recipe.reviews_count})
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-[#2A1621]">
                  {recipe.name}
                </h3>
                <p className="text-xs text-[#7D6E85] mt-1.5 line-clamp-2 leading-relaxed">
                  {recipe.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="neutral">{recipe.protein}</Badge>
                  <Badge variant="neutral">{recipe.moisture}</Badge>
                  <Badge variant="neutral">{recipe.calories}</Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {recipe.superfoods.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg bg-[#FFE4EE] text-[#C82A62] px-2 py-0.5 text-[11px] font-medium"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#F7D4E3] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateRecipe(recipe.id, { is_active: !recipe.is_active })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4756] hover:text-[#E8457A] cursor-pointer"
                >
                  {recipe.is_active ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide from store
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Publish recipe
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(recipe)}
                    className="rounded-xl p-2 bg-[#FFF0F5] hover:bg-[#2A1621] hover:text-white cursor-pointer"
                    title="Edit recipe"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRecipe(recipe.id)}
                    className="rounded-xl p-2 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                    title="Delete recipe"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Animated Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#2A1621]/45 backdrop-blur-xs"
              onClick={() => setModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#F7D4E3] shadow-2xl"
            >
              <div className="sticky top-0 bg-white border-b border-[#F7D4E3] px-6 py-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#2A1621]">
                  {editingId ? "Edit Signature Recipe" : "Create New Recipe"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl p-1.5 hover:bg-[#FFF0F5] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {formError && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Recipe Name
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Wild Salmon & Pumpkin Bisque"
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => {
                        const cat = e.target.value as Recipe["category"];
                        setForm({
                          ...form,
                          category: cat,
                          pet_type: cat === "Dogs" ? "dog" : "cat",
                        });
                      }}
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    >
                      <option value="Cats">Cats</option>
                      <option value="Dogs">Dogs</option>
                      <option value="Kittens & Puppies">Kittens & Puppies</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Price (USD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Badge Label
                    </label>
                    <input
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Protein
                    </label>
                    <input
                      required
                      value={form.protein}
                      onChange={(e) =>
                        setForm({ ...form, protein: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Moisture
                    </label>
                    <input
                      required
                      value={form.moisture}
                      onChange={(e) =>
                        setForm({ ...form, moisture: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Calories
                    </label>
                    <input
                      required
                      value={form.calories}
                      onChange={(e) =>
                        setForm({ ...form, calories: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Superfoods (comma-separated)
                    </label>
                    <input
                      value={form.superfoods}
                      onChange={(e) =>
                        setForm({ ...form, superfoods: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Image URL
                    </label>
                    <input
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#5B4756] mb-1">
                      Description
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#F7D4E3] bg-[#FFF8FB] px-3.5 py-2.5 text-sm outline-none focus:border-[#E8457A] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F7D4E3]">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#2A1621] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) =>
                        setForm({ ...form, is_active: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#E8457A]"
                    />
                    Visible on Wayora storefront
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="rounded-xl px-4 py-2 text-xs font-semibold text-[#5B4756] hover:bg-[#FFF0F5] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8457A] to-[#D43F73] hover:brightness-105 text-white px-5 py-2.5 text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                    >
                      {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {saving
                        ? "Saving..."
                        : editingId
                        ? "Save Changes"
                        : "Create Recipe"}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
