import React, { useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useGetFeed, getGetFeedQueryKey, useGetStories, getGetStoriesQueryKey, useGetFeedStats, getGetFeedStatsQueryKey, useGetSuggestedUsers, getGetSuggestedUsersQueryKey, useUploadFile, useCreateStory, useDeleteStory, resolveMediaUrl } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { PostCard } from "@/components/post-card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Link } from "wouter";
import { Plus, Loader2, X, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
export default function Feed() {
    const { token, user } = useAuth();
    const queryClient = useQueryClient();
    const storyInputRef = useRef(null);
    const uploadMutation = useUploadFile();
    const createStoryMutation = useCreateStory();
    const deleteStoryMutation = useDeleteStory();
    const [viewerIndex, setViewerIndex] = useState(null);
    const { data: feed, isLoading: feedLoading } = useGetFeed({ limit: 20 }, { query: { enabled: !!token, queryKey: getGetFeedQueryKey({ limit: 20 }) } });
    const { data: stories, isLoading: storiesLoading } = useGetStories({ query: { enabled: !!token, queryKey: getGetStoriesQueryKey() } });
    // The API returns one row per story, so a user with 3 stories showed up as
    // 3 separate circles. Instagram-style story bars show one circle per
    // person, cycling through that person's stories when tapped — group here.
    const storyGroups = React.useMemo(() => {
        if (!stories)
            return [];
        const groups = [];
        const indexByAuthor = new Map();
        for (const story of stories) {
            const existingIndex = indexByAuthor.get(story.author.id);
            if (existingIndex === undefined) {
                indexByAuthor.set(story.author.id, groups.length);
                groups.push({ author: story.author, stories: [story] });
            }
            else {
                groups[existingIndex].stories.push(story);
            }
        }
        return groups;
    }, [stories]);
    const { data: stats } = useGetFeedStats({ query: { enabled: !!token, queryKey: getGetFeedStatsQueryKey() } });
    const { data: suggestions } = useGetSuggestedUsers({ limit: 5 }, { query: { enabled: !!token, queryKey: getGetSuggestedUsersQueryKey({ limit: 5 }) } });
    const isPostingStory = uploadMutation.isPending || createStoryMutation.isPending;
    const handleStorySelect = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        uploadMutation.mutate({ file }, {
            onSuccess: (uploaded) => {
                createStoryMutation.mutate({ data: { mediaUrl: uploaded.url } }, {
                    onSuccess: () => {
                        toast.success("Story shared!");
                        queryClient.invalidateQueries({ queryKey: getGetStoriesQueryKey() });
                    },
                    onError: () => toast.error("Failed to share story."),
                });
            },
            onError: () => toast.error("Upload failed. Please try a different file."),
        });
        e.target.value = "";
    };
    const handleDeleteStory = (storyId) => {
        deleteStoryMutation.mutate({ storyId }, {
            onSuccess: () => {
                toast.success("Story deleted");
                queryClient.invalidateQueries({ queryKey: getGetStoriesQueryKey() });
                setViewerIndex(null);
            },
            onError: () => toast.error("Failed to delete story."),
        });
    };
    return (<div className="flex gap-8 max-w-5xl mx-auto">
      <div className="flex-1 max-w-2xl min-w-0">
        {/* Stories */}
        <div className="mb-8">
          <ScrollArea className="w-full whitespace-nowrap rounded-xl">
            <div className="flex w-max space-x-4 p-2">
              <div className={`flex flex-col items-center gap-2 ${isPostingStory ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`} onClick={() => { if (!isPostingStory)
        storyInputRef.current?.click(); }}>
                <input ref={storyInputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime" className="hidden" disabled={isPostingStory} onChange={handleStorySelect}/>
                <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-border p-[2px]">
                  <Avatar className="w-full h-full">
                    <AvatarImage src={resolveMediaUrl(user?.avatarUrl)}/>
                    <AvatarFallback>{user?.username?.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 bg-primary text-white rounded-full p-1 border-2 border-background">
                    {isPostingStory ? <Loader2 className="w-3 h-3 animate-spin"/> : <Plus className="w-3 h-3"/>}
                  </div>
                </div>
                <span className="text-xs font-medium">Your Story</span>
              </div>
              
              {storiesLoading ? (Array.from({ length: 5 }).map((_, i) => (<div key={i} className="flex flex-col items-center gap-2">
                    <Skeleton className="w-16 h-16 rounded-full"/>
                    <Skeleton className="w-12 h-3"/>
                  </div>))) : (storyGroups.map((group, idx) => {
            const allSeen = group.stories.every(s => s.seen);
            return (<div key={group.author.id} className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => setViewerIndex(idx)}>
                      <div className={`w-16 h-16 rounded-full p-[2px] ${allSeen ? 'bg-border' : 'brand-gradient'}`}>
                        <div className="w-full h-full bg-background rounded-full p-[2px]">
                          <Avatar className="w-full h-full">
                            <AvatarImage src={resolveMediaUrl(group.author.avatarUrl)}/>
                            <AvatarFallback>{group.author.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                        </div>
                      </div>
                      <span className="text-xs font-medium w-16 truncate text-center">{group.author.username}</span>
                    </div>);
        }))}
            </div>
            <ScrollBar orientation="horizontal" className="hidden"/>
          </ScrollArea>
        </div>

        {/* Feed Posts */}
        <div className="space-y-8">
          {feedLoading ? (Array.from({ length: 3 }).map((_, i) => (<div key={i} className="bg-card border border-border rounded-3xl overflow-hidden mb-8">
                <div className="p-4 flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-full"/>
                  <div className="space-y-2">
                    <Skeleton className="w-24 h-4"/>
                    <Skeleton className="w-16 h-3"/>
                  </div>
                </div>
                <Skeleton className="w-full aspect-square"/>
                <div className="p-4 space-y-3">
                  <Skeleton className="w-32 h-6"/>
                  <Skeleton className="w-full h-4"/>
                  <Skeleton className="w-2/3 h-4"/>
                </div>
              </div>))) : feed?.length === 0 ? (<div className="text-center py-20 bg-secondary/50 rounded-3xl border border-dashed border-border">
              <div className="text-6xl mb-4 text-muted-foreground">✨</div>
              <h3 className="text-xl font-bold mb-2">Welcome to Lumio</h3>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                Your feed is empty. Follow some creative people to see their moments here!
              </p>
              <Link href="/explore" className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold inline-block hover:opacity-90 transition-opacity">
                Explore Lumio
              </Link>
            </div>) : (feed?.map(post => <PostCard key={post.id} post={post}/>))}
        </div>
      </div>

      {/* Right Sidebar (Desktop only) */}
      <div className="hidden lg:block w-80 space-y-8">
        <div className="flex items-center justify-between">
          <Link href={`/profile/${user?.username}`} className="flex items-center gap-4">
            <Avatar className="w-14 h-14">
              <AvatarImage src={resolveMediaUrl(user?.avatarUrl)}/>
              <AvatarFallback>{user?.username?.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-bold">{user?.username}</div>
              <div className="text-sm text-muted-foreground">{user?.fullName}</div>
            </div>
          </Link>
        </div>

        {stats && (<div className="bg-secondary/30 rounded-2xl p-5 border border-border/50">
            <h4 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4">Your Activity</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.totalPosts}</div>
                <div className="text-xs text-muted-foreground">Total Posts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{stats.newPostsToday}</div>
                <div className="text-xs text-muted-foreground">New Today</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.totalLikes}</div>
                <div className="text-xs text-muted-foreground">Total Likes</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.totalFollowing}</div>
                <div className="text-xs text-muted-foreground">Following</div>
              </div>
            </div>
          </div>)}

        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">Suggested for you</h4>
            <Link href="/explore" className="text-sm font-semibold text-primary hover:underline">See All</Link>
          </div>
          <div className="space-y-4">
            {suggestions?.map(suggestion => (<div key={suggestion.id} className="flex items-center justify-between">
                <Link href={`/profile/${suggestion.username}`} className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={resolveMediaUrl(suggestion.avatarUrl)}/>
                    <AvatarFallback>{suggestion.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-sm hover:underline">{suggestion.username}</div>
                    <div className="text-xs text-muted-foreground truncate w-32">{suggestion.fullName}</div>
                  </div>
                </Link>
                <Link href={`/profile/${suggestion.username}`} className="text-xs font-bold text-primary hover:text-foreground transition-colors">
                  View
                </Link>
              </div>))}
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground/60 leading-relaxed">
          About • Help • Press • API • Jobs • Privacy • Terms • Locations • Language • Meta Verified
          <br /><br />
          © {new Date().getFullYear()} LUMIO FROM REPLIT
        </div>
      </div>

      {viewerIndex !== null && storyGroups[viewerIndex] && (<StoryViewer groups={storyGroups} groupIndex={viewerIndex} onClose={() => setViewerIndex(null)} onChangeGroup={setViewerIndex} currentUserId={user?.id} onDelete={handleDeleteStory} isDeleting={deleteStoryMutation.isPending}/>)}
    </div>);
}
function StoryViewer({ groups, groupIndex, onClose, onChangeGroup, currentUserId, onDelete, isDeleting }) {
    const [storyIndex, setStoryIndex] = useState(0);
    const group = groups[groupIndex];
    const story = group.stories[storyIndex];
    const mediaUrl = resolveMediaUrl(story.mediaUrl) || "";
    const isVideo = /\.(mp4|webm|mov)$/i.test(mediaUrl);
    const goPrev = () => {
        if (storyIndex > 0) {
            setStoryIndex(storyIndex - 1);
        }
        else if (groupIndex > 0) {
            onChangeGroup(groupIndex - 1);
            setStoryIndex(groups[groupIndex - 1].stories.length - 1);
        }
        else {
            onClose();
        }
    };
    const goNext = () => {
        if (storyIndex < group.stories.length - 1) {
            setStoryIndex(storyIndex + 1);
        }
        else if (groupIndex < groups.length - 1) {
            onChangeGroup(groupIndex + 1);
            setStoryIndex(0);
        }
        else {
            onClose();
        }
    };
    return (<div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={onClose}>
      <div className="absolute top-0 left-0 right-0 flex gap-1 p-3">
        {group.stories.map((_, i) => (<div key={i} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
            <div className={`h-full bg-white ${i <= storyIndex ? "w-full" : "w-0"}`}/>
          </div>))}
      </div>

      <button type="button" onClick={onClose} className="absolute top-6 right-4 text-white/80 hover:text-white p-2">
        <X className="w-6 h-6"/>
      </button>

      {story.author.id === currentUserId && (<button type="button" onClick={(e) => { e.stopPropagation(); onDelete(story.id); }} disabled={isDeleting} className="absolute top-6 right-16 text-white/80 hover:text-white p-2 disabled:opacity-50">
          {isDeleting ? <Loader2 className="w-6 h-6 animate-spin"/> : <Trash2 className="w-6 h-6"/>}
        </button>)}

      <div className="absolute top-6 left-4 flex items-center gap-2 text-white">
        <Avatar className="w-9 h-9 border border-white/40">
          <AvatarImage src={resolveMediaUrl(story.author.avatarUrl)}/>
          <AvatarFallback>{story.author.username.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <div className="text-sm font-semibold">{story.author.username}</div>
          <div className="text-xs text-white/60">{formatDistanceToNow(new Date(story.createdAt))} ago</div>
        </div>
      </div>

      {(storyIndex > 0 || groupIndex > 0) && (<button type="button" onClick={(e) => { e.stopPropagation(); goPrev(); }} className="absolute left-2 md:left-6 text-white/70 hover:text-white p-2 z-10">
          <ChevronLeft className="w-8 h-8"/>
        </button>)}
      {(storyIndex < group.stories.length - 1 || groupIndex < groups.length - 1) && (<button type="button" onClick={(e) => { e.stopPropagation(); goNext(); }} className="absolute right-2 md:right-6 text-white/70 hover:text-white p-2 z-10">
          <ChevronRight className="w-8 h-8"/>
        </button>)}

      <div className="relative max-h-[85vh] max-w-[95vw] md:max-w-md w-full aspect-[9/16] bg-black rounded-2xl overflow-hidden flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {isVideo ? (<video src={mediaUrl} className="w-full h-full object-contain" autoPlay controls onEnded={goNext}/>) : (<img src={mediaUrl} alt={`${story.author.username}'s story`} className="w-full h-full object-contain"/>)}
      </div>
    </div>);
}