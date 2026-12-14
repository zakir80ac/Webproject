import { describe, expect, it, vi } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";
import { money, toMinor, fromMinor, slugify } from "@/lib/format";
import { renderSite, defaultContent, parseItems } from "@/lib/templates";
import { caddyBlock, testDomain, HOSTNAME } from "@/lib/deploy";
import { hetzner, cloudInit, HetznerError } from "@/lib/hetzner";
import { translator, dir, LANGUAGES } from "@/i18n";
import en from "@/i18n/messages/en";

describe("secrets", () => {
  it("round-trips and is not plain text", () => {
    const c = encrypt("hcloud-token-123");
    expect(c).not.toContain("hcloud");
    expect(decrypt(c)).toBe("hcloud-token-123");
  });
  it("rejects tampered ciphertext", () => {
    const [iv, tag, enc] = encrypt("x").split(".");
    expect(() => decrypt([iv, tag, enc.slice(0, -2) + "AA"].join("."))).toThrow();
  });
});

describe("money", () => {
  it("uses each currency's decimals", () => {
    expect(toMinor("449.50", "EUR")).toBe(44950);
    expect(toMinor("1000", "JPY")).toBe(1000);
    expect(toMinor("1.234", "KWD")).toBe(1234);
    expect(fromMinor(44950, "EUR")).toBe(449.5);
    expect(toMinor("-5", "EUR")).toBe(0);
  });
  it("formats for the language", () => {
    expect(money(44900, "EUR", "en")).toBe("€449");
    expect(money(44950, "EUR", "de")).toMatch(/449,50/);
  });
  it("makes slugs", () => expect(slugify("Olive & Thyme Café!")).toBe("olive-thyme-cafe"));
});

describe("site templates", () => {
  it("escapes client content", () => {
    const c = { ...defaultContent("restaurant", "<script>alert(1)</script>"), color: "red;}body{x" };
    const { "index.html": html, "style.css": css } = renderSite("restaurant", c, "en");
    expect(String(html)).not.toContain("<script>alert");
    expect(String(html)).toContain("&lt;script&gt;");
    expect(String(css)).not.toContain("body{x");
    expect(String(css)).toContain("--accent:#c8442b");
  });
  it("renders right-to-left for Arabic", () => {
    expect(renderSite("clinic", defaultContent("clinic", "x"), "ar")["index.html"]).toContain('dir="rtl"');
  });
  it("parses menu lines", () => {
    expect(parseItems("Soup | Hot | 5\n\nCake")).toEqual([{ name: "Soup", desc: "Hot", price: "5" }, { name: "Cake", desc: "", price: "" }]);
  });
});

describe("publishing", () => {
  it("validates domains in web server config", () => {
    expect(caddyBlock("www.example.com", "/srv/sites/a")).toContain("www.example.com {");
    expect(() => caddyBlock("evil.com {\n}\n:80", "/x")).toThrow();
    expect(HOSTNAME.test(testDomain("8ab9883a-f7d9-42f0-aacf-9242e5e9ba06", "1.2.3.4"))).toBe(true);
  });
  it("cloud-init installs Caddy and locks down SSH", () => {
    const y = cloudInit("ssh-ed25519 AAAA test");
    expect(y).toMatch(/packages: \[caddy/);
    expect(y).toContain("PasswordAuthentication no");
    expect(y).toContain('"ssh-ed25519 AAAA test"');
  });
});

describe("hetzner client", () => {
  it("sends the token and surfaces API errors", async () => {
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { code: "unauthorized", message: "unable to authenticate" } }), { status: 401 }));
    const api = hetzner("tok", f as unknown as typeof fetch);
    await expect(api.verify()).rejects.toBeInstanceOf(HetznerError);
    expect(f.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
  });
  it("reuses an existing SSH key", async () => {
    const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ssh_keys: [{ id: 7, public_key: "ssh-ed25519 K" }] })));
    expect(await hetzner("t", f as unknown as typeof fetch).ensureSshKey("k", "ssh-ed25519 K")).toBe(7);
    expect(f).toHaveBeenCalledTimes(1);
  });
});

describe("languages", () => {
  it("falls back to English and fills placeholders", () => {
    expect(translator("xx")("dash.ofTotal", { n: 5 })).toBe("of 5 total");
    expect(translator("de")("nav.clients")).not.toBe(en["nav.clients"]);
    expect(dir("ar")).toBe("rtl");
  });
  it("every language keeps the placeholders", () => {
    for (const [code, { messages }] of Object.entries(LANGUAGES)) {
      for (const [k, v] of Object.entries(en)) {
        const tr = (messages as Record<string, string>)[k];
        for (const ph of v.match(/\{\w+\}/g) ?? []) expect(tr, `${code} ${k}`).toContain(ph);
      }
    }
  });
});
