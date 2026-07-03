import React, { useRef, useState } from "react";
import { useLocation } from "wouter";
import { useCreatePost, useUploadFile } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ImagePlus, MapPin, Hash, Sparkles, Loader2, X } from "lucide-react";
import { toast } from "sonner";
export default function CreatePost() {
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isVideoFile, setIsVideoFile] = useState(false);
    const [uploadedUrl, setUploadedUrl] = useState(null);
    const [caption, setCaption] = useState("");
    const [locationName, setLocationName] = useState("");
    const [tagsInput, setTagsInput] = useState("");
    const fileInputRef = useRef(null);
    const [_, setLocation] = useLocation();
    const createMutation = useCreatePost();
    const uploadMutation = useUploadFile();
    const queryClient = useQueryClient();
    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        // Show an instant local preview while the upload is in flight.
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
        setIsVideoFile(file.type.startsWith("video/"));
        setUploadedUrl(null);
        uploadMutation.mutate({ file }, {
            onSuccess: (result) => {
                setUploadedUrl(result.url);
            },
            onError: () => {
                toast.error("Upload failed. Please try a different file.");
                setPreviewUrl(null);
            },
        });
    };
    const handleRemoveImage = () => {
        setPreviewUrl(null);
        setIsVideoFile(false);
        setUploadedUrl(null);
        if (fileInputRef.current)
            fileInputRef.current.value = "";
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!uploadedUrl) {
            toast.error("Please upload a photo or video first");
            return;
        }
        const tags = tagsInput
            .split(',')
            .map(t => t.trim().replace(/^#/, ''))
            .filter(t => t.length > 0);
        createMutation.mutate({
            data: {
                imageUrl: uploadedUrl,
                caption: caption || undefined,
                location: locationName || undefined,
                tags: tags.length > 0 ? tags : undefined
            }
        }, {
            onSuccess: (newPost) => {
                toast.success("Post shared successfully!");
                queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
                queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
                setLocation(`/post/${newPost.id}`);
            },
            onError: () => {
                toast.error("Failed to share post. Try again.");
            }
        });
    };
    const isUploading = uploadMutation.isPending;
    const canSubmit = !!uploadedUrl && !isUploading && !createMutation.isPending;
    return (<div className="max-w-3xl mx-auto">
      <Card className="border-border shadow-md rounded-3xl overflow-hidden">
        <CardHeader className="border-b border-border bg-secondary/30 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary"/> Create New Post
            </CardTitle>
            <Button onClick={handleSubmit} disabled={!canSubmit} className="rounded-xl px-8 brand-gradient text-white font-bold border-0 hover:opacity-90">
              {createMutation.isPending ? "Sharing..." : "Share"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 flex flex-col md:flex-row">
          {/* Image/Video Upload Area */}
          <div className="w-full md:w-1/2 aspect-square bg-secondary flex items-center justify-center border-r border-border relative overflow-hidden">
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime" className="hidden" onChange={handleFileSelect}/>

            {previewUrl ? (<>
                {isVideoFile ? (<video src={previewUrl} className="w-full h-full object-contain" controls muted/>) : (<img src={previewUrl} alt="Preview" className="w-full h-full object-contain"/>)}
                {isUploading && (<div className="absolute inset-0 bg-background/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-primary"/>
                    <p className="text-sm font-medium text-foreground">Uploading...</p>
                  </div>)}
                <button type="button" onClick={handleRemoveImage} className="absolute top-3 right-3 bg-background/80 hover:bg-background rounded-full p-2 shadow-sm transition-colors">
                  <X className="w-4 h-4"/>
                </button>
              </>) : (<button type="button" onClick={() => fileInputRef.current?.click()} className="text-center p-6 flex flex-col items-center w-full h-full justify-center hover:bg-secondary/70 transition-colors">
                <div className="w-20 h-20 rounded-full bg-background flex items-center justify-center mb-4 shadow-sm">
                  <ImagePlus className="w-10 h-10 text-muted-foreground"/>
                </div>
                <p className="text-lg font-medium text-foreground">Add a photo or video</p>
                <p className="text-sm text-muted-foreground mt-1">Click to select a file from your device</p>
              </button>)}
          </div>

          {/* Form Area */}
          <div className="w-full md:w-1/2 p-6 flex flex-col gap-6">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-bold text-foreground">Caption</Label>
              <Textarea placeholder="Write a caption..." value={caption} onChange={(e) => setCaption(e.target.value)} className="resize-none h-32 rounded-xl bg-secondary/50"/>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-bold text-foreground">
                <MapPin className="w-4 h-4 text-primary"/> Location
              </Label>
              <Input placeholder="Where was this taken?" value={locationName} onChange={(e) => setLocationName(e.target.value)} className="rounded-xl bg-secondary/50"/>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-bold text-foreground">
                <Hash className="w-4 h-4 text-primary"/> Tags
              </Label>
              <Input placeholder="travel, summer, food (comma separated)" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} className="rounded-xl bg-secondary/50"/>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>);
}