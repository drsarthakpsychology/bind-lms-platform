/** The box on /verify. `typed`: what was sent and could not be a certificate number (undefined at first). */
export function VerifyForm({ typed }: { typed?: string }) {
  const wrong = typed === undefined ? null : typed.trim() ? "This is not a full certificate number. Look at the certificate and type all of it." : "Type the number first.";
  return (
    <form action="/verify" method="get" className="f-form">
      <div>
        <label htmlFor="number">Certificate number</label>
        <input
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
        />
        <p id="number-help" className="f-help">You can also paste the whole link.</p>
      </div>
      {wrong ? <p id="number-wrong" role="alert" className="f-fault">{wrong}</p> : null}
      <button type="submit" className="btn btn-blue">Check</button>
    </form>
  );
}
