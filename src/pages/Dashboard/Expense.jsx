import React, { useCallback, useEffect, useMemo, useState } from "react";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import ExpenseOverview from "../../components/Expense/ExpenseOverview";
import ExpenseList from "../../components/Expense/ExpenseList";
import Modal from "../../components/Modal";
import AddExpenseForm from "../../components/Expense/AddExpenseForm";
import ExpenseDetailsModal from "../../components/Expense/ExpenseDetailsModal";
import DeleteAlert from "../../components/layouts/DeleteAlert";
import AttachmentGallery from "../../components/AttachmentGallery";
import FilterToolbar from "../../components/Filters/FilterToolbar";
import FilterSummary from "../../components/Filters/FilterSummary";
import toast from "react-hot-toast";

import { useExpenseStore } from "../../store/useExpenseStore";
import { useCategoryStore } from "../../store/useCategoryStore";
import { useTransactionFilters } from "../../hooks/useTransactionFilters";
import { buildActiveFilterChips } from "../../utils/filterSummary";
import { confirmDiscardChanges } from "../../hooks/useUnsavedChangesGuard";

const Expense = () => {
  // ================= EXPENSE STORE =================
  // Individual selectors instead of one whole-store destructure — this page
  // only re-renders when a field it actually reads changes, not on every
  // isAdding/isUpdating/isDeleting/isDownloading flag flip too.
  const expenses = useExpenseStore((state) => state.expenses);
  const totalExpenseCount = useExpenseStore((state) => state.totalExpenseCount);
  const addExpense = useExpenseStore((state) => state.addExpense);
  const getAllExpense = useExpenseStore((state) => state.getAllExpense);
  const fetchExpenseCount = useExpenseStore((state) => state.fetchExpenseCount);
  const updateExpense = useExpenseStore((state) => state.updateExpense);
  const deleteExpense = useExpenseStore((state) => state.deleteExpense);
  const isFetchingExpense = useExpenseStore((state) => state.isFetchingExpense);
  const isAddingExpense = useExpenseStore((state) => state.isAddingExpense);
  const isUpdatingExpense = useExpenseStore((state) => state.isUpdatingExpense);

  const categories = useCategoryStore((state) => state.categories);

  // ================= SEARCH / FILTER / SORT =================
  const filterState = useTransactionFilters("expense-filters");
  const { filters } = filterState;

  // ================= LOCAL UI STATE =================
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [isExpenseFormDirty, setIsExpenseFormDirty] = useState(false);
  const [galleryImages, setGalleryImages] = useState(null);
  const [detailsExpense, setDetailsExpense] = useState(null);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });

  // ================= FETCH DATA =================
  // checkAuth() isn't called here — App.jsx already resolves it once at
  // boot, before any protected route (including this one) can render.
  // Re-runs whenever `filters` changes (search debounce settling, category/
  // date/sort picked) — one effect drives every combination.
  useEffect(() => {
    getAllExpense(filters);
  }, [getAllExpense, filters]);

  // Grand total is independent of filters — fetched once and kept in sync
  // locally after add/delete (see the handlers below).
  useEffect(() => {
    fetchExpenseCount();
  }, [fetchExpenseCount]);

  const filterChips = useMemo(() => buildActiveFilterChips(filters, categories), [filters, categories]);

  // Looked up fresh on every render instead of threaded through
  // requestDeleteExpense's argument — keeps that callback's identity
  // (id) => ... stable for the memoized ExpenseList/TransactionInfoCard
  // tree below, which only ever needs the bare id.
  const deletingExpense = expenses.find((e) => e._id === openDeleteAlert.data);

  // ================= MODAL HELPERS =================
  // useCallback keeps these stable across re-renders so the memoized
  // ExpenseList/TransactionInfoCard tree below doesn't re-render just
  // because Expense re-rendered for an unrelated reason.
  const openAddModal = useCallback(() => {
    setEditingExpense(null);
    setOpenAddExpenseModal(true);
  }, []);

  const openEditModal = useCallback((expense) => {
    setEditingExpense(expense);
    setOpenAddExpenseModal(true);
  }, []);

  const closeExpenseModal = useCallback(() => {
    setOpenAddExpenseModal(false);
    setEditingExpense(null);
    setIsExpenseFormDirty(false);
  }, []);

  // Guards the modal's own close affordances (X / backdrop / Escape) — a
  // successful save closes via closeExpenseModal directly instead, since
  // there's nothing to discard at that point.
  const requestCloseExpenseModal = useCallback(() => {
    if (isExpenseFormDirty && !confirmDiscardChanges()) return;
    closeExpenseModal();
  }, [isExpenseFormDirty, closeExpenseModal]);

  const requestDeleteExpense = useCallback((id) => {
    setOpenDeleteAlert({ show: true, data: id });
  }, []);

  // ================= HANDLE ADD EXPENSE =================
  // No try/catch around addExpense itself — a rejection (including a
  // budgetExceeded one) propagates up to AddExpenseForm's own submit
  // handler, which is what decides whether to show the Emergency Override
  // dialog or just leave the form as-is (the store already showed an error
  // toast for anything that isn't a budgetExceeded rejection).
  const handleAddExpense = async (expense) => {
    const {
      name, category, amount, transactionDateTime, notes, attachments, budgetTagId,
      isEmergency, emergencyType, emergencyReason, emergencyProofImages
    } = expense;

    if (!name?.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!category) {
      toast.error("Category is required");
      return;
    }

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      toast.error("Amount should be greater than zero");
      return;
    }

    if (!transactionDateTime) {
      toast.error("Date and time are required");
      return;
    }

    await addExpense({
      name, category, amount, transactionDateTime, notes, attachments, budgetTagId,
      isEmergency, emergencyType, emergencyReason, emergencyProofImages
    });
    // Refetch under the current filters — a naive local append could show
    // an item that doesn't actually match them (e.g. a different category).
    getAllExpense(filters);
    fetchExpenseCount();
    closeExpenseModal();
  };

  // ================= HANDLE EDIT EXPENSE =================
  const handleEditExpense = async (id, expense) => {
    const { name, category, amount, transactionDateTime, notes, keepAttachmentIds, newAttachments, budgetTagId } = expense;

    if (!name?.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!category) {
      toast.error("Category is required");
      return;
    }

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      toast.error("Amount should be greater than zero");
      return;
    }

    if (!transactionDateTime) {
      toast.error("Date and time are required");
      return;
    }

    try {
      await updateExpense(id, {
        name,
        category,
        amount,
        transactionDateTime,
        notes,
        keepAttachmentIds,
        newAttachments,
        budgetTagId,
      });
      // Refetch under the current filters — the edited item may no longer
      // match them (e.g. its category or date moved outside the range).
      getAllExpense(filters);
      closeExpenseModal();
    } catch {
      // failure toast already shown by the store
    }
  };

  // ================= HANDLE DELETE =================
  const handleDeleteExpense = async (id) => {
    await deleteExpense(id);
    getAllExpense(filters);
    fetchExpenseCount();
    setOpenDeleteAlert({ show: false, data: null });
  };

  return (
    <Dashboardlayout activeMenu="Expense">
      <div className="my-5 mx-auto">
        <div className="grid grid-cols-1 gap-6">

          {/* ================= OVERVIEW ================= */}
          <ExpenseOverview
            transactions={expenses}
            onAddExpense={openAddModal}
          />

          {/* ================= SEARCH / FILTER ================= */}
          <FilterToolbar type="expense" filterState={filterState} />

          <div>
            <FilterSummary
              filteredCount={expenses.length}
              totalCount={totalExpenseCount}
              chips={filterChips}
              hasActiveFilters={filterState.hasActiveFilters}
            />

            {/* ================= LIST ================= */}
            <ExpenseList
              transactions={expenses}
              onDelete={requestDeleteExpense}
              onEdit={openEditModal}
              onViewAttachments={setGalleryImages}
              onViewDetails={setDetailsExpense}
              loading={isFetchingExpense}
              hasActiveFilters={filterState.hasActiveFilters}
              onClearFilters={filterState.clearFilters}
              hasRecords={totalExpenseCount > 0}
            />
          </div>

        </div>

        {/* ================= ADD / EDIT MODAL ================= */}
        <Modal
          isOpen={openAddExpenseModal}
          onClose={requestCloseExpenseModal}
          title={editingExpense ? "Edit Expense" : "Add Expense"}
        >
          <AddExpenseForm
            key={editingExpense?._id || "new"}
            initialExpense={editingExpense}
            onAddExpense={handleAddExpense}
            onEditExpense={handleEditExpense}
            isSubmitting={editingExpense ? isUpdatingExpense : isAddingExpense}
            onDirtyChange={setIsExpenseFormDirty}
          />
        </Modal>

        {/* ================= DELETE MODAL ================= */}
        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() =>
            setOpenDeleteAlert({ show: false, data: null })
          }
          title="Delete Expense"
        >
          <DeleteAlert
            content={
              deletingExpense?.billInstanceID
                ? `This payment is linked to your "${deletingExpense.name}" bill. If you delete it, the bill will be marked unsettled again. Are you sure you want to delete it?`
                : "Are you sure you want to delete this expense detail?"
            }
            onDelete={() =>
              handleDeleteExpense(openDeleteAlert.data)
            }
            onCancel={() => setOpenDeleteAlert({ show: false, data: null })}
          />
        </Modal>

        {/* ================= ATTACHMENT GALLERY ================= */}
        {galleryImages && (
          <AttachmentGallery
            key={galleryImages[0]?.publicId || galleryImages[0]?.url}
            images={galleryImages}
            onClose={() => setGalleryImages(null)}
          />
        )}

        {/* ================= EXPENSE DETAILS ================= */}
        <ExpenseDetailsModal expense={detailsExpense} onClose={() => setDetailsExpense(null)} />
      </div>
    </Dashboardlayout>
  );
};

export default Expense;
