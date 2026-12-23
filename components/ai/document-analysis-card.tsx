"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Sparkles, FileText, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

type AnalysisState = {
  status: string;
  processed: boolean;
  summary?: string | null;
  entities: string[];
  chunkCount: number;
};

type DocumentAnalysisCardProps = {
  documentId: string;
  fileName: string;
};

export function DocumentAnalysisCard({ documentId, fileName }: DocumentAnalysisCardProps) {
  const [analysis, setAnalysis] = useState<AnalysisState | null>(null);
  const [loading, setLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);
  const [text, setText] = useState("");
  const { toast } = useToast();

  const loadAnalysis = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents/${documentId}/analysis`);
      const data = (await res.json()) as AnalysisState & { message?: string };
      if (!res.ok) throw new Error(data.message || "Failed to load analysis");
      setAnalysis({
        status: data.status,
        processed: data.processed,
        summary: data.summary,
        entities: Array.isArray(data.entities) ? (data.entities as string[]) : [],
        chunkCount: data.chunkCount ?? 0,
      });
    } catch (error) {
      toast({
        title: "Could not load analysis",
        description: error instanceof Error ? error.message : "Try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [documentId, toast]);

  useEffect(() => {
    void loadAnalysis();
  }, [loadAnalysis]);

  const handleIngest = async () => {
    if (text.trim().length < 20) {
      toast({
        title: "More text needed",
        description: "Paste at least a few sentences from the document.",
        variant: "destructive",
      });
      return;
    }

    setIngesting(true);
    try {
      const res = await fetch("/api/ai/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, text: text.trim() }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) throw new Error(data.message || "Ingestion failed");

      toast({
        title: "Text added",
        description: "The AI assistant can now search this document.",
      });
      await loadAnalysis();
    } catch (error) {
      toast({
        title: "Could not add the text",
        description: error instanceof Error ? error.message : "Try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setIngesting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm">AI document analysis</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={() => void loadAnalysis()} disabled={loading} aria-label="Refresh status">
            <RefreshCcw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          {fileName}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading status…
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <Badge variant={analysis?.processed ? "secondary" : "outline"}>
                {analysis?.processed ? "Added" : "No text added yet"}
              </Badge>
              {analysis?.chunkCount ? (
                <Badge variant="outline">Searchable</Badge>
              ) : null}
            </div>

            {analysis?.summary ? (
              <p className="text-sm text-muted-foreground">{analysis.summary}</p>
            ) : null}

            {analysis?.entities && analysis.entities.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {analysis.entities.map((entity) => (
                  <Badge key={entity} variant="outline" className="text-[11px]">
                    {entity}
                  </Badge>
                ))}
              </div>
            ) : null}

            <div className="space-y-2 border-t pt-3">
              <p className="text-xs text-muted-foreground">
                Paste the text of this document so the AI assistant can search it.
              </p>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                placeholder="Paste plaint, order, or brief text here…"
                className="resize-none text-sm"
              />
              <Button
                type="button"
                size="sm"
                onClick={() => void handleIngest()}
                disabled={ingesting}
                className="w-full sm:w-auto"
              >
                {ingesting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Adding…
                  </>
                ) : (
                  "Add text"
                )}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
