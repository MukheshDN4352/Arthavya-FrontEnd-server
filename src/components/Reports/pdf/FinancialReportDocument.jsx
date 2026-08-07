import React from "react";
import { Document, View, Text } from "@react-pdf/renderer";
import {
  CoverPage,
  EndingPage,
  ReportPage,
  SectionTitle,
  Paragraph,
  StatGrid,
  Table,
  TransactionsTablePage,
  InsightsList,
  Badge,
  ProgressBarPdf,
  AttachmentThumbnail,
  EmptyState,
} from "./layout";
import { PieChartPdf, VerticalBarChartPdf, HorizontalBarChartPdf, LineChartPdf } from "./charts";
import { BUDGET_STATUS_LABELS, formatCurrency, formatDate, formatDateLong, formatPercent, statusColor } from "./formatters";
import { getTheme } from "./themes";
import { EMERGENCY_TYPE_LABELS } from "../../../utils/emergencyHelpers";

const REPORT_TITLE = "Financial Report";
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// { year, month, total } -> { label, value } — shared shape both the
// income/expense monthly trend charts and the merged savings trend below
// need. Sorted input in, chronological labels out.
const monthlyTrendToSeries = (rows) => rows.map((r) => ({ label: `${MONTH_NAMES[r.month - 1]} ${r.year}`, value: r.total }));

// Merges income and expense monthly trends into a single net-savings-per-
// month series — every month that appears in EITHER trend gets a point
// (income-only or expense-only months still show a real net figure, not a
// gap), sorted chronologically.
const buildSavingsTrend = (incomeMonthlyTrend, expenseMonthlyTrend) => {
  const byKey = new Map();
  incomeMonthlyTrend.forEach((r) => {
    const key = `${r.year}-${r.month}`;
    byKey.set(key, { year: r.year, month: r.month, income: r.total, expense: 0 });
  });
  expenseMonthlyTrend.forEach((r) => {
    const key = `${r.year}-${r.month}`;
    const existing = byKey.get(key);
    if (existing) existing.expense = r.total;
    else byKey.set(key, { year: r.year, month: r.month, income: 0, expense: r.total });
  });
  return Array.from(byKey.values())
    .sort((a, b) => a.year - b.year || a.month - b.month)
    .map((r) => ({ label: `${MONTH_NAMES[r.month - 1]} ${r.year}`, value: r.income - r.expense }));
};

// percentUsed-driven, plain-language classification — deliberately
// separate from the forecast-aware on_track/watch_spending/critical
// `status` a budget already carries (still used for the progress bar's
// color, which stays forecast-aware): this is the simpler "where do I
// literally stand right now" label a budget page should lead with.
const budgetUsageLabel = (percentUsed) => {
  if (percentUsed >= 100) return "Exceeded Budget";
  if (percentUsed >= 90) return "Near Limit";
  return "Under Budget";
};
const budgetUsageColor = (percentUsed, theme) => {
  if (percentUsed >= 100) return theme.colors.danger;
  if (percentUsed >= 90) return theme.colors.warning;
  return theme.colors.success;
};

// The Financial Report: cover -> executive summary -> income analysis ->
// income transactions -> expense analysis -> top expenses -> expense
// transactions -> category analysis -> bills & dues -> budget analysis ->
// savings analysis -> financial health score -> smart insights -> ending.
// Every number comes straight from the backend's already-computed report
// payload (see reportDataService.js / reportAnalyticsService.js) — this
// file only lays it out.
const FinancialReportDocument = ({ report }) => {
  if (!report) return null;
  const theme = getTheme();
  const c = theme.colors;

  const { user, range, summary, healthScore, income, expense, bills, budgets, emergency, timelineInsights, spendingInsights } = report;

  const netSavingsColor = summary.netSavings >= 0 ? c.savings : c.danger;
  const topExpenses = [...expense.transactions].sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 10);
  const savingsTrend = buildSavingsTrend(income.monthlyTrend, expense.monthlyTrend);

  return (
    <Document title="ARTHAVYA Financial Report" author="ARTHAVYA">
      <CoverPage
        theme={theme}
        title="Financial Report"
        subtitle={`${formatDateLong(range.startDate)} — ${formatDateLong(range.endDate)}`}
        summaryCards={[
          { label: "Total Income", value: formatCurrency(summary.totalIncome), color: c.income },
          { label: "Total Expense", value: formatCurrency(summary.totalExpense), color: c.expense },
          { label: "Net Savings", value: formatCurrency(summary.netSavings), color: netSavingsColor },
          { label: "Savings Rate", value: formatPercent(summary.savingsRate), color: c.budget },
        ]}
        meta={[
          { label: "Prepared For", value: user.fullName },
          { label: "Date Range", value: `${formatDate(range.startDate)} to ${formatDate(range.endDate)}` },
          { label: "Generated On", value: formatDateLong(report.generatedAt) },
        ]}
      />

      {/* Executive Summary */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Executive Summary" subtitle="A snapshot of your finances for the selected period." />
        <Paragraph theme={theme}>
          {`Across ${formatDate(range.startDate)} to ${formatDate(range.endDate)}, you earned ${formatCurrency(
            summary.totalIncome
          )} and spent ${formatCurrency(summary.totalExpense)} over ${summary.transactionCount} transactions${
            income.categoryBreakdown[0] ? `, with ${income.categoryBreakdown[0].name} as the leading income source` : ""
          }${expense.categoryBreakdown[0] ? ` and ${expense.categoryBreakdown[0].name} as the largest spending category` : ""}. ${
            summary.netSavings >= 0
              ? `You ended the period ${formatCurrency(summary.netSavings)} ahead, a ${formatPercent(summary.savingsRate)} savings rate.`
              : `You ended the period ${formatCurrency(Math.abs(summary.netSavings))} short of covering expenses with income.`
          }`}
        </Paragraph>
        <StatGrid
          theme={theme}
          items={[
            { label: "Total Income", value: formatCurrency(summary.totalIncome), color: c.income },
            { label: "Total Expense", value: formatCurrency(summary.totalExpense), color: c.expense },
            { label: "Net Savings", value: formatCurrency(summary.netSavings), color: netSavingsColor },
            { label: "Savings Rate", value: formatPercent(summary.savingsRate), color: c.budget },
            { label: "Highest Income Category", value: income.categoryBreakdown[0]?.name || "—" },
            { label: "Highest Expense Category", value: expense.categoryBreakdown[0]?.name || "—" },
            { label: "Largest Income", value: income.largest ? formatCurrency(income.largest.amount) : "—" },
            { label: "Largest Expense", value: expense.largest ? formatCurrency(expense.largest.amount) : "—" },
            { label: "Average Income", value: formatCurrency(income.average) },
            { label: "Average Expense", value: formatCurrency(expense.average) },
            { label: "Income Transactions", value: String(income.count) },
            { label: "Expense Transactions", value: String(expense.count) },
          ]}
        />

        <View
          style={{ marginTop: 8, padding: 16, backgroundColor: c.backgroundCard, borderRadius: 8, borderWidth: 1, borderColor: c.border }}
          wrap={false}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <Text style={{ fontSize: 11, fontFamily: theme.fonts.heading, color: c.text }}>Financial Health Score</Text>
            <Badge theme={theme} label={healthScore.status} color={statusColor(healthScore.status, theme)} backgroundColor={c.background} />
          </View>
          <View style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 6 }}>
            <Text style={{ fontSize: 26, fontFamily: theme.fonts.heading, color: statusColor(healthScore.status, theme) }}>
              {healthScore.score}
            </Text>
            <Text style={{ fontSize: 11, color: c.textMuted }}> / 100</Text>
          </View>
          <ProgressBarPdf theme={theme} percent={healthScore.score} color={statusColor(healthScore.status, theme)} />
          <Text style={{ fontSize: 9, color: c.textMuted, marginTop: 8 }}>{healthScore.explanation}</Text>
        </View>
      </ReportPage>

      {/* Income Analysis */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Income Analysis" />
        <StatGrid
          theme={theme}
          items={[
            { label: "Total Income", value: formatCurrency(income.total), color: c.income },
            { label: "Highest Category", value: income.categoryBreakdown[0]?.name || "—" },
            { label: "Largest Income", value: income.largest ? formatCurrency(income.largest.amount) : "—" },
            { label: "Average Income", value: formatCurrency(income.average) },
            { label: "Income Records", value: String(income.count) },
          ]}
        />
        {income.categoryBreakdown.length === 0 ? (
          <EmptyState theme={theme} message="No income records found." />
        ) : (
          <>
            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginBottom: 8 }}>Income by Category</Text>
            <PieChartPdf theme={theme} data={income.categoryBreakdown.map((cat) => ({ label: cat.name, value: cat.amount, color: cat.color }))} />

            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginTop: 22, marginBottom: 8 }}>
              Income Trend
            </Text>
            <VerticalBarChartPdf theme={theme} data={monthlyTrendToSeries(income.monthlyTrend)} color={c.income} />
          </>
        )}
      </ReportPage>

      {/* Income Transactions */}
      <TransactionsTablePage
        theme={theme}
        brandTitle="Financial Report · Income Transactions"
        columns={[
          { key: "date", label: "Date", width: "14%", render: (r) => formatDate(r.transactionDateTime) },
          { key: "category", label: "Category", width: "18%", render: (r) => r.category?.name || "Uncategorized" },
          { key: "source", label: "Source", width: "24%", render: (r) => r.name || "Untitled" },
          { key: "amount", label: "Amount", width: "14%", align: "right", render: (r) => formatCurrency(r.amount) },
          { key: "notes", label: "Notes", width: "12%", render: (r) => r.notes || "—" },
          { key: "attachment", label: "Receipt", width: "18%", align: "center", render: (r) => <AttachmentThumbnail theme={theme} attachments={r.attachments} /> },
        ]}
        rows={income.transactions}
        emptyLabel="No income records found."
      />

      {/* Expense Analysis */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Expense Analysis" />
        <StatGrid
          theme={theme}
          items={[
            { label: "Total Expense", value: formatCurrency(expense.total), color: c.expense },
            { label: "Largest Expense", value: expense.largest ? formatCurrency(expense.largest.amount) : "—" },
            { label: "Average Expense", value: formatCurrency(expense.average) },
            { label: "Highest Spending Category", value: expense.categoryBreakdown[0]?.name || "—" },
            { label: "Highest Spending Day", value: timelineInsights.highestSpendingDay ? formatDate(timelineInsights.highestSpendingDay._id) : "—" },
            { label: "Expense Records", value: String(expense.count) },
          ]}
        />
        {expense.categoryBreakdown.length === 0 ? (
          <EmptyState theme={theme} message="No expense records found." />
        ) : (
          <>
            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginBottom: 8 }}>
              Expense Category Breakdown
            </Text>
            <PieChartPdf theme={theme} data={expense.categoryBreakdown.map((cat) => ({ label: cat.name, value: cat.amount, color: cat.color }))} />

            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginTop: 22, marginBottom: 8 }}>
              Top Categories
            </Text>
            <HorizontalBarChartPdf theme={theme} data={expense.categoryBreakdown.slice(0, 6).map((cat) => ({ label: cat.name, value: cat.amount }))} color={c.expense} />

            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginTop: 22, marginBottom: 8 }}>
              Daily Spending Trend
            </Text>
            <LineChartPdf theme={theme} data={expense.byDay.map((d) => ({ label: d._id, value: d.total }))} color={c.expense} />
          </>
        )}
      </ReportPage>

      {/* Top Expenses */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Top Expenses" subtitle="The 10 largest individual expenses this period." />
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

      {/* Expense Transactions */}
      <TransactionsTablePage
        theme={theme}
        brandTitle="Financial Report · Expense Transactions"
        columns={[
          { key: "date", label: "Date", width: "11%", render: (r) => formatDate(r.transactionDateTime) },
          { key: "category", label: "Category", width: "14%", render: (r) => r.category?.name || "Uncategorized" },
          { key: "merchant", label: "Merchant", width: "19%", render: (r) => r.name || "Untitled" },
          { key: "amount", label: "Amount", width: "12%", align: "right", render: (r) => formatCurrency(r.amount) },
          { key: "budgetTag", label: "Budget Tag", width: "14%", render: (r) => r.budgetTagId?.name || "—" },
          { key: "notes", label: "Notes", width: "12%", render: (r) => r.notes || "—" },
          { key: "attachment", label: "Receipt", width: "18%", align: "center", render: (r) => <AttachmentThumbnail theme={theme} attachments={r.attachments} /> },
        ]}
        rows={expense.transactions}
        emptyLabel="No expense records found."
      />

      {/* Category Analysis — dedicated page */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Category Analysis" subtitle="Every expense category, sorted by highest spending." />
        <Table
          theme={theme}
          columns={[
            { key: "name", label: "Category", width: "40%" },
            { key: "amount", label: "Amount", width: "20%", align: "right", render: (r) => formatCurrency(r.amount) },
            { key: "percentage", label: "% of Total", width: "20%", align: "right", render: (r) => formatPercent(r.percentage) },
            { key: "count", label: "Transactions", width: "20%", align: "right", render: (r) => String(r.count) },
          ]}
          rows={expense.categoryBreakdown}
          emptyLabel="No expense records found."
        />
      </ReportPage>

      {/* Emergency Expenses — deliberately its own page/data, never merged
          into the Expense Analysis numbers above (Total Expense/Average
          Expense/etc. still reflect ALL expenses, Emergency included, but
          this section's own stats are Emergency-only). */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Emergency Expenses" subtitle="Expenses recorded as an Emergency Budget Override this period." />
        {emergency.count === 0 ? (
          <EmptyState theme={theme} message="No Emergency expenses recorded for this period." />
        ) : (
          <>
            <StatGrid
              theme={theme}
              items={[
                { label: "Emergency Expenses", value: String(emergency.count), color: c.danger },
                { label: "Total Emergency Spending", value: formatCurrency(emergency.total), color: c.danger },
                { label: "Average Emergency Cost", value: formatCurrency(emergency.average) },
                { label: "Most Common Emergency", value: EMERGENCY_TYPE_LABELS[emergency.byType[0]?.type] || "—" },
              ]}
            />

            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginTop: 8, marginBottom: 8 }}>
              Emergency Spending by Type
            </Text>
            <PieChartPdf
              theme={theme}
              data={emergency.byType.map((t) => ({ label: EMERGENCY_TYPE_LABELS[t.type] || t.type, value: t.total }))}
            />

            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginTop: 22, marginBottom: 8 }}>
              Emergency Spending by Month
            </Text>
            <VerticalBarChartPdf theme={theme} data={monthlyTrendToSeries(emergency.byMonth)} color={c.danger} />

            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginTop: 22, marginBottom: 8 }}>
              Emergency Expense Records
            </Text>
            <Table
              theme={theme}
              columns={[
                { key: "date", label: "Date", width: "16%", align: "center", render: (r) => formatDate(r.transactionDateTime) },
                { key: "name", label: "Description", width: "24%", render: (r) => r.name || "Untitled" },
                { key: "emergencyType", label: "Type", width: "24%", render: (r) => EMERGENCY_TYPE_LABELS[r.emergencyType] || "—" },
                { key: "amount", label: "Amount", width: "18%", align: "right", render: (r) => formatCurrency(r.amount) },
                { key: "overBudgetAmount", label: "Over Budget By", width: "18%", align: "right", render: (r) => formatCurrency(r.overBudgetAmount) },
              ]}
              rows={emergency.transactions}
              emptyLabel="No Emergency expenses recorded for this period."
            />
          </>
        )}
      </ReportPage>

      {/* Bills & Dues */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Bills & Dues" />
        <StatGrid
          theme={theme}
          items={[
            { label: "Bills Paid", value: `${bills.paid.count} · ${formatCurrency(bills.paid.total)}`, color: c.success },
            { label: "Bills Pending", value: `${bills.pending.count} · ${formatCurrency(bills.pending.total)}`, color: c.warning },
            { label: "Bills Overdue", value: String(bills.overdue.count), color: bills.overdue.count > 0 ? c.danger : c.success },
            { label: "Recurring Bills", value: String(bills.recurring.count) },
            { label: "Total Fixed Expenses", value: formatCurrency(bills.totalFixedExpenses) },
          ]}
        />
        {/* A report is a record of the period that already happened — bills
            still due AFTER it (bills.upcoming, which looks at "today" rather
            than the report's own date range) don't belong here; only bills
            actually settled inside the report's window do. */}
        <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginBottom: 8 }}>Paid Bills</Text>
        <Table
          theme={theme}
          columns={[
            { key: "name", label: "Bill Name", width: "34%" },
            { key: "category", label: "Category", width: "22%", render: (r) => r.category?.name || "Uncategorized" },
            { key: "paidDate", label: "Paid Date", width: "22%", align: "center", render: (r) => formatDate(r.paidDate) },
            { key: "amount", label: "Amount", width: "22%", align: "right", render: (r) => formatCurrency(r.amount) },
          ]}
          rows={bills.paid.items}
          emptyLabel="No bills paid in this period."
        />
      </ReportPage>

      {/* Budget Analysis */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Budget Analysis" />
        {budgets.length === 0 ? (
          <EmptyState theme={theme} message="No budget data available." />
        ) : (
          <>
            <StatGrid
              theme={theme}
              columns={4}
              items={[
                { label: "Overall Budget", value: formatCurrency(budgets.reduce((sum, b) => sum + b.upperLimitAmount, 0)), color: c.budget },
                { label: "Spent", value: formatCurrency(budgets.reduce((sum, b) => sum + b.totalExpenses, 0)), color: c.expense },
                { label: "Remaining", value: formatCurrency(budgets.reduce((sum, b) => sum + b.remaining, 0)) },
                {
                  label: "Usage %",
                  value: formatPercent(
                    budgets.reduce((sum, b) => sum + b.upperLimitAmount, 0) > 0
                      ? (budgets.reduce((sum, b) => sum + b.totalExpenses, 0) / budgets.reduce((sum, b) => sum + b.upperLimitAmount, 0)) * 100
                      : 0
                  ),
                },
              ]}
            />
            {budgets.map((b) => (
              <View
                key={b._id}
                style={{ marginBottom: 14, padding: 12, backgroundColor: c.backgroundCard, borderRadius: 8, borderWidth: 1, borderColor: c.border }}
                wrap={false}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
                  <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text }}>{b.name}</Text>
                  <Badge theme={theme} label={budgetUsageLabel(b.percentUsed)} color={budgetUsageColor(b.percentUsed, theme)} backgroundColor={c.background} />
                </View>
                <ProgressBarPdf theme={theme} percent={b.percentUsed} color={statusColor(b.status, theme)} />
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
                  <Text style={{ fontSize: 8, color: c.textMuted }}>Budget: {formatCurrency(b.upperLimitAmount)}</Text>
                  <Text style={{ fontSize: 8, color: c.textMuted }}>Spent: {formatCurrency(b.totalExpenses)}</Text>
                  <Text style={{ fontSize: 8, color: c.textMuted }}>Remaining: {formatCurrency(b.remaining)}</Text>
                  <Text style={{ fontSize: 8, color: c.textMuted }}>Forecast: {formatCurrency(b.forecast.projectedFinalSpending)}</Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ReportPage>

      {/* Savings Analysis */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Savings Analysis" />
        <StatGrid
          theme={theme}
          columns={3}
          items={[
            { label: "Net Savings", value: formatCurrency(summary.netSavings), color: netSavingsColor },
            { label: "Savings Rate", value: formatPercent(summary.savingsRate), color: c.savings },
            { label: "Financial Health", value: healthScore.status, color: statusColor(healthScore.status, theme) },
          ]}
        />
        {savingsTrend.length === 0 ? (
          <EmptyState theme={theme} message="No income or expense records found for this period." />
        ) : (
          <>
            <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginBottom: 8 }}>Savings Trend</Text>
            <LineChartPdf theme={theme} data={savingsTrend} color={c.savings} />
          </>
        )}
        <View
          style={{ marginTop: 20, padding: 16, backgroundColor: netSavingsColor === c.danger ? c.dangerLight : c.savingsLight, borderRadius: 8, borderWidth: 1, borderColor: c.border }}
          wrap={false}
        >
          <Text style={{ fontSize: 9.5, color: c.text, lineHeight: 1.5 }}>
            {summary.netSavings >= 0
              ? `Savings performance was ${summary.savingsRate >= 20 ? "strong" : summary.savingsRate >= 10 ? "moderate" : "modest"} this period, ending ${formatCurrency(summary.netSavings)} ahead of expenses.`
              : `Expenses outpaced income this period by ${formatCurrency(Math.abs(summary.netSavings))} — worth reviewing discretionary spending against income going forward.`}
          </Text>
        </View>
      </ReportPage>

      {/* Financial Health Score — dedicated breakdown */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Financial Health Score" subtitle="A weighted score across five factors of financial discipline." />
        <View
          style={{ alignItems: "center", padding: 24, backgroundColor: c.backgroundCard, borderRadius: 8, borderWidth: 1, borderColor: c.border, marginBottom: 20 }}
          wrap={false}
        >
          <Text style={{ fontSize: 40, fontFamily: theme.fonts.heading, color: statusColor(healthScore.status, theme) }}>
            {healthScore.score}
            <Text style={{ fontSize: 14, color: c.textMuted, fontFamily: theme.fonts.body }}> / 100</Text>
          </Text>
          <View style={{ marginTop: 8, marginBottom: 10 }}>
            <Badge theme={theme} label={healthScore.status} color={statusColor(healthScore.status, theme)} backgroundColor={c.background} />
          </View>
          <Text style={{ fontSize: 9.5, color: c.textMuted, textAlign: "center", maxWidth: 340 }}>{healthScore.explanation}</Text>
        </View>

        <Text style={{ fontSize: 10, fontFamily: theme.fonts.heading, color: c.text, marginBottom: 10 }}>Score Breakdown</Text>
        {[
          { label: "Savings Rate", score: healthScore.breakdown.savingsScore },
          { label: "Budget Performance", score: healthScore.breakdown.budgetScore },
          { label: "Bill Payments (Overdue)", score: healthScore.breakdown.overdueScore },
          { label: "Budget Utilization", score: healthScore.breakdown.utilizationScore },
          { label: "Spending Concentration", score: healthScore.breakdown.behaviorScore },
        ].map((factor) => (
          <View key={factor.label} style={{ marginBottom: 12 }} wrap={false}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
              <Text style={{ fontSize: 9, color: c.text }}>{factor.label}</Text>
              <Text style={{ fontSize: 9, fontFamily: theme.fonts.heading, color: c.textMuted }}>{factor.score} / 100</Text>
            </View>
            <ProgressBarPdf theme={theme} percent={factor.score} color={budgetUsageColor(100 - factor.score, theme)} height={6} />
          </View>
        ))}
      </ReportPage>

      {/* Smart Insights + Timeline + Attachment Summary */}
      <ReportPage theme={theme} title={REPORT_TITLE}>
        <SectionTitle theme={theme} title="Timeline Insights" />
        <StatGrid
          theme={theme}
          items={[
            { label: "Highest Spending Day", value: timelineInsights.highestSpendingDay ? formatDate(timelineInsights.highestSpendingDay._id) : "—" },
            { label: "Highest Income Day", value: timelineInsights.highestIncomeDay ? formatDate(timelineInsights.highestIncomeDay._id) : "—" },
            { label: "Most Active Day", value: timelineInsights.mostActiveDay ? formatDate(timelineInsights.mostActiveDay.date) : "—" },
            { label: "Largest Transaction", value: timelineInsights.largestTransaction ? formatCurrency(timelineInsights.largestTransaction.amount) : "—" },
            { label: "Smallest Transaction", value: timelineInsights.smallestTransaction ? formatCurrency(timelineInsights.smallestTransaction.amount) : "—" },
            { label: "Most Used Category", value: timelineInsights.mostUsedCategory?.name || "—" },
          ]}
        />

        <SectionTitle theme={theme} title="Smart Insights" subtitle="Automatically generated observations from your data." />
        {spendingInsights.length === 0 ? (
          <EmptyState theme={theme} message="Not enough data yet to generate insights for this period." />
        ) : (
          <InsightsList theme={theme} items={spendingInsights} />
        )}

        <SectionTitle theme={theme} title="Attachment Summary" />
        <StatGrid
          theme={theme}
          columns={2}
          items={[
            { label: "Transactions with Attachments", value: String(income.withAttachments + expense.withAttachments) },
            { label: "Transactions without Attachments", value: String(income.withoutAttachments + expense.withoutAttachments) },
          ]}
        />
      </ReportPage>

      <EndingPage theme={theme} />
    </Document>
  );
};

export default FinancialReportDocument;
