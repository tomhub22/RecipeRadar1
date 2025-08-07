import { useState, useRef, useEffect } from "react";
import { ObjectUploader } from "./ObjectUploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Upload, BookOpen, CheckCircle, XCircle, Clock, FileText, Globe, User, Zap, Trash2, Eye } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { UploadResult } from "@uppy/core";
import { useToast } from "@/hooks/use-toast";
import { FileConverter } from "./file-converter";

interface CookbookUpload {
  id: string;
  filename: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  processingStatus: "pending" | "processing" | "completed" | "failed";
  recipesExtracted: number;
  uploadType: "personal" | "public";
  errorMessage?: string;
  uploadedAt: string;
  processedAt?: string;
}

export function CookbookUploader() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadType, setUploadType] = useState<"personal" | "public">("personal");
  const uploadTypeRef = useRef<"personal" | "public">("personal");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Delete upload entry mutation
  const deleteUploadMutation = useMutation({
    mutationFn: async (uploadId: string) => {
      await apiRequest(`/api/cookbooks/${uploadId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cookbooks'] });
      toast({
        title: "Upload Deleted",
        description: "Upload history entry has been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: error instanceof Error ? error.message : "Failed to delete upload entry",
        variant: "destructive"
      });
    }
  });
  
  // Keep ref in sync with state
  useEffect(() => {
    uploadTypeRef.current = uploadType;
  }, [uploadType]);
  
  const handleUploadTypeChange = (value: string) => {
    const newType = value as "personal" | "public";
    setUploadType(newType);
    uploadTypeRef.current = newType;
  };

  // Query to fetch user's cookbook uploads
  const { data: uploads = [], isLoading } = useQuery<CookbookUpload[]>({
    queryKey: ["/api/cookbooks"],
  });

  // Mutation to create cookbook upload record
  const createUploadMutation = useMutation({
    mutationFn: async (uploadData: {
      filename: string;
      originalName: string;
      fileSize: number;
      mimeType: string;
      objectPath: string;
      uploadType: "personal" | "public";
    }) => {
      return await apiRequest("/api/cookbooks", "POST", uploadData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookbooks"] });
      toast({
        title: "Upload started",
        description: "Your cookbook is being processed. This may take a few minutes.",
      });
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    try {
      const response = await apiRequest("/api/cookbooks/upload-url", "POST", {});
      const data = await response.json();
      return {
        method: "PUT" as const,
        url: data.uploadURL,
      };
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to get upload URL",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    try {
      setIsUploading(false);
      
      if (!result.successful || result.successful.length === 0) {
        throw new Error("No files were uploaded successfully");
      }

      const file = result.successful[0];
      const uploadURL = file.uploadURL as string;
      
      // Extract object path from the upload URL
      const url = new URL(uploadURL);
      const objectPath = url.pathname;

      // Use ref to get the current uploadType (avoids stale closure)
      const currentUploadType = uploadTypeRef.current;
      
      await createUploadMutation.mutateAsync({
        filename: file.name || "unknown",
        originalName: file.name || "unknown",
        fileSize: file.size || 0,
        mimeType: file.type || "application/octet-stream",
        objectPath,
        uploadType: currentUploadType,
      });

    } catch (error) {
      console.error("Upload completion error:", error);
      toast({
        title: "Upload processing failed",
        description: "The file was uploaded but could not be processed",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "processing":
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "default",
      failed: "destructive",
      processing: "secondary",
      pending: "outline",
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "outline"}>
        {status}
      </Badge>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Format Converter Section */}
      <FileConverter />
      
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Upload Your Cookbook
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload your cookbook files to add recipes to the database. 
              Supported formats: EPUB, JSON, TXT, MD (Markdown), and images with OCR text extraction
            </p>
            
            <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <Eye className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-800 dark:text-blue-200">
                <strong>OCR Enabled:</strong> Upload cookbook photos, scanned pages, or recipe cards (JPG, PNG, BMP, GIF, PDF)
              </span>
            </div>

            <div className="space-y-3 p-4 border rounded-lg">
              <Label className="text-sm font-medium">Upload Destination:</Label>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <input
                    type="radio"
                    id="personal-upload"
                    name="upload-type"
                    value="personal"
                    checked={uploadType === "personal"}
                    onChange={(e) => handleUploadTypeChange(e.target.value)}
                    className="h-4 w-4 text-primary focus:ring-primary mt-0.5"
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="personal-upload" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      Personal Collection
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      These recipes will only be visible in your personal collection
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <input
                    type="radio"
                    id="public-upload"
                    name="upload-type"
                    value="public"
                    checked={uploadType === "public"}
                    onChange={(e) => handleUploadTypeChange(e.target.value)}
                    className="h-4 w-4 text-primary focus:ring-primary mt-0.5"
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="public-upload" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                      <Globe className="h-4 w-4 text-blue-500" />
                      Public Recipe Database
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      These recipes will be available to all users of the app
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={52428800} // 50MB for EPUB files
              onGetUploadParameters={handleGetUploadParameters}
              onComplete={handleUploadComplete}
              buttonClassName="w-full"
            >
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Choose Cookbook File
              </div>
            </ObjectUploader>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>• EPUB files will be automatically parsed to extract recipes from cookbook content</p>
              <p>• JSON files should contain recipe objects with title, ingredients, and instructions</p>
              <p>• Text files should have recipes separated by headers (# Recipe Name)</p>
              <p>• Maximum file size: 50MB (optimized for EPUB cookbooks)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Upload History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : uploads.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No cookbooks uploaded yet. Upload your first cookbook to get started!
            </p>
          ) : (
            <div className="space-y-4">
              {uploads.map((upload) => (
                <div
                  key={upload.id}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(upload.processingStatus)}
                        <h3 className="font-medium">{upload.originalName}</h3>
                        {getStatusBadge(upload.processingStatus)}
                        <Badge variant={upload.uploadType === "public" ? "default" : "secondary"}>
                          {upload.uploadType === "public" ? (
                            <><Globe className="h-3 w-3 mr-1" /> Public</>
                          ) : (
                            <><User className="h-3 w-3 mr-1" /> Personal</>
                          )}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(upload.fileSize)} • Uploaded {formatDate(upload.uploadedAt)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteUploadMutation.mutate(upload.id)}
                      disabled={deleteUploadMutation.isPending}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {upload.processingStatus === "processing" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Processing recipes...</span>
                      </div>
                      <Progress value={undefined} className="h-2" />
                    </div>
                  )}

                  {upload.processingStatus === "completed" && (
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        {upload.recipesExtracted} recipes extracted
                      </span>
                      {upload.processedAt && (
                        <span>Completed {formatDate(upload.processedAt)}</span>
                      )}
                    </div>
                  )}

                  {upload.processingStatus === "failed" && upload.errorMessage && (
                    <div className="bg-red-50 border border-red-200 rounded p-3">
                      <p className="text-sm text-red-600">
                        <strong>Error:</strong> {upload.errorMessage}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}