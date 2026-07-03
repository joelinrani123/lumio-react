import React from "react";
import { useParams, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useGetUserByUsername, getGetUserByUsernameQueryKey, useListPostsByUser, getListPostsByUserQueryKey, useFollowUser, useUnfollowUser, resolveMediaUrl } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link as LinkIcon, Settings } from "lucide-react";
import { toast } from "sonner";
export default function Profile() {
    const params = useParams();
    const username = params.username;
    const { user: currentUser } = useAuth();
    const queryClient = useQueryClient();
    const { data: profile, isLoading: profileLoading } = useGetUserByUsername(username, { query: { queryKey: getGetUserByUsernameQueryKey(username) } });
    const { data: posts, isLoading: postsLoading } = useListPostsByUser(username, { query: { queryKey: getListPostsByUserQueryKey(username) } });
    const followMutation = useFollowUser();
    const unfollowMutation = useUnfollowUser();
    const isOwnProfile = currentUser?.username === username;
    const handleFollowToggle = () => {
        if (!profile)
            return;
        if (profile.isFollowing) {
            unfollowMutation.mutate({ username }, {
                onSuccess: (result) => {
                    queryClient.setQueryData(getGetUserByUsernameQueryKey(username), {
                        ...profile,
                        isFollowing: result.following,
                        followersCount: result.followersCount,
                    });
                    queryClient.invalidateQueries({ queryKey: getGetUserByUsernameQueryKey(username) });
                },
                onError: () => {
                    toast.error("Couldn't unfollow. Please try again.");
                }
            });
        }
        else {
            followMutation.mutate({ username }, {
                onSuccess: (result) => {
                    queryClient.setQueryData(getGetUserByUsernameQueryKey(username), {
                        ...profile,
                        isFollowing: result.following,
                        followersCount: result.followersCount,
                    });
                    queryClient.invalidateQueries({ queryKey: getGetUserByUsernameQueryKey(username) });
                },
                onError: () => {
                    toast.error("Couldn't follow. Please try again.");
                }
            });
        }
    };
    if (profileLoading) {
        return (<div className="max-w-4xl mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row gap-8 mb-12 items-center md:items-start">
          <Skeleton className="w-32 h-32 md:w-40 md:h-40 rounded-full"/>
          <div className="space-y-4 flex-1 w-full">
            <Skeleton className="h-8 w-48"/>
            <Skeleton className="h-6 w-full max-w-md"/>
            <Skeleton className="h-20 w-full max-w-lg"/>
          </div>
        </div>
      </div>);
    }
    if (!profile) {
        return <div className="text-center py-20 text-muted-foreground">User not found</div>;
    }
    return (<div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-8 mb-12 md:mb-16 items-center md:items-start">
        <Avatar className="w-32 h-32 md:w-40 md:h-40 border-2 border-border shadow-sm p-1 bg-card">
          <AvatarImage src={resolveMediaUrl(profile.avatarUrl)} className="rounded-full"/>
          <AvatarFallback className="text-4xl">{profile.username.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>

        <div className="flex-1 w-full text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
            <h1 className="text-3xl font-bold">{profile.username}</h1>
            <div className="flex gap-2 justify-center md:justify-start">
              {isOwnProfile ? (<Link href="/settings" className="inline-flex items-center justify-center gap-2 h-10 px-6 rounded-xl bg-secondary text-secondary-foreground font-semibold hover:bg-secondary/80 transition-colors">
                  <Settings className="w-4 h-4"/> Edit Profile
                </Link>) : (<Button onClick={handleFollowToggle} disabled={followMutation.isPending || unfollowMutation.isPending} className={`h-10 px-8 rounded-xl font-bold ${profile.isFollowing
                ? 'bg-secondary text-secondary-foreground hover:bg-destructive hover:text-destructive-foreground'
                : 'brand-gradient text-white hover:opacity-90'}`}>
                  {profile.isFollowing ? 'Following' : 'Follow'}
                </Button>)}
            </div>
          </div>

          <div className="flex justify-center md:justify-start gap-8 mb-6 text-base">
            <div><span className="font-bold text-foreground text-lg">{profile.postsCount}</span> <span className="text-muted-foreground">posts</span></div>
            <div><span className="font-bold text-foreground text-lg">{profile.followersCount}</span> <span className="text-muted-foreground">followers</span></div>
            <div><span className="font-bold text-foreground text-lg">{profile.followingCount}</span> <span className="text-muted-foreground">following</span></div>
          </div>

          <div className="space-y-2">
            <h2 className="font-bold text-foreground">{profile.fullName}</h2>
            {profile.bio && <p className="text-foreground whitespace-pre-wrap">{profile.bio}</p>}
            {profile.websiteUrl && (<a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                <LinkIcon className="w-4 h-4"/> {profile.websiteUrl.replace(/^https?:\/\//, '')}
              </a>)}
          </div>
        </div>
      </div>

      <div className="border-t border-border mb-8"></div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-1 md:gap-4">
        {postsLoading ? (Array.from({ length: 6 }).map((_, i) => (<Skeleton key={i} className="aspect-square w-full rounded-none md:rounded-2xl"/>))) : posts?.length === 0 ? (<div className="col-span-3 text-center py-20 text-muted-foreground">
            <div className="w-20 h-20 mx-auto border-2 border-dashed border-border rounded-full flex items-center justify-center mb-4">
              📷
            </div>
            <p className="text-lg font-medium text-foreground">No posts yet</p>
          </div>) : (posts?.map((post) => (<Link key={post.id} href={`/post/${post.id}`} className="group relative aspect-square w-full overflow-hidden md:rounded-2xl bg-secondary">
              {/\.(mp4|webm|mov)$/i.test(post.imageUrl) ? (<video src={resolveMediaUrl(post.imageUrl)} className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" muted playsInline/>) : (<img src={resolveMediaUrl(post.imageUrl)} alt={post.caption || "Profile post"} className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" loading="lazy"/>)}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-6 text-white font-bold text-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xl">♥</span> {post.likesCount}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">💬</span> {post.commentsCount}
                </div>
              </div>
            </Link>)))}
      </div>
    </div>);
}