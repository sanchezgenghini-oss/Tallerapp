const { useState, useRef } = React;
const XLSX_LIB = window.XLSX;

const FUEL_LEVELS = ["E", "1/8", "1/4", "3/8", "1/2", "5/8", "3/4", "7/8", "F"];
const VEHICLE_TYPES = ["Automóvil", "Camioneta", "SUV", "Pickup", "Van/Minivan", "Motocicleta", "Camión", "Otro"];
const PHOTO_LABELS = [
  { key: "frente", label: "Frente", icon: "⬆️" },
  { key: "trasera", label: "Trasera", icon: "⬇️" },
  { key: "lateral_der", label: "Lat. Derecho", icon: "➡️" },
  { key: "lateral_izq", label: "Lat. Izquierdo", icon: "⬅️" },
  { key: "interior", label: "Interior", icon: "🪑" },
  { key: "danos", label: "Daños", icon: "⚠️" },
];

const initialForm = {
  fecha: new Date().toISOString().split("T")[0],
  hora: new Date().toTimeString().slice(0, 5),
  tipoVehiculo: "", placas: "", marca: "", modelo: "", anio: "",
  color: "", numeroEconomico: "", kmEntrada: "", nivelCombustible: "1/4",
  trabajos: "", observaciones: "", cliente: "", telefono: "", asesor: "", fotos: {},
};

function FuelGauge({ value, onChange }) {
  const idx = FUEL_LEVELS.indexOf(value);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ background: "#1a1a2e", borderRadius: 12, padding: "10px 14px", border: "1px solid #2d2d4e", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 18 }}>⛽</span>
        <div style={{ flex: 1, display: "flex", gap: 3, alignItems: "center" }}>
          {FUEL_LEVELS.map((lvl, i) => (
            <button key={lvl} onClick={() => onChange(lvl)} style={{
              flex: 1, height: 28, border: "none", borderRadius: 4, cursor: "pointer",
              background: i <= idx ? (i <= 1 ? "#ef4444" : i <= 3 ? "#f59e0b" : "#22c55e") : "#2d2d4e",
              transition: "all 0.15s", opacity: i <= idx ? 1 : 0.4,
            }} />
          ))}
        </div>
        <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 13, minWidth: 28, textAlign: "right" }}>{value}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "0 2px" }}>
        <span style={{ color: "#64748b", fontSize: 10 }}>E</span>
        <span style={{ color: "#64748b", fontSize: 10 }}>F</span>
      </div>
    </div>
  );
}

function Field({ label, children, required }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
        {label}{required && <span style={{ color: "#f43f5e", marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  background: "#1a1a2e", border: "1px solid #2d2d4e", borderRadius: 10,
  color: "#e2e8f0", padding: "10px 14px", fontSize: 14, outline: "none",
  width: "100%", boxSizing: "border-box", fontFamily: "inherit", transition: "border-color 0.2s",
};
const selectStyle = { ...inputStyle, cursor: "pointer" };

function PhotoUploader({ fotos, onChange }) {
  const inputRefs = useRef({});
  const extraRef = useRef();
  const [lightbox, setLightbox] = useState(null);

  const handleFile = (key, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => onChange({ ...fotos, [key]: e.target.result });
    reader.readAsDataURL(file);
  };

  const removePhoto = (key, e) => {
    e.stopPropagation();
    const updated = { ...fotos };
    delete updated[key];
    onChange(updated);
  };

  const extraKeys = Object.keys(fotos).filter(k => !PHOTO_LABELS.map(p => p.key).includes(k));

  return (
    <>
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.93)", zIndex: 200,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
        }}>
          <div style={{ position: "relative" }}>
            <img src={lightbox} alt="foto" style={{ maxWidth: "100%", maxHeight: "85vh", borderRadius: 12, boxShadow: "0 0 40px rgba(99,102,241,0.3)" }} />
            <button onClick={() => setLightbox(null)} style={{
              position: "absolute", top: -14, right: -14, background: "#ef4444",
              border: "none", borderRadius: "50%", color: "white", width: 32, height: 32,
              fontSize: 18, cursor: "pointer", fontWeight: 700,
            }}>×</button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {PHOTO_LABELS.map(({ key, label, icon }) => {
          const src = fotos[key];
          return (
            <div key={key}>
              <input ref={el => inputRefs.current[key] = el} type="file" accept="image/*" capture="environment"
                style={{ display: "none" }} onChange={e => handleFile(key, e.target.files[0])} />
              <div onClick={() => src ? setLightbox(src) : inputRefs.current[key].click()} style={{
                position: "relative", height: 90, borderRadius: 10,
                border: `2px dashed ${src ? "#6366f1" : "#2d2d4e"}`,
                background: src ? "transparent" : "#1a1a2e",
                cursor: "pointer", overflow: "hidden", transition: "border-color 0.2s",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4,
              }}>
                {src ? (
                  <>
                    <img src={src} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)" }} />
                    <span style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontSize: 10, color: "white", fontWeight: 700 }}>{label}</span>
                    <button onClick={e => removePhoto(key, e)} style={{
                      position: "absolute", top: 4, right: 4, background: "#ef4444",
                      border: "none", borderRadius: "50%", color: "white", width: 20, height: 20,
                      fontSize: 12, cursor: "pointer", fontWeight: 700, lineHeight: 1,
                    }}>×</button>
                    <button onClick={e => { e.stopPropagation(); inputRefs.current[key].click(); }} style={{
                      position: "absolute", top: 4, left: 4, background: "rgba(99,102,241,0.85)",
                      border: "none", borderRadius: "50%", color: "white", width: 20, height: 20,
                      fontSize: 11, cursor: "pointer",
                    }}>✎</button>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: 20 }}>{icon}</span>
                    <span style={{ fontSize: 10, color: "#64748b", fontWeight: 600, textAlign: "center", lineHeight: 1.2 }}>{label}</span>
                    <span style={{ fontSize: 9, color: "#475569" }}>Toca para agregar</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {extraKeys.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 10 }}>
          {extraKeys.map(key => (
            <div key={key} style={{ position: "relative", height: 90, borderRadius: 10, overflow: "hidden", cursor: "pointer", border: "1px solid #2d2d4e" }}
              onClick={() => setLightbox(fotos[key])}>
              <img src={fotos[key]} alt="extra" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <button onClick={e => { e.stopPropagation(); removePhoto(key, e); }} style={{
                position: "absolute", top: 4, right: 4, background: "#ef4444",
                border: "none", borderRadius: "50%", color: "white", width: 20, height: 20,
                fontSize: 12, cursor: "pointer", fontWeight: 700,
              }}>×</button>
            </div>
          ))}
        </div>
      )}

      <input ref={extraRef} type="file" accept="image/*" multiple style={{ display: "none" }}
        onChange={e => Array.from(e.target.files).forEach(f => {
          const key = `extra_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          const reader = new FileReader();
          reader.onload = ev => onChange(prev => ({ ...prev, [key]: ev.target.result }));
          reader.readAsDataURL(f);
        })} />
      <button onClick={() => extraRef.current.click()} style={{
        width: "100%", padding: "9px", border: "1px dashed #2d2d4e",
        borderRadius: 10, background: "transparent", color: "#6366f1",
        fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginTop: 4,
      }}>+ Agregar más fotos</button>
    </>
  );
}

function PhotoStrip({ fotos }) {
  const [lightbox, setLightbox] = useState(null);
  const keys = Object.keys(fotos);
  if (keys.length === 0) return null;
  return (
    <>
      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.93)", zIndex: 200,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
        }}>
          <img src={lightbox} alt="foto" style={{ maxWidth: "100%", maxHeight: "85vh", borderRadius: 12 }} />
        </div>
      )}
      <div style={{ marginTop: 12 }}>
        <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
          Fotografías ({keys.length})
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {keys.map(key => {
            const label = PHOTO_LABELS.find(p => p.key === key)?.label || "Extra";
            return (
              <div key={key} onClick={() => setLightbox(fotos[key])} style={{
                position: "relative", width: 72, height: 72, borderRadius: 8,
                overflow: "hidden", cursor: "pointer", border: "1px solid #2d2d4e",
              }}>
                <img src={fotos[key]} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(0,0,0,0.65)", padding: "2px 3px" }}>
                  <span style={{ fontSize: 9, color: "white", fontWeight: 600 }}>{label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Section({ icon, title, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.05em", color: "#6366f1", textTransform: "uppercase" }}>{title}</span>
        <div style={{ flex: 1, height: 1, background: "linear-gradient(to right, #1e1e38, transparent)" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
    </div>
  );
}

function Grid({ items }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      {items.map(([label, value]) => (
        <div key={label} style={{ background: "#0f0f1a", borderRadius: 8, padding: "8px 10px" }}>
          <div style={{ color: "#64748b", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
          <div style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600, marginTop: 2 }}>{value}</div>
        </div>
      ))}
    </div>
  );
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [records, setRecords] = useState(() => {
    try { return JSON.parse(localStorage.getItem("taller_records") || "[]"); } catch { return []; }
  });
  const [view, setView] = useState("form");
  const [saved, setSaved] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const saveRecords = (newRecords) => {
    setRecords(newRecords);
    try { localStorage.setItem("taller_records", JSON.stringify(newRecords)); } catch(e) {}
  };

  const handleSave = () => {
    if (!form.placas || !form.tipoVehiculo || !form.modelo) {
      alert("Por favor completa: Tipo de Vehículo, Placas y Modelo.");
      return;
    }
    const newRecord = { ...form, id: Date.now(), folio: `REC-${String(records.length + 1).padStart(4, "0")}` };
    const updated = [newRecord, ...records];
    saveRecords(updated);
    setForm({ ...initialForm, fecha: new Date().toISOString().split("T")[0], hora: new Date().toTimeString().slice(0, 5) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const deleteRecord = (id, e) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar este registro?")) return;
    const updated = records.filter(r => r.id !== id);
    saveRecords(updated);
    if (selectedRecord?.id === id) setSelectedRecord(null);
  };

  const exportToExcel = () => {
    if (records.length === 0) { alert("No hay registros para exportar."); return; }
    const data = records.map(r => ({
      "Folio": r.folio, "Fecha": r.fecha, "Hora": r.hora, "Asesor": r.asesor,
      "Cliente": r.cliente, "Teléfono": r.telefono, "Tipo Vehículo": r.tipoVehiculo,
      "Marca": r.marca, "Modelo": r.modelo, "Año": r.anio, "Color": r.color,
      "Placas": r.placas, "No. Económico": r.numeroEconomico, "KM Entrada": r.kmEntrada,
      "Nivel Combustible": r.nivelCombustible, "Trabajos a Realizar": r.trabajos,
      "Observaciones": r.observaciones, "Fotos": Object.keys(r.fotos || {}).length,
    }));
    const ws = XLSX_LIB.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0]).map(k => ({ wch: Math.max(k.length, 16) }));
    const wb = XLSX_LIB.utils.book_new();
    XLSX_LIB.utils.book_append_sheet(wb, ws, "Recepciones");
    XLSX_LIB.writeFile(wb, `Recepciones_Taller_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const photoCount = Object.keys(form.fotos || {}).length;

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f1a", fontFamily: "'Syne', 'Segoe UI', sans-serif", color: "#e2e8f0" }}>
      <style>{`
        input:focus, select:focus, textarea:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
        input::placeholder, textarea::placeholder { color: #475569; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0f0f1a; }
        ::-webkit-scrollbar-thumb { background: #2d2d4e; border-radius: 2px; }
        select option { background: #1a1a2e; }
        .record-card:active { border-color: #6366f1 !important; }
        @keyframes slideIn { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: none; } }
        @keyframes pop { 0%,100%{transform:scale(1) translateX(-50%)} 50%{transform:scale(1.05) translateX(-50%)} }
        .toast { animation: pop 0.3s ease; }
        button:active { opacity: 0.8; }
      `}</style>

      {/* HEADER */}
      <div style={{
        background: "linear-gradient(135deg, #1e1b4b 0%, #0f0f1a 60%)",
        padding: "16px 16px 0", borderBottom: "1px solid #1e1e38",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
            }}>🔧</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.02em" }}>AutoRecepción</div>
              <div style={{ fontSize: 10, color: "#6366f1", fontWeight: 600, letterSpacing: "0.06em" }}>TALLER MECÁNICO</div>
            </div>
          </div>
          <button onClick={exportToExcel} style={{
            background: "linear-gradient(135deg, #059669, #10b981)",
            border: "none", borderRadius: 8, color: "white",
            padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer",
          }}>📊 Excel</button>
        </div>
        <div style={{ display: "flex" }}>
          {[["form", "📋 Nueva"], ["list", `📁 Registros (${records.length})`]].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={{
              flex: 1, padding: "10px 0", border: "none", background: "transparent",
              color: view === v ? "#6366f1" : "#64748b",
              fontWeight: 700, fontSize: 13, cursor: "pointer",
              borderBottom: `2px solid ${view === v ? "#6366f1" : "transparent"}`,
              transition: "all 0.2s", fontFamily: "inherit",
            }}>{label}</button>
          ))}
        </div>
      </div>

      {saved && (
        <div className="toast" style={{
          position: "fixed", top: 88, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg, #059669, #10b981)",
          color: "white", padding: "10px 24px", borderRadius: 20,
          fontWeight: 700, fontSize: 14, zIndex: 100, whiteSpace: "nowrap",
          boxShadow: "0 4px 20px rgba(16,185,129,0.4)",
        }}>✓ Vehículo registrado exitosamente</div>
      )}

      {/* FORM VIEW */}
      {view === "form" && (
        <div style={{ padding: "20px 16px 100px", maxWidth: 560, margin: "0 auto", animation: "slideIn 0.3s ease" }}>

          <Section icon="📅" title="Información General">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Fecha" required>
                <input type="date" style={inputStyle} value={form.fecha} onChange={e => set("fecha", e.target.value)} />
              </Field>
              <Field label="Hora" required>
                <input type="time" style={inputStyle} value={form.hora} onChange={e => set("hora", e.target.value)} />
              </Field>
            </div>
            <Field label="Asesor / Técnico">
              <input style={inputStyle} placeholder="Nombre del asesor" value={form.asesor} onChange={e => set("asesor", e.target.value)} />
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Cliente">
                <input style={inputStyle} placeholder="Nombre" value={form.cliente} onChange={e => set("cliente", e.target.value)} />
              </Field>
              <Field label="Teléfono">
                <input style={inputStyle} type="tel" placeholder="000-000-0000" value={form.telefono} onChange={e => set("telefono", e.target.value)} />
              </Field>
            </div>
          </Section>

          <Section icon="🚗" title="Datos del Vehículo">
            <Field label="Tipo de Vehículo" required>
              <select style={selectStyle} value={form.tipoVehiculo} onChange={e => set("tipoVehiculo", e.target.value)}>
                <option value="">Seleccionar tipo...</option>
                {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Marca">
                <input style={inputStyle} placeholder="Nissan, Toyota..." value={form.marca} onChange={e => set("marca", e.target.value)} />
              </Field>
              <Field label="Modelo" required>
                <input style={inputStyle} placeholder="Versa, Corolla..." value={form.modelo} onChange={e => set("modelo", e.target.value)} />
              </Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Año">
                <input style={inputStyle} type="number" placeholder="2024" value={form.anio} onChange={e => set("anio", e.target.value)} />
              </Field>
              <Field label="Color">
                <input style={inputStyle} placeholder="Blanco, Negro..." value={form.color} onChange={e => set("color", e.target.value)} />
              </Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Placas" required>
                <input style={{ ...inputStyle, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.1em" }}
                  placeholder="ABC-123-X" value={form.placas} onChange={e => set("placas", e.target.value.toUpperCase())} maxLength={10} />
              </Field>
              <Field label="No. Económico">
                <input style={inputStyle} placeholder="001, A-23..." value={form.numeroEconomico} onChange={e => set("numeroEconomico", e.target.value)} />
              </Field>
            </div>
          </Section>

          <Section icon="📊" title="Condición de Entrada">
            <Field label="Kilometraje de Entrada" required>
              <div style={{ position: "relative" }}>
                <input style={{ ...inputStyle, paddingRight: 50 }} type="number" placeholder="0" min="0"
                  value={form.kmEntrada} onChange={e => set("kmEntrada", e.target.value)} />
                <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", color: "#6366f1", fontSize: 12, fontWeight: 700 }}>KM</span>
              </div>
            </Field>
            <Field label="Nivel de Combustible" required>
              <FuelGauge value={form.nivelCombustible} onChange={v => set("nivelCombustible", v)} />
            </Field>
          </Section>

          <Section icon={`📷${photoCount > 0 ? " (" + photoCount + ")" : ""}`} title="Fotografías del Vehículo">
            <div style={{ background: "#12122a", borderRadius: 10, padding: "10px 12px", marginBottom: 4, border: "1px solid #1e1e38", fontSize: 12, color: "#64748b", lineHeight: 1.5 }}>
              📱 Toca cada recuadro para tomar foto o seleccionar de galería
            </div>
            <PhotoUploader fotos={form.fotos || {}} onChange={v => set("fotos", v)} />
          </Section>

          <Section icon="🔩" title="Trabajos a Realizar">
            <Field label="Descripción de trabajos" required>
              <textarea style={{ ...inputStyle, minHeight: 120, resize: "vertical", lineHeight: 1.6 }}
                placeholder={"• Cambio de aceite y filtro\n• Revisión de frenos\n• Alineación y balanceo..."}
                value={form.trabajos} onChange={e => set("trabajos", e.target.value)} />
            </Field>
            <Field label="Observaciones adicionales">
              <textarea style={{ ...inputStyle, minHeight: 80, resize: "vertical", lineHeight: 1.6 }}
                placeholder="Daños visibles, solicitudes del cliente..."
                value={form.observaciones} onChange={e => set("observaciones", e.target.value)} />
            </Field>
          </Section>

          <button onClick={handleSave} style={{
            width: "100%", padding: "16px",
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            border: "none", borderRadius: 14, color: "white",
            fontSize: 16, fontWeight: 800, cursor: "pointer",
            letterSpacing: "0.03em", boxShadow: "0 8px 24px rgba(99,102,241,0.35)",
            fontFamily: "inherit",
          }}>✓ REGISTRAR VEHÍCULO</button>
        </div>
      )}

      {/* LIST VIEW */}
      {view === "list" && (
        <div style={{ padding: "20px 16px 100px", maxWidth: 560, margin: "0 auto", animation: "slideIn 0.3s ease" }}>
          {records.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#475569" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🚗</div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>Sin registros aún</div>
              <div style={{ fontSize: 13, marginTop: 6 }}>Los vehículos registrados aparecerán aquí</div>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>{records.length} vehículo(s)</span>
                <button onClick={exportToExcel} style={{
                  background: "linear-gradient(135deg, #059669, #10b981)", border: "none",
                  borderRadius: 8, color: "white", padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer",
                }}>📊 Exportar Excel</button>
              </div>
              {records.map(r => (
                <div key={r.id} className="record-card"
                  onClick={() => setSelectedRecord(selectedRecord?.id === r.id ? null : r)}
                  style={{ background: "#12122a", border: "1px solid #1e1e38", borderRadius: 14, padding: 16, marginBottom: 12, cursor: "pointer", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, color: "white" }}>{r.folio}</span>
                        <span style={{ fontSize: 11, color: "#64748b" }}>{r.fecha} {r.hora}</span>
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>{r.marca} {r.modelo} {r.anio}</div>
                      <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 2 }}>{r.tipoVehiculo}{r.color ? " · " + r.color : ""}</div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 10 }}>
                      <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: "0.08em", color: "#6366f1" }}>{r.placas}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>⛽ {r.nivelCombustible}</div>
                      {Object.keys(r.fotos || {}).length > 0 && (
                        <div style={{ fontSize: 11, color: "#8b5cf6", marginTop: 2 }}>📷 {Object.keys(r.fotos).length}</div>
                      )}
                      <button onClick={e => deleteRecord(r.id, e)} style={{
                        marginTop: 6, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
                        borderRadius: 6, color: "#f87171", padding: "2px 8px", fontSize: 11, cursor: "pointer",
                      }}>🗑</button>
                    </div>
                  </div>

                  {selectedRecord?.id === r.id && (
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #1e1e38", animation: "slideIn 0.2s ease" }}>
                      <Grid items={[
                        ["No. Económico", r.numeroEconomico || "—"],
                        ["KM Entrada", r.kmEntrada ? `${Number(r.kmEntrada).toLocaleString()} km` : "—"],
                        ["Cliente", r.cliente || "—"],
                        ["Teléfono", r.telefono || "—"],
                        ["Asesor", r.asesor || "—"],
                      ]} />
                      {r.trabajos && (
                        <div style={{ marginTop: 12 }}>
                          <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Trabajos a Realizar</div>
                          <div style={{ background: "#0f0f1a", borderRadius: 8, padding: 10, fontSize: 13, color: "#e2e8f0", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{r.trabajos}</div>
                        </div>
                      )}
                      {r.observaciones && (
                        <div style={{ marginTop: 10 }}>
                          <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>Observaciones</div>
                          <div style={{ background: "#0f0f1a", borderRadius: 8, padding: 10, fontSize: 13, color: "#cbd5e1", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{r.observaciones}</div>
                        </div>
                      )}
                      <PhotoStrip fotos={r.fotos || {}} />
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App));
