import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";
const base = process.env.TEST_URL || "http://127.0.0.1:4179";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const p = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("net::"))
    errors.push(m.text());
});
p.setDefaultTimeout(10000);
await fs.mkdir("test-results", { recursive: true });
const btn = (name, node = p) => node.getByRole("button", { name, exact: true });
const title = async (name) =>
  p.getByRole("heading", { name, exact: true }).first().waitFor();
const go = async (path, name) => {
  await p.goto(base + path);
  await title(name);
};
const box = () => p.getByRole("dialog");
const field = (name, node = p) => node.locator('[name="' + name + '"]');
const over = async (key) =>
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "Unexpected viewport overflow: " + key,
  );
const shot = async (file) => {
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({
    path: "test-results/" + file + ".png",
    animations: "disabled",
    fullPage: true,
  });
};
try {
  await go("/", "Where every stay becomes a story.");
  await shot("stayease-home");
  await btn("Explore availability").click();
  await title("Find room to unwind.");
  await p.getByLabel("Room type", { exact: true }).selectOption("deluxe-king");
  assert.equal(await p.locator(".room-card").count(), 1);
  await btn("Apply filters").click();
  await p.waitForURL(/type=deluxe-king/);
  await p
    .getByRole("link", { name: "View details", exact: false })
    .first()
    .click();
  await title("Deluxe King Room");
  await btn("Open fullscreen gallery").click();
  await btn("Next", box()).click();
  await box().getByText("Photo 2 of 3").waitFor();
  await btn("Close dialog", box()).click();
  await btn("Open calendar").click();
  await box().getByRole("button", { name: "Apply dates" }).waitFor();
  await btn("Close dialog", box()).click();
  await p.getByLabel("Children", { exact: true }).selectOption("1");
  await p.getByText("This room allows up to 2 guests.").waitFor();
  assert(!(await btn("Reserve now").isEnabled()));
  await p.getByLabel("Children", { exact: true }).selectOption("0");
  await p
    .locator(".reservation")
    .getByText("₱8,750", { exact: true })
    .waitFor();
  await shot("stayease-room");
  await btn("Reserve now").click();
  await title("Complete your stay.");
  await btn("Continue to guest information").click();
  await btn("Review reservation").click();
  await p.getByText("Enter a first name.", { exact: true }).waitFor();
  await btn("Use fictional guest details").click();
  await btn("Review reservation").click();
  await btn("Confirm Demo Reservation").click();
  await p.getByText("Accept the booking terms before confirming.").waitFor();
  await p.getByRole("checkbox").check();
  await btn("Confirm Demo Reservation").click();
  await title("Your demo stay is confirmed.");
  const ref = new URL(p.url()).searchParams.get("ref");
  assert.match(ref, /^SE-[A-Z0-9]+$/);
  await shot("stayease-confirmation");
  await p.reload();
  await title("Your demo stay is confirmed.");
  await p.getByText(ref, { exact: true }).waitFor();
  await p.getByRole("link", { name: "View My Bookings", exact: true }).click();
  await title("My bookings.");
  await btn("Cancel booking").click();
  await btn("Confirm cancellation", box()).click();
  await box().waitFor({ state: "hidden" });
  await p.getByText(ref, { exact: true }).waitFor();
  assert.equal(await btn("Cancelled").getAttribute("aria-pressed"), "true");
  await go("/admin/", "Administrator demo only.");
  await p
    .getByRole("link", { name: "Choose a demo role", exact: true })
    .click();
  await btn("Continue as demo admin").click();
  await title("Hotel overview");
  await shot("stayease-admin");
  await go("/admin/rooms/", "Physical rooms");
  await btn("Add room").click();
  await field("id", box()).fill("TEST-17");
  await field("type", box()).selectOption("deluxe-king");
  await field("rate", box()).fill("4900");
  await btn("Save room", box()).click();
  await btn("Edit room TEST-17").click();
  await field("status", box()).selectOption("Maintenance");
  await btn("Save room", box()).click();
  await p
    .getByRole("row")
    .filter({ hasText: "TEST-17" })
    .getByText("Maintenance", { exact: true })
    .waitFor();
  await go("/admin/bookings/", "Manage reservations");
  await p.getByRole("searchbox").fill(ref);
  await p
    .getByRole("row")
    .filter({ hasText: ref })
    .getByText("Cancelled", { exact: true })
    .waitFor();
  await go("/admin/analytics/", "Booking analytics");
  await p.getByRole("region", { name: "Room category distribution" }).waitFor();
  const routes = [
    ["/", "Where every stay becomes a story."],
    ["/rooms/", "Find room to unwind."],
    ["/rooms/deluxe-king/", "Deluxe King Room"],
    ["/checkout/", "Choose a stay first"],
    ["/booking/success/?ref=" + ref, "Reservation cancelled."],
    ["/my-bookings/", "My bookings."],
    ["/login/", "Welcome back."],
    ["/register/", "Create a demo profile."],
    ["/about/", "The luxury of slowing down."],
    ["/contact/", "We’re here to help."],
    ["/admin/", "Hotel overview"],
    ["/admin/rooms/", "Physical rooms"],
    ["/admin/bookings/", "Manage reservations"],
    ["/admin/analytics/", "Booking analytics"],
    ["/admin/settings/", "Demo settings"],
    ["/not-found/", "This page checked out early."],
  ];
  for (const width of [1440, 820, 390, 320]) {
    await p.setViewportSize({ width, height: 950 });
    for (const [path, heading] of routes) {
      await go(path, heading);
      await over(width + " " + path);
    }
  }
  await go("/", "Where every stay becomes a story.");
  await btn("Open navigation").click();
  await p
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Rooms", exact: true })
    .click();
  await title("Find room to unwind.");
  await btn("Filters").click();
  await btn("Apply filters", box()).click();
  await p.setViewportSize({ width: 390, height: 950 });
  await go("/", "Where every stay becomes a story.");
  await shot("stayease-mobile");
  await go("/admin/settings/", "Demo settings");
  await btn("Reset demo data").click();
  const input = box().getByRole("textbox");
  await input.fill("RESET");
  await btn("Reset browser data", box()).click();
  await title("Administrator demo only.");
  const final = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("stayease.demo.v1")),
  );
  assert.equal(final.units.length, 16);
  assert.equal(final.bookings.length, 15);
  assert.deepEqual(errors, []);
  console.log(
    "Passed: guest search, dates, gallery, validated checkout, confirmation and refresh, cancellation, mock access, inventory add/edit, analytics, mobile controls, reset, and 16 routes at 4 widths.",
  );
} catch (e) {
  await p
    .screenshot({ path: "test-results/failure.png", fullPage: true })
    .catch(() => {});
  throw e;
} finally {
  await browser.close();
}
