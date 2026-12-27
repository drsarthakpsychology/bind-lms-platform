"""
Walks through the preview the way a person does and checks the way back.

  bash scripts/agents/gate.sh run bash apps/mobile/scripts/preview-next.sh /tmp/nav/web
  python3 apps/mobile/scripts/nav-walk.py /tmp/nav/web [chains per start, 4] [only: named | walk | a word of a start]

1. NAMED chains: the ways that matter most, press by press, with the address each press must open.
2. WALKS: from every first page of both sides and every live moment it presses 3 to 6 things it finds (the same ones each
   run: the choice comes from a fixed seed), then goes Back after each and compares the address, the title and the place
   of the scroll. It also lists presses that changed nothing and pages that say they are not here.
Back is the arrow of the page, and in every third step the Back of the browser, which stands for the phone's own.
"""
import datetime, functools, http.server, json, random, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = sys.argv[1]
EACH = int(sys.argv[2]) if len(sys.argv) > 2 else 4
ONLY = sys.argv[3] if len(sys.argv) > 3 else ""

STARTS = [
    ("admin", "", ["today", "students", "opd", "teaching", "messages"]),
    ("admin", "Today: session running", ["today", "teaching"]),
    ("admin", "Today: OPD running", ["today", "opd"]),
    ("admin", "Today: evening, all done", ["today"]),
    ("student", "", ["today", "learn", "practise", "clinic", "me"]),
    ("student", "At the OPD", ["today", "clinic"]),
    ("student", "Class is open", ["today", "clinic"]),
    ("student", "Papers to send", ["today", "clinic"]),
    ("lectures", "", ["today", "lectures", "doubts", "me"]),
]
SKIP = re.compile(r"log ?out|sign ?out|whatsapp|^call |talk to somebody|instagram|share|download|camera|photo|gallery|open settings|try it|test student|website|pdf|close the app|full screen|^play$|^back$|^close$|undo", re.I)
# After a phone number (tel:) this browser gives the page no presses any more, so those are left out above; pages of
# the website would open over this one (window.open, held back in JS below).
BROKEN = re.compile(r"Something went wrong|This page moved|Nothing here$|not in the app yet|comes in the next|is being built|not built", re.I | re.M)
# A press on one of these ends a chain: they go to a first page for good.
FIRST = {"/admin/home", "/admin/students", "/admin/opd", "/admin/teaching", "/admin/messages", "/home", "/learn", "/practise", "/clinic", "/me", "/lo/home", "/lo/lectures", "/lo/doubts", "/lo/me"}

JS = """
window.open = () => null;
window.nw = {
  hit(e) { const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return false;
    const x = r.x + r.width / 2, y = r.y + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); },
  scroller(e) { for (let p = e; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p; return null; },
  name(e) { return (e.getAttribute('aria-label') || e.innerText || e.dataset.testid || '').replace(/\\s+/g, ' ').trim().slice(0, 60); },
  path() { return decodeURIComponent(location.hash.replace(/^#/, '') || '/'); },
  title() { const t = [...document.querySelectorAll('[data-testid=title]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden' && this.front(e); }); return t.length ? t[t.length - 1].innerText.trim() : ''; },
  front(e) { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || p.getAttribute('aria-hidden') === 'true' || p.inert) return false; } return true; },
  all() { return [...document.querySelectorAll('#root [role=button], #root [role=link], #root [role=tab], #root [role=radio], #root [role=checkbox], #root [role=switch], #root button, #root a')].filter((e) => this.front(e) && e.getAttribute('aria-disabled') !== 'true'); },
  text() { return document.getElementById('root').innerText; },
  state() { return this.text() + [...document.querySelectorAll('[aria-checked],[aria-selected],input,textarea')].map((e) => (e.getAttribute('aria-checked') || '') + (e.getAttribute('aria-selected') || '') + (e.value || '')).join('|'); },
};
"""


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_address[1]}/index.html"


class Walk:
    def __init__(self, browser, side, moment, at=None, clock=None):
        self.b, self.side, self.moment, self.clock = browser, side, moment, clock
        self.page = None
        self.fresh(at)

    def fresh(self, at=None):
        if self.page:
            self.page.close()
        self.page = g = self.b.new_page(viewport={"width": 390, "height": 844}, timezone_id="Asia/Kolkata")
        if self.clock:
            g.clock.install(time=datetime.datetime.fromisoformat(self.clock))
        g.goto(f"{URL}?as={self.side}{'#' + at if at else ''}")
        g.evaluate(JS)
        for _ in range(60):
            g.wait_for_timeout(250)
            if g.query_selector("[data-testid=title]") or g.query_selector("[data-testid^=tab-]"):
                break
        g.wait_for_timeout(1500)
        if self.moment:
            self.set(self.moment)

    def set(self, word):
        got = self.page.evaluate("(w) => { const all = window.vibhaMoments(); const m = all.find((x) => x === w) || all.find((x) => x.toLowerCase().includes(w.toLowerCase())); if (m) window.vibhaPreview({ moment: m }); return m || null; }", word)
        if not got:
            raise SystemExit(f"no moment called {word}: {self.page.evaluate('window.vibhaMoments()')}")
        self.page.wait_for_timeout(1500)

    def path(self):
        return self.page.evaluate("nw.path()")

    def title(self):
        return self.page.evaluate("nw.title()")

    def settle(self, was=None, most=1600):
        """Until the address changed and then rests."""
        t, last = 0, None
        while t < most:
            self.page.wait_for_timeout(150)
            t += 150
            now = self.path()
            if now == last and (was is None or now != was or t >= most * 0.7):
                break
            last = now
        self.page.wait_for_timeout(350)

    def press(self, how, most=3000, tries=16):
        """By test id, or by the start of its words. `type:words` writes in the last field, `type:words|test id` in that one."""
        if how.startswith("type:"):
            words, _, field = how[5:].partition("|")
            (self.page.get_by_test_id(field) if field else self.page.locator("input:visible, textarea:visible")).last.fill(words)
            self.page.wait_for_timeout(900)
            return True
        for _ in range(tries):
            h = self.page.evaluate_handle("(w) => { const l = nw.all(); const e = l.filter((x) => x.dataset.testid === w)[0] || l.filter((x) => x.dataset.testid && w.endsWith('*') && x.dataset.testid.startsWith(w.slice(0, -1)))[0] || l.filter((x) => nw.name(x).toLowerCase().startsWith(w.toLowerCase()))[0]; if (e) e.scrollIntoView({ block: 'center' }); return e || null; }", how).as_element()
            if h:
                break
            self.page.wait_for_timeout(250)
        else:
            return False
        was = self.path()
        self.page.wait_for_timeout(120)
        h.click(timeout=3000, force=True)
        self.settle(was, most)
        return True

    def back(self, phone=False):
        was = self.path()
        h = None if phone else self.page.evaluate_handle("() => nw.all().filter((e) => (e.dataset.testid === 'back' || e.dataset.testid === 'code-close') && nw.hit(e))[0] || null").as_element()
        if h:
            h.click(force=True)
        else:
            self.page.evaluate("history.back()")
        self.settle(was)


def short(p):
    return p if len(p) < 90 else p[:87] + "..."


def named(b, out):
    code, sess = r"/admin/session/[^/]+/code$", r"/admin/session/[^/?]+(\?.*)?$"
    chains = [
        # name, side, moment, presses with the address each must open (then Back through all of them)
        ("the code from Today, who is in", "admin", "Today: session running", [("live-main", code), ("empty-button?",), ("Who is in", sess, "same")]),
        ("the code from Teaching, who is in", "admin", "Today: session running", [("tab-teaching", "/admin/teaching$"), ("start*", code), ("empty-button?",), ("Who is in", sess, "same")]),
        ("the code from the session, who is in", "admin", "Today: session running", [("Who is in", sess), ("start", code), ("empty-button?",), ("Who is in", sess, "pop")]),
        ("start a session, the code, who is in", "admin", "Today: start the role play", [("live-main", code), ("empty-button?",), ("Who is in", sess, "same")]),
        ("who is in, a student, and back", "admin", "Today: session running", [("live-main", code), ("empty-button?",), ("Who is in", sess, "same"), ("show-code", code)]),
        ("a running OPD opens its day", "admin", "Today: OPD running", [("See who", r"/admin/opd\?date=")]),
        ("the students of a batch", "admin", "", [("more", "/admin/more$"), ("more-batches", "/admin/batches"), ("Cohort 2, evening", "/admin/batch/"), ("Students", r"/admin/students\?batch=")]),
        ("search, students", "admin", "", [("tab-teaching", "/admin/teaching$"), ("find", "/search$"), ("type:students",), ("Students", "/admin/students$")]),
        ("search, OPD settings", "admin", "", [("tab-messages", "/admin/messages$"), ("find", "/search$"), ("type:opd settings",), ("OPD settings", "/admin/opd/settings")]),
    ]
    good = 0
    for name, side, moment, steps in chains:
        w = Walk(b, side, moment)
        trail, bad = [(w.path(), w.title())], None
        for s in steps:
            before = w.path()
            if s[0].endswith("?"):
                # Only when it is there (the invented session may not have begun yet).
                w.press(s[0][:-1], 1500, 6)
                continue
            if s[0].startswith("type:"):
                w.press(s[0])
                continue
            if not w.press(s[0]):
                bad = f"no {s[0]} on {before}"
                break
            now = w.path()
            if not re.search(s[1], now):
                bad = f"{s[0]} on {before} opened {now}, expected {s[1]}"
                break
            if len(s) > 2 and s[2] == "same":
                trail[-1] = (now, w.title())
            elif len(s) > 2 and s[2] == "pop":
                trail.pop()
            else:
                trail.append((now, w.title()))
        while not bad and len(trail) > 1:
            trail.pop()
            w.back()
            if w.path().split("?")[0] != trail[-1][0].split("?")[0]:
                bad = f"Back opened {w.path()}, expected {trail[-1][0]}"
        good += not bad
        print(("ok    " if not bad else "WRONG ") + name + (f": {bad}" if bad else ""), flush=True)
        if bad:
            out["wrong"].append(f"[named] {name}: {bad}")
        w.page.close()
    # Ways with a turn of their own: each line is a press, or "back", and the address that must be open after it.
    turns = [
        ("looking as a student, and back to the same page", "admin", "", None, [("tab-teaching", "/admin/teaching$"), ("more", "/admin/more$"), ("more-as-student", "/admin/as-student$"), ("look-around", "/home$"), ("tab-clinic", "/clinic$"), ("line-view-press", "/admin/as-student$"), ("back", "/admin/more$"), ("back", "/admin/teaching$")]),
        ("typed words: Back asks, Stay stays, Leave leaves", "admin", "", None, [("tab-students", "/admin/students$"), ("add", "/admin/students/add"), ("type:new.person@example.com|one-email", "/admin/students/add"), ("back", "/admin/students/add"), ("confirm-no", "/admin/students/add"), ("back", "/admin/students/add"), ("confirm-yes", "/admin/students$")]),
        ("a link to the code alone", "admin", "", "/admin/session/ses-today/code", [("back", "/admin/session/ses-today$"), ("back", "/admin/teaching$")]),
        ("a link to one student's days alone", "admin", "", "/admin/student/s-1/days", [("back", "/admin/student(s$|/)")]),
        ("a link to the papers alone", "student", "", "/clinic/papers", [("back", "/clinic")]),
        ("the bar clears what lies above", "admin", "", None, [("more", "/admin/more$"), ("more-batches", "/admin/batches"), ("Cohort 2, evening", "/admin/batch/"), ("Students", r"/admin/students\?batch="), ("tab-opd", "/admin/opd$"), ("tab-today", "/admin/home$")]),
        ("notices, one notice, and back", "admin", "", None, [("tab-opd", "/admin/opd$"), ("bell", "/notifications$"), ("back", "/admin/opd$")]),
        ("the queue ends where it began", "admin", "Today: one thing", None, [("tab-messages", "/admin/messages$"), ("find", "/search$"), ("back", "/admin/messages$")]),
        ("a medicine, its family, another one, and back", "student", "", None, [("tab-learn", "/learn$"), ("Medicines", "/medicines$"), ("back", "/learn$")]),
    ]
    # The owner's fault of 27 December, on a Monday: there is no OPD on a Sunday. At 11:40 a session (which has the code)
    # and the morning OPD (which never has one) run together.
    day, eve, both, opd = "2026-12-28T11:40:00+05:30", "2026-12-28T17:40:00+05:30", "Today: session running", "Today: OPD running"
    page, today = r"/admin/session/ses-today(\?.*)?$", "/admin/home$"
    owner = [("live-main", code), ("empty-button?", code), ("code-who", page)]
    turns = [(*t, None) for t in turns] + [
        ("OPD and session run: code, who is in, back", "admin", both, None, [*owner, ("back", today)], day),
        ("the same with the phone's Back, twice", "admin", both, None, [("tab-opd", "/admin/opd$"), ("tab-today", today), *owner, ("phone", today), ("phone", "/admin/opd$")], day),
        ("who is in, code, who is in, back, back", "admin", both, None, [("Who is in", page), ("start", code), ("code-who", page), ("back", today)], day),
        ("from the OPD tab: a student of today, and back", "admin", opd, None, [("tab-opd", "/admin/opd$"), ("visit-*", "/admin/opd$"), ("Everything about", "/admin/student/"), ("back", "/admin/opd$")], eve),
        ("OPD running: see who is here, and back", "admin", opd, None, [("See who is here", r"/admin/opd\?date="), ("back", today)], eve),
        ("from Teaching: code, who is in, back, back", "admin", both, None, [("tab-teaching", "/admin/teaching$"), ("start*", code), ("empty-button?", code), ("code-who", "/admin/session/"), ("back", "/admin/teaching$"), ("phone", today)], day),
        ("a notice in between: the bell over who is in", "admin", both, None, [*owner, ("back", today), ("bell", "/notifications$"), ("notice-no-2", "/admin/"), ("back", "/notifications$"), ("back", today)], day),
        ("a notice that opens the session alone", "admin", both, "/admin/session/ses-today", [("start", code), ("empty-button?", code), ("code-who", page), ("back", "/admin/teaching$")], day),
        ("a notice that opens the code alone", "admin", both, "/admin/session/ses-today/code", [("empty-button?", code), ("code-who", page), ("back", "/admin/teaching$")], day),
    ]
    for name, side, moment, at, steps, clock in turns:
        w = Walk(b, side, moment, at, clock)
        bad = None
        for how, to in steps:
            before = w.path()
            if how in ("back", "phone"):
                w.back(phone=how == "phone")
            elif how.endswith("?"):
                w.press(how[:-1], 1500, 6)
            elif not w.press(how):
                bad = f"no {how} on {before}"
                break
            if not re.search(to, w.path()):
                bad = f"{how} on {before} opened {w.path()}, expected {to}"
                break
        good += not bad
        print(("ok    " if not bad else "WRONG ") + name + (f": {bad}" if bad else ""), flush=True)
        if bad:
            out["wrong"].append(f"[named] {name}: {bad}")
        w.page.close()
    out["named"] = [good, len(chains) + len(turns)]


def one(w, tab, seed, out):
    """One walk. True when the app stands where it began, so that the next one needs no new start."""
    rnd = random.Random(seed)
    g = w.page
    if not w.press(f"tab-{tab}"):
        out["wrong"].append(f"[{w.side} {w.moment}] no tab {tab} on {w.path()}")
        return False
    trail, log = [], [tab]
    goal, tries, right = rnd.randint(3, 6), 0, True
    dead_here = None
    while len(trail) < goal and tries < goal * 3:
        tries += 1
        path, title = w.path(), w.title()
        h = g.evaluate_handle("""([n, skip]) => { const re = new RegExp(skip, 'i'); const l = nw.all().filter((e) => !/^(back|code-close|tab-(today|students|opd|teaching|messages|learn|practise|clinic|me|lectures|doubts)|more|title.*)$/.test(e.dataset.testid || '') && nw.name(e) && !re.test(nw.name(e)));
          for (let k = 0; k < Math.min(l.length, 14); k++) { const e = l[(n + k * 7) % l.length]; e.scrollIntoView({ block: 'center' }); if (nw.hit(e)) return e; } return null; }""", [rnd.randrange(10_000), SKIP.pattern]).as_element()
        if not h:
            break
        g.wait_for_timeout(100)
        name, y, was = h.evaluate("(e) => nw.name(e)"), h.evaluate("(e) => { const s = nw.scroller(e); return s ? s.scrollTop : 0; }"), g.evaluate("nw.state()")
        shot = path
        try:
            h.click(timeout=2000, force=True)
        except Exception:
            continue
        w.settle(path, 1300)
        now = w.path()
        body = g.evaluate("nw.text()")
        if BROKEN.search(body):
            out["broken"].append(f"[{w.side} {w.moment}] {' > '.join(log + [name])}: {short(now)}: {BROKEN.search(body).group(0)}")
            right = False
        if now == path:
            if g.evaluate("nw.state()") == was:
                out["dead"].append(f"{path.split('?')[0]}: {name}")
            log.append(f"({name})")
            continue
        log.append(f"{name} [{short(now)}]")
        seen = [i for i, x in enumerate(trail) if x[0] == now]
        if seen:
            # A page that ended and went back to one that is already behind it.
            del trail[seen[-1]:]
            continue
        if now.split("?")[0] in FIRST and trail and trail[0][0].split("?")[0] == now.split("?")[0]:
            trail = []
            continue
        trail.append((path, title, h, y, name, now))
    out["presses"] += len(trail)
    out["walks"] += 1
    n = 0
    while trail:
        path, title, h, y, name, now = trail.pop()
        n += 1
        if g.evaluate("!!document.querySelector('[role=dialog], [aria-modal=true]')"):
            g.keyboard.press("Escape")
            g.wait_for_timeout(500)
        w.back(phone=n % 3 == 0)
        at = w.path()
        # A page can ask first, or close a step of its own. One more Back is right then.
        if at == now:
            g.keyboard.press("Escape")
            g.wait_for_timeout(300)
            out["asked"].append(f"{now.split('?')[0]}: {g.evaluate('nw.title()')}")
            w.back(phone=True)
            at = w.path()
        if at != path:
            out["wrong"].append(f"[{w.side} {w.moment}] {' > '.join(log)}: Back from {short(now)} opened {short(at)}, expected {short(path)}")
            return False
        t = w.title()
        if title and t and t != title:
            out["titles"].append(f"{path}: was {title!r}, is {t!r} after {name!r}")
        s = h.evaluate("(e) => { if (!e.isConnected) return null; const s = nw.scroller(e); return s ? s.scrollTop : 0; }")
        if s is not None and abs(s - y) > 40:
            out["scroll"].append(f"{path}: {y} is now {s} after {name!r}")
    out["good"] += right
    return right


def main():
    out = {"walks": 0, "good": 0, "presses": 0, "wrong": [], "broken": [], "dead": [], "titles": [], "scroll": [], "asked": []}
    t0 = time.time()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        if ONLY in ("", "named"):
            named(b, out)
        if ONLY != "named":
            for side, moment, tabs in STARTS:
                if ONLY not in ("", "walk") and ONLY not in f"{side} {moment}":
                    continue
                w = Walk(b, side, moment)
                for tab in tabs:
                    for i in range(EACH):
                        try:
                            ok = one(w, tab, f"{side}{moment}{tab}{i}", out)
                        except Exception as e:
                            out["wrong"].append(f"[{side} {moment}] {tab} {i}: {str(e)[:160]}")
                            ok = False
                        if not ok:
                            w.fresh()
                w.page.close()
                print(f"{side} {moment or 'usual'}: {out['good']} of {out['walks']} walks right so far, {round(time.time() - t0)} s", flush=True)
        b.close()
    for k in ("wrong", "broken", "scroll", "titles", "dead", "asked"):
        l = sorted(set(out[k]))
        print(f"\n{k.upper()} {len(l)}")
        for x in l[:80]:
            print("  " + x)
    print(f"\n{out['good']} of {out['walks']} walks right ({out['presses']} pages opened)" + (f", {out['named'][0]} of {out['named'][1]} named chains right" if "named" in out else ""))


main()
