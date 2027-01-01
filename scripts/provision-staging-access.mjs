const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const accountId = "3967f13e9c6ce899f4e177c113734a1e";
const idpId = process.env.PORTAL_STAGING_ACCESS_IDP_ID;
const portalAppId = process.env.PORTAL_STAGING_ACCESS_APP_ID;
const ciPrefix = "MAX// CI staging probe ";
if (account !== accountId) throw new Error("Refusing non-canonical Cloudflare account");
if (!token) throw new Error("Missing CLOUDFLARE_API_TOKEN");
if (!idpId || !portalAppId) throw new Error("PORTAL_STAGING_ACCESS_IDP_ID and PORTAL_STAGING_ACCESS_APP_ID are required");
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

async function removeStaleCiProbes(apps) {
  for (const app of apps) {
    const policies = await api("GET", "/access/apps/" + app.id + "/policies");
    for (const policy of policies.filter((p) => p.name?.startsWith(ciPrefix))) {
      await api("DELETE", "/access/apps/" + app.id + "/policies/" + policy.id);
    }
  }
  const tokens = await api("GET", "/access/service_tokens");
  for (const serviceToken of tokens.filter((t) => t.name?.startsWith(ciPrefix))) {
    await api("DELETE", "/access/service_tokens/" + serviceToken.id);
  }
}

function exactOwnerPolicy(policy, ownerEmail) {
  return policy?.decision === "allow" &&
    Array.isArray(policy.include) && policy.include.length === 1 &&
    policy.include[0]?.email?.email === ownerEmail &&
    (policy.exclude ?? []).length === 0 &&
    (policy.require ?? []).length === 0;
}

async function ensureOwnerPolicy(appId, label, ownerEmail) {
  const policies = await api("GET", "/access/apps/" + appId + "/policies");
  if (!Array.isArray(policies)) throw new Error(label + " Access policy inventory is invalid");
  const matches = policies.filter((p) => p.name === label + " owner access");
  if (matches.length > 1 || policies.length > 1) {
    throw new Error(label + " has duplicate or unexpected policies; refusing implicit privilege changes");
  }
  let policy = matches[0];
  if (!policy) {
    policy = await api("POST", "/access/apps/" + appId + "/policies", {
      name: label + " owner access",
      decision: "allow",
      precedence: 1,
      include: [{ email: { email: ownerEmail } }],
      exclude: [],
      require: [],
      session_duration: "12h",
    });
  }
  if (!exactOwnerPolicy(policy, ownerEmail)) {
    throw new Error(label + " owner policy does not exactly match the single-owner allow rule");
  }
  const verified = await api("GET", "/access/apps/" + appId + "/policies");
  if (!Array.isArray(verified) || verified.length !== 1 || verified[0]?.id !== policy.id ||
      verified[0]?.decision !== "allow" || verified[0]?.include?.length !== 1 ||
      verified[0]?.include[0]?.email?.email !== ownerEmail) {
    throw new Error(label + " owner-only policy did not persist as the sole application policy");
  }
  return policy.id;
}

async function ensurePublicApp({ app, name, domain, idpId, ownerEmail }) {
  const payload = {
    type: "self_hosted",
    name,
    domain,
    destinations: [{ type: "public", uri: domain }],
    allowed_idps: [idpId],
    auto_redirect_to_identity: false,
    app_launcher_visible: false,
    session_duration: "12h",
    enable_binding_cookie: false,
    http_only_cookie_attribute: true,
    allow_authenticate_via_warp: false,
  };
  const result = app
    ? await api("PUT", "/access/apps/" + app.id, payload)
    : await api("POST", "/access/apps", payload);
  if (result.type !== "self_hosted" || result.domain !== domain ||
      !Array.isArray(result.destinations) ||
      !result.destinations.some((d) => d.type === "public" && d.uri === domain) ||
      !Array.isArray(result.allowed_idps) || result.allowed_idps.length !== 1 || result.allowed_idps[0] !== idpId) {
    throw new Error(name + " Access application did not retain its exact public destination and One-time PIN IdP");
  }
  const policyId = await ensureOwnerPolicy(result.id, name, ownerEmail);
  return { appId: result.id, policyId, domain };
}

const org = await api("GET", "/access/organizations");
if (org.deny_unmatched_requests !== true || org.strict_service_token_auth !== true ||
    org.disable_end_user_app_creation !== true || org.session_duration !== "12h") {
  throw new Error("Access organization is not configured for the required default-deny posture");
}

const providers = await api("GET", "/access/identity_providers");
const oneTimePin = providers.find((p) => p.id === idpId && p.type === "onetimepin");
if (!oneTimePin) throw new Error("One-time PIN identity provider is missing");

const apps = await api("GET", "/access/apps");
const portalExisting = apps.find((app) => app.name === "MAX Portal Staging");
const marketplaceExisting = apps.find((app) => app.name === "MAX Marketplace Staging");
if (!portalExisting || portalExisting.id !== portalAppId) throw new Error("MAX Portal Staging Access application ID does not match the approved application");

await removeStaleCiProbes(apps);

const portalPolicies = await api("GET", "/access/apps/" + portalExisting.id + "/policies");
const portalOwnerPolicies = portalPolicies.filter((p) => p.name === "MAX Portal owner access");
if (portalOwnerPolicies.length !== 1 || !Array.isArray(portalOwnerPolicies[0].include) ||
    portalOwnerPolicies[0].include.length !== 1 || !portalOwnerPolicies[0].include[0]?.email?.email ||
    !exactOwnerPolicy(portalOwnerPolicies[0], portalOwnerPolicies[0].include[0].email.email)) {
  throw new Error("MAX Portal Staging must already have one exact owner-only policy");
}
const ownerEmail = portalOwnerPolicies[0].include[0].email.email;

const portal = await ensurePublicApp({
  app: portalExisting,
  name: "MAX Portal Staging",
  domain: "max-portal-staging.openportalmax1.workers.dev",
  idpId: oneTimePin.id,
  ownerEmail,
});
const marketplace = await ensurePublicApp({
  app: marketplaceExisting,
  name: "MAX Marketplace Staging",
  domain: "marketplace-staging.openportalmax1.workers.dev",
  idpId: oneTimePin.id,
  ownerEmail,
});

console.log(JSON.stringify({
  organization: { name: org.name, auth_domain: org.auth_domain, deny_unmatched_requests: org.deny_unmatched_requests },
  identityProvider: { id: oneTimePin.id, type: "onetimepin" },
  applications: [portal, marketplace],
  access: "owner-only; no service-token bypass; stale CI probe credentials removed before provisioning",
}));
