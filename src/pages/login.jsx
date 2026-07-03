import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { useLogin } from "@/lib/api-client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [_, setLocation] = useLocation();
    const { login: setAuth, user } = useAuth();
    const loginMutation = useLogin();
    if (user) {
        setLocation("/feed");
        return null;
    }
    const handleSubmit = (e) => {
        e.preventDefault();
        loginMutation.mutate({ data: { email, password } }, {
            onSuccess: (data) => {
                setAuth(data.token, data.user);
                setLocation("/feed");
            },
            onError: (err) => {
                toast.error("Login failed. Please check your credentials.");
            }
        });
    };
    return (<div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-primary/10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl brand-gradient flex items-center justify-center text-white font-bold text-4xl mb-4 shadow-sm">
            L
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-foreground">Welcome back</CardTitle>
          <CardDescription className="text-lg">Sign in to your Lumio account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hello@example.com" className="rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary transition-all"/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary transition-all"/>
            </div>
            <Button type="submit" className="w-full rounded-xl py-6 text-lg font-bold brand-gradient text-white border-0 hover:opacity-90 transition-opacity" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-8 text-center text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary font-bold hover:underline">
              Create one
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>);
}
