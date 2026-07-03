import React, { useEffect, useState } from "react";
import { useLikePost, useUnlikePost, getGetFeedQueryKey, getGetPostsQueryKey, getListPostsByUserQueryKey, getGetPostQueryKey, resolveMediaUrl } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Heart, MessageCircle, MapPin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
export function PostCard({ post }) {
    const queryClient = useQueryClient();
    const likeMutation = useLikePost();
    const unlikeMutation = useUnlikePost();
    // Optimistic local mirror of like state so the heart updates instantly,
    // independent of when the underlying list query refetches.
    const [isLiked, setIsLiked] = useState(post.isLiked);
    const [likesCount, setLikesCount] = useState(post.likesCount);
    const [isAnimatingLike, setIsAnimatingLike] = useState(false);
    useEffect(() => {
        setIsLiked(post.isLiked);
        setLikesCount(post.likesCount);
    }, [post.isLiked, post.likesCount]);
    const invalidateQueries = () => {
        queryClient.invalidateQueries({ queryKey: getGetFeedQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListPostsByUserQueryKey(post.author.username) });
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(post.id) });
    };
    const handleLikeToggle = () => {
        if (isLiked) {
            const previousCount = likesCount;
            setIsLiked(false);
            setLikesCount(c => Math.max(0, c - 1));
            unlikeMutation.mutate({ postId: post.id }, {
                onSuccess: (result) => {
                    setLikesCount(result.likesCount);
                    invalidateQueries();
                },
                onError: () => {
                    setIsLiked(true);
                    setLikesCount(previousCount);
                    toast.error("Couldn't unlike post. Please try again.");
                }
            });
        }
        else {
            const previousCount = likesCount;
            setIsLiked(true);
            setLikesCount(c => c + 1);
            setIsAnimatingLike(true);
            setTimeout(() => setIsAnimatingLike(false), 500);
            likeMutation.mutate({ postId: post.id }, {
                onSuccess: (result) => {
                    setLikesCount(result.likesCount);
                    invalidateQueries();
                },
                onError: () => {
                    setIsLiked(false);
                    setLikesCount(previousCount);
                    toast.error("Couldn't like post. Please try again.");
                }
            });
        }
    };
    return (<div className="bg-card border border-border rounded-3xl overflow-hidden mb-8 shadow-sm">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <Link href={`/profile/${post.author.username}`} className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border border-border">
            <AvatarImage src={resolveMediaUrl(post.author.avatarUrl)}/>
            <AvatarFallback>{post.author.username.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-semibold text-sm hover:underline">{post.author.username}</div>
            {post.location && (<div className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3"/> {post.location}
              </div>)}
          </div>
        </Link>
      </div>

      {/* Image */}
      <div className="relative aspect-square bg-secondary w-full" onDoubleClick={handleLikeToggle}>
        {/\.(mp4|webm|mov)$/i.test(post.imageUrl) ? (<video src={resolveMediaUrl(post.imageUrl)} className="object-contain w-full h-full" controls/>) : (<img src={resolveMediaUrl(post.imageUrl)} alt={post.caption || "Post image"} className="object-contain w-full h-full" loading="lazy"/>)}
        {isAnimatingLike && (<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart className="w-24 h-24 text-white fill-white animate-heart-pulse drop-shadow-md"/>
          </div>)}
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center gap-4 mb-3">
          <button onClick={handleLikeToggle} className="transition-transform hover:scale-110 active:scale-95">
            <Heart className={cn("w-7 h-7 transition-colors", isLiked ? "fill-primary text-primary" : "text-foreground")}/>
          </button>
          <Link href={`/post/${post.id}`} className="transition-transform hover:scale-110 active:scale-95">
            <MessageCircle className="w-7 h-7 text-foreground"/>
          </Link>
        </div>
        
        <div className="font-semibold text-sm mb-1">{likesCount} likes</div>
        
        <div className="text-sm space-y-1">
          <span className="font-semibold mr-2">{post.author.username}</span>
          <span className="text-foreground/90">{post.caption}</span>
        </div>
        
        {post.tags && post.tags.length > 0 && (<div className="mt-2 flex flex-wrap gap-1">
            {post.tags.map(tag => (<span key={tag} className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">#{tag}</span>))}
          </div>)}

        <Link href={`/post/${post.id}`} className="text-sm text-muted-foreground mt-2 block hover:underline">
          View all {post.commentsCount} comments
        </Link>
        
        <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wide">
          {formatDistanceToNow(new Date(post.createdAt))} ago
        </div>
      </div>
    </div>);
}