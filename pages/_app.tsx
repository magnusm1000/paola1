import { AppProps } from "next/app";
import Layout from "../components/Layout"; // 1. Layout importieren
import "survey-core/survey-core.min.css";
import "../styles/output.css";
import "../styles/survey.css";
import "../styles/globals.css";

function MyApp({ Component, pageProps }: AppProps) {
    return (
        <Layout>
            <Component {...pageProps} />
        </Layout>
    );
}

export default MyApp;
