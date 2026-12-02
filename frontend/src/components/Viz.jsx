import { BarChart, Bar, CartesianGrid, Line, LineChart, XAxis, YAxis, Text, Tooltip, ResponsiveContainer } from 'recharts'
import { useEffect, useState } from 'react';
import Nav from './Nav.jsx'

const API_URL = import.meta.env.VITE_API_URL;

const yTicks = [500000, 510000, 520000, 530000, 540000, 550000, 560000, 570000, 580000, 590000, 600000];

function Viz() {

  const [datasets, setDatasets] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const handle = async() => {
      try {
        const responses = await Promise.all([
          fetch("/data/water-use.json"),
          fetch("/data/household-water-consumption.json"),
          fetch("/data/waste-use.json"),
        ]);
        for (const res of responses) {
          if (!res.ok) throw new Error(`HTTP ${res.status} for ${res.url}`)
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

  {/*API not ready yet, so using local data for now*/}
  {/*useEffect(() => {
    const handle = async() => {
      try {
        const responses = await Promise.all([
          fetch(`${API_URL}/api/v1/charts/water-use`),
          fetch(`${API_URL}/api/v1/charts/household-water-consumption`),
          fetch(`${API_URL}/api/v1/charts/waste-use`),
        ]);
        for (const res of responses) {
          if (!res.ok) throw new Error(`API error ${res.status} for ${res.url}`)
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
  }, [])*/}

  if (error) return <p className="text-red-600 p-8">Couldn't load data: {error}</p>
  if (!datasets) return (
  <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
        {/* Background */}
        <Nav />
        <section className="pt-32 pb-20 pl-12 pr-12 px-6">
          <div className="max-w-6xl mx-auto text-center">
    
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            Loading…
            </h1>
          </div>
        </section>
  </div>
  )

  const { waterUseData, householdConsumptionData, wasteUseData } = datasets

  return (
    <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
        {/* Background */}
        <Nav />
        <section className="pt-32 pb-20 pl-12 pr-12 px-6">
          <div className="max-w-6xl mx-auto text-center">
    
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            Data Visualisation
            </h1>
            <p className="text-slate-600 mb-6 text-center">NSW Total Water consumption (Megalitres), 2023-24</p>
            <p className="text-slate-400 mb-6 text-left">Total water use minus total water supply (supply of distributed water, wastewater, reuse water, and return flows).</p>
            </div>

            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={waterUseData}>
                <XAxis dataKey="shortName" angle={-45} textAnchor="end" height={100} interval={0}  />

                <YAxis width={100} />
                <Tooltip
                  formatter={(value, waterConsumption) => [`${value.toLocaleString()} ML`]}
                  labelFormatter={(label) => {
                    const dataItem = waterUseData.find(d => d.shortName === label);
                    const fullName = dataItem.fullName;
                    return (
                      `${fullName}`
                    )
                  }}
                />
                <Bar dataKey="waterConsumption" fill="#10288C" />
              </BarChart>
            </ResponsiveContainer>

            <p className="text-slate-400 mb-6">Australian Bureau of Statistics (2025) 
              <a href="https://www.abs.gov.au/statistics/environment/environmental-accounts/water-account-australia/2023-24"
              className="text-underline hover:text-blue-400"> Water Account, Australia</a>
              , accessed 04 November 2026.</p>

            <p className="text-slate-600 mb-6 text-center">NSW Household Water consumption (Megalitres), by year</p>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={householdConsumptionData}>
                <CartesianGrid />

                <XAxis dataKey="year" angle={-45} textAnchor="end" height={100} interval={0}  />

                <YAxis width={100} ticks={yTicks} />
                
                <Line dataKey="consumption"/>
              </LineChart>
            </ResponsiveContainer>

            <p className="text-slate-400 mb-6">Australian Bureau of Statistics (2025) 
              <a href="https://www.abs.gov.au/statistics/environment/environmental-accounts/water-account-australia/2023-24"
              className="text-underline hover:text-blue-400"> Water Account, Australia</a>
              , accessed 04 November 2026.</p>


            <p className="text-slate-600 mb-6 text-center">Total Waste Generated (tonnes) 2016-17</p>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={wasteUseData} layout="vertical">
                <CartesianGrid />

                <XAxis type="number" dataKey="value" angle={-45} textAnchor="end" height={100} interval={0}  />
                <YAxis type="category" dataKey="industry" width={250}/>

                <Tooltip
                  formatter={(value) => [`${value.toLocaleString()} Tonnes`]}
                />
                <Bar dataKey="value" fill="#10288C"/>
              </BarChart>
            </ResponsiveContainer>

            <p className="text-slate-400 mb-6">Australian Bureau of Statistics (2020) 
              <a href="https://www.abs.gov.au/statistics/environment/environmental-accounts/waste-account-australia-experimental-estimates/2018-19"
              className="text-underline hover:text-blue-400"> Waste Account, Australia</a>
              , accessed 15 November 2026.</p>
        </section>
    </div>
  )
}

export default Viz