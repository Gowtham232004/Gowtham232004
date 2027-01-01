"""Fail the build on a page error, a blank painting, sideways scroll or a broken demo."""
import functools, http.server, sys, threading
from playwright.sync_api import sync_playwright

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=sys.argv[1] if len(sys.argv) > 1 else ".")
handler.log_message = lambda *a: None
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_address[1]}/index.html"
failures = []

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for width, height in ((1440, 900), (390, 844)):
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: errors.append("failed request " + r.url))
        page.goto(url)
        page.wait_for_function("document.documentElement.dataset.progress === '1.00'", timeout=90000)
        for index, section in enumerate(("top", "skillproof", "aegis", "auditor", "netsentinel", "contact")):
            page.evaluate(f"document.getElementById('{section}').scrollIntoView({{behavior:'instant'}})")
            # wait for this chapter's painting, not the previous one's finished flag
            page.wait_for_function(
                f"document.documentElement.dataset.chapter === '{index}' && document.documentElement.dataset.progress === '1.00'",
                timeout=90000)
            page.wait_for_timeout(600)
            # a painted canvas compresses far worse than a flat one
            size = len(page.locator("#painting").screenshot())
            if size < 40000:
                failures.append(f"{width}px {section}: painting looks blank ({size} bytes)")
            extra = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            if extra > 0:
                failures.append(f"{width}px {section}: scrolls sideways by {extra}px")
        page.locator("[name=conf]").fill("40")
        if page.locator("#demo-aegis").get_attribute("data-state") != "stop":
            failures.append("Aegis gate did not stop at 0.40")
        failures += [f"{width}px: {e}" for e in errors]
        page.close()
    browser.close()

    # reduced motion: the picture is there at once, with no brush or scrape animation
    browser = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page.goto(url)
    page.wait_for_function("document.documentElement.dataset.progress === '1.00'", timeout=90000)
    if len(page.locator("#painting").screenshot()) < 40000:
        failures.append("reduced motion: painting looks blank")
    page.close()
    # no WebGL: every project must still be readable and the demos must still work
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.add_init_script("HTMLCanvasElement.prototype.getContext = (f => function (t, ...a) { return t === 'webgl2' ? null : f.call(this, t, ...a) })(HTMLCanvasElement.prototype.getContext)")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    page.wait_for_function("document.documentElement.classList.contains('nogl')", timeout=30000)
    for heading in ("SkillProof", "Aegis", "GitHub Auditor", "NetSentinel"):
        if not page.get_by_role("heading", name=heading).is_visible():
            failures.append(f"no WebGL: {heading} is hidden")
    if not page.locator("#demo-skillproof .verdict").inner_text().strip():
        failures.append("no WebGL: demo did not run")
    if page.evaluate("document.documentElement.scrollWidth - innerWidth") > 0:
        failures.append("no WebGL: scrolls sideways")
    failures += [f"no WebGL: {e}" for e in errors]
    browser.close()

server.shutdown()
print("\n".join(failures) or "smoke test passed")
sys.exit(1 if failures else 0)
