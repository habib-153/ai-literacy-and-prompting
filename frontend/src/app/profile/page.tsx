"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  Loader2,
  LogOut,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { ApiError } from "@/lib/api";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  avatarUrl: z.string().url("Must be a valid URL").or(z.literal("")),
  shippingAddress: z.string().max(300),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, updateProfile, logout } = useAuth();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      avatarUrl: "",
      shippingAddress: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        avatarUrl: user.avatarUrl ?? "",
        shippingAddress: user.shippingAddress ?? "",
      });
    }
  }, [user, reset]);

  async function onSubmit(values: ProfileFormValues) {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateProfile({
        name: values.name,
        avatarUrl: values.avatarUrl || null,
        shippingAddress: values.shippingAddress || null,
      });
      setStatusMsg("Profile updated successfully.");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : "Failed to update profile."
      );
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-12">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardHeader>
            <CardTitle>Sign in required</CardTitle>
            <CardDescription>
              You need an active account session to view and edit your profile.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center gap-3">
            <Link href="/login">
              <Button>Sign In</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline">Create Account</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
            Account Profile
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Manage your personal details and default shipping address.
          </p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
                <UserIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>{user.name}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {user.email}
                </CardDescription>
              </div>
            </div>
            <Badge
              variant={
                user.role === "SELLER" || user.role === "ADMIN"
                  ? "success"
                  : "secondary"
              }
            >
              <Shield className="mr-1 h-3 w-3" aria-hidden="true" />
              {user.role}
            </Badge>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <CardContent className="space-y-4">
            {statusMsg && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-md border border-[var(--accent-forest)] bg-[var(--accent-forest-soft)] px-3 py-2 text-sm text-[var(--accent-forest)]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {statusMsg}
              </div>
            )}
            {errorMsg && (
              <div
                role="alert"
                className="rounded-md border border-[var(--accent-danger)] bg-[var(--accent-danger-soft)] px-3 py-2 text-sm text-[var(--accent-danger)]"
              >
                {errorMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-[var(--accent-danger)]">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="avatarUrl">Avatar Image URL (Optional)</Label>
              <Input
                id="avatarUrl"
                placeholder="https://..."
                aria-invalid={Boolean(errors.avatarUrl)}
                {...register("avatarUrl")}
              />
              {errors.avatarUrl && (
                <p className="text-xs text-[var(--accent-danger)]">
                  {errors.avatarUrl.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="shippingAddress">Default Shipping Address</Label>
              <Input
                id="shippingAddress"
                placeholder="42 University Ave, Apt 3B"
                aria-invalid={Boolean(errors.shippingAddress)}
                {...register("shippingAddress")}
              />
              {errors.shippingAddress && (
                <p className="text-xs text-[var(--accent-danger)]">
                  {errors.shippingAddress.message}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Save Changes
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
