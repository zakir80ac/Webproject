/** Minimal Hetzner Cloud API client. Docs: https://docs.hetzner.cloud */
const API = "https://api.hetzner.cloud/v1";

export class HetznerError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

export type HServer = {
  id: number; name: string; status: string;
  public_net: { ipv4: { ip: string } | null };
  server_type: { name: string }; datacenter: { location: { name: string } };
};

export function hetzner(token: string, fetchImpl: typeof fetch = fetch) {
  async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
    const r = await fetchImpl(API + path, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    const body = r.status === 204 ? {} : await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = (body as { error?: { code?: string; message?: string } }).error ?? {};
      throw new HetznerError(r.status, e.code ?? "http_error", e.message ?? `Hetzner API error ${r.status}`);
    }
    return body as T;
  }
  return {
    /** Cheap call used to check that a token works. */
    verify: () => call<{ locations: unknown[] }>("/locations").then(() => true),
    listServers: () => call<{ servers: HServer[] }>("/servers?per_page=50").then((b) => b.servers),
    getServer: (id: number) => call<{ server: HServer }>(`/servers/${id}`).then((b) => b.server),
    locations: () => call<{ locations: { name: string; city: string; country: string }[] }>("/locations").then((b) => b.locations),
    serverTypes: () =>
      call<{ server_types: { name: string; cores: number; memory: number; disk: number; deprecated: boolean | null; architecture: string; prices: { location: string; price_monthly: { gross: string } }[] }[] }>(
        "/server_types?per_page=50",
      ).then((b) => b.server_types.filter((s) => !s.deprecated && s.architecture === "x86")),
    async ensureSshKey(name: string, publicKey: string): Promise<number> {
      const { ssh_keys } = await call<{ ssh_keys: { id: number; public_key: string }[] }>(`/ssh_keys?name=${encodeURIComponent(name)}`);
      const same = ssh_keys.find((k) => k.public_key.trim() === publicKey.trim());
      if (same) return same.id;
      const { ssh_key } = await call<{ ssh_key: { id: number } }>("/ssh_keys", {
        method: "POST",
        body: JSON.stringify({ name: ssh_keys.length ? `${name}-${Date.now()}` : name, public_key: publicKey }),
      });
      return ssh_key.id;
    },
    createServer: (o: { name: string; serverType: string; location: string; sshKeyId: number; userData: string; labels?: Record<string, string> }) =>
      call<{ server: HServer }>("/servers", {
        method: "POST",
        body: JSON.stringify({
          name: o.name, server_type: o.serverType, location: o.location, image: "ubuntu-24.04",
          ssh_keys: [o.sshKeyId], user_data: o.userData, labels: { managed_by: "presenceos", ...(o.labels ?? {}) },
          public_net: { enable_ipv4: true, enable_ipv6: true },
        }),
      }).then((b) => b.server),
  };
}

/** cloud-init script: Ubuntu + Caddy (automatic HTTPS) + a locked-down deploy user + firewall. */
export function cloudInit(deployPublicKey: string): string {
  return `#cloud-config
package_update: true
package_upgrade: true
packages: [caddy, ufw, unattended-upgrades]
users:
  - name: deploy
    shell: /bin/bash
    ssh_authorized_keys: [${JSON.stringify(deployPublicKey.trim())}]
    sudo: "ALL=(root) NOPASSWD: /usr/bin/systemctl reload caddy"
write_files:
  - path: /etc/caddy/Caddyfile
    content: |
      import /etc/caddy/sites/*.caddy
  - path: /etc/ssh/sshd_config.d/10-presenceos.conf
    content: |
      PasswordAuthentication no
      PermitRootLogin prohibit-password
runcmd:
  - mkdir -p /srv/sites /etc/caddy/sites
  - printf ':80 {\\n\\trespond "Server ready" 200\\n}\\n' > /etc/caddy/sites/_default.caddy
  - chown -R deploy:deploy /srv/sites /etc/caddy/sites
  - ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw --force enable
  - systemctl enable --now caddy && systemctl reload caddy
  - systemctl restart ssh
`;
}
