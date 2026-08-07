import React, { useCallback, useEffect, useMemo, useState } from "react";
import moment from "moment";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/Modal";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import { SkeletonGrid } from "../../components/ui/Skeleton";
import BillCard from "../../components/Bills/BillCard";
import BillTemplateForm from "../../components/Bills/BillTemplateForm";
import SettleBillModal from "../../components/Bills/SettleBillModal";
import BillDetailsModal from "../../components/Bills/BillDetailsModal";
import DeleteAlert from "../../components/layouts/DeleteAlert";
import { useBillStore } from "../../store/useBillStore";
import { useCategoryStore } from "../../store/useCategoryStore";
import { REPEAT_TYPE_OPTIONS, STATUS_OPTIONS, DUE_RANGE_OPTIONS } from "../../utils/billHelpers";
import { LuPlus, LuSearch } from "react-icons/lu";

const TABS = [
  { id: "active", label: "Active Bills" },
  { id: "completed", label: "Completed Bills" },
];

// Defaults to "month" (not "all") — settling a bill immediately generates
// its next occurrence (see billController.js's generateNextInstanceIfNeeded),
// which would otherwise clutter this month's view with next month's bill
// the moment this month's is paid. "Any Time" is still one filter switch
// away for anyone who wants to see further ahead.
const DEFAULT_FILTERS = { search: "", category: "all", repeatType: "all", status: "all", dueRange: "month" };

const BillsAndDues = () => {
  // Individual selectors instead of one whole-store destructure — this page
  // renders a grid of BillCards, so an unrelated flag flipping (e.g.
  // isCreatingTemplate while the Add modal is open) shouldn't re-render it.
  const activeBills = useBillStore((state) => state.activeBills);
  const completedBills = useBillStore((state) => state.completedBills);
  const isFetchingActive = useBillStore((state) => state.isFetchingActive);
  const isFetchingCompleted = useBillStore((state) => state.isFetchingCompleted);
  const fetchActiveBills = useBillStore((state) => state.fetchActiveBills);
  const fetchCompletedBills = useBillStore((state) => state.fetchCompletedBills);
  const createTemplate = useBillStore((state) => state.createTemplate);
  const isCreatingTemplate = useBillStore((state) => state.isCreatingTemplate);
  const updateTemplate = useBillStore((state) => state.updateTemplate);
  const isUpdatingTemplate = useBillStore((state) => state.isUpdatingTemplate);
  const deleteTemplate = useBillStore((state) => state.deleteTemplate);
  const isDeletingTemplate = useBillStore((state) => state.isDeletingTemplate);
  const fetchInstanceDetails = useBillStore((state) => state.fetchInstanceDetails);
  const clearInstanceDetails = useBillStore((state) => state.clearInstanceDetails);

  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  const [activeTab, setActiveTab] = useState("active");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [settlingInstance, setSettlingInstance] = useState(null);
  const [detailsInstanceId, setDetailsInstanceId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchActiveBills();
    fetchCompletedBills();
  }, [fetchCategories, fetchActiveBills, fetchCompletedBills]);

  // Switching tabs resets filters that only make sense on one side (e.g.
  // "Due This Week" or a status filter don't apply to Completed Bills).
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setFilters(DEFAULT_FILTERS);
  };

  // categories rarely change, but this page re-renders often (search
  // keystrokes, tab switches) — memoized so the filter only reruns when the
  // category list itself changes.
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense" && !c.isArchived),
    [categories]
  );

  const rawBills = activeTab === "active" ? activeBills : completedBills;
  const isLoading = activeTab === "active" ? isFetchingActive : isFetchingCompleted;

  const filteredBills = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const weekEnd = moment().add(7, "days").endOf("day");
    // The current CALENDAR month's end, not "30 days from today" — so an
    // instance generated for next month (see generateNextInstanceIfNeeded
    // on the backend) only appears once that month actually starts, and
    // this filter needs no re-computation on rollover: moment().endOf
    // ("month") is always relative to "today", whenever this re-runs.
    const monthEnd = moment().endOf("month");

    return rawBills.filter((instance) => {
      if (q) {
        const haystack = `${instance.name} ${instance.category?.name || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.category !== "all" && instance.category?._id !== filters.category) return false;
      if (filters.repeatType !== "all" && instance.recurrence !== filters.repeatType) return false;
      if (activeTab === "active") {
        if (filters.status !== "all" && instance.computedStatus !== filters.status) return false;
        if (filters.dueRange === "week" && !moment(instance.dueDate).isSameOrBefore(weekEnd)) return false;
        if (filters.dueRange === "month" && !moment(instance.dueDate).isSameOrBefore(monthEnd)) return false;
      }
      return true;
    });
  }, [rawBills, filters, activeTab]);

  const handleCreate = async (data) => {
    try {
      await createTemplate(data);
      setShowAddModal(false);
    } catch {
      // failure toast already shown by the store
    }
  };

  // Stable across re-renders (useCallback) so the memoized BillCard grid
  // below doesn't re-render every one of its cards just because
  // BillsAndDues re-rendered for an unrelated reason (e.g. a search keystroke).
  const handleEditClick = useCallback(async (instance) => {
    const details = await fetchInstanceDetails(instance._id);
    if (!details) return;
    setEditingTemplate({
      _id: details.billTemplateID,
      name: details.name,
      amount: details.amount,
      category: details.category,
      recurrence: details.template?.recurrence,
      startDueDate: details.template?.startDueDate,
      endDate: details.template?.endDate,
      notes: details.template?.notes,
    });
  }, [fetchInstanceDetails]);

  const handleUpdate = async (data) => {
    try {
      await updateTemplate(editingTemplate._id, data);
      setEditingTemplate(null);
    } catch {
      // failure toast already shown by the store
    }
  };

  // Deleting a bill is permanent, so BillCard's Delete button only requests
  // confirmation here — the actual deleteTemplate call happens in
  // handleConfirmDelete below, once the user confirms in the dialog.
  const handleDeleteSeries = useCallback((instance) => {
    setDeleteTarget(instance);
  }, []);

  const handleConfirmDelete = async () => {
    try {
      await deleteTemplate(deleteTarget.billTemplateID);
      setDeleteTarget(null);
    } catch {
      // failure toast already shown by the store
    }
  };

  const handleViewDetails = useCallback((instance) => {
    setDetailsInstanceId(instance._id);
    fetchInstanceDetails(instance._id);
  }, [fetchInstanceDetails]);

  const closeDetails = () => {
    setDetailsInstanceId(null);
    clearInstanceDetails();
  };

  return (
    <Dashboardlayout activeMenu="Bills & Dues">
      <div className="my-5 mx-auto space-y-6">
        {/* Header */}
        <Card padding="lg" className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h5 className="text-xl font-semibold text-text-primary">Bills & Dues</h5>
            <p className="text-sm text-text-secondary mt-1">
              Track recurring bills and know what's coming out of your account each month.
            </p>
          </div>
          <Button variant="primary" icon={<LuPlus size={16} aria-hidden="true" />} onClick={() => setShowAddModal(true)}>
            Add Bill
          </Button>
        </Card>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-md bg-surface-elevated border border-border-hairline w-fit" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-4 py-2 rounded-sm text-sm font-medium transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                activeTab === tab.id
                  ? "bg-primary-subtle text-primary border border-primary-subtle-border"
                  : "text-text-secondary hover:text-text-primary border border-transparent"
              }`}
            >
              {tab.label}
              {tab.id === "active" && activeBills.length > 0 && (
                <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-glass-surface-strong">
                  {activeBills.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search & filters */}
        <div className="flex flex-col lg:flex-row gap-3 lg:items-start flex-wrap">
          <Input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Search bills..."
            leadingIcon={<LuSearch size={16} aria-hidden="true" />}
            className="flex-1 min-w-[200px]"
          />

          <Select
            value={filters.category}
            onChange={(value) => setFilters((f) => ({ ...f, category: value }))}
            options={[
              { id: "all", label: "All Categories" },
              ...expenseCategories.map((c) => ({ id: c._id, label: c.name })),
            ]}
            className="w-full lg:w-44"
          />

          <Select
            value={filters.repeatType}
            onChange={(value) => setFilters((f) => ({ ...f, repeatType: value }))}
            options={[{ id: "all", label: "All Repeat Types" }, ...REPEAT_TYPE_OPTIONS]}
            className="w-full lg:w-44"
          />

          {activeTab === "active" && (
            <>
              <Select
                value={filters.status}
                onChange={(value) => setFilters((f) => ({ ...f, status: value }))}
                options={[{ id: "all", label: "All Statuses" }, ...STATUS_OPTIONS]}
                className="w-full lg:w-44"
              />
              <Select
                value={filters.dueRange}
                onChange={(value) => setFilters((f) => ({ ...f, dueRange: value }))}
                options={[{ id: "all", label: "Any Time" }, ...DUE_RANGE_OPTIONS]}
                className="w-full lg:w-44"
              />
            </>
          )}
        </div>

        {/* Bills grid */}
        <Card padding="lg">
          {isLoading && rawBills.length === 0 ? (
            <SkeletonGrid count={3} />
          ) : filteredBills.length === 0 ? (
            <p className="text-sm text-text-secondary text-center py-10">
              {rawBills.length === 0
                ? activeTab === "active"
                  ? "No active bills. Add one to start tracking upcoming dues."
                  : "No completed bills yet."
                : "No bills match your filters."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredBills.map((instance) => (
                <BillCard
                  key={instance._id}
                  instance={instance}
                  onSettle={setSettlingInstance}
                  onViewDetails={handleViewDetails}
                  onEdit={handleEditClick}
                  onDeleteSeries={handleDeleteSeries}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Add modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Bill">
        <BillTemplateForm
          onSubmit={handleCreate}
          onCancel={() => setShowAddModal(false)}
          isSubmitting={isCreatingTemplate}
        />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={Boolean(editingTemplate)} onClose={() => setEditingTemplate(null)} title="Edit Bill">
        {editingTemplate && (
          <BillTemplateForm
            key={editingTemplate._id}
            initialTemplate={editingTemplate}
            onSubmit={handleUpdate}
            onCancel={() => setEditingTemplate(null)}
            isSubmitting={isUpdatingTemplate}
          />
        )}
      </Modal>

      {/* Delete bill confirmation */}
      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete Bill">
        {deleteTarget && (
          <DeleteAlert
            content={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone. Any already-paid bills will remain in your history.`}
            onDelete={handleConfirmDelete}
            onCancel={() => setDeleteTarget(null)}
            isDeleting={isDeletingTemplate}
          />
        )}
      </Modal>

      {/* Settle modal */}
      <SettleBillModal instance={settlingInstance} onClose={() => setSettlingInstance(null)} />

      {/* Details modal */}
      <BillDetailsModal instanceId={detailsInstanceId} onClose={closeDetails} />
    </Dashboardlayout>
  );
};

export default BillsAndDues;
