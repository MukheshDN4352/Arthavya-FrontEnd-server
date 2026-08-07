import React from "react";
import { Document, View, Text } from "@react-pdf/renderer";
import moment from "moment";
import { ReportPage, SectionTitle, StatGrid, TransactionsTablePage, AttachmentThumbnail, EmptyState } from "../../Reports/pdf/layout";
import { PieChartPdf, VerticalBarChartPdf } from "../../Reports/pdf/charts";
import { formatCurrency, formatDate } from "../../Reports/pdf/formatters";
import { getTheme } from "../../Reports/pdf/themes";
import StatementInfoBlock from "./StatementInfoBlock";
import { computeSummaryStats, computeCategoryBreakdown, groupByMonth, shouldIncludeChart } from "./exportStats";

// Quick Export's Income Statement — deliberately lean compared to the
// Reports module's Financial Report (no cover/ending pages, no analytics
// pipeline): a single info/summary page followed by the transaction
// ledger, built entirely from the already-filtered transaction list this
// page fetched. Reuses the Reports module's PDF primitives (ReportPage,
// StatGrid, charts, theme, formatters, TransactionsTablePage) — the
// presentation layer is shared even though the two features stay
// functionally separate.
const IncomeStatementDocument = ({ transactions, userName, filters }) => {
  const theme = getTheme();
  const c = theme.colors;
  const stats = computeSummaryStats(transactions);
  const categoryBreakdown = computeCategoryBreakdown(transactions);
  const showTrend = shouldIncludeChart(transactions);
  const trend = showTrend ? groupByMonth(transactions) : [];

  const infoRows = [
    userName ? { label: "Prepared For", value: userName } : null,
    { label: "Export Date & Time", value: moment().format("Do MMM YYYY, hh:mm A") },
    { label: "Date Range", value: filters.dateRangeLabel },
    { label: "Currency", value: "INR (₹)" },
    filters.categoryLabel ? { label: "Category Filter", value: filters.categoryLabel } : null,
  ].filter(Boolean);

  return (
    <Document title="ARTHAVYA Income Statement" author="ARTHAVYA">
      <ReportPage theme={theme} title="Income Statement">
        <View style={{ marginBottom: 24 }} wrap={false}>
          <Text style={{ fontSize: 20, fontFamily: theme.fonts.heading, color: c.accent, letterSpacing: 2, marginBottom: 4 }}>
            ARTHAVYA
          </Text>
          <Text style={{ fontSize: 14, fontFamily: theme.fonts.heading, color: c.text }}>Income Statement</Text>
        </View>

        <SectionTitle theme={theme} title="Report Information" />
        <StatementInfoBlock theme={theme} rows={infoRows} />

        <SectionTitle theme={theme} title="Summary" />
        <StatGrid
          theme={theme}
          columns={3}
          items={[
            { label: "Total Income", value: formatCurrency(stats.total), color: c.income },
            { label: "Transactions", value: String(stats.count) },
            { label: "Average Income", value: formatCurrency(stats.average) },
            { label: "Highest Income", value: formatCurrency(stats.highest) },
            { label: "Lowest Income", value: formatCurrency(stats.lowest) },
          ]}
        />

        {transactions.length === 0 ? (
          <EmptyState theme={theme} message="No income records found." />
        ) : (
          <>
            <SectionTitle theme={theme} title="Income by Category" />
            <PieChartPdf theme={theme} data={categoryBreakdown.map((cat) => ({ label: cat.name, value: cat.amount, color: cat.color }))} />

            {showTrend && (
              <>
                <SectionTitle theme={theme} title="Income Trend" subtitle="Monthly totals across the exported period." />
                <VerticalBarChartPdf theme={theme} data={trend} color={c.income} />
              </>
            )}
          </>
        )}
      </ReportPage>

      <TransactionsTablePage
        theme={theme}
        brandTitle="Income Statement · Transactions"
        columns={[
          { key: "date", label: "Date", width: "14%", render: (r) => formatDate(r.transactionDateTime) },
          { key: "category", label: "Category", width: "18%", render: (r) => r.category?.name || "Uncategorized" },
          { key: "source", label: "Source", width: "24%", render: (r) => r.name || "Untitled" },
          { key: "amount", label: "Amount", width: "14%", align: "right", render: (r) => formatCurrency(r.amount) },
          { key: "notes", label: "Notes", width: "12%", render: (r) => r.notes || "—" },
          { key: "attachment", label: "Receipt", width: "18%", align: "center", render: (r) => <AttachmentThumbnail theme={theme} attachments={r.attachments} /> },
        ]}
        rows={transactions}
        emptyLabel="No income records found."
      />
    </Document>
  );
};

export default IncomeStatementDocument;
