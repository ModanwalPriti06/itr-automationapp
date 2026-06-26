import StartRunForm from "./components/StartRunForm";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5000";

type Job = {
  jobId: string;
  panMasked: string;
  phase: string;
  status: string;
  updatedAt: string;
  result?: {
    userId?: string;
    password?: string;
  };
};

async function getJobs(): Promise<Job[]> {
  const res = await fetch(`${BACKEND_URL}/jobs`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Unable to load runs from the automation service");
  }

  return res.json();
}

export default async function HomePage() {
  const jobs = await getJobs();

  return (
    <main className="p-8 max-w-6xl mx-auto space-y-8">
      <section>
        <h1 className="text-4xl font-bold mb-2">Income Tax Automation Dashboard</h1>
        <p className="text-slate-600">
          Create a new credential generation run and inspect live automation events.
        </p>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold mb-4">Start new run</h2>
        <StartRunForm backendUrl={BACKEND_URL} />
      </section>

      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="text-2xl font-semibold">Recent runs</h2>
          <span className="text-sm text-slate-500">Total runs: {jobs.length}</span>
        </div>

        {jobs.length === 0 ? (
          <p className="text-slate-600">No runs yet. Start one to see live events and credential results.</p>
        ) : (
          <div className="grid gap-4">
            {jobs.map((job) => (
              <a
                key={job.jobId}
                href={`/runs/${job.jobId}`}
                className="block rounded-3xl border border-slate-200 p-5 transition hover:border-slate-400 hover:bg-slate-50"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-slate-900">{job.panMasked}</p>
                    <p className="text-sm text-slate-500">Run ID: {job.jobId}</p>
                  </div>
                  <div className="text-right text-sm text-slate-700">
                    <p>Status: <span className="font-medium">{job.status}</span></p>
                    <p>Phase: <span className="font-medium">{job.phase}</span></p>
                    <p>Updated: {new Date(job.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
                {job.result?.userId ? (
                  <div className="mt-4 text-sm text-slate-700">
                    <p className="font-medium">Generated credentials</p>
                    <p>User ID: {job.result.userId}</p>
                    <p>Password: {job.result.password}</p>
                  </div>
                ) : null}
              </a>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
