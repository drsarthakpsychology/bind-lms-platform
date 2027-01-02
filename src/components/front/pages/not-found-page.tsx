import { Frame, type V } from "../frame";
import { Head, Part } from "../parts";

/** An address that is no page. "Go home" leads each person to the own start. */
export function NotFoundPage({ v }: V) {
  return (
    <Frame v={v} path="/not-found" quiet>
      <Head path="/not-found" word="VIBHA" title="Page not found" answer="This page has moved, or the link is wrong." />
      <Part title="Where now?">
        <a className="btn btn-blue f-go" href="/go/home">Go home</a>
      </Part>
    </Frame>
  );
}
