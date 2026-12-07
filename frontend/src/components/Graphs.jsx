import { BarChart, Bar, CartesianGrid, Line, LineChart, XAxis, YAxis, Text, Tooltip, ResponsiveContainer } from 'recharts'

const yTicks = [500000, 510000, 520000, 530000, 540000, 550000, 560000, 570000, 580000, 590000, 600000];

function Graphs({ datasets }) {

    const { waterUseData, householdConsumptionData, wasteUseData } = datasets

    return (
        <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
              <div className="max-w-6xl mx-auto text-center">
        
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
                Data Visualisation
                </h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <p className="text-slate-600 mb-6 text-center">NSW Total Water consumption (Megalitres), 2023-24</p>
                  <p className="text-slate-400 mb-6 text-left">Total water use minus total water supply (supply of distributed water, wastewater, reuse water, and return flows).</p>

                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={waterUseData}>
                      <XAxis dataKey="xaxis" angle={-45} textAnchor="end" height={100} interval={0}  />
      
                      <YAxis width={100} />
                      <Tooltip
                        formatter={(value, yaxis) => [`${value.toLocaleString()} ML`]}
                        labelFormatter={(label) => {
                          const dataItem = waterUseData.find(d => d.xaxis === label);
                          const fullName = dataItem.fullName;
                          return (
                            `${fullName}`
                          )
                        }}
                      />
                      <Bar dataKey="yaxis" fill="#10288C" />
                    </BarChart>
                  </ResponsiveContainer>
    
                  <p className="text-slate-400 mb-6">Australian Bureau of Statistics (2025) 
                    <a href="https://www.abs.gov.au/statistics/environment/environmental-accounts/water-account-australia/2023-24"
                    className="text-underline hover:text-blue-400"> Water Account, Australia</a>
                    , accessed 04 November 2026.</p>
                </div>
    
                <div>
                  <p className="text-slate-600 mb-6 text-center">NSW Household Water consumption (Megalitres), by year</p>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={householdConsumptionData}>
                      <CartesianGrid />
      
                      <XAxis dataKey="xaxis" angle={-45} textAnchor="end" height={100} interval={0}  />
      
                      <YAxis width={100} ticks={yTicks} />
                      
                      <Line dataKey="yaxis"/>
                    </LineChart>
                  </ResponsiveContainer>
      
                  <p className="text-slate-400 mb-6">Australian Bureau of Statistics (2025) 
                    <a href="https://www.abs.gov.au/statistics/environment/environmental-accounts/water-account-australia/2023-24"
                    className="text-underline hover:text-blue-400"> Water Account, Australia</a>
                    , accessed 04 November 2026.</p>
                </div>
    
                <div>
                  <p className="text-slate-600 mb-6 text-center">Total Waste Generated (tonnes) 2016-17</p>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={wasteUseData} layout="vertical">
                      <CartesianGrid />
      
                      <XAxis type="number" dataKey="xaxis" angle={-45} textAnchor="end" height={60} tick={{ fontSize: 12 }} interval={0}  />
                      <YAxis type="category" dataKey="yaxis" width={180} tick={{ fontSize: 12 }}/>
      
                      <Tooltip
                        formatter={(value) => [`${value.toLocaleString()} Tonnes`]}
                      />
                      <Bar dataKey="xaxis" fill="#10288C"/>
                    </BarChart>
                  </ResponsiveContainer>
      
                  <p className="text-slate-400 mb-6">Australian Bureau of Statistics (2020) 
                    <a href="https://www.abs.gov.au/statistics/environment/environmental-accounts/waste-account-australia-experimental-estimates/2018-19"
                    className="text-underline hover:text-blue-400"> Waste Account, Australia</a>
                    , accessed 15 November 2026.</p>
                </div>
            </div>
        </div>
      )
}

export default Graphs
