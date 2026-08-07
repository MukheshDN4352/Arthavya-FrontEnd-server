import{
    LuLayoutDashboard,
    LuHandCoins,
    LuWalletMinimal,
    LuLogOut,
    LuRefreshCcw,
    LuUserRound,
    LuCalendarClock,
    LuReceiptText,
    LuChartColumn,
} from "react-icons/lu"

export const SIDE_MENU_DATA=[
    {
        id:"01",
        label:"Dashboard",
        icon:LuLayoutDashboard,
        path:"/dashboard"
    },

    {
        id:"02",
        label:"Financial Timeline",
        icon:LuCalendarClock,
        path:"/timeline"
    },

    {
        id:"03",
        label:"BudgetCycle",
        icon:LuRefreshCcw,
        path:"/budgetCycle"
    },

    {
        id:"04",
        label:"Income",
        icon:LuWalletMinimal,
        path:"/income"
    },
        {
        id:"05",
        label:"Expense",
        icon:LuHandCoins,
        path:"/expense"
    },

    {
        id:"06",
        label:"Bills & Dues",
        icon:LuReceiptText,
        path:"/bills"
    },

    {
        id:"07",
        label:"Reports",
        icon:LuChartColumn,
        path:"/reports"
    },

    {
        id:"08",
        label:"Profile",
        icon:LuUserRound,
        path:"/profile"
    },


        {
        id:"09",
        label:"logout",
        icon:LuLogOut,
        path:"logout"
    },
]
