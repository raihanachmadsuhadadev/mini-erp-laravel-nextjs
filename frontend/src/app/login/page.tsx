"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api/auth";
import { errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type Form = z.infer<typeof schema>;
export default function LoginPage() {
  const router = useRouter(),
    query = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@example.com" },
  });
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      query.setQueryData(["me"], user);
      router.replace("/dashboard");
    },
  });
  return (
    <main className="grid min-h-screen place-items-center bg-[#eef2f6] p-5">
      <Card className="w-full max-w-md border-slate-200 shadow-xl">
        <CardHeader className="space-y-3">
          <div className="brand-mark">OD</div>
          <p className="text-xs font-bold tracking-[.2em] text-blue-700">
            OPSDESK
          </p>
          <CardTitle className="text-2xl">Inventory & Procurement</CardTitle>
          <p className="text-sm text-slate-500">
            Sign in to your operations control center.
          </p>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={handleSubmit((v) => mutation.mutate(v))}
          >
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" {...register("email")} />
              <p className="field-error">{errors.email?.message}</p>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register("password")} />
              <p className="field-error">{errors.password?.message}</p>
            </div>
            {mutation.isError && (
              <p role="alert" className="text-sm text-red-600">
                {errorMessage(mutation.error)}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Signing in…" : "Sign In"}
            </Button>
          </form>
          <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <strong>Local demo account</strong>
            <br />
            admin@example.com / password
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
