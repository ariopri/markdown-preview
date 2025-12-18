"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Trash2, Clock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface FileCardProps {
  id: string
  title: string
  content: string
  updatedAt: string
  onDelete: (id: string) => void
}

export function FileCard({ id, title, content, updatedAt, onDelete }: FileCardProps) {
  const preview = content.slice(0, 150) + (content.length > 150 ? "..." : "")

  return (
    <Card className="group bg-card border-border hover:border-primary/50 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/editor/${id}`} className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-foreground truncate hover:text-primary transition-colors flex items-center gap-2">
              <FileText className="h-4 w-4 flex-shrink-0 text-primary" />
              {title || "Untitled"}
            </CardTitle>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(id)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete file</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Link href={`/editor/${id}`}>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3 hover:text-foreground/80 transition-colors">
            {preview || "No content yet..."}
          </p>
        </Link>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}</span>
        </div>
      </CardContent>
    </Card>
  )
}
