/**
 * The table of links the post link reader is tested with. Plain data, no
 * imports: the website's test (post-link.test.ts) and the app's test
 * (apps/mobile/__tests__/r12-task-post-link.test.ts) both run every row.
 *
 * To add a format: add a row here first, watch it fail, then change
 * post-link.ts (docs/course/LINK_CHECKING.md).
 *
 * `verdict` is what the reader must say. `message` names the sentence in
 * LINK_MESSAGES for a refusal. `before` marks a real, valid link the old rule
 * refused (it must stay accepted for good).
 */

export const CASE_ID = "7273727372737273727";
const ID = CASE_ID;
const WWW = "https://www.linkedin.com";
const POST = `${WWW}/posts/asha-rao_x-activity-${ID}-AbCd`;
const FEED = `${WWW}/feed/update/urn:li:activity:${ID}`;

export type LinkCase = {
  label: string;
  raw: unknown;
  verdict: "post" | "not_post" | "not_linkedin" | "cannot_tell" | "invalid";
  url?: string;
  key?: string;
  handle?: string | null;
  /** A key of LINK_MESSAGES. */
  message?: string;
  why?: string;
  /** True: a valid link the rule of 13 Dec 2026 refused. */
  before?: boolean;
};

const post = (label: string, raw: string, rest: Partial<LinkCase> = {}): LinkCase => ({ label, raw, verdict: "post", key: `li:${ID}`, ...rest });
const follow = (label: string, raw: string, rest: Partial<LinkCase> = {}): LinkCase => ({ label, raw, verdict: "cannot_tell", ...rest });
const notPost = (label: string, raw: string, rest: Partial<LinkCase> = {}): LinkCase => ({ label, raw, verdict: "not_post", message: "notPost", ...rest });

export const LINKEDIN_CASES: LinkCase[] = [
  // ------------------------------------------------ the share link: /posts/...
  post("posts link", `${WWW}/posts/asha-rao_psychology-learning-activity-${ID}-AbCd`, { url: `${WWW}/posts/asha-rao_psychology-learning-activity-${ID}-AbCd`, handle: "asha-rao" }),
  post("posts link with Android share tracking", `${POST}?utm_source=share&utm_medium=member_android&rcm=ACoAAB`, { url: POST, handle: "asha-rao" }),
  post("posts link with iPhone share tracking", `${POST}?utm_source=share&utm_medium=member_ios&rcm=ACoAAB_x-1`, { url: POST }),
  post("posts link with desktop share tracking", `${POST}?utm_source=share&utm_medium=member_desktop&rcm=ACoAAB`, { url: POST }),
  post("posts link with older tracking (trk, lipi)", `${POST}?trk=public_profile_like_view&lipi=urn%3Ali%3Apage%3Ad_flagship3_profile%3Babc`, { url: POST }),
  post("posts link with originalSubdomain", `${POST}?originalSubdomain=in`, { url: POST }),
  post("ugcPost slug", `${WWW}/posts/asha-rao_x-ugcPost-${ID}-Zz`, { handle: "asha-rao" }),
  post("ugcpost slug in lower case", `${WWW}/posts/asha-rao_x-ugcpost-${ID}-Zz`),
  post("share slug", `${WWW}/posts/asha-rao_x-share-${ID}-Zz`),
  post("posts link with no code after the id", `${WWW}/posts/asha-rao_x-activity-${ID}`),
  post("a post with no words (name_activity-id)", `${WWW}/posts/asha-rao_activity-${ID}-AbCd`, { url: `${WWW}/posts/asha-rao_activity-${ID}-AbCd`, handle: "asha-rao", before: true }),
  post("a post with no words, with tracking", `${WWW}/posts/asha-rao_activity-${ID}-AbCd?utm_source=share&utm_medium=member_android`, { handle: "asha-rao", before: true }),
  post("a post with no name part (activity-id)", `${WWW}/posts/activity-${ID}-AbCd`, { handle: null, before: true }),
  post("a company's post", `${WWW}/posts/vibha-school-of-psychology_clinical-training-activity-${ID}-Qw_e`, { handle: "vibha-school-of-psychology" }),
  post("a video post", `${WWW}/posts/asha-rao_video-on-memory-activity-${ID}-x-Yz`, { handle: "asha-rao" }),
  post("a document post", `${WWW}/posts/asha-rao_my-notes-pdf-ugcPost-${ID}-a1B2`),
  post("a code that ends in a dash", `${WWW}/posts/asha-rao_x-activity-${ID}-AbC-`),
  post("a code that ends in an underscore", `${WWW}/posts/asha-rao_x-activity-${ID}-AbC_`, { url: `${WWW}/posts/asha-rao_x-activity-${ID}-AbC_` }),
  post("a name with numbers", `${WWW}/posts/asha-rao-1a2b3c45_x-activity-${ID}-AbCd`, { handle: "asha-rao-1a2b3c45" }),
  post("a name in another script, encoded", `${WWW}/posts/%E0%A4%86%E0%A4%B6%E0%A4%BE_x-activity-${ID}-AbCd`, { handle: "आशा" }),
  post("a name in another script, as typed", `${WWW}/posts/आशा_x-activity-${ID}-AbCd`, { handle: "आशा" }),
  post("http upgraded", `http://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("upper case host", `https://WWW.LinkedIn.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("upper case section", `${WWW}/Posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("phone host m.", `https://m.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("phone host mobile.", `https://mobile.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("old phone host touch.www.", `https://touch.www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("country host in.", `https://in.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("country host uk.", `https://uk.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("bare host", `https://linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("host with a closing dot", `https://www.linkedin.com./posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("the usual port written out", `https://www.linkedin.com:443/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("trailing slash", `${POST}/`, { url: POST }),
  post("trailing slash and tracking", `${POST}/?utm_source=share`, { url: POST }),
  post("fragment dropped", `${POST}#comments`, { url: POST }),
  post("something after the post part", `${POST}/detail/`, { url: POST, before: true }),

  // ------------------------------------------- the address bar: /feed/update/...
  post("feed update activity", `${FEED}/`, { url: FEED, handle: null }),
  post("feed update encoded colons", `${WWW}/feed/update/urn%3Ali%3Aactivity%3A${ID}`, { url: FEED }),
  post("feed update encoded twice", `${WWW}/feed/update/urn%253Ali%253Aactivity%253A${ID}`, { url: FEED, before: true }),
  post("feed update share", `${WWW}/feed/update/urn:li:share:${ID}`, { url: `${WWW}/feed/update/urn:li:share:${ID}` }),
  post("feed update ugcPost", `${WWW}/feed/update/urn:li:ugcPost:${ID}?updateEntityUrn=x`, { url: `${WWW}/feed/update/urn:li:ugcPost:${ID}` }),
  post("feed update ugcpost in lower case", `https://in.linkedin.com/feed/update/urn:li:ugcpost:${ID}`, { url: `${WWW}/feed/update/urn:li:ugcPost:${ID}` }),
  post("feed update all in capitals", `HTTPS://WWW.LINKEDIN.COM/FEED/UPDATE/URN:LI:ACTIVITY:${ID}/`, { url: FEED, before: true }),
  post("feed update with tracking", `${FEED}/?utm_source=share&utm_medium=member_desktop&rcm=ACoAAB`, { url: FEED }),
  post("a comment link (commentUrn)", `${FEED}?commentUrn=urn%3Ali%3Acomment%3A%28activity%3A${ID}%2C7273727372737273999%29&dashCommentUrn=urn%3Ali%3Afsd_comment%3A%287273727372737273999%2Curn%3Ali%3Aactivity%3A${ID}%29`, { url: FEED }),
  post("a reply link (replyUrn)", `${FEED}?commentUrn=urn%3Ali%3Acomment%3A%28ugcPost%3A7273727372737273111%2C7273727372737273999%29&replyUrn=urn%3Ali%3Acomment%3A%28ugcPost%3A7273727372737273111%2C7273727372737273888%29`, { url: FEED }),
  post("a company admin's view (actorCompanyId)", `${FEED}/?actorCompanyId=12345678`, { url: FEED }),
  post("the old short form (activity:id)", `${WWW}/feed/update/activity:${ID}`, { url: FEED, before: true }),
  post("an email link (/comm)", `${WWW}/comm/feed/update/urn:li:activity:${ID}?midToken=AQH&midSig=1x&trk=eml-email_notification&trkEmail=eml-x&eid=abc`, { url: FEED, before: true }),
  post("embed", `${WWW}/embed/feed/update/urn:li:share:${ID}`, { url: `${WWW}/feed/update/urn:li:share:${ID}` }),
  post("embed with options", `${WWW}/embed/feed/update/urn:li:ugcPost:${ID}?compact=1&collapsed=1`, { url: `${WWW}/feed/update/urn:li:ugcPost:${ID}` }),
  post("a notification link (highlightedUpdateUrns)", `${WWW}/feed/?highlightedUpdateUrns=urn%3Ali%3Aactivity%3A${ID}`, { url: FEED, why: "query_urn", before: true }),
  post("a notification link (highlightedUpdateUrn)", `${WWW}/feed/?highlightedUpdateUrn=urn:li:activity:${ID}&highlightedUpdateType=SHARED_BY_YOUR_NETWORK`, { url: FEED, before: true }),
  post("a live video post", `${WWW}/video/live/urn:li:ugcPost:${ID}/`, { url: `${WWW}/feed/update/urn:li:ugcPost:${ID}`, before: true }),
  post("a post's own numbers page", `${WWW}/analytics/post-summary/urn:li:activity:${ID}/`, { url: FEED, before: true }),
  { label: "a post in a group", raw: `${WWW}/feed/update/urn:li:groupPost:1234567-${ID}`, verdict: "post", url: `${WWW}/feed/update/urn:li:groupPost:1234567-${ID}`, key: `li:group:1234567-${ID}`, before: true },
  { label: "an article shown as a feed post", raw: `${WWW}/feed/update/urn:li:linkedInArticle:${ID}`, verdict: "post", url: `${WWW}/feed/update/urn:li:linkedInArticle:${ID}`, key: `li:article:${ID}`, before: true },

  // -------------------------------------------------------------- articles
  { label: "article", raw: `${WWW}/pulse/what-i-learned-asha-rao`, verdict: "post", url: `${WWW}/pulse/what-i-learned-asha-rao`, key: "li:pulse:what-i-learned-asha-rao", handle: null },
  { label: "article with tracking", raw: `${WWW}/pulse/what-i-learned-asha-rao-x1yzc/?trackingId=abc%3D%3D`, verdict: "post", url: `${WWW}/pulse/what-i-learned-asha-rao-x1yzc` },
  { label: "article with a dot in its name", raw: `${WWW}/pulse/what-dr.-rao-taught-me-asha-rao`, verdict: "post", key: "li:pulse:what-dr.-rao-taught-me-asha-rao", before: true },
  { label: "article on a country host", raw: "https://in.linkedin.com/pulse/what-i-learned-asha-rao?trk=public_post", verdict: "post", url: `${WWW}/pulse/what-i-learned-asha-rao` },

  // ------------------------------------------ links only the server can follow
  follow("short link", "https://lnkd.in/dAbC123", { url: "https://lnkd.in/dAbC123", key: "li:short:dAbC123", why: "short", before: true }),
  follow("short link no scheme", "lnkd.in/dAbC123", { url: "https://lnkd.in/dAbC123", why: "short", before: true }),
  follow("short link with a dash and tracking", "https://lnkd.in/g-Ab_3x?trk=x", { url: "https://lnkd.in/g-Ab_3x", why: "short", before: true }),
  follow("short link over http with www", "http://www.lnkd.in/dAbC123/", { url: "https://lnkd.in/dAbC123", before: true }),
  follow("the new short link (/p/)", "https://lnkd.in/p/dBrtgGEq", { url: "https://lnkd.in/p/dBrtgGEq", key: "li:short:p/dBrtgGEq", why: "short" }),
  follow("the new short link, no scheme, tracking", "lnkd.in/p/dBrtgGEq/?utm_source=share", { url: "https://lnkd.in/p/dBrtgGEq", why: "short" }),
  follow("the new short link with words", "Check out my post https://lnkd.in/p/dBrtgGEq", { url: "https://lnkd.in/p/dBrtgGEq", why: "short" }),
  follow("LinkedIn's own short link (slink)", `${WWW}/slink?code=dAbC123`, { url: `${WWW}/slink?code=dAbC123`, key: "li:short:dAbC123", why: "short" }),
  follow("posts with no id", `${WWW}/posts/asha-rao_my-post`, { why: "no_post_id" }),
  follow("posts with a short number", `${WWW}/posts/asha-rao_x-activity-123-AbCd`, { why: "no_post_id" }),
  follow("feed update junk", `${WWW}/feed/update/hello`, { why: "no_post_id" }),
  follow("a LinkedIn address nobody has seen yet", `${WWW}/shorts/abc123?utm_source=share&v=2`, { url: `${WWW}/shorts/abc123?v=2`, why: "unknown_path" }),
  follow("an old article address", `${WWW}/today/post/article/20140612-what-i-learned`, { why: "unknown_path" }),

  // -------------------------------------------------- LinkedIn, but not a post
  notPost("profile", `${WWW}/in/asha-rao/`),
  notPost("profile with tracking", `${WWW}/in/asha-rao?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app`),
  notPost("recent activity", `${WWW}/in/asha-rao/recent-activity/all/`),
  notPost("company", `${WWW}/company/vibha/`),
  notPost("a company's list of posts", `${WWW}/company/vibha/posts/?feedView=all`),
  notPost("school", `${WWW}/school/some-college/`),
  notPost("jobs", `${WWW}/jobs/view/123`),
  notPost("learning", `${WWW}/learning/course`),
  notPost("messaging", `${WWW}/messaging/thread/1`),
  notPost("search", `${WWW}/search/results/all/?keywords=x`),
  notPost("a hashtag page", `${WWW}/feed/hashtag/psychology/`, { why: "home" }),
  notPost("bare feed", `${WWW}/feed/`, { why: "home" }),
  notPost("home", `${WWW}/`, { why: "home" }),
  notPost("home, typed as a bare name", "linkedin.com"),
  notPost("an event", `${WWW}/events/7273727372737273727/`),
  notPost("a newsletter", `${WWW}/newsletters/mind-notes-7000000000000000000/`),
  notPost("a group", `${WWW}/groups/1234567/`),
  notPost("the share window", `${WWW}/sharing/share-offsite/?url=https%3A%2F%2Fexample.org%2Fa`),
  notPost("the list of article topics", `${WWW}/pulse/topics/home/`),
  notPost("a sign-in page", `${WWW}/login`, { why: "wall" }),
  notPost("a sign-in page that leads to the feed", `${WWW}/uas/login?session_redirect=https%3A%2F%2Fin.linkedin.com%2Ffeed%2F`, { why: "wall" }),
  notPost("a sign-in page that leads to a profile", `${WWW}/authwall?trk=bf&sessionRedirect=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fasha-rao`, { why: "section" }),
  notPost("another LinkedIn site", "https://business.linkedin.com/marketing-solutions", { why: "other_linkedin_site" }),
  notPost("LinkedIn Learning's own site", "https://learning.linkedin.com/"),
  { label: "posts with nothing after it", raw: `${WWW}/posts/`, verdict: "not_post", message: "noPostId" },
  { label: "feed update with nothing after it", raw: `${WWW}/feed/update/`, verdict: "not_post", message: "noPostId" },
  { label: "new short link with no code", raw: "https://lnkd.in/p/", verdict: "not_post", message: "shortLink" },
  { label: "short link with no code", raw: "https://lnkd.in/", verdict: "not_post", message: "shortLink" },

  // ---------------------------------------- a post carried inside another link
  post("a sign-in page that leads to a post", `${WWW}/authwall?trk=gf&sessionRedirect=https%3A%2F%2Fwww.linkedin.com%2Fposts%2Fasha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("a join page that leads to a feed post", `${WWW}/signup/cold-join?session_redirect=https%3A%2F%2Fwww%2Elinkedin%2Ecom%2Ffeed%2Fupdate%2Furn%3Ali%3Aactivity%3A${ID}`, { url: FEED, before: true }),
  post("a search engine's redirect", `https://www.google.com/url?sa=t&url=https%3A%2F%2Fwww.linkedin.com%2Fposts%2Fasha-rao_x-activity-${ID}-AbCd&usg=AOv`, { url: POST, before: true }),
  post("a social site's redirect", `https://l.facebook.com/l.php?u=https%3A%2F%2Fwww.linkedin.com%2Ffeed%2Fupdate%2Furn%253Ali%253Aactivity%253A${ID}&h=AT0`, { url: FEED, before: true }),

  // --------------------------------------------------------- not LinkedIn
  { label: "look-alike suffix host", raw: `https://linkedin.com.example.co/posts/asha-rao_x-activity-${ID}-AbCd`, verdict: "not_linkedin", message: "notLinkedIn" },
  { label: "misspelt host", raw: `https://www.linkedln.com/posts/asha-rao_x-activity-${ID}-AbCd`, verdict: "not_linkedin", message: "notLinkedIn" },
  { label: "wrong top level", raw: `https://www.linkedin.co/posts/asha-rao_x-activity-${ID}-AbCd`, verdict: "not_linkedin", message: "notLinkedIn" },
  { label: "look-alike with a dash", raw: `https://www.linkedin-posts.com/posts/asha-rao_x-activity-${ID}-AbCd`, verdict: "not_linkedin", message: "notLinkedIn" },
  { label: "another site that only names LinkedIn", raw: "https://example.org/a?ref=linkedin.com", verdict: "not_linkedin", message: "notLinkedIn" },
  { label: "another site that carries a profile", raw: "https://example.org/go?to=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fasha-rao", verdict: "not_linkedin", message: "notLinkedIn" },
  { label: "another site", raw: "https://medium.com/@asha/what-i-learned-1234", verdict: "not_linkedin", message: "notLinkedIn" },

  // ------------------------------------------------------ not a usable link
  { label: "user part trick", raw: `https://linkedin.com@example.com/posts/asha-rao_x-activity-${ID}-AbCd`, verdict: "invalid", message: "unsafe" },
  { label: "port", raw: `https://www.linkedin.com:8443/posts/asha-rao_x-activity-${ID}-AbCd`, verdict: "invalid", message: "unsafe" },
  { label: "other scheme", raw: "javascript:alert(1)", verdict: "invalid", message: "notLink" },
  { label: "ftp", raw: "ftp://www.linkedin.com/posts/x", verdict: "invalid", message: "notLink" },
  { label: "empty", raw: "   ", verdict: "invalid", message: "empty" },
  { label: "not a string", raw: 42, verdict: "invalid", message: "empty" },
  { label: "plain words", raw: "I wrote a post about memory", verdict: "invalid", message: "notLink" },
  { label: "too long", raw: `${WWW}/posts/${"a".repeat(700)}`, verdict: "invalid", message: "tooLong" },
  { label: "far too long", raw: `${POST}?x=${"a".repeat(2100)}`, verdict: "invalid", message: "tooLong" },
];

/** What a student really pastes: the link with words, marks or line breaks around it. */
export const PASTED_CASES: LinkCase[] = [
  post("words around the link", `Here is my post: ${POST}. Thanks!`, { url: POST }),
  post("the phone app's share text", `Check out this post on LinkedIn\n${POST}?utm_source=share&utm_medium=member_android&rcm=ACoAAB`, { url: POST }),
  post("spaces and line breaks around it", `\n\t  ${POST}  \n`, { url: POST }),
  post("no scheme", `www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("no scheme and no www", `linkedin.com/feed/update/urn:li:activity:${ID}`, { url: FEED }),
  post("no scheme, in the middle of a sentence", `My post is at linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd please see`, { url: POST, before: true }),
  post("no scheme, country host, capital letters", `IN.LinkedIn.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("in brackets", `(${POST})`, { url: POST }),
  post("in angle brackets", `<${POST}>`, { url: POST }),
  post("in quotes", `"${POST}"`, { url: POST }),
  post("bold marks from a chat app", `*${POST}*`, { url: POST, before: true }),
  post("a full stop after a code that ends in a dash", `${WWW}/posts/asha-rao_x-activity-${ID}-AbC-.`, { url: `${WWW}/posts/asha-rao_x-activity-${ID}-AbC-` }),
  post("https typed twice", `https://${POST}`, { url: POST, before: true }),
  post("https with the colon missing", `https//www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("https with one slash", `https:/www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST, before: true }),
  post("HTTPS in capitals", `HTTPS://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: POST }),
  post("a hidden character in front (copied from a chat)", `\u200b${POST}\ufeff`, { url: POST, before: true }),
  post("a non-breaking space after it", `${POST}\u00a0`, { url: POST, before: true }),
  post("broken over two lines", `${WWW}/posts/asha-rao_x-activity-\n${ID}-AbCd`, { url: POST, before: true }),
  post("another link first, the post second", `Class link https://zoom.us/j/123 and my post ${POST}`, { url: POST, before: true }),
  post("my profile first, the post second", `${WWW}/in/asha-rao ${POST}`, { url: POST, before: true }),
  follow("a short link with words", "My post: https://lnkd.in/dAbC123", { url: "https://lnkd.in/dAbC123", before: true }),
  notPost("a profile with words", `This is me ${WWW}/in/asha-rao`),
  notPost("words that only name the site", "I posted it on linkedin.com today"),
  { label: "an email address at LinkedIn is not a link", raw: "write to asha@linkedin.com", verdict: "invalid", message: "notLink" },
  { label: "another site with words", raw: "see https://example.org/post/1", verdict: "not_linkedin", message: "notLinkedIn" },
];

export const ANY_LINK_CASES: LinkCase[] = [
  { label: "a blog post keeps its query", raw: "https://medium.com/@asha/what-i-learned-1234?source=x#top", verdict: "post", url: "https://medium.com/@asha/what-i-learned-1234?source=x", key: "medium.com/@asha/what-i-learned-1234?source=x" },
  { label: "a video link keeps ?v=", raw: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", verdict: "post", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", key: "youtube.com/watch?v=dqw4w9wgxcq" },
  { label: "a long query still meets the cap", raw: `https://example.org/a?q=${"x".repeat(590)}`, verdict: "invalid", message: "tooLong" },
  { label: "www dropped from the key only", raw: "https://www.example.org/Post/1/", verdict: "post", url: "https://www.example.org/Post/1", key: "example.org/post/1" },
  { label: "a linkedin post is a link too", raw: `${POST}`, verdict: "post", key: `linkedin.com/posts/asha-rao_x-activity-${ID}-abcd` },
  { label: "a short link is a link too", raw: "https://lnkd.in/dAbC123", verdict: "post", url: "https://lnkd.in/dAbC123" },
  { label: "http upgraded", raw: "http://example.org/a", verdict: "post", url: "https://example.org/a" },
  { label: "words around it", raw: "My write-up: https://example.org/a.", verdict: "post", url: "https://example.org/a" },
  { label: "ip address", raw: "https://192.168.1.10/post", verdict: "not_post", message: "notPublicSite" },
  { label: "ipv6", raw: "https://[::1]/post", verdict: "not_post", message: "notPublicSite" },
  { label: "localhost", raw: "http://localhost:3000/x", verdict: "invalid", message: "unsafe" },
  { label: "localhost no port", raw: "https://localhost/x", verdict: "not_post", message: "notPublicSite" },
  { label: "no dot", raw: "https://intranet/x", verdict: "not_post", message: "notPublicSite" },
  { label: "school site", raw: "https://vibhapsychology.com/courses/1", verdict: "not_post", message: "ownSite" },
  { label: "school subdomain", raw: "https://app.vibhapsychology.com/x", verdict: "not_post", message: "ownSite" },
  { label: "user part", raw: "https://user:pw@example.org/x", verdict: "invalid", message: "unsafe" },
  { label: "not a link", raw: "my post", verdict: "invalid", message: "notLink" },
];

/** Addresses the hand-written reader must take apart exactly as a browser's `URL` does. */
export const PARSE_CASES: string[] = [
  "https://x.com:443/a",
  "http://example.org:80/a",
  "https://example.org:8080/a",
  "https://@example.org/a",
  "https://user:pw@example.org/a",
  "https://example.org/a/../b/./c",
  "https://example.org/a\\b",
  "https://www.linkedin.com/posts/%E0%A4%85%E0%A4%B6%E0%A4%BE_x-activity-7273727372737273727-AbCd",
  "https://www.linkedin.com/posts/आशा_x-activity-7273727372737273727-AbCd",
  "https://EXAMPLE.org/Ab?Q=1&r=2#x",
  "https://example.org?",
  "https://example.org",
  "https://example.org/a b",
  "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273727?commentUrn=urn%3Ali%3Acomment%3A%28activity%3A1%2C2%29",
  "https://www.linkedin.com./posts/x",
  "HTTPS://WWW.LINKEDIN.COM/FEED/",
  "https://[::1]/post",
  "https://lnkd.in/g-Ab_3x?trk=x",
];
