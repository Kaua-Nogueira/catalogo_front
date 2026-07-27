import { createFileRoute } from "@tanstack/react-router";
import { SaasLandingPage } from "@/components/landing/saas-landing-page";

export const Route = createFileRoute("/landing")({
  component: LandingRoute,
});

function LandingRoute() {
  return <SaasLandingPage />;
}
