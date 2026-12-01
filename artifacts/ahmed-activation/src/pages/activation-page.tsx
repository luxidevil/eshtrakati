import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { KeyRound, CheckCircle2, ArrowRight, Loader2, ExternalLink, MonitorOff, Smartphone, Music, Copy, Check } from "lucide-react"
import { useRedeemCode } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

type Step = "INPUT_CODE" | "SUCCESS"

function YouTubePlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 60" className={className} fill="none">
      <rect width="90" height="60" rx="14" fill="currentColor" className="text-red-600" />
      <polygon points="36,14 36,46 66,30" fill="white" />
    </svg>
  )
}

export default function ActivationPage() {
  const [step, setStep] = useState<Step>("INPUT_CODE")
  const [code, setCode] = useState("")
  const [activationLink, setActivationLink] = useState("")
  const [copied, setCopied] = useState(false)

  const redeemMutation = useRedeemCode()

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code) return

    redeemMutation.mutate(
      { data: { code: code.trim() } },
      {
        onSuccess: (data) => {
          if (data.success && data.link) {
            setActivationLink(data.link)
            setStep("SUCCESS")
          }
        }
      }
    )
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(activationLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}images/luxury-bg.png`}
          alt="Luxury background"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="flex flex-col items-center justify-center mb-10">
          <div className="mb-5">
            <YouTubePlayIcon className="w-16 h-11 drop-shadow-[0_0_20px_rgba(255,0,0,0.4)]" />
          </div>
          <h1 className="text-3xl font-display font-bold gold-gradient-text tracking-widest text-center">
            YouTube Premium
          </h1>
          <p className="text-primary/80 tracking-[0.15em] text-sm uppercase mt-2 font-semibold">
            3 Month Premium
          </p>
          <p className="text-muted-foreground/60 tracking-[0.2em] text-[10px] uppercase mt-3 font-medium">
            Powered by Eshtrakati Store
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === "INPUT_CODE" && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <Card className="border-primary/20 box-glow">
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <KeyRound className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Enter Your Activation Code</CardTitle>
                  <CardDescription className="text-foreground/60">
                    Activate your YouTube Premium 3-month subscription
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRedeem} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="code" className="sr-only">Activation Code</Label>
                      <Input
                        id="code"
                        placeholder="XXXX-XXXX-XXXX-XXXX"
                        className="text-center text-lg tracking-widest uppercase font-mono h-14 bg-black/40 border-primary/30 focus:border-primary/80 placeholder:text-muted-foreground/30"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        autoComplete="off"
                        disabled={redeemMutation.isPending}
                        required
                      />
                    </div>

                    {redeemMutation.isPending && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-4 rounded-lg bg-primary/5 border border-primary/20 text-center"
                      >
                        <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-2" />
                        <p className="text-sm text-foreground/70">Activating your code...</p>
                        <p className="text-xs text-muted-foreground mt-1">This may take 20-30 seconds</p>
                      </motion.div>
                    )}

                    {redeemMutation.isSuccess && !redeemMutation.data?.success && (
                      <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                        {redeemMutation.data?.message || "Invalid or expired code."}
                      </div>
                    )}

                    {redeemMutation.isError && (
                      <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                        Something went wrong. Please try again.
                      </div>
                    )}

                    <Button
                      type="submit"
                      variant="gold"
                      className="w-full h-12 text-sm tracking-wider uppercase"
                      disabled={redeemMutation.isPending || !code.trim()}
                    >
                      {redeemMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin mr-2" />
                          Activating...
                        </>
                      ) : (
                        <>
                          Verify Code <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === "SUCCESS" && (
            <motion.div
              key="step-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Card className="border-primary/40 box-glow overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 gold-gradient-bg" />
                <CardHeader className="text-center pt-10 pb-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
                    className="mx-auto w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                  </motion.div>
                  <CardTitle className="text-3xl gold-gradient-text">Code Activated!</CardTitle>
                  <CardDescription className="text-base text-foreground/80 mt-2">
                    Click the link below to activate YouTube Premium on your Google account
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-black/30 rounded-xl p-5 border border-primary/20 space-y-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground text-center mb-3">
                      Your Activation Link
                    </p>
                    <a
                      href={activationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full"
                    >
                      <Button
                        variant="gold"
                        className="w-full h-12 text-sm tracking-wider uppercase"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open Activation Link
                      </Button>
                    </a>
                    <button
                      onClick={handleCopyLink}
                      className="w-full flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors py-2"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500">Copied to clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy link to clipboard</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col items-center gap-2 bg-black/20 rounded-lg p-3 border border-white/5">
                      <MonitorOff className="w-5 h-5 text-primary" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground text-center leading-tight">Ad-Free Videos</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 bg-black/20 rounded-lg p-3 border border-white/5">
                      <Smartphone className="w-5 h-5 text-primary" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground text-center leading-tight">Background Play</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 bg-black/20 rounded-lg p-3 border border-white/5">
                      <Music className="w-5 h-5 text-primary" />
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground text-center leading-tight">YouTube Music</span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full h-12 tracking-widest uppercase border-primary/30 hover:bg-primary/5"
                    onClick={() => {
                      setStep("INPUT_CODE")
                      setCode("")
                      setActivationLink("")
                      redeemMutation.reset()
                    }}
                  >
                    Activate Another Code
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 text-center space-y-1">
          <p className="text-muted-foreground/40 text-xs tracking-widest uppercase">
            &copy; {new Date().getFullYear()} Eshtrakati Store
          </p>
          <p className="text-muted-foreground/25 text-[10px] tracking-wider">
            YouTube Premium is a trademark of Google LLC.
          </p>
        </div>
      </div>
    </div>
  )
}
