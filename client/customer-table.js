import {constructTable,tableFeatures,rowSortingFeature,rowPaginationFeature,columnVisibilityFeature,columnSizingFeature,columnResizingFeature} from '@tanstack/table-core';
import {storeReactivityBindings} from '@tanstack/table-core/store-reactivity-bindings';

const features=tableFeatures({coreReactivityFeature:storeReactivityBindings(),rowSortingFeature,rowPaginationFeature,columnVisibilityFeature,columnSizingFeature,columnResizingFeature});
const columns=[
 {id:'name',accessorFn:r=>r.company||[r.first_name,r.last_name].filter(Boolean).join(' ')||r.email||r.customer_id,header:'Customer',size:230,enableHiding:false,sortDescFirst:false},
 {id:'source',accessorKey:'source',header:'Source ID',size:160,enableSorting:false},
 {id:'orders',accessorKey:'order_count',header:'Orders',size:110,sortDescFirst:true},
 {id:'spend',accessorKey:'selected_spend',header:'Spend',size:150,sortDescFirst:true},
 {id:'last_order',accessorKey:'last_order',header:'Last order',size:155,sortDescFirst:true},
 {id:'email',accessorKey:'email',header:'Email / permission',size:250,enableSorting:false},
];
export function sortingFromCode(code='last_order_desc'){
 const match=/^(name|orders|spend|last_order)_(asc|desc)$/.exec(code);
 return match?[{id:match[1],desc:match[2]==='desc'}]:[{id:'last_order',desc:true}];
}
export function sortingCode(sorting){const s=sorting[0];return s?`${s.id}_${s.desc?'desc':'asc'}`:'last_order_desc';}
export function createCustomerTable(result,preferences={}){
 const visibility={},sizing={};
 for(const column of columns){if(column.enableHiding!==false&&preferences.visibility?.[column.id]===false)visibility[column.id]=false;const size=preferences.sizing?.[column.id];if(Number.isFinite(size))sizing[column.id]=Math.max(96,Math.min(600,size));}
 return constructTable({features,columns,data:result.items,getRowId:r=>JSON.stringify([r.source,r.customer_id]),manualSorting:true,manualPagination:true,rowCount:result.total,enableMultiSort:false,enableSortingRemoval:false,columnResizeMode:'onChange',defaultColumn:{minSize:96,maxSize:600},autoResetPageIndex:false,initialState:{sorting:sortingFromCode(result.definition.sort),pagination:{pageIndex:Math.floor(result.offset/50),pageSize:50},columnVisibility:visibility,columnSizing:sizing}});
}
export function mount(host,result,onNavigate){
 const doc=host.ownerDocument,win=doc.defaultView,key='office-customer-columns';
 let preferences={};try{preferences=JSON.parse(win.sessionStorage.getItem(key)||'{}')||{};}catch{}
 const table=createCustomerTable(result,preferences),initial=table.store.state;
 let disposed=false,pending=false,ignore=false,previousVisibility=JSON.stringify(initial.columnVisibility);
 const committedSort=initial.sorting,committedPage=initial.pagination;
 const node=(tag,text,attrs={})=>{const el=doc.createElement(tag);if(text!==null)el.textContent=text;for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
 const toolbar=node('div',null,{class:'customer-table-toolbar'}),chooser=node('details',null,{class:'customer-column-chooser'}),summary=node('summary','Columns'),choices=node('div',null,{class:'customer-column-options'});
 chooser.append(summary,choices);toolbar.append(chooser);
 const reset=node('button','Reset columns',{type:'button',class:'account-text-action'});toolbar.append(reset);
 const selectedSort=table.getColumn(committedSort[0].id);toolbar.append(node('span','Sorted by '+selectedSort.columnDef.header.toLowerCase()+' ('+(committedSort[0].desc?'descending':'ascending')+')',{class:'portal-note'}));
 const progress=node('span','',{role:'status',class:'portal-note'});toolbar.append(progress);
 const hint=node('p','Resize columns by dragging their edges, or focus a divider and use the arrow keys.',{class:'portal-note customer-table-help'});
 const scroll=node('div',null,{class:'portal-table-wrap customer-table-scroll',tabindex:'0','aria-label':'Customer results. Scroll horizontally for more columns.'});
 const element=node('table',null,{class:'customer-table'});element.append(node('caption','Matching customers',{class:'table-sr-only'}));
 const colgroup=node('colgroup',null),thead=node('thead',null),tbody=node('tbody',null);element.append(colgroup,thead,tbody);scroll.append(element);
 const pagination=node('nav',null,{class:'explorer-pagination','aria-label':'Customer result pages'}),prev=node('button','Previous',{type:'button',class:'portal-button secondary',id:'customer-table-prev'}),page=node('span','',{class:'portal-note'}),next=node('button','Next',{type:'button',class:'portal-button secondary',id:'customer-table-next'});pagination.append(prev,page,next);
 host.replaceChildren(toolbar,hint,scroll,pagination);
 const sizes=()=>{
  const visible=table.getVisibleLeafColumns();element.style.width=visible.reduce((sum,c)=>sum+c.getSize(),0)+'px';
  for(const col of colgroup.children)col.style.width=table.getColumn(col.dataset.column).getSize()+'px';
  for(const handle of thead.querySelectorAll('[role=separator]'))handle.setAttribute('aria-valuenow',table.getColumn(handle.dataset.column).getSize());
 };
 const setBusy=value=>{pending=value;host.setAttribute('aria-busy',String(value));progress.textContent=value?'Loading customers…':'';prev.disabled=value||!table.getCanPreviousPage();next.disabled=value||!table.getCanNextPage();thead.querySelectorAll('button').forEach(b=>b.disabled=value);};
 const render=()=>{
  const focusId=doc.activeElement?.id;
  choices.replaceChildren();
  for(const column of table.getAllLeafColumns()){
   const label=node('label',null),input=node('input',null,{type:'checkbox',id:'customer-column-'+column.id,'aria-label':'Show '+column.columnDef.header});input.checked=column.getIsVisible();input.disabled=!column.getCanHide();input.addEventListener('change',()=>column.toggleVisibility(input.checked));label.htmlFor=input.id;label.append(input,doc.createTextNode(column.columnDef.header));choices.append(label);
  }
  colgroup.replaceChildren(...table.getVisibleLeafColumns().map(column=>node('col',null,{'data-column':column.id})));
  thead.replaceChildren();const tr=node('tr',null);
  for(const header of table.getHeaderGroups()[0].headers){
   const column=header.column,sorted=column.getIsSorted(),th=node('th',null,{scope:'col','data-column':column.id});
   if(column.getCanSort()){
    th.setAttribute('aria-sort',sorted==='asc'?'ascending':sorted==='desc'?'descending':'none');
    const toggle=node('button',column.columnDef.header,{type:'button',class:'customer-sort',id:'customer-sort-'+column.id,'aria-label':'Sort by '+column.columnDef.header+(sorted?', currently '+(sorted==='asc'?'ascending':'descending'):'')});
    toggle.addEventListener('click',e=>column.getToggleSortingHandler()?.(e));th.append(toggle);
   }else th.append(doc.createTextNode(column.columnDef.header));
   const handle=node('span',null,{role:'separator',tabindex:'0','aria-orientation':'vertical','aria-label':'Resize '+column.columnDef.header,'aria-valuemin':96,'aria-valuemax':600,'aria-valuenow':column.getSize(),'data-column':column.id,class:'customer-resizer'});
   const handler=header.getResizeHandler();handle.addEventListener('mousedown',handler);handle.addEventListener('touchstart',handler,{passive:false});
   handle.addEventListener('dblclick',()=>column.resetSize());
   handle.addEventListener('keydown',e=>{let width=column.getSize();if(e.key==='ArrowLeft')width-=16;else if(e.key==='ArrowRight')width+=16;else if(e.key==='Home')width=96;else if(e.key==='End')width=600;else return;e.preventDefault();table.setColumnSizing(old=>({...old,[column.id]:Math.max(96,Math.min(600,width))}));});
   th.append(handle);tr.append(th);
  }
  thead.append(tr);tbody.replaceChildren();
  for(const row of table.getRowModel().rows){
   const tr=node('tr',null),item=row.original;
   for(const cell of row.getVisibleCells()){
    const id=cell.column.id,td=node('td',null,{'data-column':id});
    const secondary=text=>td.append(node('span',text));
    if(id==='name'){td.append(node('strong',String(cell.getValue()||'')));if(item.company&&item.first_name)secondary([item.first_name,item.last_name].filter(Boolean).join(' '));}
    if(id==='source'){td.append(doc.createTextNode(String(item.source)));secondary(String(item.customer_id));}
    if(id==='orders')td.textContent=Number(item.order_count).toLocaleString();
    if(id==='spend')td.textContent=new Intl.NumberFormat(undefined,{style:'currency',currency:result.definition.currency}).format(Number(item.selected_spend||0));
    if(id==='last_order')td.textContent=item.last_order?new Date(item.last_order).toLocaleDateString():'No orders';
    if(id==='email'){td.append(doc.createTextNode(item.email||'Missing email'));secondary(item.permission||'Permission unknown');}
    tr.append(td);
   }
   tbody.append(tr);
  }
  if(!result.items.length){const tr=node('tr',null),td=node('td','No customer records on this page.',{colspan:table.getVisibleLeafColumns().length});tr.append(td);tbody.append(tr);}
  page.textContent=result.total?'Page '+(table.store.state.pagination.pageIndex+1)+' of '+table.getPageCount().toLocaleString():'No result pages';
  sizes();setBusy(pending);
  if(focusId&&doc.getElementById(focusId))doc.getElementById(focusId).focus({preventScroll:true});
 };
 const persist=()=>{try{win.sessionStorage.setItem(key,JSON.stringify({visibility:table.store.state.columnVisibility,sizing:table.store.state.columnSizing}));}catch{}};
 const unsubscribe=table.store.subscribe(()=>{
  if(disposed||ignore)return;
  const state=table.store.state;
  if(sortingCode(state.sorting)!==result.definition.sort||state.pagination.pageIndex!==committedPage.pageIndex){
   if(pending)return;setBusy(true);
   const changedSort=sortingCode(state.sorting)!==result.definition.sort;
   Promise.resolve().then(()=>onNavigate({sort:sortingCode(state.sorting),offset:changedSort?0:state.pagination.pageIndex*50})).catch(()=>{
    if(disposed)return;ignore=true;table.setSorting(committedSort);table.setPagination(committedPage);ignore=false;setBusy(false);render();progress.textContent='Customers could not be loaded. Try again.';
   });
   return;
  }
  persist();const visibility=JSON.stringify(state.columnVisibility);if(visibility!==previousVisibility){previousVisibility=visibility;render();}else sizes();
 });
 prev.addEventListener('click',()=>table.previousPage());next.addEventListener('click',()=>table.nextPage());
 reset.addEventListener('click',()=>{table.setColumnVisibility({});table.setColumnSizing({});});
 render();return ()=>{disposed=true;unsubscribe.unsubscribe();};
}
