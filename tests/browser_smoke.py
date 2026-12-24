import functools, os, threading, tempfile
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def activity(page):
    click = page.click
    text = page.inner_text
    assert "Cassette" in text("#lead")
    click("[data-mode=ship]")
    assert "8-track" in text("#lead")
    click("#play")
    click("#play")
    click("#pickC")
    assert text("#answer")
    click("#quizProof")
    assert page.locator("#deckEvidence").get_attribute("open") is not None
    assert "v135531" in text("#deckDetail")
    click("#compare")
    click("#next")


def new_views(page, width, inspect):
    click, text = page.click, page.inner_text
    tiles = page.locator("#tiles button")
    assert tiles.count() == 9
    hand = tiles.all_inner_texts()
    challenge = page.url
    assert "#view=game&goal=split&seed=" in challenge
    first = tiles.filter(has_text="Nov 1979")
    first.press("Enter")
    first.click()
    assert text("#points") == "1 / 2 found"
    assert "711, 712, 719, 720" in text("#gameDetail")
    tiles.filter(has_text="Jan 1980").click()
    assert text("#points") == "2 / 2 found"
    assert "Solved in 2" in text("#hint")
    assert text("#gameDetail").count("led by") == 2
    assert page.url == challenge
    inspect()
    page.reload()
    page.wait_for_selector("#task")
    assert tiles.all_inner_texts() == hand
    assert "0 / 2" in text("#points")
    click("#another")
    assert "goal=eight" in page.url
    click("#reveal")
    assert page.locator("#hits button").count() == 2
    assert "0 / 2" in text("#points")
    click("#another")
    assert "goal=cassette" in page.url
    click("#showAll")
    assert "2 of 93" in text("#count")
    assert "39 more" in text("#denominator")
    assert page.locator("#matrix button").count() == 132
    assert page.locator("#matrix .duel").count() == 2
    with page.expect_download() as download:
        click("#breakdown")
    calendar = download.value.path().read_text()
    assert len(calendar.splitlines()) == 133
    assert calendar.count(",different leaders,") == 2
    assert ",711,712,719,720," in calendar
    click("#jumps button:first-child")
    assert "126,000" in text("#summary")
    assert "75,000" in text("#summary")
    click("#summary summary")
    assert "row 719" in text("#summary")
    assert (
        page.locator("#summary .origin")
        .get_attribute("href")
        .endswith("16100069-eng.zip")
    )
    click("#jumps button:last-child")
    assert "row 783" in text("#summary")
    assert page.url.endswith("month=1980-01&mode=made&view=calendar")
    inspect()
    page.reload()
    page.wait_for_selector("#matrix")
    assert "Jan 1980" in page.text_content("#summary .stamp")
    selected = page.locator('#matrix button[aria-pressed="true"]')
    selected.press("Home")
    assert "Jan 1978" in page.text_content("#summary .stamp")
    selected.press("ArrowDown")
    assert ("Jul 1978" if width <= 540 else "Jan 1979") in page.text_content(
        "#summary .stamp"
    )
    selected.press("End")
    assert "Dec 1988" in page.text_content("#summary .stamp")
    assert page.is_disabled("#forward")
    page.select_option("#calendarMonth", "1978-04")
    assert "Confidential" in text("#summary") and "8-track led" in text("#summary")
    page.select_option("#calendarMonth", "1985-01")
    assert text("#summary").count("No comparison") == 2
    click("#back")
    assert "Dec 1984" in page.text_content("#summary .stamp")
    click("#forward")
    assert "Jan 1985" in page.text_content("#summary .stamp")
    inspect()
    click("#jumps button:first-child")
    click("#toDeck")
    assert page.url.endswith("#month=1979-11&mode=made")


def check():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT / "dist"))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    output = ROOT / "browser-checks"
    output.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.getenv("CHROMIUM_PATH") or None, args=["--no-sandbox"]
        )
        for w in [360, 1280, 320]:
            page = browser.new_page(
                viewport={"width": w, "height": 900}, reduced_motion="reduce"
            )
            page.set_default_timeout(7000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route(
                "**/assets/*.js",
                lambda route: route.fulfill(content_type="text/javascript", body=""),
            )
            page.goto("http://127.0.0.1:%s/" % server.server_port)
            page.wait_for_selector("#workspace", state="visible")

            def inspect():
                assert not errors, errors
                measured = page.evaluate("document.documentElement.scrollWidth")
                assert measured <= w + 1, (
                    measured,
                    w,
                    page.evaluate(
                        '[...document.querySelectorAll("*")].filter(x=>x.getBoundingClientRect().right>innerWidth+2).map(n=>n.tagName+"#"+n.id).slice(0,10)'
                    ),
                )

            inspect()
            page.screenshot(path=output / (str(w) + ".png"), full_page=True)
            new_views(page, w, inspect)
            activity(page)
            inspect()
            original = page.url
            page.reload()
            page.wait_for_selector("#workspace")
            assert page.url == original, (original, page.url)
            page.locator("#source-link").click()
            assert page.url == original
            inspect()
            # A new selection in the same tab must replace the displayed comparison.
            import json

            preset = json.loads((ROOT / "scripts/edition.json").read_text())["presets"][
                1
            ][1]
            if original.split("#")[-1] != preset:
                with page.expect_request("**/series.json"):
                    page.evaluate("(p) => { location.hash = p }", preset)
                page.wait_for_selector("#workspace")
                assert not errors
                page.wait_for_selector("#player")
                assert "8-track" in page.inner_text("#lead")
            page.close()
        browser.close()
    server.shutdown()
    print("Browser checks passed")


if __name__ == "__main__":
    check()
