import React from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Layout } from "@/components/layout";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Feed from "@/pages/feed";
import Explore from "@/pages/explore";
import Profile from "@/pages/profile";
import PostDetail from "@/pages/post-detail";
import CreatePost from "@/pages/create";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";
function IndexRedirect() {
    const { user, isLoading } = useAuth();
    const [_, setLocation] = useLocation();
    React.useEffect(() => {
        if (!isLoading) {
            if (user)
                setLocation("/feed");
            else
                setLocation("/login");
        }
    }, [user, isLoading, setLocation]);
    return <div className="min-h-screen flex items-center justify-center brand-gradient-text text-2xl font-bold">LUMIO</div>;
}
function ProtectedRoute({ component: Component }) {
    const { user, isLoading } = useAuth();
    const [_, setLocation] = useLocation();
    React.useEffect(() => {
        if (!isLoading && !user) {
            setLocation("/login");
        }
    }, [user, isLoading, setLocation]);
    if (isLoading)
        return <div className="min-h-screen flex items-center justify-center brand-gradient-text text-2xl font-bold">LUMIO</div>;
    if (!user)
        return null;
    return <Component />;
}
function Router() {
    return (<Layout>
      <Switch>
        <Route path="/" component={IndexRedirect}/>
        <Route path="/login" component={Login}/>
        <Route path="/register" component={Register}/>
        
        <Route path="/feed"><ProtectedRoute component={Feed}/></Route>
        <Route path="/explore"><ProtectedRoute component={Explore}/></Route>
        <Route path="/profile/:username"><ProtectedRoute component={Profile}/></Route>
        <Route path="/post/:id"><ProtectedRoute component={PostDetail}/></Route>
        <Route path="/create"><ProtectedRoute component={CreatePost}/></Route>
        <Route path="/settings"><ProtectedRoute component={Settings}/></Route>
        
        <Route component={NotFound}/>
      </Switch>
    </Layout>);
}
function App() {
    return (<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } } })}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>);
}
export default App;
