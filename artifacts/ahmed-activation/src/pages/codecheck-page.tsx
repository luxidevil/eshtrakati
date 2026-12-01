import React, { useEffect, useMemo, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ShieldCheck,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ListChecks,
  RotateCcw,
} from "lucide-react"
import { checkCode } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

const MAX_CODES = 10
const CHECK_INTERVAL_MS = 2000

type RowStatus = "pending" | "checking" | "active" | "expired" | "error"

interface CodeRow {
  code: string
  status: RowStatus
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function parseCodes(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

function StatusBadge({ status }: { status: RowStatus }) {
  const map: Record<
    RowStatus,
    { label: string; className: string; icon: React.ReactNode }
  > = {
    pending: {
      label: "Queued",
      className: "bg-muted/40 text-muted-foreground border-border/50",
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    checking: {
      label: "Checking",
      className: "bg-primary/10 text-primary border-primary/30",
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    },
    active: {
      label: "Active",
      className:
        "bg-emerald-950 text-emerald-400 border-emerald-800/50 shadow-[0_0_10px_rgba(52,211,153,0.15)]",
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    expired: {
      label: "Expired",
      className: "bg-destructive/10 text-destructive border-destructive/30",
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
    error: {
      label: "Error",
      className: "bg-amber-950 text-amber-400 border-amber-800/50",
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
    },
  }
  const cfg = map[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide uppercase ${cfg.className}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  )
}

export default function CodeCheckPage() {
  const [input, setInput] = useState("")
  const [rows, setRows] = useState<CodeRow[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [phase, setPhase] = useState<"input" | "report">("input")

  // Stops the async loop from firing more requests / setting state after unmount.
  const cancelledRef = useRef(false)
  useEffect(() => {
    return () => {
      cancelledRef.current = true
    }
  }, [])

  const codes = useMemo(() => parseCodes(input), [input])
  const tooMany = codes.length > MAX_CODES
  const canCheck = codes.length > 0 && !tooMany && !isRunning

  const stats = useMemo(() => {
    return {
      total: rows.length,
      active: rows.filter((r) => r.status === "active").length,
      expired: rows.filter((r) => r.status === "expired").length,
      error: rows.filter((r) => r.status === "error").length,
      done: rows.filter(
        (r) => r.status === "active" || r.status === "expired" || r.status === "error",
      ).length,
    }
  }, [rows])

  const updateRow = (index: number, status: RowStatus) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, status } : r)))
  }

  const handleCheck = async () => {
    if (codes.length === 0 || tooMany) return

    cancelledRef.current = false
    const initial: CodeRow[] = codes.map((code) => ({ code, status: "pending" }))
    setRows(initial)
    setPhase("report")
    setIsRunning(true)

    for (let i = 0; i < initial.length; i++) {
      if (cancelledRef.current) return
      updateRow(i, "checking")
      try {
        const res = await checkCode({ code: initial[i].code })
        if (cancelledRef.current) return
        updateRow(i, res.status === "active" ? "active" : "expired")
      } catch {
        if (cancelledRef.current) return
        updateRow(i, "error")
      }
      if (i < initial.length - 1) {
        await sleep(CHECK_INTERVAL_MS)
      }
    }

    if (!cancelledRef.current) setIsRunning(false)
  }

  const handleReset = () => {
    setRows([])
    setPhase("input")
    setIsRunning(false)
  }

  const progressValue = stats.total > 0 ? (stats.done / stats.total) * 100 : 0

  return (
    <div className="min-h-screen w-full relative flex items-start justify-center p-4 py-12 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}images/luxury-bg.png`}
          alt="Luxury background"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-background/85 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="flex flex-col items-center justify-center mb-8 text-center">
          <div className="mb-4 w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold gold-gradient-text tracking-widest">
            Code Health Check
          </h1>
          <p className="text-muted-foreground/70 tracking-[0.15em] text-xs uppercase mt-3 font-medium">
            Check up to {MAX_CODES} codes at once
          </p>
        </div>

        <AnimatePresence mode="wait">
          {phase === "input" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Card className="border-primary/20 box-glow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <ListChecks className="w-5 h-5 text-primary" />
                    Paste Codes
                  </CardTitle>
                  <CardDescription className="text-foreground/60">
                    One code per line. A maximum of {MAX_CODES} codes can be checked per batch.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={"CODE-ONE\nCODE-TWO\nCODE-THREE"}
                    rows={10}
                    className="font-mono text-sm bg-black/40 border-primary/30 focus-visible:ring-primary/40 min-h-[220px] resize-y tracking-wide"
                    autoComplete="off"
                    spellCheck={false}
                  />

                  <div className="flex items-center justify-between text-sm">
                    <span
                      className={`font-medium ${tooMany ? "text-destructive" : "text-muted-foreground"}`}
                    >
                      {codes.length} / {MAX_CODES} codes
                    </span>
                    {tooMany && (
                      <span className="text-destructive text-xs">
                        Remove {codes.length - MAX_CODES} to continue
                      </span>
                    )}
                  </div>

                  <Button
                    variant="gold"
                    className="w-full h-12 text-sm tracking-wider uppercase"
                    disabled={!canCheck}
                    onClick={handleCheck}
                  >
                    <ShieldCheck className="w-5 h-5 mr-2" />
                    Check {codes.length > 0 ? codes.length : ""} {codes.length === 1 ? "Code" : "Codes"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {phase === "report" && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Card className="border-primary/20 box-glow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-xl">
                    <span className="flex items-center gap-2">
                      <ListChecks className="w-5 h-5 text-primary" />
                      Health Report
                    </span>
                    <span className="text-sm font-normal text-muted-foreground">
                      {stats.done} / {stats.total}
                    </span>
                  </CardTitle>
                  <CardDescription className="text-foreground/60">
                    {isRunning
                      ? `Checking one code every ${CHECK_INTERVAL_MS / 1000} seconds…`
                      : "All codes checked."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <Progress value={progressValue} className="h-2" />

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/30 p-3 text-center">
                      <div className="text-2xl font-bold text-emerald-400">{stats.active}</div>
                      <div className="text-[10px] uppercase tracking-wider text-emerald-400/70 mt-1">
                        Active
                      </div>
                    </div>
                    <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-center">
                      <div className="text-2xl font-bold text-destructive">{stats.expired}</div>
                      <div className="text-[10px] uppercase tracking-wider text-destructive/70 mt-1">
                        Expired
                      </div>
                    </div>
                    <div className="rounded-lg border border-amber-800/40 bg-amber-950/30 p-3 text-center">
                      <div className="text-2xl font-bold text-amber-400">{stats.error}</div>
                      <div className="text-[10px] uppercase tracking-wider text-amber-400/70 mt-1">
                        Error
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {rows.map((row, i) => (
                      <div
                        key={`${row.code}-${i}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border/40 bg-black/30 px-4 py-3"
                      >
                        <span className="font-mono text-sm text-foreground/90 truncate tracking-wide">
                          <span className="text-muted-foreground/50 mr-2">{i + 1}.</span>
                          {row.code}
                        </span>
                        <StatusBadge status={row.status} />
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    className="w-full h-11 border-primary/30 hover:bg-primary/10"
                    disabled={isRunning}
                    onClick={handleReset}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Check Another Batch
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
