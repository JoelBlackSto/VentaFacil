import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [tipo, setTipo] = useState("venta");
  const [articulo, setArticulo] = useState("");
  const [monto, setMonto] = useState("");
  const [movimientos, setMovimientos] = useState([]);

  // Cargar movimientos
  useEffect(() => {
    fetchMovimientos();

    const subscription = supabase
      .channel("movimientos-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "movimientos" },
        () => {
          fetchMovimientos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // Obtener movimientos
  const fetchMovimientos = async () => {
    const { data, error } = await supabase
      .from("movimientos")
      .select("id, tipo, articulo, monto, fecha")
      .order("fecha", { ascending: false });

    if (error) {
      console.error("❌ Error al obtener movimientos:", error.message);
      return;
    }

    setMovimientos(data || []);
  };

  // Insertar movimiento
  const agregarMovimiento = async () => {
    if (!articulo || !monto) return;

    const { error } = await supabase.from("movimientos").insert([
      {
        tipo,
        articulo,
        monto: Number(monto),
      },
    ]);

    if (error) {
      console.error("❌ Error al insertar movimiento:", error.message);
    } else {
      setArticulo("");
      setMonto("");
      fetchMovimientos();
    }
  };

  // Filtrar ventas y compras
  const ventas = movimientos.filter((m) => m.tipo === "venta");
  const compras = movimientos.filter((m) => m.tipo === "compra");

  // Calcular totales
  const totalVentas = ventas.reduce((acc, m) => acc + Number(m.monto), 0);
  const totalCompras = compras.reduce((acc, m) => acc + Number(m.monto), 0);
  const totalFinal = totalVentas - totalCompras;

  return (
    <div className="min-h-screen bg-indigo-50 p-6">
      <h1 className="text-3xl font-bold text-indigo-700 mb-6">VentaFácil</h1>

      {/* Formulario */}
      <div className="bg-white shadow rounded-xl p-4 mb-6">
        <div className="flex space-x-2 mb-3">
          <button
            onClick={() => setTipo("venta")}
            className={`px-4 py-2 rounded-lg ${
              tipo === "venta" ? "bg-indigo-600 text-white" : "bg-gray-200"
            }`}
          >
            Venta
          </button>
          <button
            onClick={() => setTipo("compra")}
            className={`px-4 py-2 rounded-lg ${
              tipo === "compra" ? "bg-indigo-600 text-white" : "bg-gray-200"
            }`}
          >
            Compra
          </button>
        </div>

        <input
          className="w-full border rounded-lg p-2 mb-2"
          placeholder="Artículo"
          value={articulo}
          onChange={(e) => setArticulo(e.target.value)}
        />
        <input
          type="number"
          className="w-full border rounded-lg p-2 mb-2"
          placeholder="Monto"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
        />
        <button
          onClick={agregarMovimiento}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg"
        >
          Añadir {tipo === "venta" ? "Venta" : "Compra"}
        </button>
      </div>

      {/* Totales */}
      <div className="bg-white shadow rounded-xl p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3">Resumen</h2>
        <p className="text-green-600 font-bold">
          Total Ventas: ${totalVentas.toLocaleString()}
        </p>
        <p className="text-red-600 font-bold">
          Total Compras: ${totalCompras.toLocaleString()}
        </p>
        <p className="text-indigo-700 font-bold text-lg mt-2">
          Total Final: ${totalFinal.toLocaleString()}
        </p>
      </div>

      {/* Historial de Ventas */}
      <div className="bg-white shadow rounded-xl p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3 text-green-600">
          Historial de Ventas
        </h2>
        {ventas.length === 0 ? (
          <p className="text-gray-500">No hay ventas registradas</p>
        ) : (
          <ul>
            {ventas.map((m) => (
              <li key={m.id} className="flex justify-between py-2 border-b">
                <span>{m.articulo}</span>
                <span className="text-green-600">
                  +${Number(m.monto).toLocaleString()}
                </span>
                <span className="text-sm text-gray-500">
                  {m.fecha ? new Date(m.fecha).toLocaleString() : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Historial de Compras */}
      <div className="bg-white shadow rounded-xl p-4">
        <h2 className="text-xl font-semibold mb-3 text-red-600">
          Historial de Compras
        </h2>
        {compras.length === 0 ? (
          <p className="text-gray-500">No hay compras registradas</p>
        ) : (
          <ul>
            {compras.map((m) => (
              <li key={m.id} className="flex justify-between py-2 border-b">
                <span>{m.articulo}</span>
                <span className="text-red-600">
                  -${Number(m.monto).toLocaleString()}
                </span>
                <span className="text-sm text-gray-500">
                  {m.fecha ? new Date(m.fecha).toLocaleString() : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
