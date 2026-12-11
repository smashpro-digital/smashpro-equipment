import { Link } from "react-router-dom";
import { ButtonLink } from "../components/ButtonLink";
import { PageFrame } from "../components/PageFrame";
import { PageMetadata } from "../components/PageMetadata";
import {
  workwearCampaign,
  workwearCategory,
  workwearCollection,
  workwearEcosystem,
  workwearJourney,
  workwearModels,
  workwearProcurementStatus,
  type JourneyStatus,
  type WorkwearModel,
} from "../data/workwear";
import "../styles/workwear.css";

const journeyLabel: Record<JourneyStatus, string> = { completed: "Complete", in_progress: "In progress", pending: "Pending" };
const formatDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const href = (model: WorkwearModel) => `/equipment${model.publicPath}`;

/** Workwear collection landing page. Mirrors the Attachments showroom: one featured model, then the model listing. */
export default function WorkwearPage() {
  const featured = workwearModels.find((model) => model.featured) ?? workwearModels[0];
  const listing = workwearModels.filter((model) => model.id !== featured.id);
  return (
    <PageFrame>
      <PageMetadata
        title="SmashPro Workwear | Connected Workwear Product Passports"
        description={workwearCollection.summary}
        canonical={`https://smashpro.app/equipment${workwearCategory.landingPath}`}
        noindex
      />
      <nav className="shell breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Equipment</Link>
        <span>/</span>
        <span aria-current="page">Workwear</span>
      </nav>

      <section className="workwear-hero" aria-labelledby="workwear-title">
        <div className="shell">
          <p className="eyebrow">Workwear · {workwearCategory.code}</p>
          <h1 id="workwear-title">{workwearCollection.heading}</h1>
          <p className="workwear-hero__lede">{workwearCollection.summary}</p>
          <p className="workwear-hero__notice" role="note">
            <strong>Prototype development.</strong> Both models are in design review. Images are conceptual presentations derived from owner-selected renders, with the official SmashPro badge vector placed digitally on the front and rear logo patches. They are not supplier photographs or manufactured product.
          </p>
        </div>
      </section>

      <section className="attachment-showroom workwear-showroom" id="connected-workwear" aria-labelledby="connected-workwear-title">
        <div className="shell attachment-showroom__shell">
          <div className="attachment-showroom__intro">
            <div>
              <p className="eyebrow">Collection</p>
              <h2 id="connected-workwear-title">{workwearCollection.title}</h2>
            </div>
            <p>
              Every model has a Product Passport. Model identifiers name the design; each garment issued later receives its own serial, so assignment, inspection and replacement history follow the individual garment.
            </p>
          </div>

          <article className="attachment-feature workwear-feature" aria-labelledby="workwear-featured-title">
            <div className="attachment-feature__visual workwear-feature__visual">
              <img src={featured.frontView.url} width={featured.frontView.width} height={featured.frontView.height} alt={featured.frontView.alt} loading="eager" decoding="async" />
              <span className="attachment-feature__fleet">Conceptual render · not manufactured product</span>
            </div>
            <div className="attachment-feature__body">
              <div className="attachment-feature__topline">
                <span className="attachment-status attachment-status--ordered">{workwearProcurementStatus}</span>
                <span>Featured model</span>
              </div>
              <p className="attachment-feature__kicker">{featured.id}</p>
              <h3 id="workwear-featured-title">{featured.designation}</h3>
              <p className="attachment-feature__summary">{featured.summary}</p>
              <dl className="attachment-feature__facts">
                <div><dt>Assignment</dt><dd>{featured.assignment.label}</dd></div>
                <div><dt>Colourway</dt><dd>{featured.colourway}</dd></div>
                <div><dt>Product type</dt><dd>VST · Vest</dd></div>
                <div><dt>Development reference</dt><dd>{featured.developmentReference} (historical)</dd></div>
              </dl>
              <p className="workwear-feature__restriction">{featured.assignment.detail}</p>
              <div className="attachment-feature__capabilities">{featured.capabilities.map((item) => <span key={item}>{item}</span>)}</div>
              <div className="button-row attachment-feature__actions">
                <ButtonLink href={href(featured)}>View product passport</ButtonLink>
                <ButtonLink href="#manufacturing-journey" variant="outline">Manufacturing journey</ButtonLink>
              </div>
            </div>
          </article>

          <div className="attachment-type-grid workwear-model-grid">
            <section className="attachment-type-card" aria-labelledby="workwear-models-title">
              <div className="attachment-type-card__heading">
                <div><p className="eyebrow">{workwearCollection.title}</p><h3 id="workwear-models-title">Workwear models</h3></div>
                <span>{listing.length} {listing.length === 1 ? "passport" : "passports"}</span>
              </div>
              <div className="attachment-passport-list">
                {listing.map((model) => (
                  <a className="attachment-passport-row workwear-model-row" href={href(model)} key={model.id}>
                    <img className="attachment-passport-row__thumbnail" src={model.frontView.url} width={model.frontView.width} height={model.frontView.height} alt={model.frontView.alt} loading="lazy" decoding="async" />
                    <div>
                      <strong>{model.designation}</strong>
                      <span>{model.id} · {model.assignment.label}</span>
                      <p>{model.summary}</p>
                    </div>
                    <span className="attachment-status attachment-status--ordered">Design review</span>
                  </a>
                ))}
              </div>
            </section>
            <section className="attachment-type-card" aria-labelledby="workwear-ids-title">
              <div className="attachment-type-card__heading">
                <div><p className="eyebrow">Identification</p><h3 id="workwear-ids-title">{workwearCategory.identifierPattern}</h3></div>
              </div>
              <dl className="workwear-id-list">
                <div><dt>WRK</dt><dd>{workwearCategory.scope}</dd></div>
                <div><dt>VST</dt><dd>Vest product type. Further workwear product types join this one collection.</dd></div>
                <div><dt>Garment serials</dt><dd>Allocated to each issued garment on receipt. None allocated yet.</dd></div>
              </dl>
            </section>
          </div>
        </div>
      </section>

      <section className="section shell workwear-campaign" id="ss27-workwear" aria-labelledby="workwear-campaign-title">
        <figure className="workwear-campaign__poster">
          <img src={workwearCampaign.image.url} width={workwearCampaign.image.width} height={workwearCampaign.image.height} alt={workwearCampaign.image.alt} loading="lazy" decoding="async" />
        </figure>
        <div className="workwear-campaign__copy">
          <p className="eyebrow">{workwearCampaign.eyebrow}</p>
          <h2 id="workwear-campaign-title">{workwearCampaign.title}</h2>
          <p className="workwear-campaign__lede">{workwearCampaign.summary}</p>
          <ul className="workwear-campaign__pieces">
            {workwearCampaign.pieces.map((piece) => (
              <li key={piece.id}>
                <span className="workwear-campaign__id">{piece.id}</span>
                {"publicPath" in piece ? <Link to={piece.publicPath}>{piece.name}</Link> : <strong>{piece.name}</strong>}
                <small>{piece.state}</small>
              </li>
            ))}
          </ul>
          <p className="workwear-campaign__disclosure" role="note">{workwearCampaign.disclosure}</p>
        </div>
      </section>

      <section className="section shell workwear-journey" id="manufacturing-journey" aria-labelledby="workwear-journey-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Shared manufacturing journey</p>
            <h2 id="workwear-journey-title">Factory to field, documented once.</h2>
          </div>
          <p>
            Both prototype samples share one procurement. Each Passport adds its own model-specific milestones. Completed steps are owner-recorded; commercial details stay private.
          </p>
        </div>
        <ol className="workwear-journey__list">
          {workwearJourney.map((step, index) => (
            <li className={`workwear-journey__step is-${step.status.replace("_", "-")}`} key={step.id}>
              <span className="workwear-journey__index">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <div className="workwear-journey__top">
                  <h3>{step.label}</h3>
                  <span className="workwear-journey__state">{journeyLabel[step.status]}{step.date ? ` · ${formatDate(step.date)}` : ""}</span>
                </div>
                <p>{step.basis}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section shell workwear-ecosystem" id="workwear-ecosystem" aria-labelledby="workwear-ecosystem-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Connected field operations</p>
            <h2 id="workwear-ecosystem-title">Where workwear fits.</h2>
          </div>
          <p>Workwear is the physical platform. It does not make streaming, radio integration or gear management operational on its own.</p>
        </div>
        <div className="workwear-ecosystem__grid">
          {workwearEcosystem.map((item) => (
            <article key={item.system}>
              <h3>{item.system}</h3>
              <p>{item.role}</p>
              <small>{item.state}</small>
            </article>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}
