import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSearchUsers, useGetTrendingPosts, getGetTrendingPostsQueryKey, resolveMediaUrl } from "@/lib/api-client";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
export default function Explore() {
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);
    const { data: searchResults, isLoading: searching } = useSearchUsers({ query: debouncedQuery, limit: 10 }, { query: { enabled: debouncedQuery.length > 0 } });
    const { data: trendingPosts, isLoading: trendingLoading } = useGetTrendingPosts({ limit: 30 }, { query: { queryKey: getGetTrendingPostsQueryKey({ limit: 30 }) } });
    return (<div className="space-y-6">
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md pb-4 pt-2 -mt-2">
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5"/>
          <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search users..." className="w-full pl-12 pr-4 py-6 rounded-2xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary text-lg"/>
        </div>
      </div>

      {searchQuery.length > 0 ? (<div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-2 shadow-sm">
          {searching ? (<div className="p-4 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (<div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-12 h-12 rounded-full"/>
                  <div className="space-y-2">
                    <Skeleton className="w-32 h-4"/>
                    <Skeleton className="w-24 h-3"/>
                  </div>
                </div>))}
            </div>) : searchResults?.length === 0 ? (<div className="p-8 text-center text-muted-foreground">
              No users found matching "{searchQuery}"
            </div>) : (<div className="flex flex-col">
              {searchResults?.map(user => (<Link key={user.id} href={`/profile/${user.username}`} className="flex items-center gap-4 p-4 hover:bg-secondary rounded-2xl transition-colors">
                  <Avatar className="w-12 h-12 border border-border">
                    <AvatarImage src={resolveMediaUrl(user.avatarUrl)}/>
                    <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-bold text-foreground">{user.username}</div>
                    <div className="text-sm text-muted-foreground">{user.fullName}</div>
                  </div>
                  <div className="text-sm font-semibold text-primary">View Profile</div>
                </Link>))}
            </div>)}
        </div>) : (<div className="grid grid-cols-3 gap-1 md:gap-2">
          {trendingLoading ? (Array.from({ length: 12 }).map((_, i) => (<Skeleton key={i} className="aspect-square w-full rounded-none md:rounded-xl"/>))) : (trendingPosts?.map((post) => (<Link key={post.id} href={`/post/${post.id}`} className="group relative aspect-square w-full overflow-hidden md:rounded-xl bg-secondary">
                {/\.(mp4|webm|mov)$/i.test(post.imageUrl) ? (<video src={resolveMediaUrl(post.imageUrl)} className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" muted playsInline/>) : (<img src={resolveMediaUrl(post.imageUrl)} alt={post.caption || "Explore post"} className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105" loading="lazy"/>)}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-6 text-white font-bold text-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">♥</span> {post.likesCount}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💬</span> {post.commentsCount}
                  </div>
                </div>
              </Link>)))}
        </div>)}
    </div>);
}