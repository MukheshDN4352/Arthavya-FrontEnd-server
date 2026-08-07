import React, { useEffect } from "react";
import Dashboardlayout from "../../components/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { useDashboardStore } from "../../store/useDashboardStore";
import { useBillStore } from "../../store/useBillStore";

import InfoCard from "../../components/cards/InfoCards";
import RecentTransactions from "../../components/dashboard/RecentTransactions";
import ExpenseTransactions from "../../components/dashboard/ExpenseTransactions";
import RecentIncome from "../../components/dashboard/RecentIncome";
import MonthlySummary from "../../components/dashboard/MonthlySummary";
import CashFlowForecastCard from "../../components/dashboard/CashFlowForecastCard";
import UpcomingBillsWidget from "../../components/dashboard/UpcomingBillsWidget";
import { SkeletonStatCard } from "../../components/ui/Skeleton";

import { addThousandsSeperator } from "../../utils/helper";
import { LuHandCoins, LuWalletMinimal } from "react-icons/lu";
import { IoMdCard } from "react-icons/io";

const Home = () => {
  const navigate = useNavigate();

  const dashboardData = useDashboardStore((state) => state.dashboardData);
  const getDashboardData = useDashboardStore((state) => state.getDashboardData);
  const isLoadingDashboard = useDashboardStore((state) => state.isLoadingDashboard);

  const upcomingSummary = useBillStore((state) => state.upcomingSummary);
  const fetchUpcomingSummary = useBillStore((state) => state.fetchUpcomingSummary);
  const isFetchingUpcomingSummary = useBillStore((state) => state.isFetchingUpcomingSummary);

  useEffect(() => {
    getDashboardData();
    fetchUpcomingSummary();
  }, [getDashboardData, fetchUpcomingSummary]);

  if (isLoadingDashboard) {
    return (
      <Dashboardlayout activeMenu="Dashboard">
        <div className="my-5 mx-auto grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
          <SkeletonStatCard />
          <SkeletonStatCard />
          <SkeletonStatCard />
        </div>
      </Dashboardlayout>
    );
  }

  return (
    <Dashboardlayout activeMenu="Dashboard">
      <div className="my-5 mx-auto space-y-6">
        {/* ===== TOP INFO CARDS ===== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard
            icon={<IoMdCard />}
            label="Total Balance"
            value={addThousandsSeperator(dashboardData?.totals?.balance || 0)}
            tone="primary"
          />

          <InfoCard
            icon={<LuWalletMinimal />}
            label="Total Income"
            value={addThousandsSeperator(dashboardData?.totals?.income || 0)}
            tone="success"
          />

          <InfoCard
            icon={<LuHandCoins />}
            label="Total Expense"
            value={addThousandsSeperator(dashboardData?.totals?.expense || 0)}
            tone="danger"
          />
        </div>

        {/* ===== MAIN GRID ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <UpcomingBillsWidget
            topBills={upcomingSummary?.topBills}
            count={upcomingSummary?.count || 0}
            isLoading={isFetchingUpcomingSummary}
          />

          <RecentTransactions transactions={dashboardData?.recentTransactions || []} />

          <MonthlySummary monthlySummary={dashboardData?.monthlySummary || []} />

          <CashFlowForecastCard
            currentBalance={dashboardData?.totals?.balance || 0}
            upcomingBills={upcomingSummary?.upcomingTotal || 0}
            isLoading={isLoadingDashboard || isFetchingUpcomingSummary}
          />

          <RecentIncome
            transactions={dashboardData?.last60DaysIncome?.transactions || []}
            onSeeMore={() => navigate("/income")}
          />

          <ExpenseTransactions
            transactions={dashboardData?.last30DaysExpenses?.transactions || []}
            onSeeMore={() => navigate("/expense")}
          />
        </div>
      </div>
    </Dashboardlayout>
  );
};

export default Home;
