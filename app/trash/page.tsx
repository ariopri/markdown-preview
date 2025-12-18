"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { trashApi } from "@/lib/api"
import { Header } from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Trash2, RotateCcw, FileText, Loader2, AlertTriangle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface DeletedFile {
  id: string
  title: string
  content: string
  deletedAt: string
}

export default function TrashPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [files, setFiles] = useState<DeletedFile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [restoringIds, setRestoringIds] = useState<Set<string>>(new Set())
  const [isRestoringAll, setIsRestoringAll] = useState(false)
  const [isEmptying, setIsEmptying] = useState(false)

  const fetchTrash = useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await trashApi.getAll()
      setFiles(data.files || data || [])
    } catch (error) {
      console.error("Failed to fetch trash:", error)
      setFiles([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [authLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchTrash()
    }
  }, [isAuthenticated, fetchTrash])

  const handleRestore = async (id: string) => {
    setRestoringIds((prev) => new Set(prev).add(id))
    try {
      await trashApi.restore(id)
      fetchTrash()
    } catch (error) {
      console.error("Failed to restore file:", error)
    } finally {
      setRestoringIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  const handleRestoreAll = async () => {
    setIsRestoringAll(true)
    try {
      await trashApi.restoreAll()
      fetchTrash()
    } catch (error) {
      console.error("Failed to restore all files:", error)
    } finally {
      setIsRestoringAll(false)
    }
  }

  const handlePermanentDelete = async (id: string) => {
    try {
      await trashApi.permanentDelete(id)
      fetchTrash()
    } catch (error) {
      console.error("Failed to delete file permanently:", error)
    }
  }

  const handleEmptyTrash = async () => {
    setIsEmptying(true)
    try {
      await trashApi.emptyTrash()
      fetchTrash()
    } catch (error) {
      console.error("Failed to empty trash:", error)
    } finally {
      setIsEmptying(false)
    }
  }

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Trash2 className="h-6 w-6 text-muted-foreground" />
            <h1 className="text-2xl font-semibold text-foreground">Trash</h1>
            {files.length > 0 && <span className="text-sm text-muted-foreground">({files.length} items)</span>}
          </div>

          {files.length > 0 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRestoreAll}
                disabled={isRestoringAll}
                className="border-border bg-transparent"
              >
                {isRestoringAll ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4 mr-2" />
                )}
                Restore All
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isEmptying}>
                    {isEmptying ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    Empty Trash
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-border">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-foreground">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Empty Trash?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-muted-foreground">
                      This action cannot be undone. All {files.length} file(s) in the trash will be permanently deleted.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleEmptyTrash}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : files.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Trash2 className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">Trash is empty</h3>
              <p className="text-muted-foreground">Deleted files will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <Card key={file.id} className="bg-card border-border">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      {file.title || "Untitled"}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestore(file.id)}
                        disabled={restoringIds.has(file.id)}
                        className="border-border"
                      >
                        {restoringIds.has(file.id) ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <RotateCcw className="h-4 w-4 mr-1" />
                            Restore
                          </>
                        )}
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete permanently</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-card border-border">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2 text-foreground">
                              <AlertTriangle className="h-5 w-5 text-destructive" />
                              Delete Permanently?
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-muted-foreground">
                              This action cannot be undone. &quot;{file.title || "Untitled"}&quot; will be permanently
                              deleted.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handlePermanentDelete(file.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {file.content?.slice(0, 150) || "No content..."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Deleted {formatDistanceToNow(new Date(file.deletedAt), { addSuffix: true })}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
