import React, { useRef, useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useUpdateProfile, useUploadFile, getGetMeQueryKey, resolveMediaUrl } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Settings2, UserCircle, Link as LinkIcon, Shield, Loader2, Camera } from "lucide-react";
export default function Settings() {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const updateMutation = useUpdateProfile();
    const uploadMutation = useUploadFile();
    const fileInputRef = useRef(null);
    const [fullName, setFullName] = useState("");
    const [bio, setBio] = useState("");
    const [websiteUrl, setWebsiteUrl] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [isPrivate, setIsPrivate] = useState(false);
    useEffect(() => {
        if (user) {
            setFullName(user.fullName || "");
            setBio(user.bio || "");
            setWebsiteUrl(user.websiteUrl || "");
            setAvatarUrl(user.avatarUrl || "");
            setIsPrivate(user.isPrivate || false);
        }
    }, [user]);
    const handleAvatarSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const objectUrl = URL.createObjectURL(file);
        setAvatarPreview(objectUrl);
        uploadMutation.mutate({ file }, {
            onSuccess: (result) => {
                setAvatarUrl(result.url);
            },
            onError: () => {
                toast.error("Upload failed. Please try a different image.");
                setAvatarPreview(null);
            },
        });
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        updateMutation.mutate({
            data: {
                fullName,
                bio,
                websiteUrl,
                avatarUrl,
                isPrivate
            }
        }, {
            onSuccess: (updatedUser) => {
                toast.success("Profile updated successfully");
                queryClient.setQueryData(getGetMeQueryKey(), updatedUser);
            },
            onError: () => {
                toast.error("Failed to update profile");
            }
        });
    };
    if (!user)
        return null;
    const displayedAvatar = avatarPreview || resolveMediaUrl(avatarUrl);
    const isUploadingAvatar = uploadMutation.isPending;
    return (<div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Settings2 className="w-8 h-8 text-primary"/>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </div>

      <Card className="border-border rounded-3xl overflow-hidden shadow-sm">
        <CardHeader className="bg-secondary/30 border-b border-border pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-primary"/> Edit Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="flex items-center gap-6 mb-8">
              <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="hidden" onChange={handleAvatarSelect}/>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="relative group">
                <Avatar className="w-20 h-20 border-2 border-border shadow-sm">
                  <AvatarImage src={displayedAvatar}/>
                  <AvatarFallback className="text-xl">{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  {isUploadingAvatar ? (<Loader2 className="w-5 h-5 text-white animate-spin"/>) : (<Camera className="w-5 h-5 text-white"/>)}
                </div>
              </button>
              <div className="space-y-1 flex-1">
                <Label className="font-bold">Profile Picture</Label>
                <p className="text-sm text-muted-foreground">
                  {isUploadingAvatar ? "Uploading..." : "Click your avatar to upload a new photo"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-bold">Full Name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="rounded-xl bg-secondary/50"/>
            </div>

            <div className="space-y-2">
              <Label className="font-bold">Bio</Label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} className="resize-none h-24 rounded-xl bg-secondary/50" placeholder="Tell the world about yourself..."/>
            </div>

            <div className="space-y-2">
              <Label className="font-bold flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-primary"/> Website
              </Label>
              <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://yourwebsite.com" className="rounded-xl bg-secondary/50"/>
            </div>

            <div className="pt-6 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-lg font-bold flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary"/> Private Account
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    When your account is private, only people you approve can see your photos and videos.
                  </p>
                </div>
                <Switch checked={isPrivate} onCheckedChange={setIsPrivate}/>
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <Button type="submit" disabled={updateMutation.isPending || isUploadingAvatar} className="rounded-xl px-8 py-6 text-lg brand-gradient text-white font-bold border-0 hover:opacity-90 transition-opacity">
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>);
}
