"use client"

import { useState, useEffect, useCallback } from "react"
import { useGoogleSheet, parseFinanceData, type FinanceData } from "@/lib/use-google-sheets"
import { KPICards } from "@/components/dashboard/kpi-cards"
import { IncomeExpenseChart } from "@/components/dashboard/income-expense-chart"
import { ExpenseBreakdownChart } from "@/components/dashboard/expense-breakdown-chart"
import { InvestmentsChart } from "@/components/dashboard/investments-chart"
import { TransactionsTable } from "@/components/dashboard/transactions-table"
import { SheetConfig, EmptyState } from "@/components/dashboard/sheet-config"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { AlertCircle, TrendingUp } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const STORAGE_KEY = "finance-dashboard-config"

const DEFAULT_CONFIG = {
  sheetUrl: "",
  incomeSheet: "Income",
  expensesSheet: "Expenses",
  investmentsSheet: "Investments",
}

// Demo data for preview
const DEMO_DATA: FinanceData = {
  income: [
    { date: "2025-01-15", amount: 8500, category: "Salary", description: "Monthly salary" },
    { date: "2025-01-20", amount: 1200, category: "Freelance", description: "Web design project" },
    { date: "2024-12-15", amount: 8500, category: "Salary", description: "Monthly salary" },
    { date: "2024-12-28", amount: 500, category: "Dividends", description: "Stock dividends" },
    { date: "2024-11-15", amount: 8500, category: "Salary", description: "Monthly salary" },
    { date: "2024-11-22", amount: 800, category: "Freelance", description: "Logo design" },
    { date: "2024-10-15", amount: 8500, category: "Salary", description: "Monthly salary" },
    { date: "2024-09-15", amount: 8500, category: "Salary", description: "Monthly salary" },
    { date: "2024-08-15", amount: 8200, category: "Salary", description: "Monthly salary" },
  ],
  expenses: [
    { date: "2025-01-05", amount: 1800, category: "Rent", description: "Monthly rent" },
    { date: "2025-01-08", amount: 450, category: "Groceries", description: "Weekly groceries" },
    { date: "2025-01-12", amount: 120, category: "Utilities", description: "Electricity bill" },
    { date: "2025-01-18", amount: 65, category: "Entertainment", description: "Netflix & Spotify" },
    { date: "2024-12-05", amount: 1800, category: "Rent", description: "Monthly rent" },
    { date: "2024-12-10", amount: 380, category: "Groceries", description: "Weekly groceries" },
    { date: "2024-12-15", amount: 200, category: "Transportation", description: "Gas" },
    { date: "2024-12-20", amount: 350, category: "Shopping", description: "Holiday gifts" },
    { date: "2024-11-05", amount: 1800, category: "Rent", description: "Monthly rent" },
    { date: "2024-11-12", amount: 420, category: "Groceries", description: "Weekly groceries" },
    { date: "2024-11-18", amount: 85, category: "Healthcare", description: "Prescription" },
    { date: "2024-10-05", amount: 1800, category: "Rent", description: "Monthly rent" },
    { date: "2024-10-15", amount: 400, category: "Groceries", description: "Weekly groceries" },
  ],
  investments: [
    { date: "2025-01-02", amount: 5000, type: "Stock", name: "AAPL", currentValue: 5450 },
    { date: "2024-12-01", amount: 3000, type: "ETF", name: "VOO", currentValue: 3180 },
    { date: "2024-11-15", amount: 2000, type: "Stock", name: "MSFT", currentValue: 2340 },
    { date: "2024-10-01", amount: 4000, type: "Crypto", name: "BTC", currentValue: 4800 },
    { date: "2024-09-01", amount: 2500, type: "ETF", name: "QQQ", currentValue: 2750 },
    { date: "2024-06-15", amount: 1500, type: "Stock", name: "GOOGL", currentValue: 1620 },
  ],
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="border-border/50 bg-card">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mb-2 h-8 w-32" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50 bg-card">
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-card">
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[200px] w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [isConfigured, setIsConfigured] = useState(false)
  const [configDialogOpen, setConfigDialogOpen] = useState(false)

  // Load config from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setConfig(parsed)
        setIsConfigured(!!parsed.sheetUrl)
      } catch (e) {
        // Invalid JSON, ignore
      }
    }
  }, [])

  // Fetch data from Google Sheets
  const {
    data: incomeData,
    error: incomeError,
    isLoading: incomeLoading,
    refresh: refreshIncome,
  } = useGoogleSheet(isConfigured ? config.sheetUrl : null, config.incomeSheet)

  const {
    data: expensesData,
    error: expensesError,
    isLoading: expensesLoading,
    refresh: refreshExpenses,
  } = useGoogleSheet(isConfigured ? config.sheetUrl : null, config.expensesSheet)

  const {
    data: investmentsData,
    error: investmentsError,
    isLoading: investmentsLoading,
    refresh: refreshInvestments,
  } = useGoogleSheet(isConfigured ? config.sheetUrl : null, config.investmentsSheet)

  const isLoading = incomeLoading || expensesLoading || investmentsLoading
  const hasError = incomeError || expensesError || investmentsError

  const financeData = isConfigured
    ? parseFinanceData(incomeData, expensesData, investmentsData)
    : DEMO_DATA

  const handleConfigChange = useCallback(
    (newConfig: typeof config) => {
      setConfig(newConfig)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig))
      setIsConfigured(!!newConfig.sheetUrl)
    },
    []
  )

  const handleRefresh = useCallback(() => {
    refreshIncome()
    refreshExpenses()
    refreshInvestments()
  }, [refreshIncome, refreshExpenses, refreshInvestments])

  const handleOpenConfig = useCallback(() => {
    setConfigDialogOpen(true)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">Finance Dashboard</h1>
              {!isConfigured && (
                <p className="text-xs text-muted-foreground">Demo mode - Connect your sheet to see real data</p>
              )}
            </div>
          </div>
          <SheetConfig
            config={config}
            onConfigChange={handleConfigChange}
            onRefresh={handleRefresh}
            isLoading={isLoading}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {!isConfigured ? (
          <div className="space-y-6">
            <EmptyState onConfigure={handleOpenConfig} />
            <div className="relative">
              <div className="absolute inset-0 z-10 flex items-start justify-center bg-background/60 pt-8 backdrop-blur-[2px]">
                <div className="rounded-lg border border-border/50 bg-card px-4 py-2 text-sm text-muted-foreground shadow-lg">
                  Preview with demo data - Connect your Google Sheet to see your actual finances
                </div>
              </div>
              <div className="space-y-6">
                <KPICards data={DEMO_DATA} />
                <div className="grid gap-6 lg:grid-cols-2">
                  <IncomeExpenseChart data={DEMO_DATA} />
                  <ExpenseBreakdownChart data={DEMO_DATA} />
                </div>
                <InvestmentsChart data={DEMO_DATA} />
                <TransactionsTable data={DEMO_DATA} />
              </div>
            </div>
          </div>
        ) : isLoading && !incomeData && !expensesData && !investmentsData ? (
          <DashboardSkeleton />
        ) : hasError ? (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error loading data</AlertTitle>
            <AlertDescription>
              Failed to load data from your Google Sheet. Please check that:
              <ul className="mt-2 list-inside list-disc">
                <li>The sheet is published to the web</li>
                <li>The sheet names match your configuration</li>
                <li>The required columns exist (Date, Amount, Category, etc.)</li>
              </ul>
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-6">
            <KPICards data={financeData} />
            <div className="grid gap-6 lg:grid-cols-2">
              <IncomeExpenseChart data={financeData} />
              <ExpenseBreakdownChart data={financeData} />
            </div>
            <InvestmentsChart data={financeData} />
            <TransactionsTable data={financeData} />
          </div>
        )}
      </main>
    </div>
  )
}
