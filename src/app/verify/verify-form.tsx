import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** The box on /verify. `typed`: what was sent and could not be a certificate number (undefined at first). */
export function VerifyForm({ typed }: { typed?: string }) {
  const wrong = typed === undefined ? null : typed.trim() ? "This is not a full certificate number. Look at the certificate and type all of it." : "Type the number first.";
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-10 sm:py-16">
      <h1 className="text-h1">Check a certificate</h1>
      <form action="/verify" method="get" className="mt-8">
        <Label htmlFor="number">Certificate number</Label>
        <Input
          id="number"
          name="number"
          required
          maxLength={500}
          defaultValue={typed}
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-invalid={wrong ? true : undefined}
          aria-describedby={wrong ? "number-wrong number-help" : "number-help"}
          className="mt-2 h-12"
        />
        {wrong ? (
          <p id="number-wrong" role="alert" className="mt-2 text-small font-semibold text-status-alert-fg">
            {wrong}
          </p>
        ) : null}
        <p id="number-help" className="mt-2 text-small text-muted-foreground">
          You can also paste the whole link.
        </p>
        <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto">
          Check
        </Button>
      </form>
    </div>
  );
}
