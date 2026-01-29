"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { FinanceData } from "@/lib/use-google-sheets"
import { useMemo } from "react"

interface TransactionsTableProps {
  data: FinanceData
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "-"
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

export function TransactionsTable({ data }: TransactionsTableProps) {
  const recentIncome = useMemo(
    () =>
      [...data.income]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10),
    [data.income]
  )

  const recentExpenses = useMemo(
    () =>
      [...data.expenses]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10),
    [data.expenses]
  )

  const recentInvestments = useMemo(
    () =>
      [...data.investments]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10),
    [data.investments]
  )

  return (
    <Card className="border-border/50 bg-card">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Your latest financial activity</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-4 w-full justify-start bg-secondary">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="income">Income</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="investments">Investments</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-0">
            <div className="max-h-[400px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-muted-foreground">Category</TableHead>
                    <TableHead className="text-muted-foreground">Description</TableHead>
                    <TableHead className="text-right text-muted-foreground">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ...data.income.map((i) => ({ ...i, type: "income" as const })),
                    ...data.expenses.map((e) => ({ ...e, type: "expense" as const })),
                  ]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 15)
                    .map((item, index) => (
                      <TableRow key={`${item.type}-${index}`} className="border-border/50">
                        <TableCell className="text-muted-foreground">{formatDate(item.date)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={item.type === "income" ? "default" : "destructive"}
                            className={
                              item.type === "income"
                                ? "bg-success/20 text-success hover:bg-success/30"
                                : "bg-destructive/20 text-destructive hover:bg-destructive/30"
                            }
                          >
                            {item.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{item.description}</TableCell>
                        <TableCell
                          className={`text-right font-medium ${
                            item.type === "income" ? "text-success" : "text-destructive"
                          }`}
                        >
                          {item.type === "income" ? "+" : "-"}${item.amount.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="income" className="mt-0">
            <div className="max-h-[400px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Category</TableHead>
                    <TableHead className="text-muted-foreground">Description</TableHead>
                    <TableHead className="text-right text-muted-foreground">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentIncome.map((item, index) => (
                    <TableRow key={`income-${index}`} className="border-border/50">
                      <TableCell className="text-muted-foreground">{formatDate(item.date)}</TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{item.description}</TableCell>
                      <TableCell className="text-right font-medium text-success">
                        +${item.amount.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="expenses" className="mt-0">
            <div className="max-h-[400px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Category</TableHead>
                    <TableHead className="text-muted-foreground">Description</TableHead>
                    <TableHead className="text-right text-muted-foreground">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentExpenses.map((item, index) => (
                    <TableRow key={`expense-${index}`} className="border-border/50">
                      <TableCell className="text-muted-foreground">{formatDate(item.date)}</TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{item.description}</TableCell>
                      <TableCell className="text-right font-medium text-destructive">
                        -${item.amount.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="investments" className="mt-0">
            <div className="max-h-[400px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Name</TableHead>
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-right text-muted-foreground">Cost</TableHead>
                    <TableHead className="text-right text-muted-foreground">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentInvestments.map((item, index) => {
                    const gain = (item.currentValue || item.amount) - item.amount
                    return (
                      <TableRow key={`investment-${index}`} className="border-border/50">
                        <TableCell className="text-muted-foreground">{formatDate(item.date)}</TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.type}</TableCell>
                        <TableCell className="text-right">${item.amount.toLocaleString()}</TableCell>
                        <TableCell className={`text-right font-medium ${gain >= 0 ? "text-success" : "text-destructive"}`}>
                          ${(item.currentValue || item.amount).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
