import { AppProps } from "next/app";
import Layout from "../components/Layout"; // 1. Layout importieren
import { TourProvider } from "../contexts/TourContext";
import "survey-core/survey-core.min.css";
import "react-calendar/dist/Calendar.css";
import "../styles/output.css";
import "../styles/survey.css";
import "../styles/globals.css";

function MyApp({ Component, pageProps }: AppProps) {
    return (
        <TourProvider>
            <Layout>
                <Component {...pageProps} />
            </Layout>
        </TourProvider>
    );
}

export default MyApp;
