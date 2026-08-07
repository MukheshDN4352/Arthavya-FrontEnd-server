import React from "react";
import { Document, View, Text } from "@react-pdf/renderer";
import moment from "moment";
import { ReportPage, SectionTitle, StatGrid, Table, TransactionsTablePage, AttachmentThumbnail, EmptyState } from "../../Reports/pdf/layout";
import { PieChartPdf, VerticalBarChartPdf } from "../../Reports/pdf/charts";
import { formatCurrency, formatDate, formatPercent } from "../../Reports/pdf/formatters";
import { getTheme } from "../../Reports/pdf/themes";
import StatementInfoBlock from "./StatementInfoBlock";
import { computeSummaryStats, computeCategoryBreakdown, groupByMonth, shouldIncludeChart, toAmount } from "./exportStats";

// Quick Export's Expense Statement — the Expense counterpart to
// IncomeStatementDocument.jsx (see its header comment for the shared
// design reasoning: lean, no cover/ending pages, reuses the Reports
// module's PDF primitives but stays functionally separate from it).
const ExpenseStatementDocument = ({ transactions, userName, filters }) => {
  const theme = getTheme();
  const c = theme.colors;
  const stats = computeSummaryStats(transactions);
  const categoryBreakdown = computeCategoryBreakdown(transactions);
  const showTrend = shouldIncludeChart(transactions);
  const trend = showTrend ? groupByMonth(transactions) : [];
  const topExpenses = [...transactions].sort((a, b) => toAmount(b) - toAmount(a)).slice(0, 10);

  const infoRows = [
    userName ? { label: "Prepared For", value: userName } : null,
    { label: "Export Date & Time", value: moment().format("Do MMM YYYY, hh:mm A") },
    { label: "Date Range", value: filters.dateRangeLabel },
    { label: "Currency", value: "INR (₹)" },
    filters.categoryLabel ? { label: "Category Filter", value: filters.categoryLabel } : null,
    filters.amountRangeLabel ? { label: "Amount Filter", value: filters.amountRangeLabel } : null,
  ].filter(Boolean);

  return (
    <Document title="ARTHAVYA Expense Statement" author="ARTHAVYA">
      <ReportPage theme={theme} title="Expense Statement">
        <View style={{ marginBottom: 24 }} wrap={false}>
          <Text style={{ fontSize: 20, fontFamily: theme.fonts.heading, color: c.accent, letterSpacing: 2, marginBottom: 4 }}>
            ARTHAVYA
          </Text>
          <Text style={{ fontSize: 14, fontFamily: theme.fonts.heading, color: c.text }}>Expense Statement</Text>
        </View>

        <SectionTitle theme={theme} title="Report Information" />
        <StatementInfoBlock theme={theme} rows={infoRows} />

        <SectionTitle theme={theme} title="Summary" />
        <StatGrid
          theme={theme}
          columns={3}
          items={[
            { label: "Total Expenses", value: formatCurrency(stats.total), color: c.expense },
            { label: "Transactions", value: String(stats.count) },
            { label: "Average Expense", value: formatCurrency(stats.average) },
            { label: "Highest Expense", value: formatCurrency(stats.highest) },
            { label: "Lowest Expense", value: formatCurrency(stats.lowest) },
          ]}
        />

        {transactions.length === 0 ? (
          <EmptyState theme={theme} message="No expense records found." />
        ) : (
          <>
            <SectionTitle theme={theme} title="Category Summary" />
            <Table
              theme={theme}
              columns={[
                { key: "name", label: "Category", width: "40%" },
                { key: "amount", label: "Amount", width: "30%", align: "right", render: (r) => formatCurrency(r.amount) },
                { key: "percentage", label: "Percentage", width: "30%", align: "right", render: (r) => formatPercent(r.percentage) },
              ]}
              rows={categoryBreakdown}
              emptyLabel="No expense records found."
            />

            <SectionTitle theme={theme} title="Category Breakdown" subtitle="Share of total spending by category." />
            <PieChartPdf theme={theme} data={categoryBreakdown.map((cat) => ({ label: cat.name, value: cat.amount, color: cat.color }))} />

            {showTrend && (
              <>
                <SectionTitle theme={theme} title="Expense Trend" subtitle="Monthly totals across the exported period." />
                <VerticalBarChartPdf theme={theme} data={trend} color={c.expense} />
              </>
            )}
          </>
        )}
      </ReportPage>

      {topExpenses.length > 0 && (
        <ReportPage theme={theme} title="Expense Statement">
          <SectionTitle theme={theme} title="Top Expenses" subtitle="The largest individual expenses in this export." />
          <Table
            theme={theme}
            columns={[
              { key: "date", label: "Date", width: "16%", align: "center", render: (r) => formatDate(r.transactionDateTime) },
              { key: "name", label: "Description", width: "34%", render: (r) => r.name || "Untitled" },
              { key: "category", label: "Category", width: "26%", render: (r) => r.category?.name || "Uncategorized" },
              { key: "amount", label: "Amount", width: "24%", align: "right", render: (r) => formatCurrency(r.amount) },
            ]}
            rows={topExpenses}
            emptyLabel="No expense records found."
          />
        </ReportPage>
      )}

      <TransactionsTablePage
        theme={theme}
        brandTitle="Expense Statement · Transactions"
        columns={[
          { key: "date", label: "Date", width: "11%", render: (r) => formatDate(r.transactionDateTime) },
          { key: "category", label: "Category", width: "14%", render: (r) => r.category?.name || "Uncategorized" },
          { key: "merchant", label: "Merchant", width: "19%", render: (r) => r.name || "Untitled" },
          { key: "amount", label: "Amount", width: "12%", align: "right", render: (r) => formatCurrency(r.amount) },
          { key: "budgetTag", label: "Budget Tag", width: "14%", render: (r) => r.budgetTagId?.name || "—" },
          { key: "notes", label: "Notes", width: "12%", render: (r) => r.notes || "—" },
          { key: "attachment", label: "Receipt", width: "18%", align: "center", render: (r) => <AttachmentThumbnail theme={theme} attachments={r.attachments} /> },
        ]}
        rows={transactions}
        emptyLabel="No expense records found."
      />
    </Document>
  );
};

export default ExpenseStatementDocument;
