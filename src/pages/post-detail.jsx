import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useGetPost, getGetPostQueryKey, useGetComments, getGetCommentsQueryKey, useAddComment, useLikePost, useUnlikePost, useDeletePost, resolveMediaUrl } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Heart, MessageCircle, MoreHorizontal, Send, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
export default function PostDetail() {
    const params = useParams();
    const id = Number(params.id);
    const { user: currentUser } = useAuth();
    const queryClient = useQueryClient();
    const [commentText, setCommentText] = useState("");
    const [isAnimatingLike, setIsAnimatingLike] = useState(false);
    const { data: post, isLoading: postLoading } = useGetPost(id, {
        query: { queryKey: getGetPostQueryKey(id), enabled: !!id }
    });
    const { data: comments, isLoading: commentsLoading } = useGetComments(id, {
        query: { queryKey: getGetCommentsQueryKey(id), enabled: !!id }
    });
    const addComment = useAddComment();
    const likeMutation = useLikePost();
    const unlikeMutation = useUnlikePost();
    const deleteMutation = useDeletePost();
    const handleLikeToggle = () => {
        if (!post)
            return;
        if (post.isLiked) {
            queryClient.setQueryData(getGetPostQueryKey(id), { ...post, isLiked: false, likesCount: Math.max(0, post.likesCount - 1) });
            unlikeMutation.mutate({ postId: post.id }, {
                onSuccess: (result) => {
                    queryClient.setQueryData(getGetPostQueryKey(id), { ...post, isLiked: result.isLiked, likesCount: result.likesCount });
                },
                onError: () => {
                    queryClient.setQueryData(getGetPostQueryKey(id), post);
                    toast.error("Couldn't unlike post. Please try again.");
                }
            });
        }
        else {
            setIsAnimatingLike(true);
            setTimeout(() => setIsAnimatingLike(false), 500);
            queryClient.setQueryData(getGetPostQueryKey(id), { ...post, isLiked: true, likesCount: post.likesCount + 1 });
            likeMutation.mutate({ postId: post.id }, {
                onSuccess: (result) => {
                    queryClient.setQueryData(getGetPostQueryKey(id), { ...post, isLiked: result.isLiked, likesCount: result.likesCount });
                },
                onError: () => {
                    queryClient.setQueryData(getGetPostQueryKey(id), post);
                    toast.error("Couldn't like post. Please try again.");
                }
            });
        }
    };
    const handleAddComment = (e) => {
        e.preventDefault();
        if (!commentText.trim())
            return;
        addComment.mutate({ postId: id, data: { text: commentText } }, {
            onSuccess: () => {
                setCommentText("");
                queryClient.invalidateQueries({ queryKey: getGetCommentsQueryKey(id) });
                queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(id) });
            }
        });
    };
    const handleDeletePost = () => {
        if (confirm("Are you sure you want to delete this post?")) {
            deleteMutation.mutate({ id }, {
                onSuccess: () => {
                    toast.success("Post deleted");
                    window.history.back(); // Or redirect to profile
                }
            });
        }
    };
    if (postLoading) {
        return (<div className="max-w-6xl mx-auto bg-card border border-border rounded-3xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        <Skeleton className="w-full md:w-[60%] bg-secondary h-[400px] md:h-auto"/>
        <div className="w-full md:w-[40%] flex flex-col p-6">
          <Skeleton className="h-12 w-full mb-4"/>
          <Skeleton className="h-full w-full flex-1"/>
        </div>
      </div>);
    }
    if (!post)
        return <div className="text-center py-20">Post not found</div>;
    const isOwnPost = currentUser?.username === post.author.username;
    return (<div className="max-w-5xl mx-auto bg-card border border-border md:rounded-3xl overflow-hidden flex flex-col md:flex-row h-[calc(100vh-140px)] md:h-[700px] shadow-lg">
      {/* Image */}
      <div className="w-full md:w-[55%] lg:w-[60%] bg-black relative flex items-center justify-center border-r border-border" onDoubleClick={handleLikeToggle}>
        {/\.(mp4|webm|mov)$/i.test(post.imageUrl) ? (<video src={resolveMediaUrl(post.imageUrl)} className="max-h-full max-w-full object-contain" controls/>) : (<img src={resolveMediaUrl(post.imageUrl)} alt={post.caption || "Post"} className="max-h-full max-w-full object-contain"/>)}
        {isAnimatingLike && (<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart className="w-32 h-32 text-white fill-white animate-heart-pulse drop-shadow-2xl"/>
          </div>)}
      </div>

      {/* Sidebar */}
      <div className="w-full md:w-[45%] lg:w-[40%] flex flex-col h-[400px] md:h-full bg-card">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <Link href={`/profile/${post.author.username}`} className="flex items-center gap-3">
            <Avatar className="w-10 h-10 border border-border">
              <AvatarImage src={resolveMediaUrl(post.author.avatarUrl)}/>
              <AvatarFallback>{post.author.username.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-bold text-sm hover:underline">{post.author.username}</div>
              {post.location && <div className="text-xs text-muted-foreground">{post.location}</div>}
            </div>
          </Link>

          {isOwnPost && (<DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <MoreHorizontal className="w-5 h-5"/>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-2xl">
                <DropdownMenuItem onClick={handleDeletePost} className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer p-3">
                  <Trash2 className="w-4 h-4 mr-2"/> Delete Post
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>)}
        </div>

        {/* Comments Scroll Area */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            {/* Caption (rendered as first comment) */}
            {post.caption && (<div className="flex gap-3">
                <Link href={`/profile/${post.author.username}`}>
                  <Avatar className="w-8 h-8 border border-border">
                    <AvatarImage src={resolveMediaUrl(post.author.avatarUrl)}/>
                    <AvatarFallback>{post.author.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Link>
                <div className="flex-1 text-sm">
                  <Link href={`/profile/${post.author.username}`} className="font-bold mr-2 hover:underline">
                    {post.author.username}
                  </Link>
                  <span className="whitespace-pre-wrap">{post.caption}</span>
                  {post.tags && post.tags.length > 0 && (<div className="mt-2 flex flex-wrap gap-1">
                      {post.tags.map(tag => (<span key={tag} className="text-primary hover:underline cursor-pointer">#{tag}</span>))}
                    </div>)}
                  <div className="text-xs text-muted-foreground mt-2">
                    {formatDistanceToNow(new Date(post.createdAt))} ago
                  </div>
                </div>
              </div>)}

            {/* Comments List */}
            {commentsLoading ? (<div className="space-y-4">
                {[1, 2, 3].map(i => (<div key={i} className="flex gap-3">
                    <Skeleton className="w-8 h-8 rounded-full"/>
                    <div className="space-y-2 flex-1">
                      <Skeleton className="w-20 h-4"/>
                      <Skeleton className="w-full h-3"/>
                    </div>
                  </div>))}
              </div>) : comments?.length === 0 ? (<div className="text-center text-muted-foreground text-sm py-10">
                No comments yet. Be the first to start the conversation!
              </div>) : (comments?.map(comment => (<div key={comment.id} className="flex gap-3 group">
                  <Link href={`/profile/${comment.author.username}`}>
                    <Avatar className="w-8 h-8 border border-border">
                      <AvatarImage src={resolveMediaUrl(comment.author.avatarUrl)}/>
                      <AvatarFallback>{comment.author.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1 text-sm">
                    <Link href={`/profile/${comment.author.username}`} className="font-bold mr-2 hover:underline">
                      {comment.author.username}
                    </Link>
                    <span>{comment.text}</span>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-4">
                      <span>{formatDistanceToNow(new Date(comment.createdAt))} ago</span>
                    </div>
                  </div>
                </div>)))}
          </div>
        </ScrollArea>

        {/* Actions Bar */}
        <div className="border-t border-border p-4 bg-card">
          <div className="flex items-center gap-4 mb-3">
            <button onClick={handleLikeToggle} className="transition-transform hover:scale-110 active:scale-95">
              <Heart className={cn("w-7 h-7 transition-colors", post.isLiked ? "fill-primary text-primary" : "text-foreground")}/>
            </button>
            <button className="transition-transform hover:scale-110 active:scale-95" onClick={() => document.getElementById('commentInput')?.focus()}>
              <MessageCircle className="w-7 h-7 text-foreground"/>
            </button>
          </div>
          <div className="font-bold text-sm mb-1">{post.likesCount} likes</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wide">
            {formatDistanceToNow(new Date(post.createdAt))} ago
          </div>
        </div>

        {/* Add Comment Input */}
        <form onSubmit={handleAddComment} className="border-t border-border p-4 flex items-center gap-3 bg-card">
          <Input id="commentInput" placeholder="Add a comment..." className="flex-1 border-0 focus-visible:ring-0 bg-transparent px-0 text-sm placeholder:text-muted-foreground" value={commentText} onChange={(e) => setCommentText(e.target.value)} disabled={addComment.isPending}/>
          <Button type="submit" variant="ghost" size="icon" disabled={!commentText.trim() || addComment.isPending} className={cn("rounded-full transition-colors", commentText.trim() ? "text-primary hover:text-primary hover:bg-primary/10" : "text-muted-foreground")}>
            <Send className="w-5 h-5"/>
          </Button>
        </form>
      </div>
    </div>);
}