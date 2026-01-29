"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import type { FinanceData } from "@/lib/use-google-sheets"
import { useMemo } from "react"

interface ExpenseBreakdownChartProps {
  data: FinanceData
}

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-muted-foreground)",
]

export function ExpenseBreakdownChart({ data }: ExpenseBreakdownChartProps) {
  const chartData = useMemo(() => {
    const categoryTotals: Record<string, number> = {}

    data.expenses.forEach((item) => {
      const category = item.category || "Other"
      categoryTotals[category] = (categoryTotals[category] || 0) + item.amount
    })

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        category,
        amount,
        fill: COLORS[Object.keys(categoryTotals).indexOf(category) % COLORS.length],
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [data])

  const chartConfig = useMemo(() => {
    const config: ChartConfig = {}
    chartData.forEach((item, index) => {
      config[item.category] = {
        label: item.category,
        color: COLORS[index % COLORS.length],
      }
    })
    return config
  }, [chartData])

  const totalExpenses = chartData.reduce((sum, item) => sum + item.amount, 0)

  if (chartData.length === 0) {
    return (
      <Card className="border-border/50 bg-card">
        <CardHeader>
          <CardTitle>Expense Breakdown</CardTitle>
          <CardDescription>Spending by category</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[300px] items-center justify-center">
          <p className="text-muted-foreground">No expense data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader>
        <CardTitle>Expense Breakdown</CardTitle>
        <CardDescription>Spending by category</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <ChartContainer config={chartConfig} className="h-[200px] w-full lg:w-1/2">
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => (
                      <span>
                        {name}: ${Number(value).toLocaleString()}
                      </span>
                    )}
                  />
                }
              />
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="amount"
                nameKey="category"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} className="stroke-background" strokeWidth={2} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="flex flex-col gap-2 lg:w-1/2">
            {chartData.slice(0, 5).map((item, index) => (
              <div key={item.category} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-sm"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-muted-foreground">{item.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">${item.amount.toLocaleString()}</span>
                  <span className="text-xs text-muted-foreground">
                    ({((item.amount / totalExpenses) * 100).toFixed(0)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
