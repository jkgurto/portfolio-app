import { useEffect, useState } from 'react';
import Nav from './Nav.jsx'
import Graphs from './Graphs.jsx';

const API_URL = import.meta.env.VITE_API_URL;

function Viz() {

  const [datasets, setDatasets] = useState(null)
  const [error, setError] = useState(null)

  // Toggle using API hosting or fallback local data.
  var isLive = true
  //var isLive = false

  useEffect(() => {
    const handle = async() => {
      try {
        var responses = null

        // Attempt to fetch data from the backend API first, if it fails, fallback to local JSON files.
        if (isLive) {
          responses = await Promise.all([
            fetch(`${API_URL}/api/v1/charts/water-use`),
            fetch(`${API_URL}/api/v1/charts/household-water-consumption`),
            fetch(`${API_URL}/api/v1/charts/waste-use`),
          ]);
          for (const res of responses) {
            if (!res.ok) {
              console.log(`API error ${res.status} for ${res.url}`)
              isLive = false
            }
          }
        }

        // If API is not OK, fallback to local JSON files.
        if (!isLive) {
          responses = await Promise.all([
          fetch("/data/water-use.json"),
          fetch("/data/household-water-consumption.json"),
          fetch("/data/waste-use.json"),
          ]);
          for (const res of responses) {
            if (!res.ok) throw new Error(`HTTP ${res.status} for ${res.url}`)
          }
        }

        const [waterUseData, householdConsumptionData, wasteUseData] = await Promise.all(
          responses.map(res => res.json())
        )
        setDatasets({ waterUseData, householdConsumptionData, wasteUseData })
      } catch (err) {
        setError(err.message)
      }
    }
    handle()
  }, [])

  if (error) return <p className="text-red-600 p-8">Couldn't load data: {error}</p>
  if (!datasets) return (
  <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
        {/* Background */}
        <Nav />
        <section className="pt-32 pb-20 pl-12 pr-12 px-6">
          <div className="max-w-6xl mx-auto text-center">
    
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 pb-20">
            Loading…
            </h1>
          </div>
        </section>
  </div>
  )

  // Render the graphs with local data, but omit the API information if the API is not OK.
  if (!isLive) {
     return (
      <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
        {/* Background */}
        <Nav />
        <section className="pt-32 pb-20 pl-12 pr-12 px-6">
          <Graphs datasets={datasets} />
          <div className="max-w-6xl mx-auto text-center">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-center">
              Backend API data source
              </h1>
              <span
                className="ml-2 rounded-full px-2.5 py-0.5 text-xs uppercase tracking-wide border border-amber-600 bg-amber-50 text-amber-700"
                title="Live API unreachable — showing cached data"
              >
                {isLive ? "live" : "cached"}
              </span>
          </div>
          <div className="max-w-6xl mx-auto text-left">
              <p className="text-slate-600 mb-6 pt-5">
                Backend API at <a href="https://api.jacqui3d.com/api/v1/charts"
                  className="text-underline hover:text-blue-400">https://api.jacqui3d.com/api/v1/charts</a> is unavailable.
                Using local JSON files in the frontend public/data directory instead.
              </p>
              
          </div>
        </section>
      </div>
     )
  }

  // Render the graphs with API data and include the API information if the API is OK.
  return (
    <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
        {/* Background */}
        <Nav />
        <section className="pt-32 pb-20 pl-12 pr-12 px-6">
          <Graphs datasets={datasets} />
          <div className="max-w-6xl mx-auto text-center">
      
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-center">
              Backend API data source
              </h1>
              <span
                className="ml-2 rounded-full px-2.5 py-0.5 text-xs uppercase tracking-wide border border-green-700 bg-green-50 text-green-700"
                title="Data fetched live from the API"
              >
                {isLive ? "live" : "cached"}
              </span>
          </div>
          <div className="max-w-6xl mx-auto text-left">
              <p className="text-slate-600 mb-6 pt-5">
                Data fetched from the backend API at <a href="https://api.jacqui3d.com/api/v1/charts"
                  className="text-underline hover:text-blue-400">https://api.jacqui3d.com/api/v1/charts</a>.
              </p>
              <p className="text-slate-600 mb-6">
                Documentation for the API is available at <a href="https://api.jacqui3d.com/docs"
                  className="text-underline hover:text-blue-400">https://api.jacqui3d.com/docs</a>.
              </p>
              <p className="text-slate-600 mb-6">
                Data is processed from ABS CSV files into JSON format by <a href="https://github.com/jkgurto/portfolio-analytics"
                  className="text-underline hover:text-blue-400">portfolio-analytics pipeline</a>.
              </p>
              <p className="text-slate-600 mb-6">
                Then it is served by a FastAPI application, running in a Docker container on AWS EC2, behind a Caddy reverse proxy that handles HTTPS. The frontend is hosted on Netlify.
              </p>
              <p className="text-slate-600 mb-6">
                The request path is as follows: Netlify (React/Recharts) → https://api.jacqui3d.com → Caddy (HTTPS 443) → FastAPI container (8000, internal only).
              </p>
              
          </div>
        </section>
    </div>
  )
}

export default Viz