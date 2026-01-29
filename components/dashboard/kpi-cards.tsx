"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, DollarSign, Wallet, PiggyBank, BarChart3 } from "lucide-react"
import type { FinanceData } from "@/lib/use-google-sheets"

interface KPICardsProps {
  data: FinanceData
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatPercentage(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`
}

export function KPICards({ data }: KPICardsProps) {
  const totalIncome = data.income.reduce((sum, item) => sum + item.amount, 0)
  const totalExpenses = data.expenses.reduce((sum, item) => sum + item.amount, 0)
  const totalInvested = data.investments.reduce((sum, item) => sum + item.amount, 0)
  const currentPortfolioValue = data.investments.reduce(
    (sum, item) => sum + (item.currentValue || item.amount),
    0
  )

  const netSavings = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0
  const investmentReturn =
    totalInvested > 0 ? ((currentPortfolioValue - totalInvested) / totalInvested) * 100 : 0

  const kpis = [
    {
      title: "Total Income",
      value: formatCurrency(totalIncome),
      description: "All-time earnings",
      icon: DollarSign,
      trend: null,
      color: "text-success",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(totalExpenses),
      description: "All-time spending",
      icon: Wallet,
      trend: null,
      color: "text-destructive",
    },
    {
      title: "Net Savings",
      value: formatCurrency(netSavings),
      description: `${formatPercentage(savingsRate)} savings rate`,
      icon: PiggyBank,
      trend: netSavings >= 0 ? "up" : "down",
      color: netSavings >= 0 ? "text-success" : "text-destructive",
    },
    {
      title: "Portfolio Value",
      value: formatCurrency(currentPortfolioValue),
      description: `${formatPercentage(investmentReturn)} return`,
      icon: BarChart3,
      trend: investmentReturn >= 0 ? "up" : "down",
      color: investmentReturn >= 0 ? "text-success" : "text-destructive",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.title} className="border-border/50 bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.title}</CardTitle>
            <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {kpi.trend === "up" && <TrendingUp className="h-3 w-3 text-success" />}
              {kpi.trend === "down" && <TrendingDown className="h-3 w-3 text-destructive" />}
              <span>{kpi.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
