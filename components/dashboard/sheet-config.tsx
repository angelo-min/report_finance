"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Settings, ExternalLink, RefreshCw, CheckCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronDown } from "lucide-react"

interface SheetConfigProps {
  config: {
    sheetUrl: string
    incomeSheet: string
    expensesSheet: string
    investmentsSheet: string
  }
  onConfigChange: (config: {
    sheetUrl: string
    incomeSheet: string
    expensesSheet: string
    investmentsSheet: string
  }) => void
  onRefresh: () => void
  isLoading: boolean
}

export function SheetConfig({ config, onConfigChange, onRefresh, isLoading }: SheetConfigProps) {
  const [localConfig, setLocalConfig] = useState(config)
  const [isOpen, setIsOpen] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  const handleSave = () => {
    onConfigChange(localConfig)
    setIsOpen(false)
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={isLoading || !config.sheetUrl}
        className="border-border/50 bg-transparent"
      >
        <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        Refresh
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="border-border/50 bg-transparent">
            <Settings className="mr-2 h-4 w-4" />
            Configure
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg border-border bg-card">
          <DialogHeader>
            <DialogTitle>Google Sheets Configuration</DialogTitle>
            <DialogDescription>
              Connect your personal finance Google Sheet to display your data.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="sheetUrl">Google Sheet URL</Label>
              <Input
                id="sheetUrl"
                placeholder="https://docs.google.com/spreadsheets/d/..."
                value={localConfig.sheetUrl}
                onChange={(e) => setLocalConfig({ ...localConfig, sheetUrl: e.target.value })}
                className="border-border/50 bg-secondary"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="incomeSheet">Income Sheet Name</Label>
                <Input
                  id="incomeSheet"
                  placeholder="Income"
                  value={localConfig.incomeSheet}
                  onChange={(e) => setLocalConfig({ ...localConfig, incomeSheet: e.target.value })}
                  className="border-border/50 bg-secondary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expensesSheet">Expenses Sheet Name</Label>
                <Input
                  id="expensesSheet"
                  placeholder="Expenses"
                  value={localConfig.expensesSheet}
                  onChange={(e) => setLocalConfig({ ...localConfig, expensesSheet: e.target.value })}
                  className="border-border/50 bg-secondary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="investmentsSheet">Investments Sheet Name</Label>
                <Input
                  id="investmentsSheet"
                  placeholder="Investments"
                  value={localConfig.investmentsSheet}
                  onChange={(e) => setLocalConfig({ ...localConfig, investmentsSheet: e.target.value })}
                  className="border-border/50 bg-secondary"
                />
              </div>
            </div>

            <Collapsible open={showHelp} onOpenChange={setShowHelp}>
              <CollapsibleTrigger className="flex w-full items-center justify-between rounded-lg border border-border/50 bg-secondary/50 px-4 py-2 text-sm font-medium">
                How to set up your Google Sheet
                <ChevronDown className={`h-4 w-4 transition-transform ${showHelp ? "rotate-180" : ""}`} />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-3 rounded-lg border border-border/50 bg-secondary/30 p-4 text-sm">
                <div className="space-y-2">
                  <p className="font-medium">1. Publish your sheet to the web:</p>
                  <p className="text-muted-foreground">
                    File → Share → Publish to web → Select "Entire Document" → Publish
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">2. Required columns for each sheet:</p>
                  <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                    <li><strong>Income:</strong> Date, Amount, Category, Description</li>
                    <li><strong>Expenses:</strong> Date, Amount, Category, Description</li>
                    <li><strong>Investments:</strong> Date, Amount, Type, Name, CurrentValue</li>
                  </ul>
                </div>
                <div className="flex items-center gap-2 text-primary">
                  <CheckCircle className="h-4 w-4" />
                  <span>Column names are case-insensitive</span>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="border-border/50">
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Configuration</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function EmptyState({ onConfigure }: { onConfigure: () => void }) {
  return (
    <Card className="border-border/50 border-dashed bg-card/50">
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div className="mb-4 rounded-full bg-primary/10 p-4">
          <ExternalLink className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="mb-2 text-xl">Connect Your Google Sheet</CardTitle>
        <CardDescription className="mb-6 max-w-md text-center">
          Link your personal finance Google Sheet to visualize your income, expenses, and investments
          with interactive dashboards and charts.
        </CardDescription>
        <Button onClick={onConfigure}>
          <Settings className="mr-2 h-4 w-4" />
          Configure Google Sheet
        </Button>
      </CardContent>
    </Card>
  )
}
