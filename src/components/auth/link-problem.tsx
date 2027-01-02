/** What a broken password link shows: the reason in one line, then the way to a new one by email, without asking anybody. */
export function LinkProblem({ reason }: { reason: string }) {
  return (
    <>
      <p role="alert" className="f-big">{reason}</p>
      <a className="btn btn-blue f-go" href="/forgot-password">Get a new link</a>
      <ul className="f-ways">
        <li><a href="/login">Log in</a></li>
      </ul>
    </>
  );
}
