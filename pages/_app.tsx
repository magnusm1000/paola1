import { AppProps } from "next/app";
import { useRouter } from "next/router";
import Layout from "../components/Layout"; // 1. Layout importieren
import { TourProvider } from "../contexts/TourContext";
import { CourseProvider } from "../contexts/CourseContext";
import { StudyProvider } from "../contexts/StudyContext";
import "survey-core/survey-core.min.css";
import "react-calendar/dist/Calendar.css";
import "../styles/output.css";
import "../styles/survey.css";
import "../styles/globals.css";

// nav bar auslassen
const NO_LAYOUT_PATHS = ["/login"];

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const hideLayout = NO_LAYOUT_PATHS.includes(router.pathname);

  return (
    <TourProvider>
      <CourseProvider>
        <StudyProvider>
          {hideLayout ? (
            <Component {...pageProps} />
          ) : (
            <Layout>
              <Component {...pageProps} />
            </Layout>
          )}
        </StudyProvider>
      </CourseProvider>
    </TourProvider>
  );
}

export default MyApp;
