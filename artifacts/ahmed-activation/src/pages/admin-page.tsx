import React from "react"
import { useListCodes } from "@workspace/api-client-react"
import { Link } from "wouter"
import { Shield, KeyRound, Search, ArrowLeft, MoreHorizontal } from "lucide-react"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"

export default function AdminPage() {
  const { data, isLoading, isError } = useListCodes()
  const [searchTerm, setSearchTerm] = React.useState("")

  const filteredCodes = React.useMemo(() => {
    if (!data?.codes) return []
    return data.codes.filter(code => 
      code.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (code.usedByEmail && code.usedByEmail.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  }, [data, searchTerm])

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Admin Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm font-medium">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Portal
            </Link>
            <div className="h-6 w-px bg-border/50 mx-2" />
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-primary" />
              <h1 className="font-display font-bold text-lg tracking-widest text-foreground">
                ESHTRAKATI STORE <span className="text-primary font-light">ADMIN</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center">
            <div className="text-xs uppercase tracking-widest text-muted-foreground border border-border/50 px-3 py-1 rounded-full bg-secondary/30">
              System Active
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-display font-bold tracking-wide">Activation Codes</h2>
            <p className="text-muted-foreground mt-1 text-sm">Manage and monitor all premium licenses.</p>
          </div>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search code or email..." 
              className="pl-9 bg-card border-border/50 focus:border-primary/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-card/50 border border-border/50 rounded-xl overflow-hidden shadow-2xl relative">
          {/* Subtle top highlight */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          
          {isLoading ? (
            <div className="p-12 text-center flex flex-col items-center">
              <div className="w-10 h-10 border-t-2 border-primary border-solid rounded-full animate-spin mb-4" />
              <p className="text-muted-foreground animate-pulse">Loading secure records...</p>
            </div>
          ) : isError ? (
            <div className="p-12 text-center text-destructive">
              <p>Failed to retrieve activation codes. Check server connection.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[200px]">License Key</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>User / Email</TableHead>
                  <TableHead>Activation Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCodes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      No matching codes found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCodes.map((code) => (
                    <TableRow key={code.id} className="group">
                      <TableCell className="font-mono text-sm tracking-wider">
                        <div className="flex items-center space-x-2">
                          <KeyRound className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                          <span>{code.code}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {code.isUsed ? (
                          <Badge variant="outline" className="text-muted-foreground bg-secondary/20">Used</Badge>
                        ) : (
                          <Badge variant="success">Available</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-primary font-medium text-sm">{code.plan}</span>
                      </TableCell>
                      <TableCell>
                        {code.usedByEmail ? (
                          <span className="text-foreground/90 text-sm">{code.usedByEmail}</span>
                        ) : (
                          <span className="text-muted-foreground/40 text-sm italic">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {code.usedAt ? format(new Date(code.usedAt), 'MMM dd, yyyy HH:mm') : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <button className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-primary/10">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </main>
    </div>
  )
}
