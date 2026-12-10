import { test, expect } from "@playwright/test";
test("demo extraction, formats, export and keyboard flow", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "The web. Distilled." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Run demo extraction" }).click();
  await expect(page.locator(".error-message")).toContainText(
    "Confirm your right",
  );
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Run demo extraction" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Arc desk light");
  await page.getByRole("tab", { name: "CSV", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toContainText('"name","price"');
  await page.getByRole("tab", { name: "Markdown", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toContainText("| name | price |");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download output" }).click();
  expect((await download).suggestedFilename()).toContain(".md");
  await page.keyboard.press("Control+k");
  await expect(page.getByLabel("Source URL")).toBeFocused();
  await page.getByRole("button", { name: "Get API code" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Python", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("requests.Session");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(errors).toEqual([]);
});
test('dynamic island expands, reports real results and supports motion controls',async({page})=>{await page.goto('/');const trigger=page.locator('.island-trigger');await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true');await page.getByRole('button',{name:'Pause ambient motion'}).click();await expect(page.getByRole('button',{name:'Resume ambient motion'})).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');await expect(trigger).toHaveAttribute('aria-expanded','false');await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Run demo extraction'}).click();await expect(page.locator('.island-status')).toHaveText('3 records extracted');await expect(page.locator('.island-result')).toContainText('03');await page.screenshot({path:`evidence/redesign/island-result-${page.viewportSize()?.width}.png`});await page.keyboard.press('Escape');await expect(trigger).toHaveAttribute('aria-expanded','false');});
test('reduced motion keeps the studio visible and the instrument still',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.locator('h1')).toBeVisible();await expect(page.locator('.sieve-perspective')).toHaveAttribute('style',/rotateX/);const instrument=page.locator('.sieve-float');const before=await instrument.getAttribute('style');await page.waitForTimeout(250);expect(await instrument.getAttribute('style')).toBe(before);await page.getByRole('button',{name:'Open the workbench',exact:true}).click();await expect(page.getByLabel('Source URL')).toBeVisible();});
test("templates, schema editing, live authentication boundary and routes", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page
    .locator(".template-options")
    .getByRole("button", { name: /Job listings/ })
    .click();
  await expect(page.getByLabel("Field 1 name")).toHaveValue("title");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Run demo extraction" }).click();
  await expect(page.getByRole("tabpanel")).toContainText(
    "Senior product engineer",
  );
  await page.getByRole("button", { name: "JSON", exact: true }).click();
  await expect(page.getByLabel("JSON output schema")).toContainText(
    "properties",
  );
  await page.getByRole("button", { name: "Apply schema" }).click();
  await expect(page.getByLabel("Field 1 name")).toBeVisible();
  for (const path of ["/terms", "/privacy", "/bot-info", "/docs", "/sign-in"]) {
    const r = await page.goto(path);
    expect(r?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/sign-in/);
  const r = await request.post("/api/extract", {
    data: { url: "https://127.0.0.1", attest: true },
  });
  expect(r.status()).toBe(401);
});
test("renders without overflow and captures evidence", async ({
  page,
}, info) => {
  await page.goto("/");
  for (const width of [320, 390, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1100 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize(
    info.project.name === "mobile"
      ? { width: 390, height: 844 }
      : { width: 1440, height: 1100 },
  );
  await page.screenshot({
    path: `evidence/${info.project.name}.png`,
    fullPage: true,
  });
});
