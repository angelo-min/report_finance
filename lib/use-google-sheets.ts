"use client"

import useSWR from "swr"

export interface SheetData {
  headers: string[]
  rows: Record<string, string>[]
}

export interface FinanceData {
  income: { date: string; amount: number; category: string; description: string }[]
  expenses: { date: string; amount: number; category: string; description: string }[]
  investments: { date: string; amount: number; type: string; name: string; currentValue?: number }[]
}

// Parse CSV from Google Sheets published URL
function parseCSV(csv: string): SheetData {
  const lines = csv.trim().split("\n")
  if (lines.length === 0) return { headers: [], rows: [] }

  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""))
  const rows = lines.slice(1).map((line) => {
    // Handle commas within quoted fields
    const values: string[] = []
    let current = ""
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === "," && !inQuotes) {
        values.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }
    values.push(current.trim())

    const row: Record<string, string> = {}
    headers.forEach((header, index) => {
      row[header] = values[index] || ""
    })
    return row
  })

  return { headers, rows }
}

// Convert Google Sheets URL to CSV export URL
function getCSVUrl(sheetUrl: string, sheetName?: string): string {
  // Handle different Google Sheets URL formats
  const patterns = [
    /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
    /\/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/,
  ]

  for (const pattern of patterns) {
    const match = sheetUrl.match(pattern)
    if (match) {
      const sheetId = match[1]
      let url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`
      if (sheetName) {
        url += `&sheet=${encodeURIComponent(sheetName)}`
      }
      return url
    }
  }

  return sheetUrl
}

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error("Failed to fetch sheet data")
  }
  const csv = await response.text()
  return parseCSV(csv)
}

export function useGoogleSheet(sheetUrl: string | null, sheetName?: string) {
  const csvUrl = sheetUrl ? getCSVUrl(sheetUrl, sheetName) : null

  const { data, error, isLoading, mutate } = useSWR<SheetData>(csvUrl, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000, // Dedupe requests within 1 minute
  })

  return {
    data,
    error,
    isLoading,
    refresh: mutate,
  }
}

// Parse raw sheet data into finance-specific data structure
export function parseFinanceData(
  incomeData: SheetData | undefined,
  expensesData: SheetData | undefined,
  investmentsData: SheetData | undefined
): FinanceData {
  const income =
    incomeData?.rows.map((row) => ({
      date: row.Date || row.date || "",
      amount: parseFloat(row.Amount || row.amount || "0") || 0,
      category: row.Category || row.category || "Other",
      description: row.Description || row.description || "",
    })) || []

  const expenses =
    expensesData?.rows.map((row) => ({
      date: row.Date || row.date || "",
      amount: parseFloat(row.Amount || row.amount || "0") || 0,
      category: row.Category || row.category || "Other",
      description: row.Description || row.description || "",
    })) || []

  const investments =
    investmentsData?.rows.map((row) => ({
      date: row.Date || row.date || "",
      amount: parseFloat(row.Amount || row.amount || row.Cost || row.cost || "0") || 0,
      type: row.Type || row.type || "Stock",
      name: row.Name || row.name || row.Symbol || row.symbol || "",
      currentValue: parseFloat(row.CurrentValue || row.currentValue || row.Value || row.value || "0") || undefined,
    })) || []

  return { income, expenses, investments }
}
