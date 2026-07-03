// Local, hand-written replacement for the missing `@/lib/api-client`
// workspace package. It exposes the same hook names / query-key helper names
// that the rest of the app imports, backed by TanStack Query + fetch, and
// talks to the Spring Boot backend described in the project README.
import { useMutation, useQuery, } from "@tanstack/react-query";
import { apiRequest, resolveMediaUrl } from "./http";
export { resolveMediaUrl };
/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */
export function useLogin(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest("/api/auth/login", {
            method: "POST",
            data: vars.data,
        }),
        ...options?.mutation,
    });
}
export function useRegister(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest("/api/auth/register", {
            method: "POST",
            data: vars.data,
        }),
        ...options?.mutation,
    });
}
export function getGetMeQueryKey() {
    return ["/api/auth/me"];
}
export function useGetMe(options) {
    return useQuery({
        queryKey: getGetMeQueryKey(),
        queryFn: () => apiRequest("/api/auth/me"),
        ...options?.query,
    });
}
export function getGetFeedQueryKey(params) {
    return ["/api/feed", params ?? {}];
}
export function useGetFeed(params, options) {
    return useQuery({
        queryKey: getGetFeedQueryKey(params),
        queryFn: () => apiRequest("/api/feed", { params }),
        ...options?.query,
    });
}
export function getGetFeedStatsQueryKey() {
    return ["/api/feed/stats"];
}
export function useGetFeedStats(options) {
    return useQuery({
        queryKey: getGetFeedStatsQueryKey(),
        queryFn: () => apiRequest("/api/feed/stats"),
        ...options?.query,
    });
}
/* ------------------------------------------------------------------ */
/* Stories                                                             */
/* ------------------------------------------------------------------ */
export function getGetStoriesQueryKey() {
    return ["/api/stories"];
}
export function useGetStories(options) {
    return useQuery({
        queryKey: getGetStoriesQueryKey(),
        queryFn: () => apiRequest("/api/stories"),
        ...options?.query,
    });
}
export function getGetPostsQueryKey(params) {
    return ["/api/posts", params ?? {}];
}
export function useGetPosts(params, options) {
    return useQuery({
        queryKey: getGetPostsQueryKey(params),
        queryFn: () => apiRequest("/api/posts", { params }),
        ...options?.query,
    });
}
export function getGetPostQueryKey(id) {
    return ["/api/posts", id];
}
export function useGetPost(id, options) {
    return useQuery({
        queryKey: getGetPostQueryKey(id),
        queryFn: () => apiRequest(`/api/posts/${id}`),
        ...options?.query,
    });
}
export function useCreatePost(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest("/api/posts", { method: "POST", data: vars.data }),
        ...options?.mutation,
    });
}
export function useDeletePost(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/posts/${vars.id}`, { method: "DELETE" }),
        ...options?.mutation,
    });
}
export function useLikePost(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/posts/${vars.postId}/like`, {
            method: "POST",
        }),
        ...options?.mutation,
    });
}
export function useUnlikePost(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/posts/${vars.postId}/like`, {
            method: "DELETE",
        }),
        ...options?.mutation,
    });
}
/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */
export function getGetCommentsQueryKey(postId) {
    return ["/api/posts", postId, "comments"];
}
export function useGetComments(postId, options) {
    return useQuery({
        queryKey: getGetCommentsQueryKey(postId),
        queryFn: () => apiRequest(`/api/posts/${postId}/comments`),
        ...options?.query,
    });
}
export function useAddComment(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/posts/${vars.postId}/comments`, {
            method: "POST",
            data: vars.data,
        }),
        ...options?.mutation,
    });
}
/* ------------------------------------------------------------------ */
/* Users / profiles                                                    */
/* ------------------------------------------------------------------ */
export function getGetUserByUsernameQueryKey(username) {
    return ["/api/users", username];
}
export function useGetUserByUsername(username, options) {
    return useQuery({
        queryKey: getGetUserByUsernameQueryKey(username),
        queryFn: () => apiRequest(`/api/users/${username}`),
        ...options?.query,
    });
}
export function getListPostsByUserQueryKey(username) {
    return ["/api/users", username, "posts"];
}
export function useListPostsByUser(username, options) {
    return useQuery({
        queryKey: getListPostsByUserQueryKey(username),
        queryFn: () => apiRequest(`/api/users/${username}/posts`),
        ...options?.query,
    });
}
export function getSearchUsersQueryKey(params) {
    return ["/api/users", params ?? {}];
}
export function useSearchUsers(params, options) {
    return useQuery({
        queryKey: getSearchUsersQueryKey(params),
        queryFn: () => apiRequest("/api/users", { params }),
        ...options?.query,
    });
}
export function useUpdateProfile(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest("/api/users/me/update", {
            method: "PATCH",
            data: vars.data,
        }),
        ...options?.mutation,
    });
}
/* ------------------------------------------------------------------ */
/* Follows                                                             */
/* ------------------------------------------------------------------ */
export function useFollowUser(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/follows/${vars.username}`, {
            method: "POST",
        }),
        ...options?.mutation,
    });
}
export function useUnfollowUser(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/follows/${vars.username}`, {
            method: "DELETE",
        }),
        ...options?.mutation,
    });
}
export function getGetTrendingPostsQueryKey(params) {
    return ["/api/explore/trending", params ?? {}];
}
export function useGetTrendingPosts(params, options) {
    return useQuery({
        queryKey: getGetTrendingPostsQueryKey(params),
        queryFn: () => apiRequest("/api/explore/trending", { params }),
        ...options?.query,
    });
}
export function getGetSuggestedUsersQueryKey(params) {
    return ["/api/explore/suggested-users", params ?? {}];
}
export function useGetSuggestedUsers(params, options) {
    return useQuery({
        queryKey: getGetSuggestedUsersQueryKey(params),
        queryFn: () => apiRequest("/api/explore/suggested-users", { params }),
        ...options?.query,
    });
}
export function useUploadFile(options) {
    return useMutation({
        mutationFn: async (vars) => {
            const formData = new FormData();
            formData.append("file", vars.file);
            const authHeader = localStorage.getItem("Authorization");
            const headers = {};
            if (authHeader)
                headers["Authorization"] = authHeader;
            const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ||
                "http://localhost:8080";
            const res = await fetch(`${API_BASE_URL}/api/uploads`, {
                method: "POST",
                headers,
                body: formData,
            });
            if (!res.ok) {
                let message = res.statusText || "Upload failed";
                try {
                    const body = await res.json();
                    message = body?.message || message;
                }
                catch {
                    // ignore
                }
                throw new Error(message);
            }
            return (await res.json());
        },
        ...options?.mutation,
    });
}
/* ------------------------------------------------------------------ */
/* Stories (create)                                                     */
/* ------------------------------------------------------------------ */
export function useCreateStory(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest("/api/stories", { method: "POST", data: vars.data }),
        ...options?.mutation,
    });
}

export function useDeleteStory(options) {
    return useMutation({
        mutationFn: (vars) => apiRequest(`/api/stories/${vars.storyId}`, { method: "DELETE" }),
        ...options?.mutation,
    });
}