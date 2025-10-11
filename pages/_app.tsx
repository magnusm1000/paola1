import { AppProps } from "next/app";
import Layout from "../components/Layout"; // 1. Layout importieren
import "../styles/output.css";
import "../styles/globals.css";
import "../styles/survey.css";


function MyApp({ Component, pageProps }: AppProps) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

export default MyApp;
