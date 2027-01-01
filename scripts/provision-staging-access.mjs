const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const idpId = process.env.PORTAL_STAGING_ACCESS_IDP_ID;
const portalAppId = process.env.PORTAL_STAGING_ACCESS_APP_ID;
if (account !== "3967f13e9c6ce899f4e177c113734a1e") throw new Error("Refusing non-canonical Cloudflare account");
for (const [name, value] of Object.entries({ CLOUDFLARE_API_TOKEN: token, PORTAL_STAGING_ACCESS_IDP_ID: idpId, PORTAL_STAGING_ACCESS_APP_ID: portalAppId })) {
  if (!value) throw new Error("Missing required staging Access input: " + name);
}
const base = "https://api.cloudflare.com/client/v4/accounts/" + account;
async function api(method, path, body) {
  const response = await fetch(base + path, {
    method,
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json();
  if (!response.ok || data.success !== true) throw new Error(method + " " + path + " failed: " + JSON.stringify(data.errors ?? data));
  return data.result;
}
let owner;
async function ensureOwnerPolicy(appId, label, policyName = label + " owner access") {
  const policies = await api("GET", "/access/apps/" + appId + "/policies");
  if (!Array.isArray(policies)) throw new Error(label + " Access policy inventory is invalid");
  const matches = policies.filter((p) => p.name === policyName);
  if (matches.length > 1) throw new Error(label + " has duplicate owner policies");
  if (policies.length > 1) throw new Error(label + " has unexpected additional policies; refusing implicit privilege changes");
  let policy = matches[0];
  if (!policy) {
    policy = await api("POST", "/access/apps/" + appId + "/policies", {
      name: policyName,
      decision: "allow",
      precedence: 1,
      include: [{ email: { email: owner } }],
      exclude: [],
      require: [],
      session_duration: "12h",
    });
  }
  if (policy.decision !== "allow" || !Array.isArray(policy.include) || policy.include.length !== 1 ||
      policy.include[0]?.email?.email !== owner || (policy.exclude ?? []).length !== 0 ||
      (policy.require ?? []).length !== 0) {
    throw new Error(label + " owner policy does not exactly match the owner-only allow rule");
  }
  return policy.id;
}
async function ensureWorkerApp({ name, domain, workerId, appId, policyName }) {
  const payload = {
    name,
    type: "self_hosted",
    domain,
    destinations: [{ type: "worker", worker_id: workerId }],
    allowed_idps: [idpId],
    auto_redirect_to_identity: false,
    app_launcher_visible: false,
    session_duration: "12h",
    enable_binding_cookie: false,
    http_only_cookie_attribute: true,
    allow_authenticate_via_warp: false,
  };
  const app = await api("PUT", "/access/apps/" + appId, payload);
  if (app.type !== "self_hosted" || app.domain !== domain ||
      !Array.isArray(app.destinations) ||
      !app.destinations.some((d) => d.type === "worker" && d.worker_id === workerId) ||
      !Array.isArray(app.allowed_idps) || app.allowed_idps.length !== 1 || app.allowed_idps[0] !== idpId) {
    throw new Error(name + " Access application did not retain its Worker destination and one-time PIN IdP");
  }
  const policyId = await ensureOwnerPolicy(appId, name, policyName);
  return { appId: app.id, policyId, workerId, domain };
}
const org = await api("GET", "/access/organizations");
if (org.deny_unmatched_requests !== true || org.strict_service_token_auth !== true ||
    org.disable_end_user_app_creation !== true || org.session_duration !== "12h") {
  throw new Error("Access organization is not configured for the required default-deny posture");
}
const providers = await api("GET", "/access/identity_providers");
if (!Array.isArray(providers) || !providers.some((p) => p.id === idpId && p.type === "onetimepin")) {
  throw new Error("Configured one-time PIN identity provider is missing");
}
const portalPolicies = await api("GET", "/access/apps/" + portalAppId + "/policies");
const existingOwnerPolicy = portalPolicies.find((p) => p.name === "MAX Portal owner access");
if (!existingOwnerPolicy || existingOwnerPolicy.decision !== "allow" ||
    !Array.isArray(existingOwnerPolicy.include) || existingOwnerPolicy.include.length !== 1 ||
    typeof existingOwnerPolicy.include[0]?.email?.email !== "string" ||
    (existingOwnerPolicy.exclude ?? []).length !== 0 || (existingOwnerPolicy.require ?? []).length !== 0) {
  throw new Error("Existing Portal Access policy is not a single exact owner-email Allow policy");
}
owner = existingOwnerPolicy.include[0].email.email;
const portal = await ensureWorkerApp({
  name: "MAX Portal Staging",
  domain: "max-portal-staging.openportalmax1.workers.dev",
  workerId: "max-portal-staging",
  appId: portalAppId,
  policyName: "MAX Portal owner access",
});
const apps = await api("GET", "/access/apps");
const marketplaceExisting = apps.find((app) => app.name === "MAX Marketplace Staging");
let marketplaceApp;
if (marketplaceExisting) {
  marketplaceApp = await ensureWorkerApp({
    name: "MAX Marketplace Staging",
    domain: "marketplace-staging.openportalmax1.workers.dev",
    workerId: "marketplace-staging",
    appId: marketplaceExisting.id,
  });
} else {
  const created = await api("POST", "/access/apps", {
    name: "MAX Marketplace Staging",
    type: "self_hosted",
    domain: "marketplace-staging.openportalmax1.workers.dev",
    destinations: [{ type: "worker", worker_id: "marketplace-staging" }],
    allowed_idps: [idpId],
    auto_redirect_to_identity: false,
    app_launcher_visible: false,
    session_duration: "12h",
    enable_binding_cookie: false,
    http_only_cookie_attribute: true,
    allow_authenticate_via_warp: false,
  });
  const policyId = await ensureOwnerPolicy(created.id, "MAX Marketplace Staging");
  marketplaceApp = { appId: created.id, policyId, workerId: "marketplace-staging", domain: created.domain };
}
console.log(JSON.stringify({
  organization: { name: org.name, auth_domain: org.auth_domain, deny_unmatched_requests: org.deny_unmatched_requests },
  identityProvider: { id: idpId, type: "onetimepin" },
  applications: [portal, marketplaceApp],
  access: "owner-only; no service-token or public bypass",
}));
