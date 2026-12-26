import { test, expect } from "@playwright/test";

test("landing page dan route autentikasi dapat dibuka", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/Magang|Diskominfo|Portal/i);

  await page.goto("/masuk", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/masuk/);
  await expect(page.getByRole("heading", { name: "Masuk Akun" })).toBeVisible();
  await expect(page.getByLabel("E-mail atau NIK / NISN / NIM")).toBeVisible();
  await expect(page.getByLabel("Kata Sandi", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Masuk", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Daftar", exact: true }),
  ).toBeVisible();

  await page.goto("/daftar", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/daftar/);
  await expect(
    page.getByRole("heading", { name: "Daftar Akun" }),
  ).toBeVisible();
  await expect(page.getByLabel("Nama Lengkap")).toBeVisible();
  await expect(page.getByLabel("Nomor Induk Siswa/Mahasiswa")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Daftar", exact: true }),
  ).toBeVisible();
});
