import React from "react";
import { Document, View, Text } from "@react-pdf/renderer";
import { CoverPage, EndingPage, ReportPage, SectionTitle, StatGrid, Table, Badge, ProgressBarPdf } from "./layout";
import { PieChartPdf } from "./charts";
import { BUDGET_STATUS_LABELS, formatCurrency, formatDate, formatDateLong, formatPercent, statusColor } from "./formatters";
import { getTheme } from "./themes";

const REPORT_TITLE = "Budget Report";

// The Budget Report has a deliberately different structure from the
// Financial Report — one budget's story, told front to back, rather than
// a whole-period breakdown: overview -> progress & health -> daily
// recommendation & forecast -> tracked categories & breakdown ->
// transactions -> bills included -> final result & insights.
const BudgetReportDocument = ({ report }) => {
  if (!report) return null;
  const theme = getTheme();
  const c = theme.colors;

  const { user, budgetCycle, stats, metrics, categoryBreakdown, expenses, bills } = report;
  const isOverspend = metrics.expectedOverspend > 0;
  const saved = Math.max(metrics.remaining, 0);
  const overspent = Math.max(stats.totalSpent - budgetCycle.upperLimitAmount, 0);

  return (
    <Document title={`ARTHAVYA Budget Report — ${budgetCycle.name}`} author="ARTHAVYA">
      <CoverPage
        theme={theme}
        title="Budget Report"
        subtitle={budgetCycle.name}
        meta={[
          { label: "Prepared For", value: user.fullName },
          { label: "Budget Period", value: `${formatDate(budgetCycle.startDate)} to ${formatDate(budgetCycle.endDate)}` },
          { label: "Generated On", value: formatDateLong(report.generatedAt) },
        ]}
      />

      {/* Budget Overview + Progress + Health */}
      <ReportPage theme={theme} title={`${REPORT_TITLE} · ${budgetCycle.name}`}>
        <SectionTitle theme={theme} title="Budget Overview" />
        <StatGrid
          theme={theme}
          items={[
            { label: "Budget Amount", value: formatCurrency(budgetCycle.upperLimitAmount) },
            { label: "Spent", value: formatCurrency(stats.totalSpent) },
            { label: "Remaining", value: formatCurrency(metrics.remaining), color: metrics.remaining < 0 ? c.danger : undefined },
            { label: "% Used", value: formatPercent(metrics.percentUsed) },
          ]}
        />

        <SectionTitle theme={theme} title="Budget Progress & Health" />
        <View
          style={{
            padding: 16,
            backgroundColor: c.backgroundCard,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: c.border,
          }}
          wrap={false}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <Text style={{ fontSize: 11, fontFamily: theme.fonts.heading, color: c.text }}>
              {formatPercent(metrics.percentUsed)} of budget used
            </Text>
            <Badge
              theme={theme}
              label={BUDGET_STATUS_LABELS[metrics.status] || metrics.status}
              color={statusColor(metrics.status, theme)}
              backgroundColor={c.background}
            />
          </View>
          <ProgressBarPdf theme={theme} percent={metrics.percentUsed} color={statusColor(metrics.status, theme)} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }}>
            <Text style={{ fontSize: 8, color: c.textMuted }}>Duration: {metrics.totalDays} days</Text>
            <Text style={{ fontSize: 8, color: c.textMuted }}>Days Passed: {metrics.daysPassed}</Text>
            <Text style={{ fontSize: 8, color: c.textMuted }}>
              {metrics.isCompleted ? "Status: Completed" : `Days Remaining: ${metrics.daysRemaining}`}
            </Text>
          </View>
        </View>
      </ReportPage>

      {/* Daily Spending Recommendation + Forecast */}
      <ReportPage theme={theme} title={`${REPORT_TITLE} · ${budgetCycle.name}`}>
        <SectionTitle theme={theme} title="Daily Spending Recommendation" />
        {metrics.isCompleted ? (
          <Text style={{ fontSize: 9, color: c.textMuted, marginBottom: 20 }}>
            This budget has ended, so a forward-looking daily recommendation no longer applies.
          </Text>
        ) : (
          <View style={{ marginBottom: 20 }} wrap={false}>
            <Text style={{ fontSize: 22, fontFamily: theme.fonts.heading, color: c.accent }}>
              {formatCurrency(metrics.recommendedDailySpending)}
              <Text style={{ fontSize: 10, color: c.textMuted, fontFamily: theme.fonts.body }}> / day</Text>
            </Text>
            <Text style={{ fontSize: 9, color: c.textMuted, marginTop: 6 }}>{metrics.pace.message}</Text>
          </View>
        )}

        <SectionTitle theme={theme} title="Budget Forecast" />
        <StatGrid
          theme={theme}
          columns={3}
          items={[
            { label: "Projected Spending", value: formatCurrency(metrics.projectedFinalSpending) },
            { label: "Budget", value: formatCurrency(budgetCycle.upperLimitAmount) },
            {
              label: isOverspend ? "Expected Overspend" : "Expected Savings",
              value: formatCurrency(isOverspend ? metrics.expectedOverspend : metrics.expectedSavings),
              color: isOverspend ? c.danger : c.success,
            },
          ]}
        />
      </ReportPage>

      {/* Tracked Categories + Category Breakdown */}
      <ReportPage theme={theme} title={`${REPORT_TITLE} · ${budgetCycle.name}`}>
        <SectionTitle
          theme={theme}
          title="Tracked Categories"
          subtitle={budgetCycle.categories.length === 0 ? "This budget tracks every expense category." : undefined}
        />
        {budgetCycle.categories.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 20 }}>
            {budgetCycle.categories.map((cat) => (
              <View key={cat._id} style={{ marginRight: 8, marginBottom: 8 }}>
                <Badge theme={theme} label={cat.name} color={cat.color || c.accent} backgroundColor={c.backgroundMuted} />
              </View>
            ))}
          </View>
        )}

        <SectionTitle theme={theme} title="Category Breakdown" />
        {categoryBreakdown.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <PieChartPdf theme={theme} data={categoryBreakdown.map((cat) => ({ label: cat.name, value: cat.amount, color: cat.color }))} />
          </View>
        )}
        <Table
          theme={theme}
          columns={[
            { key: "name", label: "Category", width: "40%" },
            { key: "amount", label: "Amount", width: "20%", align: "right", render: (r) => formatCurrency(r.amount) },
            { key: "percentage", label: "% of Total", width: "20%", align: "right", render: (r) => formatPercent(r.percentage) },
            { key: "count", label: "Transactions", width: "20%", align: "right", render: (r) => String(r.count) },
          ]}
          rows={categoryBreakdown}
        />
      </ReportPage>

      {/* Budget Transactions */}
      <ReportPage theme={theme} title={`${REPORT_TITLE} · ${budgetCycle.name}`}>
        <SectionTitle theme={theme} title="Budget Transactions" subtitle="Every expense that counted toward this budget." />
        <Table
          theme={theme}
          columns={[
            { key: "name", label: "Description", width: "35%", render: (r) => r.name || "Untitled" },
            { key: "category", label: "Category", width: "25%", render: (r) => r.category?.name || "Uncategorized" },
            { key: "date", label: "Date", width: "20%", render: (r) => formatDate(r.transactionDateTime) },
            { key: "amount", label: "Amount", width: "20%", align: "right", render: (r) => formatCurrency(r.amount) },
          ]}
          rows={expenses}
          emptyLabel="No expenses were recorded in this budget window."
        />
      </ReportPage>

      {/* Bills Included */}
      <ReportPage theme={theme} title={`${REPORT_TITLE} · ${budgetCycle.name}`}>
        <SectionTitle theme={theme} title="Bills Included" subtitle="Unpaid bills falling inside this budget's window and categories." />
        <StatGrid
          theme={theme}
          columns={2}
          items={[
            { label: "Upcoming Bills", value: String(bills.count) },
            { label: "Upcoming Total", value: formatCurrency(bills.upcomingTotal) },
          ]}
        />
        <Table
          theme={theme}
          columns={[
            { key: "name", label: "Bill", width: "40%" },
            { key: "amount", label: "Amount", width: "30%", align: "right", render: (r) => formatCurrency(r.amount) },
            { key: "dueDate", label: "Due Date", width: "30%", align: "right", render: (r) => formatDate(r.dueDate) },
          ]}
          rows={bills.bills}
          emptyLabel="No bills fall inside this budget's window."
        />
      </ReportPage>

      {/* Final Result + Budget Insights */}
      <ReportPage theme={theme} title={`${REPORT_TITLE} · ${budgetCycle.name}`}>
        <SectionTitle theme={theme} title="Final Result" />
        <View
          style={{
            padding: 16,
            backgroundColor: c.backgroundCard,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: c.border,
            marginBottom: 20,
          }}
          wrap={false}
        >
          <Text style={{ fontSize: 11, fontFamily: theme.fonts.heading, color: c.text, marginBottom: 6 }}>
            {metrics.isCompleted ? "This budget has ended." : "This budget is still in progress."}
          </Text>
          <Text style={{ fontSize: 20, fontFamily: theme.fonts.heading, color: overspent > 0 ? c.danger : c.success }}>
            {overspent > 0 ? `Overspent by ${formatCurrency(overspent)}` : `Saved ${formatCurrency(saved)}`}
          </Text>
        </View>

        <SectionTitle theme={theme} title="Budget Insights" />
        <StatGrid
          theme={theme}
          items={[
            { label: "Highest Spending Category", value: stats.highestCategory?.name || "—" },
            { label: "Highest Spending Day", value: stats.highestDay ? formatDate(stats.highestDay.date) : "—" },
            { label: "Largest Expense", value: stats.largestExpense ? formatCurrency(stats.largestExpense.amount) : "—" },
            { label: "Average Expense", value: formatCurrency(stats.averageExpense) },
            { label: "Total Transactions", value: String(stats.transactionCount) },
          ]}
        />
      </ReportPage>

      <EndingPage theme={theme} />
    </Document>
  );
};

export default BudgetReportDocument;
