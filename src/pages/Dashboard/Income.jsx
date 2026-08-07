import React, { useCallback, useEffect, useMemo, useState } from "react";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import IncomeOverview from "../../components/Income/IncomeOverview";
import Modal from "../../components/Modal";
import AddIncomeForm from "../../components/Income/AddIncomeForm";
import DeleteAlert from "../../components/layouts/DeleteAlert";
import IncomeList from "../../components/Income/IncomeList";
import AttachmentGallery from "../../components/AttachmentGallery";
import FilterToolbar from "../../components/Filters/FilterToolbar";
import FilterSummary from "../../components/Filters/FilterSummary";
import toast from "react-hot-toast";

import { useIncomeStore } from "../../store/useIncomeStore";
import { useCategoryStore } from "../../store/useCategoryStore";
import { useTransactionFilters } from "../../hooks/useTransactionFilters";
import { buildActiveFilterChips } from "../../utils/filterSummary";
import { confirmDiscardChanges } from "../../hooks/useUnsavedChangesGuard";

const Income = () => {
  // ================= INCOME STORE =================
  // Individual selectors instead of one whole-store destructure — this page
  // only re-renders when a field it actually reads changes, not on every
  // isAdding/isUpdating/isDeleting/isDownloading flag flip too.
  const incomes = useIncomeStore((state) => state.incomes);
  const totalIncomeCount = useIncomeStore((state) => state.totalIncomeCount);
  const addIncome = useIncomeStore((state) => state.addIncome);
  const getAllIncome = useIncomeStore((state) => state.getAllIncome);
  const fetchIncomeCount = useIncomeStore((state) => state.fetchIncomeCount);
  const updateIncome = useIncomeStore((state) => state.updateIncome);
  const deleteIncome = useIncomeStore((state) => state.deleteIncome);
  const isFetchingIncome = useIncomeStore((state) => state.isFetchingIncome);
  const isAddingIncome = useIncomeStore((state) => state.isAddingIncome);
  const isUpdatingIncome = useIncomeStore((state) => state.isUpdatingIncome);

  const categories = useCategoryStore((state) => state.categories);

  // ================= SEARCH / FILTER / SORT =================
  const filterState = useTransactionFilters("income-filters");
  const { filters } = filterState;

  // ================= LOCAL UI STATE =================
  const [openAddIncomeModal, setOpenAddIncomeModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [isIncomeFormDirty, setIsIncomeFormDirty] = useState(false);
  const [galleryImages, setGalleryImages] = useState(null);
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
    getAllIncome(filters);
  }, [getAllIncome, filters]);

  // Grand total is independent of filters — fetched once and kept in sync
  // locally after add/delete (see the handlers below).
  useEffect(() => {
    fetchIncomeCount();
  }, [fetchIncomeCount]);

  const filterChips = useMemo(() => buildActiveFilterChips(filters, categories), [filters, categories]);

  // ================= MODAL HELPERS =================
  // useCallback keeps these stable across re-renders so the memoized
  // IncomeList/TransactionInfoCard tree below doesn't re-render just
  // because Income re-rendered for an unrelated reason.
  const openAddModal = useCallback(() => {
    setEditingIncome(null);
    setOpenAddIncomeModal(true);
  }, []);

  const openEditModal = useCallback((income) => {
    setEditingIncome(income);
    setOpenAddIncomeModal(true);
  }, []);

  const closeIncomeModal = useCallback(() => {
    setOpenAddIncomeModal(false);
    setEditingIncome(null);
    setIsIncomeFormDirty(false);
  }, []);

  // Guards the modal's own close affordances (X / backdrop / Escape) — a
  // successful save closes via closeIncomeModal directly instead, since
  // there's nothing to discard at that point.
  const requestCloseIncomeModal = useCallback(() => {
    if (isIncomeFormDirty && !confirmDiscardChanges()) return;
    closeIncomeModal();
  }, [isIncomeFormDirty, closeIncomeModal]);

  const requestDeleteIncome = useCallback((id) => {
    setOpenDeleteAlert({ show: true, data: id });
  }, []);

  // ================= HANDLE ADD INCOME =================
  const handleAddIncome = async (income) => {
    const { name, category, amount, transactionDateTime, notes, attachments } = income;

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
      await addIncome({ name, category, amount, transactionDateTime, notes, attachments });
      // Refetch under the current filters — a naive local append could show
      // an item that doesn't actually match them (e.g. a different category).
      getAllIncome(filters);
      fetchIncomeCount();
      closeIncomeModal();
    } catch {
      // failure toast already shown by the store
    }
  };

  // ================= HANDLE EDIT INCOME =================
  const handleEditIncome = async (id, income) => {
    const { name, category, amount, transactionDateTime, notes, keepAttachmentIds, newAttachments } = income;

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
      await updateIncome(id, {
        name,
        category,
        amount,
        transactionDateTime,
        notes,
        keepAttachmentIds,
        newAttachments,
      });
      // Refetch under the current filters — the edited item may no longer
      // match them (e.g. its category or date moved outside the range).
      getAllIncome(filters);
      closeIncomeModal();
    } catch {
      // failure toast already shown by the store
    }
  };

  // ================= HANDLE DELETE =================
  const handleDeleteIncome = async (id) => {
    await deleteIncome(id);
    getAllIncome(filters);
    fetchIncomeCount();
    setOpenDeleteAlert({ show: false, data: null });
  };

  return (
    <Dashboardlayout activeMenu="Income">
      <div className="my-5 mx-auto">
        <div className="grid grid-cols-1 gap-6">

          {/* ================= OVERVIEW ================= */}
          <IncomeOverview
            transactions={incomes}
            onAddIncome={openAddModal}
          />

          {/* ================= SEARCH / FILTER ================= */}
          <FilterToolbar type="income" filterState={filterState} />

          <div>
            <FilterSummary
              filteredCount={incomes.length}
              totalCount={totalIncomeCount}
              chips={filterChips}
              hasActiveFilters={filterState.hasActiveFilters}
            />

            {/* ================= LIST ================= */}
            <IncomeList
              transactions={incomes}
              onDelete={requestDeleteIncome}
              onEdit={openEditModal}
              onViewAttachments={setGalleryImages}
              loading={isFetchingIncome}
              hasActiveFilters={filterState.hasActiveFilters}
              onClearFilters={filterState.clearFilters}
              hasRecords={totalIncomeCount > 0}
            />
          </div>

        </div>

        {/* ================= ADD / EDIT MODAL ================= */}
        <Modal
          isOpen={openAddIncomeModal}
          onClose={requestCloseIncomeModal}
          title={editingIncome ? "Edit Income" : "Add Income"}
        >
          <AddIncomeForm
            key={editingIncome?._id || "new"}
            initialIncome={editingIncome}
            onAddIncome={handleAddIncome}
            onEditIncome={handleEditIncome}
            isSubmitting={editingIncome ? isUpdatingIncome : isAddingIncome}
            onDirtyChange={setIsIncomeFormDirty}
          />
        </Modal>

        {/* ================= DELETE MODAL ================= */}
        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() =>
            setOpenDeleteAlert({ show: false, data: null })
          }
          title="Delete Income"
        >
          <DeleteAlert
            content="Are you sure you want to delete this income detail?"
            onDelete={() =>
              handleDeleteIncome(openDeleteAlert.data)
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
      </div>
    </Dashboardlayout>
  );
};

export default Income;
