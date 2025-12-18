"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { filesApi } from "@/lib/api"
import { Header } from "@/components/dashboard/header"
import { FileCard } from "@/components/dashboard/file-card"
import { SearchBar } from "@/components/dashboard/search-bar"
import { Pagination } from "@/components/dashboard/pagination"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, FileText, Loader2, Clock } from "lucide-react"

interface MarkdownFile {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

interface FilesResponse {
  files: MarkdownFile[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [files, setFiles] = useState<MarkdownFile[]>([])
  const [recentFiles, setRecentFiles] = useState<MarkdownFile[]>([])
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  const fetchFiles = useCallback(async () => {
    try {
      setIsLoading(true)
      const data: FilesResponse = await filesApi.getAll(currentPage, 9, search)
      setFiles(data.files || [])
      setTotalPages(data.totalPages || 1)
    } catch (error) {
      console.error("Failed to fetch files:", error)
      setFiles([])
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, search])

  const fetchRecentFiles = useCallback(async () => {
    try {
      const data = await filesApi.getRecent(4)
      setRecentFiles(data.files || data || [])
    } catch (error) {
      console.error("Failed to fetch recent files:", error)
      setRecentFiles([])
    }
  }, [])

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [authLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchFiles()
      fetchRecentFiles()
    }
  }, [isAuthenticated, fetchFiles, fetchRecentFiles])

  const handleDelete = async (id: string) => {
    try {
      await filesApi.delete(id)
      fetchFiles()
      fetchRecentFiles()
    } catch (error) {
      console.error("Failed to delete file:", error)
    }
  }

  const handleSearch = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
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
        {/* Recent Files Section */}
        {recentFiles.length > 0 && !search && (
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Recent Files</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentFiles.map((file) => (
                <Link key={file.id} href={`/editor/${file.id}`}>
                  <Card className="bg-card border-border hover:border-primary/50 transition-colors h-full">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-foreground truncate flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                        {file.title || "Untitled"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {file.content?.slice(0, 80) || "No content..."}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* All Files Section */}
        <section>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-semibold text-foreground">All Files</h2>
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="flex-1 sm:w-64">
                <SearchBar value={search} onChange={handleSearch} />
              </div>
              <Link href="/editor/new">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  New File
                </Button>
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : files.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  {search ? "No files found" : "No files yet"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {search ? "Try a different search term" : "Create your first markdown file to get started"}
                </p>
                {!search && (
                  <Link href="/editor/new">
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus className="h-4 w-4 mr-2" />
                      Create File
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {files.map((file) => (
                  <FileCard
                    key={file.id}
                    id={file.id}
                    title={file.title}
                    content={file.content}
                    updatedAt={file.updatedAt}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </>
          )}
        </section>
      </main>
    </div>
  )
}
