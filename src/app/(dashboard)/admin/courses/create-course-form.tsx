"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createCourse, type CreateCourseState } from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const initialState: CreateCourseState = { error: null };

/**
 * Step 1 of New course: the name. The course starts as a draft (hidden from
 * students); once it is made, the course opens on its lecture list with the
 * first lecture's form already open (step 2), and Publish is on that page
 * (step 3).
 */
export function CreateCourseForm() {
  const [state, formAction, pending] = useActionState(createCourse, initialState);
  const router = useRouter();

  useEffect(() => {
    if (!pending && !state.error && state.id) router.push(`/admin/courses/${state.id}?new=1`);
  }, [pending, state.error, state.id, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="title">Course name</Label>
        <Input id="title" name="title" type="text" required maxLength={200} autoFocus placeholder="Clinical Psychiatry Foundations" />
      </div>

      <div>
        <Button type="submit" disabled={pending || Boolean(state.id)}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {pending ? "Making the course…" : "Make the course"}
        </Button>
      </div>

      {state.error && (
        <Alert variant="destructive" role="alert">
          <AlertTitle>The course was not made</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
