import { EquipmentPassportPage } from "../pages/EquipmentDetailPage";
import { MediaEquipmentPassportPage } from "../pages/MediaEquipmentPassportPage";
import { ShelleyesEvaluationPassportPage, ShelleyesFieldStudyPage } from "../pages/ShelleyesEvaluationPages";
import { NyasiPassportPage } from "../pages/NyasiPassportPage";
import { Route, Switch } from "react-router-dom";
import { ArdhiPassportPage } from "../pages/ArdhiPassportPage";
import { MzigoPassportPage } from "../pages/MzigoPassportPage";
import { GenericPassportRoute, genericPassportRoutes } from "../pages/GenericPassportRoute";
import { GolfCartTechBuildPage } from "../pages/GolfCartTechBuildPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PowerControlModulePage } from "../pages/PowerControlModulePage";
import { CatalogPage } from "../pages/CatalogPage";
import { Mzigo27eCatalogPage } from "../pages/Mzigo27eCatalogPage";
import { LiveVestCatalogPage } from "../pages/LiveVestCatalogPage";
import { AttachmentPassportPage } from "../pages/AttachmentPassportPage";
import { lazy, Suspense } from "react";
import { workwearPreviewEnabled } from "../workwear/previewFlag";

// Owner-review hold: the Workwear landing page is code-split and only referenced
// when the preview flag is on, so production builds never include it.
const WorkwearPage = workwearPreviewEnabled ? lazy(() => import("../pages/WorkwearPage")) : null;
const workwearLanding = WorkwearPage ? () => <Suspense fallback={null}><WorkwearPage /></Suspense> : null;

export function App() {
  return (
    <Switch>
      <Route exact path="/" component={HomePage} />
      <Route exact path="/index.html" component={HomePage} />
      <Route exact path="/sp-med-cam-001.html" component={MediaEquipmentPassportPage} />
      <Route exact path="/shelleyes-s7p-evaluation.html" component={ShelleyesEvaluationPassportPage} />
      <Route exact path="/shelleyes-s7p-field-study.html" component={ShelleyesFieldStudyPage} />
      <Route exact path="/sp-ardhi-26.html" component={ArdhiPassportPage} />
      <Route exact path="/sp-mzigo-26.html" component={MzigoPassportPage} />
      <Route exact path="/sp-umba-26.html" render={() => <EquipmentPassportPage slug="sp-umba-26" />} />
      {genericPassportRoutes.map(route => <Route exact key={route.path} path={route.path} render={() => <GenericPassportRoute assetId={route.assetId} />} />)}
      <Route exact path="/sp-nyasi-26.html" component={NyasiPassportPage} />
      <Route exact path="/golf-cart-tech-build.html" component={GolfCartTechBuildPage} />
      <Route exact path="/catalog" component={CatalogPage} />
      <Route exact path="/catalog/" component={CatalogPage} />
      <Route exact path="/catalog/sp-pcm-001" component={PowerControlModulePage} />
      <Route exact path="/catalog/sp-pcm-001/" component={PowerControlModulePage} />
      <Route exact path="/catalog/sp-livevest-01" component={LiveVestCatalogPage} />
      <Route exact path="/catalog/sp-livevest-01/" component={LiveVestCatalogPage} />
      <Route exact path="/catalog/sp-mzigo-27e" component={Mzigo27eCatalogPage} />
      <Route exact path="/catalog/sp-mzigo-27e/" component={Mzigo27eCatalogPage} />
      <Route exact path="/attachments/:slug" render={({ match }) => <AttachmentPassportPage slug={match.params.slug} />} />
      <Route exact path="/attachments/:slug/" render={({ match }) => <AttachmentPassportPage slug={match.params.slug} />} />
      {workwearLanding && <Route exact path="/workwear" render={workwearLanding} />}
      {workwearLanding && <Route exact path="/workwear/" render={workwearLanding} />}
      <Route component={NotFoundPage} />
    </Switch>
  );
}
