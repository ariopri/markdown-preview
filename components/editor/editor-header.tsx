"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Save, Loader2, Check, FileText } from "lucide-react"

interface EditorHeaderProps {
  title: string
  onTitleChange: (title: string) => void
  onSave: () => void
  isSaving: boolean
  hasUnsavedChanges: boolean
  lastSaved?: Date
}

export function EditorHeader({
  title,
  onTitleChange,
  onSave,
  isSaving,
  hasUnsavedChanges,
  lastSaved,
}: EditorHeaderProps) {
  const [showSaved, setShowSaved] = useState(false)

  useEffect(() => {
    if (lastSaved && !isSaving) {
      setShowSaved(true)
      const timer = setTimeout(() => setShowSaved(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [lastSaved, isSaving])

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <Input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Untitled"
              className="text-lg font-semibold bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 px-0 h-auto py-1 w-64"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          {showSaved && !hasUnsavedChanges && (
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Check className="h-4 w-4 text-primary" />
              Saved
            </span>
          )}
          {hasUnsavedChanges && !isSaving && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
          <Button
            onClick={onSave}
            disabled={isSaving || !hasUnsavedChanges}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save
              </>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
