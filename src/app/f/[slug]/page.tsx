import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { createAdminClient } from "@/lib/supabase/server";
import { loadFormBySlug } from "@/lib/forms/load";
import { PublicForm } from "./public-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const form = await loadFormBySlug(createAdminClient(), slug);
  return { title: form?.title ?? "Form", robots: { index: false, follow: false } };
}

/**
 * /f/[slug]: a public link form. Only the title, description and questions
 * reach the browser; answers are saved by the server action.
 */
export default async function PublicFormPage({ params }: Props) {
  const { slug } = await params;
  const form = await loadFormBySlug(createAdminClient(), slug);
  if (!form) notFound();

  return (
    // The public pages have no app shell, so the look is named here (globals.css, Blocks).
    <div data-look="blocks" className="flex min-h-dvh flex-col bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-12">
        <p className="type-small font-bold text-muted-foreground">{BRAND.name}</p>
        <h1 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-4xl">{form.title}</h1>
        {form.description ? <p className="mt-3 type-body whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">{form.description}</p> : null}
        <div className="mt-8 flex-1">
          {form.isActive ? (
            <PublicForm slug={form.slug} fields={form.fields} />
          ) : (
            <div role="status" className="py-8 text-center">
              <p className="text-2xl font-bold">This form is closed.</p>
              <p className="mt-2 text-muted-foreground">It is not taking answers any more. Thank you for your interest.</p>
            </div>
          )}
        </div>
        <p className="mt-10 text-caption text-muted-foreground">
          Your answers go only to the {BRAND.shortName} team. See our{" "}
          <Link href="/policies/privacy" className="text-link underline underline-offset-4">privacy policy</Link>.
        </p>
      </main>
    </div>
  );
}
