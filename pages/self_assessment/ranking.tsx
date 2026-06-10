import Head from "next/head";

const names = ["Julia C.", "Percy21", "Jean Doe (You)", "Lizzz", "Fil A."];

export default function Home() {
  return (
    <div className="container">
      <Head>
        <title>seas</title>
        <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL + "/paola/favicon.ico"} />
      </Head>

      <div className="grid gap-3 grid-cols-2">
        <div className="col-span-2 text-3xl font-bold text-center">Ranking (Mock)</div>
        <table className="col-span-2">
          <tr className="text-stone-300">
            <th>Rank</th>
            <th>Nickname</th>
            <th>Points</th>
          </tr>
          {names.map((n, i) => {
            let points = 30 - n.length + (50 - 15 * i);
            return (
              <tr
                className={
                  "border-t-2 border-gray-200" + (n.includes("You") ? " bg-green-100 text-lg" : " hover:bg-gray-200")
                }
                key={i}
              >
                <td className={"p-2"}>{i + 1}</td>
                <td className={"p-2"}>{n}</td>
                <td className={"p-2"}>
                  <div className="mood-neutral rounded-full h-4" style={{ width: `${points}px` }}></div>
                </td>
              </tr>
            );
          })}
        </table>
        <a className="btn" href={process.env.NEXT_PUBLIC_ROOT_URL + "/self_assessment/mock"}>
          Dashboard
        </a>
        <a className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL + "/self_assessment/mock"}>
          Back
        </a>
      </div>
    </div>
  );
}
