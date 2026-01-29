"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"
import type { FinanceData } from "@/lib/use-google-sheets"
import { useMemo } from "react"

interface InvestmentsChartProps {
  data: FinanceData
}

const chartConfig = {
  invested: {
    label: "Invested",
    color: "var(--color-chart-1)",
  },
  currentValue: {
    label: "Current Value",
    color: "var(--color-chart-2)",
  },
} satisfies ChartConfig

export function InvestmentsChart({ data }: InvestmentsChartProps) {
  const chartData = useMemo(() => {
    // Group investments by name/type
    const investmentsByName: Record<string, { invested: number; currentValue: number }> = {}

    data.investments.forEach((item) => {
      const name = item.name || item.type || "Unknown"
      if (!investmentsByName[name]) {
        investmentsByName[name] = { invested: 0, currentValue: 0 }
      }
      investmentsByName[name].invested += item.amount
      investmentsByName[name].currentValue += item.currentValue || item.amount
    })

    return Object.entries(investmentsByName)
      .map(([name, values]) => ({
        name: name.length > 10 ? name.substring(0, 10) + "..." : name,
        fullName: name,
        ...values,
        gain: values.currentValue - values.invested,
      }))
      .sort((a, b) => b.currentValue - a.currentValue)
      .slice(0, 8)
  }, [data])

  if (chartData.length === 0) {
    return (
      <Card className="border-border/50 bg-card">
        <CardHeader>
          <CardTitle>Investment Portfolio</CardTitle>
          <CardDescription>Cost basis vs current value</CardDescription>
        </CardHeader>
        <CardContent className="flex h-[300px] items-center justify-center">
          <p className="text-muted-foreground">No investment data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader>
        <CardTitle>Investment Portfolio</CardTitle>
        <CardDescription>Cost basis vs current value</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" horizontal={false} />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              className="text-xs"
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            />
            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              className="text-xs"
              width={80}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name, props) => (
                    <div className="flex flex-col gap-1">
                      <span className="font-medium">{props.payload.fullName}</span>
                      <span>
                        {name}: ${Number(value).toLocaleString()}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Bar dataKey="invested" fill="var(--color-chart-1)" radius={[0, 4, 4, 0]} />
            <Bar dataKey="currentValue" fill="var(--color-chart-2)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
