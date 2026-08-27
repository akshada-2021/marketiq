import ReactGA from "react-ga4";

const measurementId =
  import.meta.env.VITE_GA4_MEASUREMENT_ID;

if (measurementId) {
  ReactGA.initialize(measurementId);
}

export default ReactGA;