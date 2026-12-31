"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  createManagerPackage,
  getCategories,
  getErrorMessage,
  updateManagerPackage,
} from "./api";
import type { Category, ManagerPackage, PackagePayload } from "./types";
import {
  setFlashNotice,
} from "./utils";
import {
  ErrorState,
  LoadingState,
  NoticeBanner,
} from "./ui";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  ListPlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";

type FormErrors = Partial<
  Record<
    | "name"
    | "description"
    | "categoryId"
    | "pricePerPerson"
    | "minGuests"
    | "maxGuests"
    | "menuItems"
    | "image",
    string
  >
>;

interface ManagerPackageFormProps {
  mode: "create" | "edit";
  packageId?: string;
  initialData?: ManagerPackage;
}

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-teal-500 disabled:cursor-not-allowed disabled:opacity-60";
const labelClass = "mb-2 block text-sm font-medium text-slate-300";

export default function ManagerPackageForm({
  mode,
  packageId,
  initialData,
}: ManagerPackageFormProps) {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId ? String(initialData.categoryId) : ""
  );
  const [pricePerPerson, setPricePerPerson] = useState(
    initialData?.pricePerPerson !== undefined
      ? String(initialData.pricePerPerson)
      : ""
  );
  const [minGuests, setMinGuests] = useState(
    initialData?.minGuests !== undefined ? String(initialData.minGuests) : ""
  );
  const [maxGuests, setMaxGuests] = useState(
    initialData?.maxGuests !== undefined ? String(initialData.maxGuests) : ""
  );
  const [menuItems, setMenuItems] = useState<string[]>(
    initialData?.menuItems?.length ? [...initialData.menuItems] : [""]
  );
  const [image, setImage] = useState(initialData?.image || "");
  const [isAvailable, setIsAvailable] = useState(
    initialData?.isAvailable ?? true
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError("");

    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Categories error:", err);
      setCategoriesError(
        getErrorMessage(err, "Unable to load categories. Please try again.")
      );
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getCategories();

        if (cancelled) return;

        setCategories(data);
      } catch (err) {
        console.error("Categories error:", err);

        if (!cancelled) {
          setCategoriesError(
            getErrorMessage(
              err,
              "Unable to load categories. Please try again."
            )
          );
        }
      } finally {
        if (!cancelled) setCategoriesLoading(false);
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

  const clearError = (field: keyof FormErrors) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleMenuItemChange = (index: number, value: string) => {
    setMenuItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? value : item
      )
    );
    clearError("menuItems");
  };

  const handleAddMenuItem = () => {
    setMenuItems((previous) => [...previous, ""]);
  };

  const handleRemoveMenuItem = (index: number) => {
    setMenuItems((previous) => {
      if (previous.length === 1) return [""];
      return previous.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const validate = (): { errors: FormErrors; payload: PackagePayload | null } => {
    const nextErrors: FormErrors = {};

    if (name.trim().length < 3) {
      nextErrors.name = "Package name must be at least 3 characters.";
    }

    if (description.trim().length < 10) {
      nextErrors.description =
        "Description must be at least 10 characters.";
    }

    if (!categoryId) {
      nextErrors.categoryId = "Please select a category.";
    }

    const price = Number(pricePerPerson);
    if (!pricePerPerson.trim() || !Number.isFinite(price) || price <= 0) {
      nextErrors.pricePerPerson =
        "Enter a valid price greater than 0.";
    }

    const min = Number(minGuests);
    if (!minGuests.trim() || !Number.isInteger(min) || min < 1) {
      nextErrors.minGuests = "Minimum guests must be a whole number of at least 1.";
    }

    const max = Number(maxGuests);
    if (!maxGuests.trim() || !Number.isInteger(max) || max < 1) {
      nextErrors.maxGuests = "Maximum guests must be a whole number of at least 1.";
    } else if (
      (!nextErrors.minGuests && max < min) ||
      (nextErrors.minGuests && Number.isInteger(min) && max < min)
    ) {
      nextErrors.maxGuests =
        "Maximum guests must be greater than or equal to minimum guests.";
    }

    const cleanedMenuItems = menuItems
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (cleanedMenuItems.length === 0) {
      nextErrors.menuItems = "Add at least one menu item.";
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

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return { errors: nextErrors, payload: null };
    }

    return {
      errors: nextErrors,
      payload: {
        name: name.trim(),
        description: description.trim(),
        image: trimmedImage,
        categoryId,
        pricePerPerson: price,
        minGuests: min,
        maxGuests: max,
        menuItems: cleanedMenuItems,
        isAvailable,
      },
    };
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");

    const { payload } = validate();

    if (!payload) {
      const message = "Please fix the highlighted fields before submitting.";
      setSubmitError(message);
      toast.error(message);
      return;
    }

    try {
      setSubmitting(true);

      const successMessage =
        mode === "edit"
          ? "Package updated successfully!"
          : "Package created successfully!";

      if (mode === "edit" && packageId) {
        await updateManagerPackage(packageId, payload);
      } else {
        await createManagerPackage(payload);
      }

      setFlashNotice({ type: "success", message: successMessage });
      toast.success(successMessage);

      router.push("/dashboard/manager/packages");
      router.refresh();
    } catch (err) {
      console.error("Package save error:", err);
      const message = getErrorMessage(
        err,
        mode === "edit"
          ? "Unable to update package. Please try again."
          : "Unable to create package. Please try again."
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (categoriesLoading) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <LoadingState className="min-h-48" />
      </div>
    );
  }

  if (categoriesError) {
    return <ErrorState message={categoriesError} onRetry={loadCategories} />;
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6"
    >
      {categories.length === 0 ? (
        <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
          <div className="flex items-start gap-3 text-yellow-400">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p className="text-sm">
              No categories are available yet. Please contact an administrator
              to create a category before adding packages.
            </p>
          </div>
        </div>
      ) : null}

      {submitError ? (
        <NoticeBanner notice={{ type: "error", message: submitError }} />
      ) : null}

      {/* Name & Category */}
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="package-name" className={labelClass}>
            Package Name
          </label>
          <input
            id="package-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            placeholder="e.g. Royal Wedding Buffet"
            className={inputClass}
            disabled={submitting}
          />
          {errors.name ? (
            <p className="mt-2 text-xs text-red-400">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="package-category" className={labelClass}>
            Category
          </label>
          <select
            id="package-category"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              clearError("categoryId");
            }}
            className={inputClass}
            disabled={submitting || categories.length === 0}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId ? (
            <p className="mt-2 text-xs text-red-400">{errors.categoryId}</p>
          ) : null}
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="package-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="package-description"
          rows={4}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            clearError("description");
          }}
          placeholder="Describe the package, what is included, and who it is suitable for..."
          className={`${inputClass} resize-y`}
          disabled={submitting}
        />
        {errors.description ? (
          <p className="mt-2 text-xs text-red-400">{errors.description}</p>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            {description.trim().length}/10 minimum characters
          </p>
        )}
      </div>

      {/* Pricing & Guests */}
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <label htmlFor="price-per-person" className={labelClass}>
            Price Per Person (৳)
          </label>
          <input
            id="price-per-person"
            type="number"
            min="1"
            step="0.01"
            value={pricePerPerson}
            onChange={(event) => {
              setPricePerPerson(event.target.value);
              clearError("pricePerPerson");
            }}
            placeholder="e.g. 850"
            className={inputClass}
            disabled={submitting}
          />
          {errors.pricePerPerson ? (
            <p className="mt-2 text-xs text-red-400">
              {errors.pricePerPerson}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="min-guests" className={labelClass}>
            <span className="inline-flex items-center gap-1.5">
              <Users size={15} className="text-teal-400" />
              Minimum Guests
            </span>
          </label>
          <input
            id="min-guests"
            type="number"
            min="1"
            step="1"
            value={minGuests}
            onChange={(event) => {
              setMinGuests(event.target.value);
              clearError("minGuests");
              clearError("maxGuests");
            }}
            placeholder="e.g. 50"
            className={inputClass}
            disabled={submitting}
          />
          {errors.minGuests ? (
            <p className="mt-2 text-xs text-red-400">{errors.minGuests}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="max-guests" className={labelClass}>
            Maximum Guests
          </label>
          <input
            id="max-guests"
            type="number"
            min="1"
            step="1"
            value={maxGuests}
            onChange={(event) => {
              setMaxGuests(event.target.value);
              clearError("maxGuests");
            }}
            placeholder="e.g. 500"
            className={inputClass}
            disabled={submitting}
          />
          {errors.maxGuests ? (
            <p className="mt-2 text-xs text-red-400">{errors.maxGuests}</p>
          ) : null}
        </div>
      </div>

      {/* Menu Items */}
      <div>
        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <label className={labelClass}>
            <span className="inline-flex items-center gap-1.5">
              <ListPlus size={16} className="text-teal-400" />
              Menu Items
            </span>
          </label>

          <button
            type="button"
            onClick={handleAddMenuItem}
            disabled={submitting}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-teal-500/40 px-3 py-2 text-xs font-semibold text-teal-400 transition hover:bg-teal-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={15} />
            Add Menu Item
          </button>
        </div>

        <div className="space-y-3">
          {menuItems.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-7 shrink-0 text-center text-xs text-slate-500">
                {index + 1}.
              </span>

              <input
                type="text"
                value={item}
                onChange={(event) =>
                  handleMenuItemChange(index, event.target.value)
                }
                placeholder="e.g. Kacchi Biryani"
                className={inputClass}
                disabled={submitting}
              />

              <button
                type="button"
                onClick={() => handleRemoveMenuItem(index)}
                disabled={submitting || menuItems.length === 1}
                aria-label={`Remove menu item ${index + 1}`}
                className="shrink-0 rounded-lg border border-zinc-700 p-2.5 text-slate-400 transition hover:border-red-500/40 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>

        {errors.menuItems ? (
          <p className="mt-2 text-xs text-red-400">{errors.menuItems}</p>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            Add each dish or service included in this package.
          </p>
        )}
      </div>

      {/* Image & Availability */}
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="package-image" className={labelClass}>
            <span className="inline-flex items-center gap-1.5">
              <ImageIcon size={16} className="text-teal-400" />
              Package Image URL
            </span>
          </label>

          <input
            id="package-image"
            type="url"
            value={image}
            onChange={(event) => {
              setImage(event.target.value);
              clearError("image");
            }}
            placeholder="https://example.com/package-image.jpg"
            className={inputClass}
            disabled={submitting}
          />

          {errors.image ? (
            <p className="mt-2 text-xs text-red-400">{errors.image}</p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Optional. Provide a direct image URL to display on the package.
            </p>
          )}

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Package preview"
                className="h-44 w-full object-cover"
              />
            ) : (
              <div className="flex h-44 flex-col items-center justify-center gap-2 text-slate-600">
                <ImageIcon size={32} />
                <span className="text-xs">Image preview</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col">
          <span className={labelClass}>Availability</span>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(event) => setIsAvailable(event.target.checked)}
                disabled={submitting}
                className="mt-1 h-4 w-4 accent-teal-500"
              />
              <span>
                <span className="block text-sm font-medium text-white">
                  Available for booking
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-400">
                  When enabled, customers can view and book this package.
                  Disable it to hide the package from new bookings.
                </span>
              </span>
            </label>

            <div className="mt-4 flex items-center gap-2 text-xs">
              {isAvailable ? (
                <>
                  <CheckCircle2 size={15} className="text-teal-400" />
                  <span className="text-teal-400">Currently available</span>
                </>
              ) : (
                <>
                  <AlertCircle size={15} className="text-red-400" />
                  <span className="text-red-400">Currently unavailable</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 border-t border-zinc-800 pt-6 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={submitting || categories.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              {mode === "edit" ? "Updating Package..." : "Creating Package..."}
            </>
          ) : (
            <>
              <Save size={18} />
              {mode === "edit" ? "Save Changes" : "Create Package"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => router.push("/dashboard/manager/packages")}
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
