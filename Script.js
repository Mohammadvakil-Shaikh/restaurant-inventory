// restaurant-inventory script.js (full working version with stable ids)
const LS_KEY = "restaurant_inventory_v1";
let items = [];
let editId = null;
let showLowOnly = false;
const LOW_STOCK_THRESHOLD = 5;

const $ = id => document.getElementById(id);
const save = () => localStorage.setItem(LS_KEY, JSON.stringify(items));
const load = () => { items = JSON.parse(localStorage.getItem(LS_KEY) || "[]"); };

function escapeHtml(s){ return (s||"").toString().replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"); }

function render() {
  const tbody = document.querySelector("#inventoryTable tbody");
  tbody.innerHTML = "";
  const q = $("search").value.trim().toLowerCase();
  const categoryFilter = $("filterCategory").value;
  const sortBy = $("sortBy").value;

  let visible = items.filter(it => {
    if (q && !it.name.toLowerCase().includes(q)) return false;
    if (categoryFilter && it.category !== categoryFilter) return false;
    if (showLowOnly && Number(it.qty) > LOW_STOCK_THRESHOLD) return false;
    return true;
  });

  if (sortBy === "qty_desc") visible.sort((a,b)=>b.qty - a.qty);
  else if (sortBy === "qty_asc") visible.sort((a,b)=>a.qty - b.qty);
  else visible.sort((a,b)=>a.name.localeCompare(b.name));

  visible.forEach(it => {
    const tr = document.createElement("tr");
    if (Number(it.qty) <= LOW_STOCK_THRESHOLD) tr.classList.add("low-stock");

    tr.innerHTML = `
      <td>${escapeHtml(it.name)}</td>
      <td>${escapeHtml(it.category)}</td>
      <td>${it.qty}</td>
      <td>${escapeHtml(it.unit)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary me-2" onclick="onEdit('${it.id}')">Edit</button>
        <button class="btn btn-sm btn-outline-danger" onclick="onDelete('${it.id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function generateId(){
  return Date.now().toString(36) + "-" + Math.floor(Math.random()*100000).toString(36);
}

function addOrUpdate() {
  const name = $("name").value.trim();
  const qty = Number($("qty").value);
  const unit = $("unit").value.trim();
  const category = $("category").value || "Other";

  if (!name || isNaN(qty)) { alert("Enter valid name and quantity"); return; }

  if (editId) {
    const idx = items.findIndex(it => it.id === editId);
    if (idx !== -1) {
      items[idx].name = name;
      items[idx].qty = qty;
      items[idx].unit = unit;
      items[idx].category = category;
    } else {
      alert("Item to update not found.");
    }
    editId = null;
    $("addBtn").textContent = "Add / Update";
  } else {
    const obj = { id: generateId(), name, qty, unit, category };
    items.push(obj);
  }
  save();
  resetForm();
  render();
}

function onEdit(id) {
  const idx = items.findIndex(it => it.id === id);
  if (idx === -1) return alert("Item not found");
  editId = id;
  $("name").value = items[idx].name;
  $("qty").value = items[idx].qty;
  $("unit").value = items[idx].unit;
  $("category").value = items[idx].category;
  $("addBtn").textContent = "Save";
}

function onDelete(id){
  const idx = items.findIndex(it => it.id === id);
  if (idx === -1) return alert("Item not found");
  if (!confirm("Delete this item?")) return;
  items.splice(idx, 1);
  save();
  render();
}

function resetForm(){
  $("name").value=""; $("qty").value=""; $("unit").value=""; $("category").value="";
  $("addBtn").textContent = "Add / Update";
  editId = null;
}

function toggleLowStock(){
  showLowOnly = !showLowOnly;
  $("lowStockToggle").classList.toggle("active", showLowOnly);
  $("lowStockToggle").textContent = showLowOnly ? "Showing Low Stock" : "Show Low Stock";
  render();
}

function exportCSV(){
  if(items.length===0){ alert("No items to export"); return; }
  const rows = [["Name","Category","Quantity","Unit"]];
  items.forEach(i => rows.push([i.name,i.category,i.qty,i.unit]));
  const csv = rows.map(r=>r.map(cell=>`"${(""+cell).replaceAll('"','""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "inventory.csv"; a.click();
  URL.revokeObjectURL(url);
}

function loadSample(){
  items = [
    {id: generateId(), name:"Tomato",category:"Vegetables",qty:12,unit:"kg"},
    {id: generateId(), name:"Chicken Breast",category:"Meat",qty:8,unit:"kg"},
    {id: generateId(), name:"Milk",category:"Dairy",qty:6,unit:"ltr"},
    {id: generateId(), name:"Turmeric Powder",category:"Spices",qty:2,unit:"kg"},
    {id: generateId(), name:"Rice",category:"Dry Goods",qty:25,unit:"kg"}
  ];
  save();
  render();
}

document.addEventListener("DOMContentLoaded", () => {
  load();
  render();
  $("addBtn").onclick = addOrUpdate;
  $("search").oninput = render;
  $("filterCategory").onchange = render;
  $("sortBy").onchange = render;
  $("lowStockToggle").onclick = toggleLowStock;
  $("exportCsv").onclick = exportCSV;
  $("loadSample").onclick = loadSample;
});
