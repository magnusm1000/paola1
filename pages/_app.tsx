import { AppProps } from "next/app";
import Layout from "./components/Layout"; // 1. Layout importieren
//import 'survey-core/defaultV2.min.css';
//import 'survey-react-ui/survey.min.css'; // Optional, je nach Bedarf
import "../styles/output.css";
import "../styles/globals.css";


function MyApp({ Component, pageProps }: AppProps) {
  return (
    // 2. Jede Seite (`Component`) wird mit dem Layout umhüllt.
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

export default MyApp;
