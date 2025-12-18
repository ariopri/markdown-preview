"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { filesApi } from "@/lib/api"
import { EditorHeader } from "@/components/editor/editor-header"
import { MarkdownEditor } from "@/components/editor/markdown-editor"
import { MarkdownPreview } from "@/components/editor/markdown-preview"
import { Loader2 } from "lucide-react"

interface EditorPageProps {
  params: Promise<{ id: string }>
}

export default function EditorPage({ params }: EditorPageProps) {
  const { id } = use(params)
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const isNewFile = id === "new"

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [originalTitle, setOriginalTitle] = useState("")
  const [originalContent, setOriginalContent] = useState("")
  const [fileId, setFileId] = useState<string | null>(isNewFile ? null : id)
  const [isLoading, setIsLoading] = useState(!isNewFile)
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date>()

  const hasUnsavedChanges = title !== originalTitle || content !== originalContent

  const fetchFile = useCallback(async () => {
    if (isNewFile) return

    try {
      setIsLoading(true)
      const data = await filesApi.getById(id)
      setTitle(data.title || "")
      setContent(data.content || "")
      setOriginalTitle(data.title || "")
      setOriginalContent(data.content || "")
      setFileId(data.id)
    } catch (error) {
      console.error("Failed to fetch file:", error)
      router.push("/dashboard")
    } finally {
      setIsLoading(false)
    }
  }, [id, isNewFile, router])

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [authLoading, isAuthenticated, router])

  useEffect(() => {
    if (isAuthenticated && !isNewFile) {
      fetchFile()
    }
  }, [isAuthenticated, isNewFile, fetchFile])

  const handleSave = async () => {
    if (!hasUnsavedChanges) return

    setIsSaving(true)
    try {
      if (fileId) {
        await filesApi.update(fileId, title || "Untitled", content)
      } else {
        const data = await filesApi.create(title || "Untitled", content)
        setFileId(data.id)
        // Update URL without reload
        window.history.replaceState(null, "", `/editor/${data.id}`)
      }
      setOriginalTitle(title)
      setOriginalContent(content)
      setLastSaved(new Date())
    } catch (error) {
      console.error("Failed to save file:", error)
    } finally {
      setIsSaving(false)
    }
  }

  // Keyboard shortcut for save (Ctrl/Cmd + S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  })

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <EditorHeader
        title={title}
        onTitleChange={setTitle}
        onSave={handleSave}
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        lastSaved={lastSaved}
      />

      <div className="flex-1 flex">
        {/* Editor Panel */}
        <div className="flex-1 border-r border-border flex flex-col">
          <div className="px-4 py-2 border-b border-border bg-secondary/30">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Editor</span>
          </div>
          <div className="flex-1 overflow-auto">
            <MarkdownEditor
              value={content}
              onChange={setContent}
              placeholder="# Start writing your markdown here...

You can use **bold**, *italic*, and `code` formatting.

- Create lists
- Add [links](https://example.com)
- Insert images

```javascript
// Code blocks with syntax highlighting
const greeting = 'Hello, World!';
```"
            />
          </div>
        </div>

        {/* Preview Panel */}
        <div className="flex-1 flex flex-col">
          <div className="px-4 py-2 border-b border-border bg-secondary/30">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Preview</span>
          </div>
          <div className="flex-1 overflow-auto">
            <MarkdownPreview content={content} />
          </div>
        </div>
      </div>
    </div>
  )
}
