"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from "@/components/dashboard/admin/api";
import type {
  AdminCategory,
  CategoryPayload,
  NoticeMessage,
} from "@/components/dashboard/admin/types";
import { formatDate, getErrorMessage, shortId } from "@/components/dashboard/admin/utils";
import {
  AdminModal,
  adminInputClass,
  adminLabelClass,
} from "@/components/dashboard/admin/ui";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  NoticeBanner,
  PageHeader,
} from "@/components/dashboard/manager/ui";
import {
  Folder,
  Image as ImageIcon,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

type CategoryFormErrors = Partial<Record<"name" | "description" | "image", string>>;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<NoticeMessage | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(
    null
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [formErrors, setFormErrors] = useState<CategoryFormErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = useCallback(
    async (silent = false): Promise<boolean> => {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const data = await getAdminCategories();
        setCategories(data);
        return true;
      } catch (err) {
        console.error("Admin categories error:", err);

        if (silent) {
          setNotice({
            type: "error",
            message: getErrorMessage(err, "Unable to refresh categories."),
          });
        } else {
          setError(
            getErrorMessage(
              err,
              "Unable to load catering categories. Please try again."
            )
          );
        }

        return false;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getAdminCategories();

        if (cancelled) return;

        setCategories(data);
      } catch (err) {
        console.error("Admin categories error:", err);

        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Unable to load catering categories. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const imagePreview = useMemo(() => {
    const value = image.trim();

    if (!value) return "";

    if (
      value.startsWith("http://") ||
      value.startsWith("https://") ||
      value.startsWith("/") ||
      value.startsWith("data:image/")
    ) {
      return value;
    }

    return "";
  }, [image]);

  const clearFieldError = (field: keyof CategoryFormErrors) => {
    setFormErrors((previous) => {
      if (!previous[field]) return previous;

      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setName("");
    setDescription("");
    setImage("");
    setFormErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (category: AdminCategory) => {
    setEditingCategory(category);
    setName(category.name || "");
    setDescription(category.description || "");
    setImage(category.image || "");
    setFormErrors({});
    setFormError("");
    setModalOpen(true);
  };

  const validate = (): CategoryPayload | null => {
    const nextErrors: CategoryFormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Category name must be at least 2 characters.";
    }

    if (description.trim().length > 500) {
      nextErrors.description =
        "Description must be 500 characters or fewer.";
    }

    const trimmedImage = image.trim();

    if (trimmedImage) {
      const isRelativePath = trimmedImage.startsWith("/");
      let isValidUrl = false;

      if (!isRelativePath) {
        try {
          const parsed = new URL(trimmedImage);
          isValidUrl =
            parsed.protocol === "http:" ||
            parsed.protocol === "https:" ||
            parsed.protocol === "data:";
        } catch {
          isValidUrl = false;
        }
      }

      if (!isRelativePath && !isValidUrl) {
        nextErrors.image =
          "Enter a valid image URL starting with http:// or https://.";
      }
    }

    setFormErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return null;

    return {
      name: name.trim(),
      description: description.trim(),
      image: trimmedImage,
    };
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const payload = validate();

    if (!payload) {
      const message = "Please fix the highlighted fields before submitting.";
      setFormError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);

    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory._id, payload);
      } else {
        await createAdminCategory(payload);
      }

      const successMessage = editingCategory
        ? "Category updated successfully!"
        : "Category created successfully!";

      setModalOpen(false);
      await fetchCategories(true);
      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);
    } catch (err) {
      console.error("Category save error:", err);
      const message = getErrorMessage(
        err,
        editingCategory
          ? "Unable to update the category. Please try again."
          : "Unable to create the category. Please try again."
      );
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category: AdminCategory) => {
    const confirmed = window.confirm(
      `Delete category "${category.name}"? Packages that reference this category will keep their stored category ID, and this action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(category._id);
    setNotice(null);

    try {
      await deleteAdminCategory(category._id);
      await fetchCategories(true);
      const successMessage = `Category "${category.name}" deleted successfully!`;
      setNotice({ type: "success", message: successMessage });
      toast.success(successMessage);
    } catch (err) {
      console.error("Delete category error:", err);
      const message = getErrorMessage(err, "Unable to delete the category.");
      setNotice({ type: "error", message });
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout role="Admin">
      <div className="space-y-8">
        <PageHeader
          title="Manage Catering Categories"
          description="Create, update and remove catering categories such as wedding, corporate, birthday and outdoor catering."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              <Plus size={18} />
              Create Category
            </button>
          }
        />

        {notice ? (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        ) : null}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchCategories()} />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={<Folder size={48} />}
            title="No Categories Yet"
            description="Create catering categories so managers can organize their packages by event type."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                <Plus size={17} />
                Create Category
              </button>
            }
          />
        ) : (
          <>
            <p className="text-sm text-slate-400">
              Total categories:{" "}
              <span className="font-semibold text-white">
                {categories.length}
              </span>
            </p>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((category) => {
                const deleting = deletingId === category._id;

                return (
                  <div
                    key={category._id}
                    className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition hover:border-teal-500/40"
                  >
                    {category.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={category.image}
                        alt={category.name}
                        className="h-40 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-40 w-full flex-col items-center justify-center gap-2 bg-zinc-800 text-slate-500">
                        <ImageOff size={30} />
                        <span className="text-xs">
                          Category Image Not Available
                        </span>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="break-words text-lg font-bold text-white">
                        {category.name}
                      </h2>

                      <p className="mt-2 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-400">
                        {category.description?.trim() ||
                          "No description provided."}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span title={String(category._id)}>
                          ID #{shortId(category._id, 8)}
                        </span>

                        <span>
                          {category.createdAt
                            ? `Created ${formatDate(category.createdAt)}`
                            : ""}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-2 border-t border-zinc-800 pt-4 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                          disabled={deleting}
                          className="flex items-center justify-center gap-2 rounded-lg border border-teal-500/40 px-4 py-2.5 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          disabled={deleting}
                          className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deleting ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                          {deleting ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Category Form Modal */}
        <AdminModal
          open={modalOpen}
          onClose={() => {
            if (!submitting) setModalOpen(false);
          }}
          title={
            editingCategory ? "Update Category" : "Create Category"
          }
          description={
            editingCategory
              ? "Update the category name, description and image."
              : "Add a new category for catering packages."
          }
          size="lg"
        >
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {formError ? (
              <NoticeBanner
                notice={{ type: "error", message: formError }}
              />
            ) : null}

            <div>
              <label htmlFor="category-name" className={adminLabelClass}>
                Category Name
              </label>
              <input
                id="category-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearFieldError("name");
                }}
                placeholder="e.g. Wedding Catering"
                className={adminInputClass}
                disabled={submitting}
              />
              {formErrors.name ? (
                <p className="mt-2 text-xs text-red-400">
                  {formErrors.name}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="category-description"
                className={adminLabelClass}
              >
                Description
              </label>
              <textarea
                id="category-description"
                rows={4}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearFieldError("description");
                }}
                placeholder="Describe the type of catering events this category covers..."
                className={`${adminInputClass} resize-y`}
                disabled={submitting}
              />
              {formErrors.description ? (
                <p className="mt-2 text-xs text-red-400">
                  {formErrors.description}
                </p>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Optional. {description.trim().length}/500 characters.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="category-image" className={adminLabelClass}>
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon size={16} className="text-teal-400" />
                  Category Image URL
                </span>
              </label>
              <input
                id="category-image"
                type="url"
                value={image}
                onChange={(event) => {
                  setImage(event.target.value);
                  clearFieldError("image");
                }}
                placeholder="https://example.com/category-image.jpg"
                className={adminInputClass}
                disabled={submitting}
              />
              {formErrors.image ? (
                <p className="mt-2 text-xs text-red-400">
                  {formErrors.image}
                </p>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Optional. Provide a direct image URL for the category.
                </p>
              )}

              <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Category preview"
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-600">
                    <ImageIcon size={30} />
                    <span className="text-xs">Image preview</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-zinc-800 pt-5 sm:flex-row">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {editingCategory ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {editingCategory ? "Save Changes" : "Create Category"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-lg border border-zinc-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </form>
        </AdminModal>
      </div>
    </DashboardLayout>
  );
}
