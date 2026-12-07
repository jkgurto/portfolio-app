import { useEffect, useState } from 'react';
import { BarChart, Bar, CartesianGrid, Line, LineChart, XAxis, YAxis, Text, Tooltip, ResponsiveContainer } from 'recharts'

const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function getChart(chartId) {
    const res = await fetch(`${API_URL}/api/v1/charts/${chartId}`);
    if (res.status === 204) {
      return undefined;
    }
  
    if (!res.ok) {
      let detail = "";
      try {
        const body = await res.json();
        detail = body?.detail ? `: ${body.detail}` : "";
      } catch {
        // body wasn't JSON
        console.warn("Response body was not JSON", res);
      }
      throw new ApiError(res.status, `HTTP ${res.status}${detail}`);
    }
  
    //console.log("Request successful", res);
    return res.json();
}

function Chart(props) {

    const [dataset, setDataset] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        const handle = async() => {
        try {
            const res = await getChart(props.chartId);
            //console.log("res", res);
            setDataset(res)
        }
        catch (err) {
        setError(err.message)
      }
    }
    handle()
  }, [])

    const data = dataset
    if (!data) return <p className="text-red-600 p-8">Couldn't load data {error}</p>

    if (props.chartDimension == "horizontal") {
        return (
        <div className="w-full bg-zinc-100 text-black antialiased overflow-x-hidden">

            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data}>
                <XAxis dataKey="xaxis" angle={-45} textAnchor="end" height={100} interval={0}  />

                <YAxis width={100} />

                <Bar dataKey="yaxis" fill="#10288C" />
                </BarChart>
            </ResponsiveContainer>
        </div>
        )
    }
    else { // "vertical"
        return (
        <div className="w-full bg-zinc-100 text-black antialiased overflow-x-hidden">

            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data} layout="vertical">
                <CartesianGrid />

                <XAxis type="number" dataKey="xaxis" angle={-45} textAnchor="end" height={100} interval={0}  />
                <YAxis type="category" dataKey="yaxis" width={180} tick={{ fontSize: 12 }}/>

                <Bar dataKey="xaxis" fill="#10288C"/>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
    }
}

export default Chart