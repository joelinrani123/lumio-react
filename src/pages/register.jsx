import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { useRegister } from "@/lib/api-client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
export default function Register() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [_, setLocation] = useLocation();
    const { login: setAuth, user } = useAuth();
    const registerMutation = useRegister();
    if (user) {
        setLocation("/feed");
        return null;
    }
    const handleSubmit = (e) => {
        e.preventDefault();
        registerMutation.mutate({ data: { username, email, fullName, password } }, {
            onSuccess: (data) => {
                setAuth(data.token, data.user);
                setLocation("/feed");
            },
            onError: () => {
                toast.error("Registration failed. Try a different username or email.");
            }
        });
    };
    return (<div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-primary/10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl brand-gradient flex items-center justify-center text-white font-bold text-4xl mb-4 shadow-sm">
            L
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-foreground">Join Lumio</CardTitle>
          <CardDescription className="text-lg">Share your moments with the world</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} placeholder="creative_soul" className="rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary"/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" className="rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary"/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hello@example.com" className="rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary"/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl bg-secondary/50 border-transparent focus:bg-background focus:border-primary"/>
            </div>
            <Button type="submit" className="w-full rounded-xl py-6 mt-4 text-lg font-bold brand-gradient text-white border-0 hover:opacity-90" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-8 text-center text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-bold hover:underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>);
}
