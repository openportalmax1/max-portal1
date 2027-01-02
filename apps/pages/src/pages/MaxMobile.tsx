import { useMemo, useState } from "react";
import "./max-mobile.css";

type ServiceMode = "overview" | "carrier" | "screen" | "account" | "repairs";
type Ticket = { id: string; customer: string; model: string; issue: string; status: string; createdAt: string };

const serviceModes: { id: ServiceMode; label: string; description: string }[] = [
  { id: "overview", label: "Overview", description: "Device intake and service readiness" },
  { id: "carrier", label: "Carrier unlock", description: "Carrier eligibility and official unlock requests" },
  { id: "screen", label: "Screen recovery", description: "Owner-authorized forgotten credential recovery" },
  { id: "account", label: "FRP / Activation", description: "Google and Apple owner recovery" },
  { id: "repairs", label: "Repair desk", description: "Customer intake and service tickets" },
];

export default function MaxMobile() {
  const [mode, setMode] = useState<ServiceMode>("overview");
  const [customer, setCustomer] = useState("");
  const [model, setModel] = useState("");
  const [issue, setIssue] = useState("");
  const [carrier, setCarrier] = useState("");
  const [reference, setReference] = useState("");
  const [ownerConfirmed, setOwnerConfirmed] = useState(false);
  const [notice, setNotice] = useState("This workspace is a virtual service desk. Live device diagnostics require a separately deployed, authenticated device bridge.");
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const summary = useMemo(() => ({
    tickets: tickets.length,
    open: tickets.filter((ticket) => ticket.status === "Open").length,
  }), [tickets]);

  function createTicket(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ownerConfirmed) {
      setNotice("Confirm customer ownership or documented authorization before creating a service ticket.");
      return;
    }
    if (!customer.trim() || !model.trim() || !issue.trim()) {
      setNotice("Complete the customer/ticket reference, device model, and reported issue.");
      return;
    }
    const ticket: Ticket = {
      id: `MM-${Date.now().toString(36).toUpperCase()}`,
      customer: customer.trim(),
      model: model.trim(),
      issue: issue.trim(),
      status: "Open",
      createdAt: new Date().toISOString(),
    };
    setTickets((current) => [ticket, ...current]);
    setNotice(`Created ${ticket.id}. This draft currently exists only in this browser session; server-side persistence is not connected yet.`);
    setCustomer("");
    setModel("");
    setIssue("");
    setOwnerConfirmed(false);
  }

  function carrierCheck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ownerConfirmed) {
      setNotice("Confirm customer ownership or documented authorization before recording a carrier-unlock request.");
      return;
    }
    setNotice(`Carrier workflow recorded for ${carrier || "unspecified carrier"}${reference ? ` (reference ${reference})` : ""}. Eligibility and unlocking must be confirmed by the original carrier; no network lock has been changed by MAX MOBILE.`);
  }

  return (
    <div className="max-mobile">
      <header className="max-mobile__hero">
        <div>
          <div className="eyebrow">MAX APPLICATIONS · SERVICE OPERATIONS</div>
          <h1>MAX MOBILE<span className="title-dot">.</span></h1>
          <p>Professional multi-brand phone service, diagnostics intake and authorized recovery workflows.</p>
        </div>
        <span className="max-mobile__state"><i /> VIRTUAL WORKSPACE · PRE-RELEASE</span>
      </header>

      <div className="max-mobile__notice" role="status">{notice}</div>

      <section className="max-mobile__metrics" aria-label="Service desk summary">
        <article><span>Service tickets</span><strong>{summary.tickets}</strong><small>Current browser session</small></article>
        <article><span>Open tickets</span><strong>{summary.open}</strong><small>Not yet persisted to Portal-OS1</small></article>
        <article><span>Device bridge</span><strong className="is-pending">Not connected</strong><small>USB / ADB integration pending</small></article>
        <article><span>Security posture</span><strong className="is-ready">Authorized flows</strong><small>No security bypass functions</small></article>
      </section>

      <nav className="max-mobile__tabs" aria-label="MAX MOBILE service areas">
        {serviceModes.map((item) => (
          <button key={item.id} type="button" className={mode === item.id ? "is-active" : ""} onClick={() => setMode(item.id)} aria-pressed={mode === item.id}>
            <strong>{item.label}</strong><span>{item.description}</span>
          </button>
        ))}
      </nav>

      {mode === "overview" && (
        <div className="max-mobile__grid">
          <section className="panel">
            <div className="section-heading"><div><h2>Device connection</h2><p>Hardware access is not active in this virtual build.</p></div><span className="badge ready">Bridge pending</span></div>
            <div className="max-mobile__device-empty">
              <div className="max-mobile__device-icon">▣</div>
              <h3>No device bridge connected</h3>
              <p>The desktop ZIP uses local ADB. Portal-OS1 needs a separate, authenticated technician bridge or browser-supported device adapter before it can inspect a phone connected to a technician's workstation.</p>
              <ul><li>Android ADB / WebUSB adapter — not integrated</li><li>Apple device services adapter — not integrated</li><li>Manufacturer-specific diagnostics — not integrated</li></ul>
            </div>
          </section>
          <section className="panel">
            <div className="section-heading"><div><h2>Service capabilities</h2><p>Guided workflows available in this interface.</p></div></div>
            <div className="max-mobile__capability"><b>Carrier unlock</b><span>Eligibility and carrier-authorized request tracking</span></div>
            <div className="max-mobile__capability"><b>Forgotten screen credentials</b><span>Official owner recovery guidance and data-loss consent</span></div>
            <div className="max-mobile__capability"><b>FRP / Activation Lock</b><span>Google, Apple and authorized administrator recovery</span></div>
            <div className="max-mobile__capability"><b>Repair desk</b><span>Customer intake and session-only ticket drafts</span></div>
          </section>
        </div>
      )}

      {mode === "carrier" && (
        <section className="panel max-mobile__form-panel">
          <h2>Carrier unlock eligibility</h2>
          <p>Carrier unlocking is generally a carrier-side authorization. Record the request and verify the result with the carrier.</p>
          <form onSubmit={carrierCheck}>
            <label>Original carrier<input value={carrier} onChange={(event) => setCarrier(event.target.value)} placeholder="Carrier name" /></label>
            <label>Carrier request / case reference<input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Optional reference" /></label>
            <label className="max-mobile__check"><input type="checkbox" checked={ownerConfirmed} onChange={(event) => setOwnerConfirmed(event.target.checked)} /> I have verified ownership or documented authorization to service this device.</label>
            <button className="primary" type="submit">Record carrier workflow</button>
          </form>
          <div className="max-mobile__safety">MAX MOBILE does not alter IMEI/MEID identifiers, bypass carrier restrictions, or guarantee eligibility. The original carrier must approve and complete the unlock.</div>
        </section>
      )}

      {mode === "screen" && (
        <section className="panel max-mobile__guide">
          <h2>Forgotten screen PIN / password</h2>
          <p>Modern devices encrypt local data. A technician cannot promise data recovery without the correct credential.</p>
          <ol>
            <li>Verify the owner's identity and authorization to service the device.</li>
            <li>Identify manufacturer, exact model, OS version and available backup.</li>
            <li>Use the manufacturer's official account/device recovery route where available.</li>
            <li>If an official reset is required, obtain explicit written consent and explain that local data may be erased.</li>
            <li>After reset, the owner may need the previously associated account to complete setup.</li>
          </ol>
          <div className="max-mobile__safety">No PIN cracking, credential extraction, lock-screen exploit or security bypass is provided.</div>
        </section>
      )}

      {mode === "account" && (
        <div className="max-mobile__grid">
          <section className="panel max-mobile__guide">
            <h2>Android Factory Reset Protection</h2>
            <p>Guide the owner to recover the Google Account previously synced to the device, or contact the manufacturer/carrier with proof of ownership. A factory reset does not remove FRP.</p>
            <span className="badge ready">Owner / authorized support recovery</span>
          </section>
          <section className="panel max-mobile__guide">
            <h2>Apple Activation Lock</h2>
            <p>The owner should use the associated Apple Account, Apple's account-recovery process, or Apple's official support request with acceptable proof of purchase. Organization-owned devices require the authorized administrator.</p>
            <span className="badge ready">Owner / authorized administrator recovery</span>
          </section>
          <p className="max-mobile__safety max-mobile__grid-wide">No FRP bypass, Activation Lock bypass, unauthorized MDM removal, credential harvesting or exploit-based unlock is included.</p>
        </div>
      )}

      {mode === "repairs" && (
        <div className="max-mobile__grid">
          <section className="panel max-mobile__form-panel">
            <h2>New repair ticket</h2>
            <p>Ticket drafts are currently held in page memory only. Persistent storage and audit records are pending backend integration.</p>
            <form onSubmit={createTicket}>
              <label>Customer / ticket reference<input value={customer} onChange={(event) => setCustomer(event.target.value)} required /></label>
              <label>Device model<input value={model} onChange={(event) => setModel(event.target.value)} placeholder="Manufacturer and model" required /></label>
              <label>Reported issue<textarea value={issue} onChange={(event) => setIssue(event.target.value)} rows={3} required /></label>
              <label className="max-mobile__check"><input type="checkbox" checked={ownerConfirmed} onChange={(event) => setOwnerConfirmed(event.target.checked)} /> Customer ownership or service authorization verified.</label>
              <button className="primary" type="submit">Create session ticket</button>
            </form>
          </section>
          <section className="panel">
            <div className="section-heading"><div><h2>Recent tickets</h2><p>{tickets.length} session ticket(s)</p></div></div>
            {tickets.length === 0 ? <p className="max-mobile__empty">No tickets created in this session.</p> : <div className="max-mobile__ticket-list">{tickets.map((ticket) => <article key={ticket.id}><div><b>{ticket.id}</b><span>{ticket.status}</span></div><strong>{ticket.model}</strong><p>{ticket.customer} · {ticket.issue}</p><small>{new Date(ticket.createdAt).toLocaleString()}</small></article>)}</div>}
          </section>
        </div>
      )}
    </div>
  );
}
