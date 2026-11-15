import assert from "node:assert/strict";
import { compilePlans, syncFlow, renderPlan } from "../flowToViews.js";
import { createProject } from "../project.js";
let i=0; const N=(type,label,extra={})=>({id:`n${++i}`,type,position:{x:i*100,y:0},data:{label,subtitle:"",description:"",...extra}});
const E=(s,t,port="out",dashed=false,lab="")=>({id:`e${s.id}${t.id}${port}`,source:s.id,sourcePort:port,target:t.id,targetPort:"in",data:{label:lab,dashed}});
const trg=N("n8n.trigger","Menú Visitas");
const bandeja=N("n8n.screen","Bandeja de visitas",{subtitle:"listado",description:"Código: texto\nCliente: texto\nEstado: texto"});
const nueva=N("n8n.action","Nueva visita");
const registro=N("n8n.screen","Registro de visita");
const reg=N("n8n.action","Registrar visita",{description:"Cliente: lista (ACME|Globex)\nFecha: fecha\nHoras: número"});
const dec=N("n8n.decision","¿Requiere repuesto?",{trueLabel:"Sí",falseLabel:"No"});
const rep=N("n8n.action","Solicitar repuesto",{description:"Repuesto: texto\nCantidad: número"});
const al=N("n8n.alert","Notificar cliente",{subtitle:"correo"});
const det=N("n8n.screen","Detalle de visita",{subtitle:"detalle"});
const editar=N("n8n.action","Editar");
const suelto=N("n8n.action","Huérfano");
const d={nodes:[trg,bandeja,nueva,registro,reg,dec,rep,al,det,editar,suelto],edges:[
 E(trg,bandeja),E(bandeja,nueva),E(nueva,registro),E(registro,reg),E(reg,dec),E(dec,rep,"true"),E(rep,det),E(dec,al,"false"),E(al,det),E(det,editar),E(editar,registro)]};
const {plans,unassigned}=compilePlans(d);
assert.deepEqual(plans.map(p=>p.title),["Bandeja de visitas","Registro de visita","Detalle de visita"],"solo las Pantallas crean pantallas");
assert.equal(plans[0].template,"list"); assert.deepEqual(plans[0].openedBy,["Menú Visitas"]);
assert.equal(plans[0].commands[0].text,"Nueva visita"); assert.equal(plans[0].commands[0].navs[0].target,"Registro de visita");
assert.equal(plans[1].body[0].k,"form"); assert.equal(plans[1].body[0].fields.length,3);
assert.equal(plans[1].body[1].k,"decision"); assert.deepEqual(plans[1].body[1].branches.map(b=>b.label),["Sí","No"]);
assert.equal(plans[1].body[1].branches[0].body[0].k,"form","rama Sí construye su formulario");
assert.equal(plans[1].body[1].branches[1].body[0].k,"alert");
assert.deepEqual(plans[2].backTo.map(b=>b.target),["Registro de visita"]);
assert.deepEqual(plans[1].backTo.map(b=>b.target).sort(),["Bandeja de visitas","Detalle de visita"]);
assert.deepEqual(unassigned.map(u=>u.label),["Huérfano"]);
// render y sincronización idempotente
plans.forEach(renderPlan);
const p0=createProject(); const p1=syncFlow(p0,d); assert.equal(p1.frames.length,3); assert.equal(syncFlow(p1,d),p1,"idempotente");
// cambio en lógica -> solo cambia la pantalla afectada
const d2={...d,nodes:d.nodes.map(n=>n.id===rep.id?{...n,data:{...n.data,description:"Repuesto: texto"}}:n)};
const p2=syncFlow(p1,d2); assert.equal(p2.frames[0],p1.frames[0]); assert.notEqual(p2.frames[1],p1.frames[1]);
// ciclo sin pantallas no cuelga
const a=N("n8n.screen","A"),b=N("n8n.action","x"),c=N("n8n.action","y");
compilePlans({nodes:[a,b,c],edges:[E(a,b),E(b,c),E(c,b)]});
// diagrama sin pantallas: no genera frames
assert.equal(syncFlow(p0,{nodes:[nueva],edges:[]}),p0);
console.log("OK flowToViews: 15 verificaciones");

// ── Sincronización inversa (Diseño → Flujo)
import { flowPatchFor, rewriteFieldLabel, compilePlans as cp2, renderPlan as rp2 } from "../flowToViews.js";
assert.equal(rewriteFieldLabel("Ayuda\nCliente: lista (A|B)\nFecha: fecha", 1, "Fecha de visita"), "Ayuda\nCliente: lista (A|B)\nFecha de visita: fecha");
{
  const { plans: ps } = cp2(d);
  const tree = rp2(ps[1]);
  const all = []; const walkT = (n) => { all.push(n); (n.children || []).forEach(walkT); }; walkT(tree);
  assert.deepEqual(tree.bind.title, { target: "node", id: registro.id, field: "label" }, "título de página ↔ nombre de la Pantalla");
  const card = all.find((n) => n.type === "Card" && n.props.title === "Registrar visita");
  assert.equal(card.bind.title.id, reg.id);
  const fecha = all.find((n) => n.props?.label === "Fecha");
  const p1 = flowPatchFor(d, fecha.bind.label, "Fecha de la visita");
  assert.equal(p1.data.description, "Cliente: lista (ACME|Globex)\nFecha de la visita: fecha\nHoras: número");
  const boton = all.find((n) => n.type === "Button" && n.props.text.startsWith("Solicitar repuesto"));
  assert.deepEqual(flowPatchFor(d, boton.bind.text, "Pedir repuesto → Detalle de visita").data, { label: "Pedir repuesto" });
  const pane = all.find((n) => n.type === "TabPane" && n.props.label === "Sí");
  assert.deepEqual(flowPatchFor(d, pane.bind.label, "Con repuesto").data, { trueLabel: "Con repuesto" });
  // ids estables: regenerar con otro texto conserva los ids
  const d3 = { ...d, nodes: d.nodes.map((n) => (n.id === reg.id ? { ...n, data: { ...n.data, label: "Registrar" } } : n)) };
  const tree2 = rp2(cp2(d3).plans[1]);
  const ids = (t) => { const r = []; const w = (n) => { r.push(n.id); (n.children || []).forEach(w); }; w(t); return r; };
  assert.deepEqual(ids(tree2), ids(tree), "mismos ids tras cambio de texto");
}
console.log("OK sincronización inversa: 8 verificaciones");
