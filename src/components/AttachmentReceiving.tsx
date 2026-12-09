import type { AttachmentPassport } from "../types/equipment";
import { AttachmentSpecGrid } from "./AttachmentSpecGrid";
import { PassportFactoryGallery } from "./PassportFactoryGallery";
import { EquipmentWatch, publishedEquipmentVideos } from "./EquipmentWatch";
import "../styles/attachment-receiving.css";

const displayDate = (date: string) => new Intl.DateTimeFormat("en-US", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
}).format(new Date(`${date}T00:00:00Z`));

export function AttachmentReceiving({ item }: { item: AttachmentPassport }) {
  const receiving = item.receiving;
  if (!receiving) return null;
  const categories = ["Delivery", "Equipment Overview", "Manufacturer Identification", "Mounting and Fitment"] as const;
  const reference = receiving.manufacturerReference;
  const availableVideos = publishedEquipmentVideos(receiving.videoSlots.flatMap(slot => slot.publication ? [slot.publication.video] : []), item.passportId);
  const current = receiving.currentState;
  const statusClass = `attachment-status attachment-status--${item.status}`;
  const pendingChecks = receiving.commissioningChecklist.filter(check => check.status === "pending");
  const fieldUse = receiving.fieldUse;

  return <>
    <section className="section shell" id="attachment-procurement-timeline">
      <div className="section-heading"><div><p className="eyebrow">Lifecycle timeline</p><h2>From order to commissioning.</h2></div><p>{current ? `Dated history is preserved. Current status reflects the ${current.confirmationSource.toLowerCase()} recorded ${displayDate(current.confirmedAt)}.` : "Commercial completion and receiving do not authorize operation."}</p></div>
      <p className={statusClass}>{receiving.showroomStatusLabel}</p>
      <ol className="attachment-receiving-timeline" aria-label="Procurement and readiness milestones">
        {receiving.timeline.map(event => <li className={`is-${event.status}`} key={event.id}>
          <span className="attachment-receiving-timeline__status">{event.status === "completed" ? (event.historical ? "Complete · history" : "Complete") : "Pending"}</span>
          {event.date && <time dateTime={event.date}>{displayDate(event.date)}</time>}
          <h3>{event.label}</h3><p>{event.detail}</p>
        </li>)}
      </ol>
    </section>

    <section className="attachment-detail" id="grapple-freight"><div className="shell">
      <div className="section-heading"><div><p className="eyebrow">Freight history</p><h2>Delivered · Estes / ACME Logistics</h2></div><p>Physical delivery confirmed November 11, 2026. Shipment weight is not measured attachment weight.</p></div>
      <AttachmentSpecGrid fields={[
        { label: "Original carrier", value: receiving.freight.carrier },
        { label: "Final-mile carrier", value: receiving.freight.finalMileCarrier },
        { label: "Tracking / PRO", value: receiving.freight.pro },
        { label: "Shipped", value: displayDate(receiving.freight.shippedAt) },
        { label: "Delivered", value: displayDate(receiving.freight.deliveredAt) },
        { label: "Delivery location", value: receiving.freight.location },
        { label: "Freight service", value: receiving.freight.service },
        { label: "Shipment", value: receiving.freight.shipment },
      ]} />
    </div></section>

    <section className="section shell attachment-receiving-gallery" id="attachment-receiving-gallery">
      <div className="section-heading"><div><p className="eyebrow">Receiving gallery</p><h2>The actual attachment, not a catalog substitute.</h2></div><p>Approved owner photographs distinguish delivery evidence, equipment identification and the initial mounting evaluation. Each photograph is labeled with its capture context: November receiving and initial-fitment images are historical and show the attachment before the fitment correction. Photographs document visible condition only; current status comes from the dated owner confirmation.</p></div>
      {categories.map(category => {
        const entries = item.fieldEvidence?.filter(entry => entry.category === category) ?? [];
        const approved = entries.flatMap(entry => entry.status === "verified" && entry.image && entry.imageAlt ? [{
          id: entry.id, src: entry.image, originalSrc: entry.image, alt: entry.imageAlt,
          caption: entry.description, title: entry.title, equipmentId: item.passportId,
          width: entry.width, height: entry.height,
          source: "Owner-provided, approved public photograph",
          evidenceDate: entry.evidenceDate ?? receiving.freight.deliveredAt, lifecycle: entry.lifecycleContext ?? "Historical record",
          classification: category,
        }] : []);
        return <div className="attachment-receiving-gallery__group" key={category}>
          <h3>{category}</h3>
          {category === "Mounting and Fitment" && <p>Measurements are preliminary physical observations, not certified mounting dimensions. These November photographs show the initial fitment evaluation before the fitment correction and are kept as history.</p>}
          {approved.length > 0 && <PassportFactoryGallery media={approved} />}
          <div className="attachment-checklist">{entries.filter(entry => !approved.some(image => image.id === entry.id)).map(entry => <article className="attachment-check attachment-check--pending" key={entry.id}>
            <div className="attachment-check__top"><span>Public photograph missing</span></div>
            <h4>{entry.title}</h4><p>{entry.description}</p>
          </article>)}</div>
        </div>;
      })}
      <details className="attachment-manufacturer-reference">
        <summary>Official manufacturer image · secondary reference only</summary>
        <figure><img src={reference.src} alt={reference.alt} loading="lazy" decoding="async" /><figcaption>{reference.caption}</figcaption></figure>
      </details>
    </section>

    <section className="attachment-detail" id="attachment-commissioning"><div className="shell">
      <div className="section-heading"><div><p className="eyebrow">Commissioning checklist</p><h2>{pendingChecks.length === 0 ? "Commissioned." : current ? "Commissioned. Finish work remains." : "Received does not mean ready."}</h2></div><p>{current ? <>{current.note} Host machine: <a href="/equipment/sp-ardhi-26.html">{receiving.hostFleetId}</a>.</> : <>Planned host: <a href="/equipment/sp-ardhi-26.html">{receiving.hostFleetId}</a>. Commissioning checks are pending.</>}</p></div>
      <ul className="attachment-commissioning-list">{receiving.commissioningChecklist.map(check => <li className={`is-${check.status}`} key={check.id}>
        <span className={`attachment-status attachment-status--${check.status === "completed" ? "active" : "commissioning"}`}>{check.status === "completed" ? "Complete" : "Pending"}</span>
        <span>{check.label}{(check.date || check.basis) && <small className="attachment-commissioning-list__basis"><br />{check.date && <time dateTime={check.date}>{displayDate(check.date)}</time>}{check.date && check.basis && " · "}{check.basis}</small>}</span>
      </li>)}</ul>
      {current && <>
        {current.completionDateNote && <p className="attachment-receiving-notice">{current.completionDateNote}</p>}
        <p className="attachment-receiving-notice">{current.evidenceBoundary}</p>
      </>}
    </div></section>

    <section className="section shell" id="attachment-field-use">
      <div className="section-heading"><div><p className="eyebrow">{fieldUse.eyebrow}</p><h2>{fieldUse.title}</h2></div><p>{fieldUse.date && <><time dateTime={fieldUse.date}>{displayDate(fieldUse.date)}</time>. </>}{fieldUse.summary}</p></div>
      <p className="attachment-receiving-notice">{fieldUse.boundary}</p>
      {fieldUse.articleUrl && <p><a href={fieldUse.articleUrl}>Read the field study: {fieldUse.articleTitle ?? "Field study"}</a></p>}
    </section>

    <section className="section shell attachment-receiving-videos" id="attachment-videos" aria-labelledby="attachment-videos-title">
      <div className="section-heading"><div><p className="eyebrow">Watch the next chapters</p><h2 id="attachment-videos-title">From delivery to the first brush pile.</h2></div><p>Working titles only until a reviewed video is published. No publication date, thumbnail, duration or video URL is currently available. A video does not authorize service activation.</p></div>
      <div className="attachment-checklist">{receiving.videoSlots.map(slot => {
        const publication = slot.publication;
        const published = publication && availableVideos.some(video => video === publication.video);
        return <article className={`attachment-check${published ? "" : " attachment-check--pending"}`} key={slot.id} aria-labelledby={slot.id}>
          <div className="attachment-check__top"><span>{published ? "Published video" : slot.status}</span></div>
          {published && publication.thumbnail && <img src={publication.thumbnail.src} alt={publication.thumbnail.alt} width={publication.thumbnail.width} height={publication.thumbnail.height} loading="lazy" decoding="async" />}
          <h3 id={slot.id}>{published ? publication.video.title : slot.title}</h3>
          <p>{published ? publication.video.description : slot.description}</p>
          <ul>{slot.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
          {published && <p>{publication.duration && <>Duration: {publication.duration} · </>}Published <time dateTime={publication.video.publishedAt}>{publication.video.publishedAt}</time></p>}
        </article>;
      })}</div>
      {availableVideos.length > 0 && <EquipmentWatch videos={availableVideos} equipmentId={item.passportId} channelUrl="https://www.youtube.com/@SmashProHQ" emptyMessage="No approved published grapple videos are available." />}
    </section>
  </>;
}
