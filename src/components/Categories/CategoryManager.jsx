import React, { useEffect, useMemo, useState } from "react";
import Modal from "../Modal";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { SkeletonGrid } from "../ui/Skeleton";
import DeleteAlert from "../layouts/DeleteAlert";
import CategoryCard from "./CategoryCard";
import CategoryForm from "./CategoryForm";
import { useCategoryStore } from "../../store/useCategoryStore";
import { LuPlus } from "react-icons/lu";

const CategorySection = ({ title, categories, onEdit, onDelete }) => (
  <Card padding="lg">
    <h6 className="text-lg font-semibold text-text-primary mb-5">{title}</h6>
    {categories.length === 0 ? (
      <p className="text-sm text-text-secondary text-center py-6">No categories yet.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <CategoryCard key={c._id} category={c} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
    )}
  </Card>
);

// The Categories management UI — embedded in the Profile page (below the
// account info card) rather than living on its own sidebar route.
const CategoryManager = () => {
  // Individual selectors instead of one whole-store destructure — this
  // renders two CategoryCard grids, so an unrelated flag (isCreating/
  // isUpdating while a modal is open) shouldn't re-render both grids.
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);
  const isFetchingCategories = useCategoryStore((state) => state.isFetchingCategories);
  const createCategory = useCategoryStore((state) => state.createCategory);
  const isCreatingCategory = useCategoryStore((state) => state.isCreatingCategory);
  const updateCategory = useCategoryStore((state) => state.updateCategory);
  const isUpdatingCategory = useCategoryStore((state) => state.isUpdatingCategory);
  const deleteCategory = useCategoryStore((state) => state.deleteCategory);
  const isDeletingCategory = useCategoryStore((state) => state.isDeletingCategory);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // categories rarely change relative to how often this component
  // re-renders (every modal open/close) — memoized so both filters only
  // rerun when the category list itself changes.
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense"),
    [categories]
  );
  const incomeCategories = useMemo(
    () => categories.filter((c) => c.type === "income"),
    [categories]
  );

  const handleCreate = async (data) => {
    try {
      await createCategory(data);
      setShowAddModal(false);
    } catch {
      // failure toast already shown by the store
    }
  };

  const handleUpdate = async (data) => {
    try {
      await updateCategory(editingCategory._id, data);
      setEditingCategory(null);
    } catch {
      // failure toast already shown by the store
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCategory(deletingCategory._id);
      setDeletingCategory(null);
    } catch {
      // failure toast already shown by the store — leave the confirm modal
      // open (e.g. "still in use") so the user can see it and cancel out.
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card padding="lg" className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h5 className="text-xl font-semibold text-text-primary">Categories</h5>
          <p className="text-sm text-text-secondary mt-1">
            Organize every income and expense with a category.
          </p>
        </div>
        <Button variant="primary" icon={<LuPlus size={16} aria-hidden="true" />} onClick={() => setShowAddModal(true)}>
          Add Category
        </Button>
      </Card>

      {isFetchingCategories && categories.length === 0 ? (
        <SkeletonGrid count={3} className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" />
      ) : (
        <>
          <CategorySection
            title="Expense Categories"
            categories={expenseCategories}
            onEdit={setEditingCategory}
            onDelete={setDeletingCategory}
          />
          <CategorySection
            title="Income Categories"
            categories={incomeCategories}
            onEdit={setEditingCategory}
            onDelete={setDeletingCategory}
          />
        </>
      )}

      {/* Add modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Category">
        <CategoryForm
          onSubmit={handleCreate}
          onCancel={() => setShowAddModal(false)}
          isSubmitting={isCreatingCategory}
        />
      </Modal>

      {/* Edit modal */}
      <Modal
        isOpen={Boolean(editingCategory)}
        onClose={() => setEditingCategory(null)}
        title="Edit Category"
      >
        {editingCategory && (
          <CategoryForm
            key={editingCategory._id}
            initialCategory={editingCategory}
            lockedType={editingCategory.type}
            onSubmit={handleUpdate}
            onCancel={() => setEditingCategory(null)}
            isSubmitting={isUpdatingCategory}
          />
        )}
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        title="Delete Category"
      >
        {deletingCategory && (
          <DeleteAlert
            content={`Are you sure you want to delete "${deletingCategory.name}"? This cannot be undone.`}
            onCancel={() => setDeletingCategory(null)}
            onDelete={handleDelete}
            isDeleting={isDeletingCategory}
          />
        )}
      </Modal>
    </div>
  );
};

export default CategoryManager;
