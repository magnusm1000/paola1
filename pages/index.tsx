import Head from "next/head";

// process.env.NEXT_PUBLIC_ROOT_URL = ""; // AE: WORKAROUND - um Frontend nutzen zu können
export default function Home() {
  return(
    <div className="container">
        <Head>
            <title>seas</title>
            <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL +"/favicon.ico"} />
        </Head>
        
        <div className="grid gap-3 grid-cols-2">
          <div className="col-span-2 text-3xl font-bold text-center">
            Assess yourself!
          </div>
          <a className="btn" href={process.env.NEXT_PUBLIC_ROOT_URL +"/self_assessment"}>Student</a>
          <a className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/teach"}>Teacher</a>
        </div>
    </div>
  ) 
}