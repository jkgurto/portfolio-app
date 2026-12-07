import Chart from './Chart.jsx'
import Nav from './Nav.jsx'
import { useEffect, useState } from 'react'
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { FiPlus } from 'react-icons/fi';
import { FiX } from 'react-icons/fi';

const API_URL = import.meta.env.VITE_API_URL ?? "";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path, init) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    ...init,
  });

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

// ---- Dashboards ----

export async function listDashboards() {
  const data = await request("/dashboards");
  return data.dashboards;
}

export function getDashboard(id) {
  return request(`/dashboards/${id}`);
}

export async function createDashboard(name, chartId, chartDimension) {

    const dashboards = await listDashboards();
    //console.log("Dashboards loaded successfully", dashboards);

    var nextIndex = 0;
    for (const dashboard of dashboards) {
        if (dashboard.id == nextIndex) {
            ++nextIndex;
        }
    }

    return request(`/dashboards/${nextIndex}`, {
        method: "POST",
        body: JSON.stringify({title: name, chart_id : chartId, dimension: chartDimension}),
  });
}

export async function deleteDashboard(id) {
  await request(`/dashboards/${id}`, { method: "DELETE" });
}

async function loadDashboards(setItems) {
    const dashboards = await listDashboards();
    //console.log("Dashboards loaded successfully", dashboards);

    var dashboardsList = Array.from({ length: 0 });
    for (const dashboard of dashboards) {
        const result = await getDashboard(dashboard.id);
        //console.log("getDashboard", result);
        dashboardsList.push(result);
    }

    //console.log("loadDashboards", dashboardsList);
    setItems(dashboardsList);
}

// TODO look up chart list programmatically
async function onClickAddWaterUse(items, setItems) {
    onClickAdd("NEW water use", "water-use", "horizontal", items, setItems);
}

async function onClickAddHouseholdWaterConsumption(items, setItems) {
    onClickAdd("NEW water consumption", "household-water-consumption", "horizontal", items, setItems);
}

async function onClickAddHouseholdWasteUse(items, setItems) {
    onClickAdd("NEW waste use", "waste-use", "vertical", items, setItems);
}

async function onClickAdd(name, chartId, chartDimension, items, setItems) {

    try {
        const result = await createDashboard(name, chartId, chartDimension);
        //console.log("onClickAdd", result);
        if (!result) {
            loadDashboards(setItems);
        }
    }
    catch (err) {
        console.warn("onClickAdd", err);
    }
}


async function onClickDelete(itemId, items, setItems) {
    try {
        const result = await deleteDashboard(itemId);
        //console.log("onClickDelete", result);
        if (!result) {
            loadDashboards(setItems);
        }
    }
    catch(err) {
        console.warn("onClickDelete", err);
    }
}

// Based on https://codesandbox.io/p/sandbox/k260nyxq9v

// a little function to help us with reordering the result
const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);

  return result;
};


const onDragEnd = (result, inItems, setItems) => {
    // dropped outside the list
    if (!result.destination) {
        return;
    }

    const items = reorder(
        inItems,
        result.source.index,
        result.destination.index
    );

    setItems(items);
}

function Dashboards() {

    const [items, setItems] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                await loadDashboards(setItems);
            }
            catch (err) {
                setError(err.message);
            }
        }
        load();
    }, []);
  
    if (error) return <p className="text-red-600 p-8">Couldn't load data: {error}</p>
    if (!items) return (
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
    );

  return (
    <div className="w-full min-h-screen bg-zinc-100 text-black antialiased overflow-x-hidden">
      {/* Background */}
      <Nav />
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto text-center">

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            Dashboard Builder
            </h1>

            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-6 leading-relaxed">
            Drag and drop components to create custom dashboards.
            </p>

            {/* TODO populate programmatically */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pb-10">
                <button onClick={(result) => onClickAddWaterUse(items, setItems)} aria-label="Add dashboard"
                        className="relative w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-yellow-700 to-red-800 rounded-xl font-semibold text-lg hover:opacity-50 transition-colors shadow-lg shadow-black-500/25">
                <FiPlus className="absolute top-2 right-2" /> Add water use
                </button>
                <button onClick={(result) => onClickAddHouseholdWaterConsumption(items, setItems)} aria-label="Add dashboard"
                        className="relative w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-yellow-700 to-red-800 rounded-xl font-semibold text-lg hover:opacity-50 transition-colors shadow-lg shadow-black-500/25">
                <FiPlus className="absolute top-2 right-2" /> Add water consumption
                </button>
                <button onClick={(result) => onClickAddHouseholdWasteUse(items, setItems)} aria-label="Add dashboard"
                        className="relative w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-yellow-700 to-red-800 rounded-xl font-semibold text-lg hover:opacity-50 transition-colors shadow-lg shadow-black-500/25">
                <FiPlus className="absolute top-2 right-2" /> Add waste use
                </button>
            </div>

            {/* Dashboard */}
            <DragDropContext onDragEnd={(result) => onDragEnd(result, items, setItems)}>
                <Droppable droppableId="droppable" direction="vertical">
                {(provided, snapshot) => (
                    <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={`${snapshot.isDraggingOver && 'bg-blue-200'} bg-gray-200 px-8 py-8 rounded-xl w-full`}>
                    {items.map((item, index) => (
                        <Draggable key={item.id} draggableId={`${item.id}`} index={index}>
                        {(provided, snapshot) => (
                            <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}

                           className={`relative px-16 py-16 w-full rounded-xl ${snapshot.isDragging && 'bg-green-200'} bg-gray-500`}

                            // Merge inline styles to preserve library functionality
                            style={{
                            margin: "0 0 8px 8px",
                            ...provided.draggableProps.style,
                            // Optional: Override specific Tailwind conflicts if needed
                            // transform: provided.draggableProps.style?.transform, 
                            }}
                            >
                            <button onClick={(result) => onClickDelete(item.id, items, setItems)} aria-label="Remove dashboard"
                                className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-xl font-semibold text-lg hover:opacity-50 transition-colors">
                                <FiX />
                            </button>
                            {item.title}
                            <Chart chartId={item.chart_id} chartDimension={item.dimension} />
                            </div>
                        )}
                        </Draggable>
                    ))}
                    {provided.placeholder}
                    </div>
                )}
                </Droppable>
            </DragDropContext>
        </div>
      </section>
    </div>
  )
}

export default Dashboards
