import Nav from './Nav.jsx'
import { useEffect, useState } from 'react'
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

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

export function createDashboard(name, chartIds) {
  return request("/dashboards", {
    method: "POST",
    body: JSON.stringify({ name, chart_ids: chartIds }),
  });
}

export function updateDashboard(id, patch) {
  return request(`/dashboards/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deleteDashboard(id) {
  await request(`/dashboards/${id}`, { method: "DELETE" });
}

// Based on https://codesandbox.io/p/sandbox/k260nyxq9v

// fake data generator
const getItems = (count) => {
  var res = Array.from({ length: count }, (v, k) => k).map(k => ({
    id: `item-${k}`,
    title: `Item ${k+1}`,
    img: `/favicon.svg`
  }));
  console.log("getItems", res);
  return res;
}

// a little function to help us with reordering the result
const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);

  return result;
};

const grid = 8;

const getItemStyle = (isDragging, draggableStyle) => ({
  // some basic styles to make the items look a bit nicer
  userSelect: "none",
  padding: grid * 2,
  margin: `0 0 ${grid}px 0`,

  // change background colour if dragging
  background: isDragging ? "lightgreen" : "grey",

  // styles we need to apply on draggables
  ...draggableStyle
});

const getListStyle = isDraggingOver => ({
  background: isDraggingOver ? "lightblue" : "lightgrey",
  padding: grid,
  width: 250
});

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

    //const [items, setItems] = useState(() => getItems(10));
    const [items, setItems] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const dashboards = await listDashboards();
                //console.log("Dashboards loaded successfully", dashboards);

                var dashboardsList = Array.from({ length: 0 });
                for (const dashboard of dashboards) {
                    const result = await getDashboard(dashboard.id);
                    //console.log("getDashboard", result);
                    dashboardsList.push(result);
                }

                //console.log("setItems", dashboardsList);
                setItems(dashboardsList);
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

            <div className="grid grid-cols-2 gap-6">
                {/* Dashboard */}
                <DragDropContext onDragEnd={(result) => onDragEnd(result, items, setItems)}>
                    <Droppable droppableId="droppable">
                    {(provided, snapshot) => (
                        <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        style={getListStyle(snapshot.isDraggingOver)}
                        >
                        {items.map((item, index) => (
                            <Draggable key={item.id} draggableId={item.id} index={index}>
                            {(provided, snapshot) => (
                                <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={getItemStyle(
                                    snapshot.isDragging,
                                    provided.draggableProps.style
                                )}
                                >
                                {item.title}
                                <img src={item.img} alt={item.title} className="w-full h-auto rounded-lg mb-4" />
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
        </div>
      </section>
    </div>
  )
}

export default Dashboards
