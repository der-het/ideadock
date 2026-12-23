import { useEffect, useState, useCallback } from "react";

import { Plus, Search, Edit, Trash, RefreshCw, X } from "lucide-react";

import api, { getErrorMessage } from "../../../services/api";

import "./ManageCategories.css";

const EMPTY_FORM = {
  name: "",
  description: "",
  subcategories: "",
  isActive: true,
};

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/categories/admin/all");

      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load categories"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const startEditing = (category) => {
    setEditingId(category._id);

    setForm({
      name: category.name || "",
      description: category.description || "",
      subcategories: Array.isArray(category.subcategories)
        ? category.subcategories.join(", ")
        : "",
      isActive: category.isActive !== false,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Category name is required");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      subcategories: [
        ...new Set(
          form.subcategories
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        ),
      ],
      isActive: form.isActive,
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);

        setSuccess("Category updated successfully");
      } else {
        await api.post("/categories", payload);

        setSuccess("Category created successfully");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save category"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (deletingId || saving) return;

    const confirmed = window.confirm(`Delete "${category.name}"?`);

    if (!confirmed) return;

    setDeletingId(category._id);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/categories/${category._id}`);

      if (editingId === category._id) {
        resetForm();
      }

      setSuccess("Category deleted successfully");

      await loadCategories();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete category"));
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = categories.filter(
    (category) => category.isActive !== false,
  ).length;

  const subcategoryCount = categories.reduce(
    (total, category) =>
      total +
      (Array.isArray(category.subcategories)
        ? category.subcategories.length
        : 0),
    0,
  );

  const stats = [
    {
      title: "Total Categories",
      value: categories.length,
      type: "primary",
    },
    {
      title: "Subcategories",
      value: subcategoryCount,
      type: "secondary",
    },
    {
      title: "Active Categories",
      value: activeCount,
      type: "success",
    },
    {
      title: "Inactive Categories",
      value: categories.length - activeCount,
      type: "accent",
    },
  ];

  const query = searchTerm.trim().toLowerCase();

  const filteredCategories = categories.filter((category) => {
    const searchable = [
      category.name,
      category.description,
      ...(Array.isArray(category.subcategories) ? category.subcategories : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchable.includes(query);
  });

  return (
    <div className="manage-categories-page">
      {/* Header */}
      <div className="admin-page-header">
        <div className="admin-page-title-box">
          <h2 className="admin-page-title">Manage Categories</h2>

          <p className="admin-page-subtitle">
            Create, organize and manage platform categories.
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={loadCategories}
            disabled={loading || saving}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => {
              resetForm();
              setError("");
              setSuccess("");
            }}
          >
            <Plus size={16} />
            New Category
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {/* Real statistics */}
      <div className="categories-stats-grid">
        {stats.map((stat) => (
          <div className="category-stat-card" key={stat.title}>
            <span className="category-stat-title">{stat.title}</span>

            <span className={`category-stat-value ${stat.type}`}>
              {loading || error ? "—" : stat.value}
            </span>
          </div>
        ))}
      </div>

      <div className="categories-split-layout">
        {/* Category table */}
        <div className="categories-table-card">
          <div className="categories-toolbar">
            <div className="toolbar-search-box">
              <Search size={16} className="toolbar-search-icon" />

              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          <div className="categories-table-overflow">
            <table className="categories-datatable">
              <thead>
                <tr>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Subcategories</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="table-empty-row">
                      Loading categories...
                    </td>
                  </tr>
                ) : filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="table-empty-row">
                      {error
                        ? "Unable to load categories."
                        : "No categories found."}
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((category) => {
                    const active = category.isActive !== false;

                    return (
                      <tr key={category._id}>
                        <td>
                          <div className="category-cell">
                            <div
                              className="category-color-dot"
                              style={{
                                backgroundColor: active ? "#10b981" : "#94a3b8",
                              }}
                            />

                            <span className="category-name-text">
                              {category.name}
                            </span>
                          </div>
                        </td>

                        <td>{category.description || "—"}</td>

                        <td>{category.subcategories?.length || 0}</td>

                        <td>
                          <span
                            className={`category-status-pill ${
                              active ? "active" : "inactive"
                            }`}
                          >
                            {active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <div className="row-action-buttons">
                            <button
                              type="button"
                              className="row-icon-btn"
                              title="Edit category"
                              disabled={saving || !!deletingId}
                              onClick={() => startEditing(category)}
                            >
                              <Edit size={14} />
                            </button>

                            <button
                              type="button"
                              className="row-icon-btn delete"
                              title="Delete category"
                              disabled={saving || !!deletingId}
                              onClick={() => handleDelete(category)}
                            >
                              <Trash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category form */}
        <div className="categories-form-card">
          <h4 className="card-heading">
            {editingId ? "Edit Category" : "Create Category"}
          </h4>

          <form className="quick-category-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="category-name">Category Name</label>

              <input
                id="category-name"
                type="text"
                value={form.name}
                placeholder="e.g. Information Technology"
                onChange={(event) => updateField("name", event.target.value)}
                required
                disabled={saving}
              />
            </div>

            <div className="form-field">
              <label htmlFor="category-description">Description</label>

              <textarea
                id="category-description"
                className="w-full rounded-lg border border-gray-200 p-3 text-sm"
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                disabled={saving}
              />
            </div>

            <div className="form-field">
              <label htmlFor="category-subcategories">Subcategories</label>

              <textarea
                id="category-subcategories"
                className="w-full rounded-lg border border-gray-200 p-3 text-sm"
                rows={4}
                value={form.subcategories}
                placeholder="Web Development, AI, Cybersecurity"
                onChange={(event) =>
                  updateField("subcategories", event.target.value)
                }
                disabled={saving}
              />

              <small>Separate subcategories using commas.</small>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  updateField("isActive", event.target.checked)
                }
                disabled={saving}
              />
              Active category
            </label>

            <button
              type="submit"
              className="btn-primary"
              style={{
                width: "100%",
                justifyContent: "center",
              }}
              disabled={saving || !!deletingId}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Category"
                  : "Create Category"}
            </button>

            {editingId && (
              <button
                type="button"
                className="row-icon-btn"
                onClick={resetForm}
                disabled={saving}
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
