import { useState, useMemo, useEffect } from "react";

// ════════════════════════════════════════════════════════════════════
//  PALETA & CONSTANTES
// ════════════════════════════════════════════════════════════════════
const C = {
  bg:     "#070E1A",
  card:   "#0D1829",
  card2:  "#0A1420",
  border: "#162238",
  teal:   "#00C2FF",
  green:  "#00E599",
  amber:  "#FFB020",
  red:    "#FF4D6A",
  purple: "#B794F4",
  muted:  "#4A6080",
  text:   "#D9EAF7",
  soft:   "#7A9BBF",
};

const MESES_FULL = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho",
                    "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const DIAS_SEM   = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];

const fmtBRL  = v => (v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const fmtDate = s => s ? new Date(s+"T12:00:00").toLocaleDateString("pt-BR") : "—";
const toISO   = d => d.toISOString().slice(0,10);
const parseISO= s => { const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
const hoje    = toISO(new Date());
const anoAtual= new Date().getFullYear();
const mesAtual= new Date().getMonth();

// ════════════════════════════════════════════════════════════════════
//  DADOS
// ════════════════════════════════════════════════════════════════════

const CLIENTES_BASE = [
  {id:1,  cpf:"",            nome:"LINDOMAR",          tel:"",             jaHospedou:true },
  {id:2,  cpf:"",            nome:"JOICE",             tel:"",             jaHospedou:true },
  {id:3,  cpf:"42577601840", nome:"KAKO",              tel:"11992465081",  jaHospedou:true },
  {id:4,  cpf:"",            nome:"GUILHERME",         tel:"11944793582",  jaHospedou:true },
  {id:5,  cpf:"46032982858", nome:"GABRIELA",          tel:"11952114387",  jaHospedou:true },
  {id:6,  cpf:"33472677880", nome:"PAMELA",            tel:"11941616810",  jaHospedou:true },
  {id:7,  cpf:"8720783884",  nome:"SOLANGE / CAROL",   tel:"11948516948",  jaHospedou:true },
  {id:10, cpf:"35056384801", nome:"FAGNER",            tel:"13988168185",  jaHospedou:true },
  {id:19, cpf:"41633515826", nome:"ALEX - GUILHERME",  tel:"11978745035",  jaHospedou:true },
  {id:25, cpf:"32390407862", nome:"CAMILA",            tel:"11965872707",  jaHospedou:true },
  {id:33, cpf:"",            nome:"CELMA CORRETORA",   tel:"11987708019",  jaHospedou:true },
  {id:34, cpf:"48401278830", nome:"GISELE CRISTINA",   tel:"11983827639",  jaHospedou:true },
  {id:40, cpf:"15312357863", nome:"CRISS",             tel:"11957882278",  jaHospedou:true },
  {id:43, cpf:"41618876805", nome:"HENRIQUE/JANAÍNA2", tel:"19989098591",  jaHospedou:true },
  {id:45, cpf:"53882794801", nome:"ALICE",             tel:"13997930890",  jaHospedou:true },
  {id:49, cpf:"294864519",   nome:"ANA CAROLINA",      tel:"11972367098",  jaHospedou:true },
  {id:52, cpf:"71213508231", nome:"VIVIANE",           tel:"11965645032",  jaHospedou:true },
  {id:65, cpf:"",            nome:"WAlison - airbnb",  tel:"11963618453",  jaHospedou:true },
  {id:66, cpf:"",            nome:"RUTE",              tel:"11986795999",  jaHospedou:true },
  {id:74, cpf:"",            nome:"LARISSA - AIRBNB",  tel:"19992096682",  jaHospedou:true },
  {id:75, cpf:"",            nome:"MARIANA SP",        tel:"11913023315",  jaHospedou:true },
  {id:76, cpf:"",            nome:"ESTEPHANE - AIRBNB",tel:"11933162710",  jaHospedou:true },
  {id:8,  cpf:"",            nome:"EVERALDO",          tel:"11998499245",  jaHospedou:false},
  {id:9,  cpf:"",            nome:"LINDA INÊS",        tel:"13996211506",  jaHospedou:false},
  {id:11, cpf:"",            nome:"ALESSANDRA",        tel:"11977200171",  jaHospedou:false},
  {id:18, cpf:"",            nome:"ARIANE",            tel:"11981812851",  jaHospedou:false},
  {id:20, cpf:"",            nome:"THIAGO ARAUJO",     tel:"11974430370",  jaHospedou:false},
  {id:30, cpf:"",            nome:"CAROLINE SENNA",    tel:"11951292317",  jaHospedou:false},
];

const RESERVAS_INIT = [
  {codReserva:"46143",nome:"LARISSA - AIRBNB",  cpf:"",            entrada:"2026-05-03",saida:"2026-05-04",horarios:"ENT-10H / SAI-15H",valorTotal:1765.77,parcelas:[]},
  {codReserva:"46150",nome:"ALEX - GUILHERME",  cpf:"41633515826", entrada:"2026-05-08",saida:"2026-05-11",horarios:"ENT-16H / SAI-18H",valorTotal:0,      parcelas:[]},
  {codReserva:"46164",nome:"VIVIANE",           cpf:"71213508231", entrada:"2026-05-16",saida:"2026-05-18",horarios:"ENT-9H / SAI-16H", valorTotal:1800,   parcelas:[{id:1,valor:900,data:"2026-04-10"}]},
  {codReserva:"46297",nome:"MARIANA SP",        cpf:"",            entrada:"2026-10-02",saida:"2026-10-04",horarios:"",                 valorTotal:1499,   parcelas:[]},
  {codReserva:"46303",nome:"HENRIQUE/JANAÍNA2", cpf:"41618876805", entrada:"2026-10-08",saida:"2026-10-10",horarios:"ENT-18H / SAI-16H",valorTotal:2430,   parcelas:[]},
  {codReserva:"46318",nome:"KAKO",              cpf:"42577601840", entrada:"2026-10-18",saida:"2026-10-20",horarios:"ENT-18H / SAI-18H",valorTotal:1190,   parcelas:[]},
  {codReserva:"46367",nome:"CRISS",             cpf:"15312357863", entrada:"2026-12-11",saida:"2026-12-15",horarios:"ENT-18H / SAI-16H",valorTotal:1452,   parcelas:[]},
  {codReserva:"46380",nome:"GISELE CRISTINA",   cpf:"48401278830", entrada:"2027-01-01",saida:"2027-01-08",horarios:"",                 valorTotal:10596,  parcelas:[]},
  {codReserva:"46398",nome:"SOLANGE / CAROL",   cpf:"8720783884",  entrada:"2027-01-15",saida:"2027-01-17",horarios:"ENT-18H / SAI-8H", valorTotal:3375,   parcelas:[]},
];

const FERIADOS_INIT = [
  {data:"2026-04-21",nome:"Tiradentes"},
  {data:"2026-05-01",nome:"Dia do Trabalho"},
  {data:"2026-06-04",nome:"Corpus Christi"},
  {data:"2026-09-07",nome:"Independência"},
  {data:"2026-10-12",nome:"N.Sra. Aparecida"},
  {data:"2026-11-02",nome:"Finados"},
  {data:"2026-11-15",nome:"Proclamação da República"},
  {data:"2026-12-25",nome:"Natal"},
  {data:"2027-01-01",nome:"Ano Novo"},
];

const CATEGORIAS = [
  {id:"0", label:"Outro",           emoji:"📦",cor:C.muted },
  {id:"1", label:"Água",            emoji:"💧",cor:"#38BDF8"},
  {id:"2", label:"Luz",             emoji:"⚡",cor:C.amber },
  {id:"3", label:"Internet",        emoji:"📡",cor:C.teal  },
  {id:"4", label:"IPTU",            emoji:"🏛️",cor:C.purple},
  {id:"5", label:"Piscina",         emoji:"🏊",cor:"#34D399"},
  {id:"6", label:"Vigilante",       emoji:"👮",cor:"#FB923C"},
  {id:"7", label:"Limpeza",         emoji:"🧹",cor:"#F472B6"},
  {id:"8", label:"Manutenção",      emoji:"🔧",cor:"#94A3B8"},
  {id:"9", label:"Material",        emoji:"🛒",cor:C.purple},
  {id:"10",label:"Taxa Airbnb",     emoji:"🏠",cor:"#F87171"},
];

const SERVICOS_ESS = [
  {id:"s1",nome:"Água",          catId:"1",valorRef:120},
  {id:"s2",nome:"Luz",           catId:"2",valorRef:350},
  {id:"s3",nome:"Internet",      catId:"3",valorRef:90 },
  {id:"s4",nome:"IPTU",          catId:"4",valorRef:180},
  {id:"s5",nome:"Piscina",       catId:"5",valorRef:250},
  {id:"s6",nome:"Vigilante",     catId:"6",valorRef:400},
  {id:"s7",nome:"Limpeza Casa",  catId:"7",valorRef:200},
];

const GASTOS_INIT = [
  {id:1, data:"2025-11-11",catId:"0", servico:"Compra da casa",  valor:5265.25,obs:"Valor inicial"},
  {id:2, data:"2025-11-15",catId:"2", servico:"Luz",             valor:340,    obs:"Nov/25"},
  {id:3, data:"2025-11-20",catId:"1", servico:"Água",            valor:98,     obs:"Nov/25"},
  {id:4, data:"2025-12-05",catId:"2", servico:"Luz",             valor:380,    obs:"Dez/25"},
  {id:5, data:"2025-12-10",catId:"5", servico:"Limpeza Piscina", valor:250,    obs:"Dez/25"},
  {id:6, data:"2025-12-15",catId:"3", servico:"Internet",        valor:90,     obs:"Dez/25"},
  {id:7, data:"2026-01-05",catId:"2", servico:"Luz",             valor:420,    obs:"Jan/26"},
  {id:8, data:"2026-01-10",catId:"1", servico:"Água",            valor:115,    obs:"Jan/26"},
  {id:9, data:"2026-01-12",catId:"7", servico:"Limpeza Casa",    valor:200,    obs:"Pós hóspede"},
  {id:10,data:"2026-02-03",catId:"2", servico:"Luz",             valor:395,    obs:"Fev/26"},
  {id:11,data:"2026-02-08",catId:"5", servico:"Limpeza Piscina", valor:250,    obs:"Fev/26"},
  {id:12,data:"2026-03-04",catId:"8", servico:"Manutenção",      valor:320,    obs:"Reparo calçada"},
  {id:13,data:"2026-03-10",catId:"2", servico:"Luz",             valor:360,    obs:"Mar/26"},
  {id:14,data:"2026-04-05",catId:"2", servico:"Luz",             valor:375,    obs:"Abr/26"},
  {id:15,data:"2026-04-15",catId:"6", servico:"Vigilante",       valor:400,    obs:"Abr/26"},
];

const CORES_RES = [C.teal,C.green,C.purple,C.amber,"#F472B6","#34D399","#60A5FA","#FB923C","#A3E635"];

// ════════════════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════════════════
const getCat    = id => CATEGORIAS.find(c=>c.id===id)||CATEGORIAS[0];
const calcDiaria= data=>{ const dow=new Date(data).getDay(); return (dow===5||dow===6||dow===0)?600:400; };
const diasAte   = s=>Math.ceil((new Date(s+"T12:00:00")-new Date())/(864e5));

function calcReserva(r){
  const pago     = r.parcelas.reduce((s,p)=>s+(parseFloat(p.valor)||0),0);
  const pendente = Math.max(0,(r.valorTotal||0)-pago);
  const vencimento = r.entrada
    ? toISO(new Date(new Date(r.entrada+"T12:00:00").getTime()-864e5)) : "";
  return {pago,pendente,vencimento,sinal:(r.valorTotal||0)*0.15,adcPessoa:(r.valorTotal||0)/15};
}

function calcOrcamento({dataEntrada,dataSaida,antecipacao,postergacao,pessoasAdic,animais,jaCliente}){
  if(!dataEntrada||!dataSaida) return null;
  const dtE=parseISO(dataEntrada), dtS=parseISO(dataSaida);
  if(dtS<=dtE) return null;
  const diarias=[]; const cur=new Date(dtE);
  while(cur<dtS){ diarias.push(calcDiaria(toISO(cur))); cur.setDate(cur.getDate()+1); }
  const bruto=diarias.reduce((s,v)=>s+v,0);
  const comDiarias=diarias.length>1?bruto-Math.min(...diarias):bruto;
  const antec=parseFloat(antecipacao)||0, poster=parseFloat(postergacao)||0;
  const pesAdic=parseFloat(pessoasAdic)||0, qtdAnim=parseFloat(animais)||0;
  const adicPessoa=pesAdic*(comDiarias/15), adicPet=qtdAnim*(comDiarias*0.03);
  const mesesAntec=Math.max(0,(dtE-new Date())/(864e5*30));
  const desconto=jaCliente?( comDiarias+antec+poster+adicPessoa+adicPet)*(mesesAntec*0.01):0;
  let total=comDiarias+antec+poster+adicPessoa+adicPet-desconto;
  if(total<1399) total=1399;
  return {comDiarias,antec,poster,adicPessoa,adicPet,desconto,total,sinal:total*0.15,diarias:diarias.length,mesesAntec};
}

function buildMapaReservas(reservas){
  const m={};
  reservas.forEach((r,idx)=>{
    const cor=CORES_RES[idx%CORES_RES.length];
    const dtE=parseISO(r.entrada), dtS=parseISO(r.saida);
    const cur=new Date(dtE);
    while(cur<=dtS){
      const key=toISO(cur);
      const tipo=cur.getTime()===dtE.getTime()?"entrada":cur.getTime()===dtS.getTime()?"saida":"hospedado";
      m[key]={...r,cor,tipo};
      cur.setDate(cur.getDate()+1);
    }
  });
  return m;
}

// ════════════════════════════════════════════════════════════════════
//  ATOMS UI
// ════════════════════════════════════════════════════════════════════
const Chip=({children,color=C.teal,small})=>(
  <span style={{background:color+"25",color,border:`1px solid ${color}55`,
    borderRadius:5,padding:small?"1px 6px":"2px 9px",fontSize:small?10:11,
    fontFamily:"monospace",fontWeight:700,letterSpacing:"0.04em",whiteSpace:"nowrap"}}>{children}</span>
);

const Bar=({pago,total,h=6})=>{
  const pct=total>0?Math.min(100,(pago/total)*100):0;
  const color=pct>=100?C.green:pct>=50?C.amber:C.red;
  return(
    <div style={{width:"100%",height:h,background:C.border,borderRadius:h/2,overflow:"hidden"}}>
      <div style={{width:`${pct}%`,height:"100%",background:color,borderRadius:h/2,transition:"width 0.4s"}}/>
    </div>
  );
};

const Inp=({label,value,onChange,type="text",placeholder=""})=>(
  <div style={{display:"flex",flexDirection:"column",gap:3}}>
    {label&&<label style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:7,color:C.text,
        padding:"9px 11px",fontSize:13,outline:"none",fontFamily:"monospace",width:"100%",boxSizing:"border-box"}}/>
  </div>
);

const Sec=({title,icon,children,color=C.teal})=>(
  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden",marginBottom:14}}>
    <div style={{padding:"11px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:8}}>
      {icon&&<span style={{fontSize:15}}>{icon}</span>}
      <span style={{fontSize:11,fontWeight:700,color,letterSpacing:"0.1em",textTransform:"uppercase"}}>{title}</span>
    </div>
    <div style={{padding:16}}>{children}</div>
  </div>
);

const KPI=({label,value,color,sub,icon})=>(
  <div style={{background:C.card,border:`1px solid ${color}33`,borderRadius:13,padding:"14px 14px 12px"}}>
    {icon&&<div style={{fontSize:18,marginBottom:4}}>{icon}</div>}
    <div style={{fontSize:20,fontWeight:900,color,fontFamily:"monospace",lineHeight:1}}>{value}</div>
    {sub&&<div style={{fontSize:10,color:color,fontFamily:"monospace",marginTop:2}}>{sub}</div>}
    <div style={{fontSize:10,color:C.muted,marginTop:4}}>{label}</div>
  </div>
);

const NavMes=({mes,ano,onChange})=>(
  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
    <button onClick={()=>onChange(-1)} style={{background:C.card,border:`1px solid ${C.border}`,
      color:C.text,borderRadius:10,padding:"8px 16px",cursor:"pointer",fontSize:18,lineHeight:1}}>‹</button>
    <div style={{textAlign:"center"}}>
      <div style={{fontSize:17,fontWeight:800,color:C.text}}>{MESES_FULL[mes]}</div>
      <div style={{fontSize:11,color:C.muted,fontFamily:"monospace"}}>{ano}</div>
    </div>
    <button onClick={()=>onChange(+1)} style={{background:C.card,border:`1px solid ${C.border}`,
      color:C.text,borderRadius:10,padding:"8px 16px",cursor:"pointer",fontSize:18,lineHeight:1}}>›</button>
  </div>
);

// ════════════════════════════════════════════════════════════════════
//  TELA: PAINEL
// ════════════════════════════════════════════════════════════════════
function TelaPainel({reservas,gastos}){
  const agora=new Date();
  const proximos=[...reservas]
    .filter(r=>parseISO(r.entrada)>=agora)
    .sort((a,b)=>a.entrada.localeCompare(b.entrada));
  const prox=proximos[0];
  const diasAteProx=prox?Math.ceil((parseISO(prox.entrada)-agora)/864e5):null;
  const totalPend=reservas.reduce((s,r)=>s+calcReserva(r).pendente,0);
  const totalRec=reservas.reduce((s,r)=>s+calcReserva(r).pago,0);
  const despTotal=gastos.filter(g=>g.catId!=="0").reduce((s,g)=>s+g.valor,0);

  return(
    <div>
      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
        <KPI label="A receber" value={fmtBRL(totalPend)} color={C.amber} icon="💰"/>
        <KPI label="Já recebido" value={fmtBRL(totalRec)} color={C.green} icon="✅"/>
        <KPI label="Total despesas" value={fmtBRL(despTotal)} color={C.red} icon="💸"/>
        <KPI label="Próxima entrada" value={diasAteProx!=null?`${diasAteProx}d`:"—"} color={C.teal} icon="🏠"/>
      </div>

      {/* Próximo hóspede */}
      {prox&&(
        <Sec title="Próximo Hóspede" icon="🌊" color={C.teal}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{fontSize:17,fontWeight:800,color:C.text}}>{prox.nome}</span>
            <Chip color={C.teal}>#{prox.codReserva}</Chip>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
            {[
              {label:"Entrada",v:`${fmtDate(prox.entrada)} ${prox.horarios.split("/")[0]||""}`,color:C.green},
              {label:"Saída",  v:`${fmtDate(prox.saida)}   ${prox.horarios.split("/")[1]||""}`,color:C.amber},
            ].map(x=>(
              <div key={x.label} style={{background:C.card2,border:`1px solid ${x.color}33`,borderRadius:9,padding:"9px 12px"}}>
                <div style={{fontSize:10,color:x.color,marginBottom:3}}>{x.label}</div>
                <div style={{fontSize:12,color:C.text,fontFamily:"monospace"}}>{x.v}</div>
              </div>
            ))}
          </div>
          {calcReserva(prox).pendente>0&&(
            <div style={{background:C.amber+"18",border:`1px solid ${C.amber}44`,borderRadius:8,
              padding:"9px 13px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{color:C.amber,fontSize:12}}>⚠️ Pagamento pendente</span>
              <span style={{color:C.amber,fontWeight:800,fontFamily:"monospace"}}>{fmtBRL(calcReserva(prox).pendente)}</span>
            </div>
          )}
        </Sec>
      )}

      {/* Agenda resumida */}
      <Sec title="Próximas Entradas" icon="📅" color={C.soft}>
        <div style={{display:"flex",flexDirection:"column",gap:7}}>
          {proximos.slice(0,6).map((r,i)=>{
            const dtE=parseISO(r.entrada);
            const cal=calcReserva(r);
            return(
              <div key={r.codReserva} style={{display:"flex",alignItems:"center",gap:12,
                padding:"9px 12px",background:C.card2,borderRadius:9,
                border:`1px solid ${i===0?C.teal+"66":C.border}`}}>
                <div style={{width:34,textAlign:"center",flexShrink:0}}>
                  <div style={{fontSize:16,fontWeight:900,color:i===0?C.teal:C.muted,fontFamily:"monospace"}}>{dtE.getDate()}</div>
                  <div style={{fontSize:9,color:C.muted}}>{MESES_FULL[dtE.getMonth()].slice(0,3).toUpperCase()}</div>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.nome}</div>
                  <div style={{fontSize:10,color:C.muted}}>#{r.codReserva} · {r.horarios||"—"}</div>
                </div>
                {cal.pendente>0?<Chip color={C.amber}>{fmtBRL(cal.pendente)}</Chip>:<Chip color={C.green}>PAGO</Chip>}
              </div>
            );
          })}
        </div>
      </Sec>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  TELA: CALENDÁRIO
// ════════════════════════════════════════════════════════════════════
function TelaCalendario({reservas,feriados,setFeriados}){
  const [mes,setMes]=useState(mesAtual);
  const [ano,setAno]=useState(anoAtual);
  const [diaSel,setDiaSel]=useState(null);
  const [subAba,setSubAba]=useState("cal"); // cal | config

  const mapaRes=useMemo(()=>buildMapaReservas(reservas),[reservas]);

  const irMes=delta=>{ let nm=mes+delta,na=ano; if(nm<0){nm=11;na--;} if(nm>11){nm=0;na++;} setMes(nm);setAno(na); };

  const resumo=useMemo(()=>{
    const dias=new Date(ano,mes+1,0).getDate();
    let res=0;
    for(let d=1;d<=dias;d++){
      const key=`${ano}-${String(mes+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
      if(mapaRes[key]) res++;
    }
    return {reservados:res,livres:dias-res,ocp:Math.round(res/dias*100)};
  },[ano,mes,mapaRes]);

  // células do calendário
  const primeiroDia=new Date(ano,mes,1);
  const celulas=[];
  const cur=new Date(primeiroDia); cur.setDate(1-primeiroDia.getDay());
  while(celulas.length<42){ celulas.push(new Date(cur)); cur.setDate(cur.getDate()+1); }

  const reservasMes=reservas.filter(r=>r.entrada.startsWith(`${ano}-${String(mes+1).padStart(2,"0")}`)||
                                        r.saida.startsWith(`${ano}-${String(mes+1).padStart(2,"0")}`));

  // ── modal dia ──
  const ModalDia=({dia})=>{
    const key=toISO(dia);
    const res=mapaRes[key];
    const fer=feriados.find(f=>f.data===key);
    const diaria=calcDiaria(key);
    const isFds=[5,6,0].includes(dia.getDay());
    return(
      <div style={{position:"fixed",inset:0,background:"#000D",display:"flex",
        alignItems:"center",justifyContent:"center",zIndex:200,padding:16}}
        onClick={()=>setDiaSel(null)}>
        <div style={{background:C.card,border:`1px solid ${res?res.cor+"66":C.border}`,
          borderRadius:18,padding:22,maxWidth:340,width:"100%"}} onClick={e=>e.stopPropagation()}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
            <div>
              <div style={{fontSize:26,fontWeight:900,color:C.text,fontFamily:"monospace"}}>{dia.getDate().toString().padStart(2,"0")}</div>
              <div style={{fontSize:12,color:C.muted}}>{DIAS_SEM[dia.getDay()]} · {MESES_FULL[dia.getMonth()]} {dia.getFullYear()}</div>
            </div>
            <button onClick={()=>setDiaSel(null)} style={{background:"transparent",border:`1px solid ${C.border}`,
              color:C.muted,borderRadius:7,padding:"3px 10px",cursor:"pointer",fontSize:12}}>✕</button>
          </div>
          {fer&&(
            <div style={{background:C.amber+"22",border:`1px solid ${C.amber}44`,borderRadius:8,
              padding:"7px 12px",marginBottom:10,display:"flex",gap:8,alignItems:"center"}}>
              <span>🎉</span><span style={{color:C.amber,fontSize:13,fontWeight:600}}>{fer.nome}</span>
            </div>
          )}
          <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,
            padding:"9px 13px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,color:C.muted}}>Diária{fer?" (feriado +50%)":isFds?" (fim de sem.)":""}</span>
            <span style={{fontFamily:"monospace",fontWeight:800,color:fer?C.amber:isFds?C.green:C.soft,fontSize:16}}>
              {fmtBRL(fer?diaria*1.5:diaria)}
            </span>
          </div>
          {res?(
            <div style={{background:res.cor+"18",border:`1px solid ${res.cor}55`,borderRadius:10,padding:13}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
                <span style={{fontWeight:700,color:res.cor,fontSize:14}}>{res.nome}</span>
                <Chip color={res.cor} small>#{res.codReserva}</Chip>
              </div>
              <div style={{display:"flex",gap:6,marginBottom:6}}>
                {res.tipo==="entrada"  &&<Chip color={C.green} small>🟢 ENTRADA {res.horarios?.split("/")[0]||""}</Chip>}
                {res.tipo==="saida"    &&<Chip color={C.amber} small>🟡 SAÍDA {res.horarios?.split("/")[1]||""}</Chip>}
                {res.tipo==="hospedado"&&<Chip color={res.cor} small>● HOSPEDADO</Chip>}
              </div>
              {calcReserva(res).pendente>0&&(
                <div style={{display:"flex",justifyContent:"space-between",background:C.amber+"18",
                  border:`1px solid ${C.amber}44`,borderRadius:6,padding:"5px 9px"}}>
                  <span style={{color:C.amber,fontSize:11}}>Pendente</span>
                  <span style={{color:C.amber,fontWeight:700,fontFamily:"monospace",fontSize:11}}>{fmtBRL(calcReserva(res).pendente)}</span>
                </div>
              )}
            </div>
          ):(
            <div style={{background:C.green+"11",border:`1px solid ${C.green}33`,borderRadius:10,
              padding:13,textAlign:"center"}}>
              <div style={{fontSize:20,marginBottom:3}}>🌊</div>
              <div style={{color:C.green,fontWeight:600,fontSize:13}}>Disponível</div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // config feriados
  const [novaData,setNovaData]=useState(""); const [novoNome,setNovoNome]=useState("");
  const addFeriado=()=>{
    if(!novaData||!novoNome.trim()) return;
    setFeriados(prev=>[...prev,{data:novaData,nome:novoNome.trim()}].sort((a,b)=>a.data.localeCompare(b.data)));
    setNovaData(""); setNovoNome("");
  };

  return(
    <div>
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {[{id:"cal",label:"📅 Calendário"},{id:"config",label:"⚙️ Feriados"}].map(a=>(
          <button key={a.id} onClick={()=>setSubAba(a.id)} style={{
            background:subAba===a.id?C.teal:"transparent",
            color:subAba===a.id?"#000":C.muted,
            border:`1px solid ${subAba===a.id?C.teal:C.border}`,
            borderRadius:8,padding:"7px 14px",cursor:"pointer",fontSize:12,fontWeight:600}}>
            {a.label}
          </button>
        ))}
      </div>

      {subAba==="config"&&(
        <Sec title="Feriados Cadastrados" icon="🎉" color={C.amber}>
          <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:14}}>
            {feriados.map(f=>(
              <div key={f.data} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
                background:C.card2,border:`1px solid ${C.amber}33`,borderRadius:8,padding:"8px 12px"}}>
                <div>
                  <span style={{fontSize:13,color:C.text}}>{f.nome}</span>
                  <span style={{fontSize:11,color:C.muted,marginLeft:8,fontFamily:"monospace"}}>{fmtDate(f.data)}</span>
                </div>
                <button onClick={()=>setFeriados(p=>p.filter(x=>x.data!==f.data))}
                  style={{background:"transparent",border:`1px solid ${C.red}44`,color:C.red,
                    borderRadius:6,padding:"2px 8px",cursor:"pointer",fontSize:11}}>✕</button>
              </div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
            <Inp label="Data" type="date" value={novaData} onChange={setNovaData}/>
            <Inp label="Nome" value={novoNome} onChange={setNovoNome} placeholder="Ex: Carnaval"/>
          </div>
          <button onClick={addFeriado} style={{width:"100%",background:C.amber,border:"none",color:"#000",
            borderRadius:9,padding:"10px 0",cursor:"pointer",fontWeight:800,fontSize:13}}>+ Adicionar Feriado</button>
        </Sec>
      )}

      {subAba==="cal"&&(
        <>
          <NavMes mes={mes} ano={ano} onChange={irMes}/>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:14}}>
            <KPI label="Ocupação" value={`${resumo.ocp}%`} color={resumo.ocp>60?C.green:C.amber}/>
            <KPI label="Reservados" value={resumo.reservados} color={C.teal}/>
            <KPI label="Livres" value={resumo.livres} color={C.green}/>
          </div>

          {/* Grid calendário */}
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:14,marginBottom:14}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:2}}>
              {DIAS_SEM.map(d=>(
                <div key={d} style={{textAlign:"center",fontSize:9,fontWeight:700,padding:"3px 0",
                  color:[0,6].includes(DIAS_SEM.indexOf(d))?C.teal+"AA":C.muted}}>{d}</div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
              {celulas.map((dia,i)=>{
                const key=toISO(dia); const res=mapaRes[key];
                const fer=feriados.some(f=>f.data===key);
                const deMes=dia.getMonth()===mes;
                const isHoje=key===hoje;
                const isFds=[5,6,0].includes(dia.getDay());
                let bg="transparent",border=C.border+"55",col=deMes?(isFds?C.soft:C.muted):C.border;
                if(res&&deMes){bg=res.cor+"25";border=res.cor+"66";col=res.cor;}
                if(fer&&deMes&&!res){bg=C.amber+"18";border=C.amber+"44";col=C.amber;}
                if(isHoje){border=C.teal;}
                return(
                  <div key={i} onClick={()=>deMes&&setDiaSel(dia)}
                    style={{aspectRatio:"1",borderRadius:7,border:`1px solid ${border}`,background:bg,
                      cursor:deMes?"pointer":"default",display:"flex",flexDirection:"column",
                      alignItems:"center",justifyContent:"center",position:"relative",
                      overflow:"hidden",opacity:deMes?1:0.2,transition:"transform 0.1s"}}
                    onMouseEnter={e=>deMes&&(e.currentTarget.style.transform="scale(1.08)")}
                    onMouseLeave={e=>(e.currentTarget.style.transform="scale(1)")}>
                    {res&&deMes&&<div style={{position:"absolute",top:0,left:0,right:0,height:3,background:res.cor}}/>}
                    <span style={{fontSize:12,fontWeight:isHoje?900:600,color:isHoje?C.teal:col}}>{dia.getDate()}</span>
                    {res&&deMes&&<div style={{fontSize:6,color:res.cor,fontWeight:700}}>
                      {res.tipo==="entrada"?"ENT":res.tipo==="saida"?"SAÍ":"●"}
                    </div>}
                    {fer&&deMes&&!res&&<div style={{fontSize:8}}>🎉</div>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reservas do mês */}
          {reservasMes.length>0&&(
            <Sec title={`Reservas em ${MESES_FULL[mes]}`} icon="📋" color={C.soft}>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {reservasMes.map((r,idx)=>{
                  const cor=CORES_RES[RESERVAS_INIT.findIndex(x=>x.codReserva===r.codReserva)%CORES_RES.length];
                  const cal=calcReserva(r);
                  return(
                    <div key={r.codReserva} style={{background:C.card2,border:`1px solid ${cor}44`,borderRadius:10,padding:"11px 13px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                        <span style={{fontWeight:700,color:cor,fontSize:13}}>{r.nome}</span>
                        {cal.pendente>0?<Chip color={C.amber} small>{fmtBRL(cal.pendente)}</Chip>:<Chip color={C.green} small>✓ PAGO</Chip>}
                      </div>
                      <div style={{fontSize:11,color:C.muted}}>
                        🟢 {fmtDate(r.entrada)} {r.horarios.split("/")[0]||""} → 🟡 {fmtDate(r.saida)} {r.horarios.split("/")[1]||""}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Sec>
          )}
        </>
      )}
      {diaSel&&<ModalDia dia={diaSel}/>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  TELA: ORÇAMENTO
// ════════════════════════════════════════════════════════════════════
function TelaOrcamento(){
  const [dataE,setDataE]=useState("2026-06-05");
  const [dataS,setDataS]=useState("2026-06-08");
  const [antec,setAntec]=useState(0);
  const [poster,setPoster]=useState(0);
  const [pesAdic,setPesAdic]=useState(0);
  const [anim,setAnim]=useState(0);
  const [jaCliente,setJaCliente]=useState(false);

  const orc=useMemo(()=>calcOrcamento({dataEntrada:dataE,dataSaida:dataS,
    antecipacao:antec,postergacao:poster,pessoasAdic:pesAdic,animais:anim,jaCliente}),[dataE,dataS,antec,poster,pesAdic,anim,jaCliente]);

  return(
    <div>
      <Sec title="Dados da Reserva" icon="📝" color={C.teal}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <Inp label="Entrada" type="date" value={dataE} onChange={setDataE}/>
          <Inp label="Saída"   type="date" value={dataS} onChange={setDataS}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <Inp label="Adic. entrada antec. (R$)" type="number" value={antec} onChange={setAntec} placeholder="0"/>
          <Inp label="Adic. saída posterg. (R$)" type="number" value={poster} onChange={setPoster} placeholder="0"/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <Inp label="Pessoas acima de 15" type="number" value={pesAdic} onChange={setPesAdic} placeholder="0"/>
          <Inp label="Animais" type="number" value={anim} onChange={setAnim} placeholder="0"/>
        </div>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",padding:"10px 12px",
          background:C.card2,border:`1px solid ${C.border}`,borderRadius:8}}>
          <input type="checkbox" checked={jaCliente} onChange={e=>setJaCliente(e.target.checked)}
            style={{width:15,height:15,accentColor:C.teal}}/>
          <span style={{fontSize:13,color:C.text}}>Já se hospedou (desconto antecipação)</span>
        </label>
      </Sec>

      {orc&&(
        <Sec title="Resultado" icon="💵" color={C.green}>
          <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:12}}>
            {[
              {label:`Diárias (${orc.diarias}d, excl. menor)`,value:fmtBRL(orc.comDiarias)},
              ...(orc.antec>0?[{label:"Adic. entrada antecipada",value:fmtBRL(orc.antec)}]:[]),
              ...(orc.poster>0?[{label:"Adic. saída postergada",value:fmtBRL(orc.poster)}]:[]),
              ...(orc.adicPessoa>0?[{label:"Adic. por pessoa",value:fmtBRL(orc.adicPessoa)}]:[]),
              ...(orc.adicPet>0?[{label:"Adic. pet (3%)",value:fmtBRL(orc.adicPet)}]:[]),
              ...(orc.desconto>0?[{label:`Desconto antecip. (${orc.mesesAntec.toFixed(1)} meses×1%)`,value:`-${fmtBRL(orc.desconto)}`,color:C.green}]:[]),
            ].map((x,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
                padding:"7px 11px",background:C.card2,borderRadius:7,border:`1px solid ${C.border}`}}>
                <span style={{fontSize:12,color:C.soft}}>{x.label}</span>
                <span style={{fontSize:13,color:x.color||C.text,fontFamily:"monospace",fontWeight:600}}>{x.value}</span>
              </div>
            ))}
          </div>
          <div style={{background:C.teal+"18",border:`2px solid ${C.teal}55`,borderRadius:11,
            padding:"14px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:9}}>
            <div>
              <div style={{fontSize:10,color:C.teal,letterSpacing:"0.1em"}}>VALOR TOTAL</div>
              <div style={{fontSize:26,fontWeight:900,color:C.teal,fontFamily:"monospace"}}>{fmtBRL(orc.total)}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:10,color:C.soft}}>Sinal (15%)</div>
              <div style={{fontSize:19,fontWeight:800,color:C.amber,fontFamily:"monospace"}}>{fmtBRL(orc.sinal)}</div>
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"7px 11px",
            background:C.card2,borderRadius:7,border:`1px solid ${C.border}`}}>
            <span style={{fontSize:12,color:C.soft}}>Adic/pessoa (total ÷ 15)</span>
            <span style={{fontSize:13,color:C.text,fontFamily:"monospace",fontWeight:600}}>{fmtBRL(orc.total/15)}</span>
          </div>
        </Sec>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  TELA: PAGAMENTOS
// ════════════════════════════════════════════════════════════════════
function TelaPagamentos({reservas,setReservas}){
  const [modalR,setModalR]=useState(null);
  const [filtro,setFiltro]=useState("todas");

  const stats=useMemo(()=>{
    let rec=0,pend=0,bruto=0;
    reservas.forEach(r=>{const c=calcReserva(r);rec+=c.pago;pend+=c.pendente;bruto+=r.valorTotal||0;});
    const venc=reservas.filter(r=>{const c=calcReserva(r);return c.pendente>0&&c.vencimento&&diasAte(c.vencimento)<0;}).length;
    return {rec,pend,bruto,venc};
  },[reservas]);

  const lista=useMemo(()=>{
    let l=[...reservas].sort((a,b)=>a.entrada.localeCompare(b.entrada));
    if(filtro==="pendentes") l=l.filter(r=>calcReserva(r).pendente>0);
    if(filtro==="quitadas")  l=l.filter(r=>calcReserva(r).pendente<=0);
    if(filtro==="vencidas")  l=l.filter(r=>{const c=calcReserva(r);return c.pendente>0&&c.vencimento&&diasAte(c.vencimento)<0;});
    return l;
  },[reservas,filtro]);

  // Modal pagamento
  const ModalPag=({r,onClose,onSave})=>{
    const [res,setRes]=useState(()=>JSON.parse(JSON.stringify(r)));
    const [novVal,setNovVal]=useState(""); const [novData,setNovData]=useState(hoje);
    const [editTotal,setEditTotal]=useState(false); const [tmpTotal,setTmpTotal]=useState(String(r.valorTotal||""));
    const calc=calcReserva(res);

    const addParcela=()=>{
      const v=parseFloat(novVal); if(!v||v<=0) return;
      const nextId=(res.parcelas.length?Math.max(...res.parcelas.map(p=>p.id)):0)+1;
      setRes(p=>({...p,parcelas:[...p.parcelas,{id:nextId,valor:v,data:novData}]}));
      setNovVal(""); setNovData(hoje);
    };
    const remParcela=id=>setRes(p=>({...p,parcelas:p.parcelas.filter(x=>x.id!==id)}));
    const salvarTotal=()=>{ const v=parseFloat(tmpTotal); if(!isNaN(v)&&v>=0) setRes(p=>({...p,valorTotal:v})); setEditTotal(false); };

    const vencDA=calc.vencimento?diasAte(calc.vencimento):null;
    const vencColor=calc.pendente<=0?C.green:vencDA<0?C.red:vencDA<=3?C.amber:C.soft;
    const vencLabel=calc.pendente<=0?"QUITADO":vencDA<0?`VENCIDO há ${Math.abs(vencDA)}d`:vencDA===0?"HOJE":`${vencDA}d`;

    return(
      <div style={{position:"fixed",inset:0,background:"#000D",display:"flex",alignItems:"flex-end",
        justifyContent:"center",zIndex:200}} onClick={onClose}>
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:"18px 18px 0 0",
          padding:"22px 18px 32px",maxWidth:520,width:"100%",maxHeight:"90vh",overflowY:"auto"}}
          onClick={e=>e.stopPropagation()}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
            <div>
              <div style={{fontSize:16,fontWeight:800,color:C.text}}>{res.nome}</div>
              <div style={{fontSize:11,color:C.muted,fontFamily:"monospace"}}>Reserva #{res.codReserva}</div>
            </div>
            <button onClick={onClose} style={{background:"transparent",border:`1px solid ${C.border}`,
              color:C.muted,borderRadius:7,padding:"3px 11px",cursor:"pointer",fontSize:12}}>✕</button>
          </div>
          {/* datas */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:13}}>
            {[{l:"Entrada",v:`${fmtDate(res.entrada)} ${res.horarios?.split("/")[0]||""}`},
              {l:"Saída",  v:`${fmtDate(res.saida)}   ${res.horarios?.split("/")[1]||""}`}].map(x=>(
              <div key={x.l} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 11px"}}>
                <div style={{fontSize:10,color:C.muted,marginBottom:2}}>{x.l}</div>
                <div style={{fontSize:11,color:C.text,fontFamily:"monospace"}}>{x.v}</div>
              </div>
            ))}
          </div>
          {/* total */}
          <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 13px",marginBottom:13}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontSize:10,color:C.muted,textTransform:"uppercase"}}>Valor Total</span>
              {!editTotal&&<button onClick={()=>{setTmpTotal(String(res.valorTotal||""));setEditTotal(true);}}
                style={{background:"transparent",border:`1px solid ${C.teal}55`,color:C.teal,
                  borderRadius:6,padding:"2px 9px",cursor:"pointer",fontSize:10}}>editar</button>}
            </div>
            {editTotal?(
              <div style={{display:"flex",gap:7}}>
                <input type="number" value={tmpTotal} onChange={e=>setTmpTotal(e.target.value)}
                  style={{flex:1,background:C.card,border:`1px solid ${C.teal}`,borderRadius:7,
                    color:C.teal,padding:"7px 11px",fontSize:17,fontFamily:"monospace",fontWeight:800,outline:"none"}}/>
                <button onClick={salvarTotal} style={{background:C.teal,border:"none",color:"#000",borderRadius:7,padding:"0 13px",cursor:"pointer",fontWeight:700}}>✓</button>
                <button onClick={()=>setEditTotal(false)} style={{background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:7,padding:"0 10px",cursor:"pointer"}}>✕</button>
              </div>
            ):(
              <div style={{fontSize:24,fontWeight:900,color:C.teal,fontFamily:"monospace"}}>{fmtBRL(res.valorTotal)}</div>
            )}
            <Bar pago={calc.pago} total={res.valorTotal} h={6}/>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:11}}>
              <span style={{color:C.green,fontFamily:"monospace"}}>Pago: {fmtBRL(calc.pago)}</span>
              <span style={{color:calc.pendente>0?C.amber:C.green,fontFamily:"monospace"}}>Pend: {fmtBRL(calc.pendente)}</span>
            </div>
          </div>
          {/* info */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7,marginBottom:13}}>
            {[
              {l:"Sinal (15%)",v:fmtBRL(calc.sinal),c:C.purple},
              {l:"Adc/pessoa",v:fmtBRL(calc.adcPessoa),c:C.soft},
              {l:"Vencimento",v:vencLabel,c:vencColor},
            ].map(x=>(
              <div key={x.l} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 9px",textAlign:"center"}}>
                <div style={{fontSize:12,fontWeight:700,color:x.c,fontFamily:"monospace"}}>{x.v}</div>
                <div style={{fontSize:9,color:C.muted,marginTop:2}}>{x.l}</div>
              </div>
            ))}
          </div>
          {/* parcelas */}
          {res.parcelas.length>0&&(
            <div style={{marginBottom:13}}>
              <div style={{fontSize:10,color:C.muted,textTransform:"uppercase",marginBottom:7}}>Pagamentos</div>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                {res.parcelas.map((p,i)=>(
                  <div key={p.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                    background:C.card2,border:`1px solid ${C.green}44`,borderRadius:8,padding:"7px 11px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:9}}>
                      <div style={{width:20,height:20,borderRadius:10,background:C.green+"33",
                        display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:800,color:C.green}}>{i+1}</div>
                      <div>
                        <div style={{fontSize:13,fontWeight:700,color:C.green,fontFamily:"monospace"}}>{fmtBRL(p.valor)}</div>
                        <div style={{fontSize:10,color:C.muted}}>{fmtDate(p.data)}</div>
                      </div>
                    </div>
                    <button onClick={()=>remParcela(p.id)} style={{background:"transparent",border:`1px solid ${C.red}44`,
                      color:C.red,borderRadius:5,padding:"2px 8px",cursor:"pointer",fontSize:10}}>rem</button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* add parcela */}
          {calc.pendente>0&&(
            <div style={{background:C.green+"12",border:`1px solid ${C.green}44`,borderRadius:11,padding:13,marginBottom:13}}>
              <div style={{fontSize:10,color:C.green,textTransform:"uppercase",marginBottom:9}}>+ Registrar Pagamento</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
                <Inp label="Valor (R$)" type="number" value={novVal} onChange={setNovVal} placeholder="0,00"/>
                <Inp label="Data" type="date" value={novData} onChange={setNovData}/>
              </div>
              <div style={{display:"flex",gap:6,marginBottom:8}}>
                {[{l:"Total pend.",v:calc.pendente},{l:"Sinal",v:calc.sinal},{l:"Metade",v:calc.pendente/2}].map((x,i)=>(
                  <button key={i} onClick={()=>setNovVal(x.v.toFixed(2))}
                    style={{flex:1,background:C.card2,border:`1px solid ${C.border}`,color:C.soft,
                      borderRadius:8,padding:"6px 4px",cursor:"pointer",fontSize:10}}>
                    {x.l}<div style={{fontFamily:"monospace",fontSize:9,color:C.teal}}>{fmtBRL(x.v)}</div>
                  </button>
                ))}
              </div>
              <button onClick={addParcela} style={{width:"100%",background:C.green,border:"none",color:"#000",
                borderRadius:9,padding:"10px 0",cursor:"pointer",fontWeight:800,fontSize:13}}>✓ Confirmar</button>
            </div>
          )}
          {calc.pendente<=0&&(
            <div style={{background:C.green+"18",border:`1px solid ${C.green}44`,borderRadius:11,
              padding:14,textAlign:"center",marginBottom:13}}>
              <div style={{fontSize:20,marginBottom:3}}>✅</div>
              <div style={{color:C.green,fontWeight:700}}>Reserva Quitada</div>
            </div>
          )}
          <button onClick={()=>onSave(res)} style={{width:"100%",background:C.teal,border:"none",color:"#000",
            borderRadius:10,padding:"11px 0",cursor:"pointer",fontWeight:800,fontSize:13}}>💾 Salvar</button>
        </div>
      </div>
    );
  };

  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:14}}>
        <KPI label="Recebido" value={fmtBRL(stats.rec)} color={C.green} icon="✅"/>
        <KPI label="A Receber" value={fmtBRL(stats.pend)} color={C.amber} icon="⏳"/>
      </div>
      <div style={{background:C.card,border:`1px solid ${C.teal}33`,borderRadius:13,padding:14,marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
          <span style={{fontSize:10,color:C.muted}}>RECEITA BRUTA TOTAL</span>
          <span style={{fontFamily:"monospace",fontWeight:800,color:C.teal}}>{fmtBRL(stats.bruto)}</span>
        </div>
        <Bar pago={stats.rec} total={stats.bruto} h={8}/>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:10,color:C.muted}}>
          <span>{stats.bruto>0?Math.round(stats.rec/stats.bruto*100):0}% recebido</span>
          {stats.venc>0&&<span style={{color:C.red}}>⚠️ {stats.venc} vencida{stats.venc>1?"s":""}</span>}
        </div>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:12,overflowX:"auto",paddingBottom:3}}>
        {[
          {id:"todas",    label:`Todas (${reservas.length})`},
          {id:"pendentes",label:`Pend. (${reservas.filter(r=>calcReserva(r).pendente>0).length})`},
          {id:"vencidas", label:`Venc. (${stats.venc})`},
          {id:"quitadas", label:`Quit. (${reservas.filter(r=>calcReserva(r).pendente<=0).length})`},
        ].map(f=>(
          <button key={f.id} onClick={()=>setFiltro(f.id)} style={{
            background:filtro===f.id?C.teal:"transparent",
            color:filtro===f.id?"#000":C.muted,
            border:`1px solid ${filtro===f.id?C.teal:C.border}`,
            borderRadius:8,padding:"6px 12px",cursor:"pointer",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>
            {f.label}
          </button>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:9}}>
        {lista.map(r=>{
          const calc=calcReserva(r);
          const pct=r.valorTotal>0?Math.min(100,(calc.pago/r.valorTotal)*100):0;
          const vencDA=calc.vencimento?diasAte(calc.vencimento):null;
          const vencido=calc.pendente>0&&vencDA!==null&&vencDA<0;
          const proximo=calc.pendente>0&&vencDA!==null&&vencDA>=0&&vencDA<=3;
          return(
            <div key={r.codReserva} onClick={()=>setModalR(r)}
              style={{background:C.card,border:`1px solid ${vencido?C.red+"77":proximo?C.amber+"66":C.border}`,
                borderRadius:13,padding:"13px 15px",cursor:"pointer",transition:"transform 0.12s"}}
              onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
              onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:9}}>
                <div style={{flex:1,minWidth:0,marginRight:10}}>
                  <div style={{fontSize:13,fontWeight:700,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.nome}</div>
                  <div style={{fontSize:10,color:C.muted,fontFamily:"monospace"}}>#{r.codReserva} · {fmtDate(r.entrada)} → {fmtDate(r.saida)}</div>
                </div>
                {calc.pendente<=0?<Chip color={C.green} small>QUITADO</Chip>
                  :vencido?<Chip color={C.red} small>VENCIDO</Chip>
                  :proximo?<Chip color={C.amber} small>VENCE {vencDA===0?"HOJE":`${vencDA}d`}</Chip>
                  :<Chip color={C.amber} small>PENDENTE</Chip>}
              </div>
              <Bar pago={calc.pago} total={r.valorTotal}/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:11}}>
                <span style={{color:C.green,fontFamily:"monospace"}}>{fmtBRL(calc.pago)} pago</span>
                <span style={{color:C.text,fontFamily:"monospace",fontWeight:700}}>{fmtBRL(r.valorTotal)} total</span>
              </div>
              {r.parcelas.length>0&&(
                <div style={{marginTop:7,display:"flex",gap:4,flexWrap:"wrap"}}>
                  {r.parcelas.map((p,i)=>(
                    <span key={p.id} style={{background:C.green+"22",color:C.green,
                      border:`1px solid ${C.green}44`,borderRadius:4,padding:"2px 6px",fontSize:9,fontFamily:"monospace"}}>
                      P{i+1}: {fmtBRL(p.valor)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {modalR&&<ModalPag r={modalR} onClose={()=>setModalR(null)}
        onSave={updated=>{setReservas(prev=>prev.map(r=>r.codReserva===updated.codReserva?updated:r));setModalR(null);}}/>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  TELA: CUSTOS
// ════════════════════════════════════════════════════════════════════
function TelaCustos({gastos,setGastos,reservas}){
  const [mes,setMes]=useState(mesAtual);
  const [ano,setAno]=useState(anoAtual);
  const [subAba,setSubAba]=useState("resumo"); // resumo | lancamentos | servicos
  const [modalGasto,setModalGasto]=useState(false);
  const [filtroCat,setFiltroCat]=useState("todas");
  const [confirmaDel,setConfirmaDel]=useState(null);

  const totalRec=reservas.reduce((s,r)=>s+calcReserva(r).pago,0);
  const totalPend=reservas.reduce((s,r)=>s+calcReserva(r).pendente,0);

  const gastosDoMes=useMemo(()=>gastos.filter(g=>{
    const d=new Date(g.data+"T12:00:00");
    return d.getMonth()===mes&&d.getFullYear()===ano;
  }),[gastos,mes,ano]);

  const totalMes=gastosDoMes.reduce((s,g)=>s+g.valor,0);
  const totalDesp=gastos.filter(g=>g.catId!=="0").reduce((s,g)=>s+g.valor,0);

  const porCatGlobal=useMemo(()=>{
    const m={}; CATEGORIAS.forEach(c=>{m[c.id]=0;});
    gastos.forEach(g=>{m[g.catId]=(m[g.catId]||0)+g.valor;}); return m;
  },[gastos]);

  const porCatMes=useMemo(()=>{
    const m={}; gastosDoMes.forEach(g=>{m[g.catId]=(m[g.catId]||0)+g.valor;}); return m;
  },[gastosDoMes]);

  const irMes=delta=>{let nm=mes+delta,na=ano;if(nm<0){nm=11;na--;}if(nm>11){nm=0;na++;}setMes(nm);setAno(na);};

  const addGasto=g=>{
    const nextId=gastos.length?Math.max(...gastos.map(x=>x.id))+1:1;
    setGastos(prev=>[...prev,{...g,id:nextId}].sort((a,b)=>b.data.localeCompare(a.data)));
    setModalGasto(false);
  };

  const delGasto=id=>{setGastos(p=>p.filter(g=>g.id!==id));setConfirmaDel(null);};

  const gastosLista=useMemo(()=>{
    let l=[...gastosDoMes].sort((a,b)=>b.data.localeCompare(a.data));
    if(filtroCat!=="todas") l=l.filter(g=>g.catId===filtroCat); return l;
  },[gastosDoMes,filtroCat]);

  const topCats=Object.entries(porCatMes).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,5);

  // modal novo gasto
  const ModalGasto=()=>{
    const [data,setData]=useState(hoje); const [catId,setCatId]=useState("2");
    const [serv,setServ]=useState(""); const [val,setVal]=useState(""); const [obs,setObs]=useState("");
    const cat=getCat(catId);
    const salvar=()=>{const v=parseFloat(val);if(!v||v<=0||!data)return;addGasto({data,catId,servico:serv||cat.label,valor:v,obs});};
    return(
      <div style={{position:"fixed",inset:0,background:"#000D",display:"flex",alignItems:"flex-end",
        justifyContent:"center",zIndex:200}} onClick={()=>setModalGasto(false)}>
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:"18px 18px 0 0",
          padding:"22px 18px 36px",maxWidth:480,width:"100%",maxHeight:"90vh",overflowY:"auto"}}
          onClick={e=>e.stopPropagation()}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <span style={{fontSize:15,fontWeight:800,color:C.text}}>+ Registrar Gasto</span>
            <button onClick={()=>setModalGasto(false)} style={{background:"transparent",border:`1px solid ${C.border}`,
              color:C.muted,borderRadius:7,padding:"3px 11px",cursor:"pointer",fontSize:12}}>✕</button>
          </div>
          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:7}}>Categoria</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6}}>
              {CATEGORIAS.map(c=>(
                <button key={c.id} onClick={()=>setCatId(c.id)} style={{
                  background:catId===c.id?c.cor+"33":C.card2,border:`1px solid ${catId===c.id?c.cor:C.border}`,
                  borderRadius:8,padding:"8px 4px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                  <span style={{fontSize:17}}>{c.emoji}</span>
                  <span style={{fontSize:9,color:catId===c.id?c.cor:C.muted,fontWeight:600,textAlign:"center",lineHeight:1.2}}>{c.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:9}}>
            <Inp label="Data" type="date" value={data} onChange={setData}/>
            <Inp label="Valor (R$)" type="number" value={val} onChange={setVal} placeholder="0,00"/>
          </div>
          <div style={{marginBottom:9}}><Inp label="Descrição" value={serv} onChange={setServ} placeholder={cat.label}/></div>
          <div style={{marginBottom:14}}><Inp label="Observação" value={obs} onChange={setObs} placeholder="Opcional..."/></div>
          <button onClick={salvar} style={{width:"100%",background:cat.cor,border:"none",color:"#000",
            borderRadius:10,padding:"11px 0",cursor:"pointer",fontWeight:800,fontSize:14}}>
            {cat.emoji} Registrar
          </button>
        </div>
      </div>
    );
  };

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div style={{display:"flex",gap:6,overflowX:"auto"}}>
          {[{id:"resumo",l:"📊"},{id:"lancamentos",l:"📋"},{id:"servicos",l:"🔒"}].map(a=>(
            <button key={a.id} onClick={()=>setSubAba(a.id)} style={{
              background:subAba===a.id?C.red+"DD":"transparent",
              color:subAba===a.id?"#fff":C.muted,
              border:`1px solid ${subAba===a.id?C.red:C.border}`,
              borderRadius:8,padding:"7px 13px",cursor:"pointer",fontSize:12,fontWeight:600,whiteSpace:"nowrap"}}>
              {a.l} {a.id.charAt(0).toUpperCase()+a.id.slice(1)}
            </button>
          ))}
        </div>
        <button onClick={()=>setModalGasto(true)} style={{background:C.red,border:"none",color:"#fff",
          borderRadius:9,padding:"8px 14px",cursor:"pointer",fontWeight:700,fontSize:12,whiteSpace:"nowrap"}}>
          + Gasto
        </button>
      </div>

      {subAba==="resumo"&&(
        <>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:14}}>
            <KPI label="Receita recebida" value={fmtBRL(totalRec)} color={C.green} icon="✅"/>
            <KPI label="Total despesas"   value={fmtBRL(totalDesp)} color={C.red} icon="💸"/>
            <KPI label="Saldo operac."    value={fmtBRL(totalRec-totalDesp)} color={totalRec-totalDesp>=0?C.green:C.red} icon={totalRec-totalDesp>=0?"📈":"📉"}/>
            <KPI label="A receber"        value={fmtBRL(totalPend)} color={C.amber} icon="⏳"/>
          </div>
          <Sec title="Distribuição de Despesas" icon="🥧" color={C.red}>
            {CATEGORIAS.filter(c=>porCatGlobal[c.id]>0).sort((a,b)=>porCatGlobal[b.id]-porCatGlobal[a.id]).map(c=>{
              const v=porCatGlobal[c.id]||0; const pct=totalDesp>0?v/totalDesp*100:0;
              return(
                <div key={c.id} style={{marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:12,color:C.text}}>{c.emoji} {c.label}</span>
                    <span style={{fontSize:12,color:c.cor,fontFamily:"monospace",fontWeight:700}}>{fmtBRL(v)}</span>
                  </div>
                  <div style={{height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
                    <div style={{width:`${pct}%`,height:"100%",background:c.cor,borderRadius:3}}/>
                  </div>
                </div>
              );
            })}
          </Sec>
        </>
      )}

      {subAba==="lancamentos"&&(
        <>
          <NavMes mes={mes} ano={ano} onChange={irMes}/>
          <div style={{marginBottom:10,padding:"9px 13px",background:C.card,border:`1px solid ${C.border}`,
            borderRadius:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:11,color:C.muted}}>Total do mês</span>
            <span style={{fontSize:16,fontWeight:800,color:C.red,fontFamily:"monospace"}}>{fmtBRL(totalMes)}</span>
          </div>
          {topCats.length>0&&(
            <div style={{display:"flex",gap:6,marginBottom:11,overflowX:"auto",paddingBottom:3}}>
              {topCats.map(([id,v])=>{const c=getCat(id);return(
                <button key={id} onClick={()=>setFiltroCat(filtroCat===id?"todas":id)}
                  style={{background:filtroCat===id?c.cor+"33":C.card,
                    border:`1px solid ${filtroCat===id?c.cor:C.border}`,
                    borderRadius:9,padding:"7px 11px",cursor:"pointer",
                    display:"flex",flexDirection:"column",alignItems:"center",gap:2,minWidth:58,flexShrink:0}}>
                  <span style={{fontSize:15}}>{c.emoji}</span>
                  <span style={{fontSize:9,color:c.cor,fontFamily:"monospace",fontWeight:700}}>{fmtBRL(v)}</span>
                </button>
              );})}
              {filtroCat!=="todas"&&(
                <button onClick={()=>setFiltroCat("todas")} style={{background:C.card,border:`1px solid ${C.border}`,
                  borderRadius:9,padding:"7px 11px",cursor:"pointer",color:C.muted,fontSize:11,minWidth:46,flexShrink:0}}>
                  Todas
                </button>
              )}
            </div>
          )}
          {gastosLista.length===0?(
            <div style={{textAlign:"center",padding:40,color:C.muted}}>Nenhum gasto em {MESES_FULL[mes]} {ano}</div>
          ):(
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {gastosLista.map(g=>{
                const cat=getCat(g.catId);
                return(
                  <div key={g.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,
                    padding:"11px 13px",display:"flex",alignItems:"center",gap:11}}>
                    <div style={{width:40,height:40,borderRadius:10,background:cat.cor+"22",
                      display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0}}>
                      {cat.emoji}
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:13,fontWeight:600,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{g.servico}</div>
                      <div style={{fontSize:10,color:C.muted}}>{fmtDate(g.data)}{g.obs?` · ${g.obs}`:""}</div>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4,flexShrink:0}}>
                      <span style={{fontSize:14,fontWeight:800,color:cat.cor,fontFamily:"monospace"}}>{fmtBRL(g.valor)}</span>
                      {confirmaDel===g.id?(
                        <div style={{display:"flex",gap:4}}>
                          <button onClick={()=>delGasto(g.id)} style={{background:C.red,border:"none",color:"#fff",borderRadius:5,padding:"2px 7px",cursor:"pointer",fontSize:10}}>sim</button>
                          <button onClick={()=>setConfirmaDel(null)} style={{background:"transparent",border:`1px solid ${C.border}`,color:C.muted,borderRadius:5,padding:"2px 6px",cursor:"pointer",fontSize:10}}>não</button>
                        </div>
                      ):(
                        <button onClick={()=>setConfirmaDel(g.id)} style={{background:"transparent",border:`1px solid ${C.red}33`,color:C.red,borderRadius:5,padding:"2px 7px",cursor:"pointer",fontSize:9}}>remover</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {subAba==="servicos"&&(
        <>
          <NavMes mes={mes} ano={ano} onChange={irMes}/>
          <Sec title={`Serviços Essenciais · ${MESES_FULL[mes]} ${ano}`} icon="🔒" color={C.amber}>
            {SERVICOS_ESS.map(s=>{
              const cat=getCat(s.catId);
              const ref=gastosDoMes.find(g=>g.catId===s.catId);
              const pago=!!ref;
              return(
                <div key={s.id} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 11px",
                  background:C.card2,border:`1px solid ${pago?C.green+"44":C.border}`,borderRadius:9,marginBottom:7}}>
                  <span style={{fontSize:17}}>{cat.emoji}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:600,color:pago?C.text:C.soft}}>{s.nome}</div>
                    {ref?<div style={{fontSize:10,color:C.muted}}>{fmtDate(ref.data)} · {ref.obs}</div>
                        :<div style={{fontSize:10,color:C.muted}}>Ref: {fmtBRL(s.valorRef)}</div>}
                  </div>
                  {pago?(
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:13,fontWeight:700,color:C.green,fontFamily:"monospace"}}>{fmtBRL(ref.valor)}</div>
                      <Chip color={C.green} small>✓ PAGO</Chip>
                    </div>
                  ):<Chip color={C.red} small>NÃO PAGO</Chip>}
                </div>
              );
            })}
          </Sec>
          <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 13px",fontSize:11,color:C.muted}}>
            💡 Registre um gasto na aba Lançamentos com a categoria correspondente para marcar como pago.
          </div>
        </>
      )}
      {modalGasto&&<ModalGasto/>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  TELA: CLIENTES
// ════════════════════════════════════════════════════════════════════
function TelaClientes({reservas}){
  const [busca,setBusca]=useState("");
  const filtrados=CLIENTES_BASE.filter(c=>
    c.nome.toLowerCase().includes(busca.toLowerCase())||c.cpf.includes(busca)||c.tel.includes(busca)
  );
  const comReserva=c=>reservas.some(r=>r.cpf===c.cpf&&c.cpf);
  return(
    <div>
      <div style={{marginBottom:11}}><Inp label="Buscar" value={busca} onChange={setBusca} placeholder="Nome, CPF ou telefone..."/></div>
      <div style={{display:"flex",gap:7,marginBottom:12}}>
        <Chip color={C.teal}>{CLIENTES_BASE.length} cadastrados</Chip>
        <Chip color={C.green}>{CLIENTES_BASE.filter(c=>c.jaHospedou).length} já hospedaram</Chip>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:7}}>
        {filtrados.map(c=>(
          <div key={c.id} style={{background:C.card,border:`1px solid ${comReserva(c)?C.teal+"66":C.border}`,
            borderRadius:11,padding:"11px 13px",display:"flex",alignItems:"center",gap:11}}>
            <div style={{width:36,height:36,borderRadius:18,
              background:c.jaHospedou?C.teal+"33":C.border,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:14,fontWeight:800,color:c.jaHospedou?C.teal:C.muted,flexShrink:0}}>
              {c.nome.charAt(0)}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:600,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.nome}</div>
              <div style={{fontSize:10,color:C.muted,fontFamily:"monospace"}}>{c.tel||"sem tel"}{c.cpf?` · ${c.cpf}`:""}</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:3,alignItems:"flex-end",flexShrink:0}}>
              {c.jaHospedou&&<Chip color={C.green} small>JÁ HOSPEDOU</Chip>}
              {comReserva(c)&&<Chip color={C.teal} small>RESERVA ATIVA</Chip>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  APP ROOT
// ════════════════════════════════════════════════════════════════════
export default function App(){
  const [reservas,setReservas]=useState(RESERVAS_INIT);
  const [gastos,setGastos]=useState(GASTOS_INIT);
  const [feriados,setFeriados]=useState(FERIADOS_INIT);
  const [aba,setAba]=useState("painel");

  const TABS=[
    {id:"painel",   emoji:"🏠", label:"Painel"     },
    {id:"agenda",   emoji:"📅", label:"Agenda"     },
    {id:"orcamento",emoji:"💵", label:"Orçamento"  },
    {id:"pagamentos",emoji:"💳",label:"Pagamentos" },
    {id:"custos",   emoji:"💸", label:"Custos"     },
    {id:"clientes", emoji:"👥", label:"Clientes"   },
  ];

  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'Sora','Segoe UI',sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800;900&display=swap" rel="stylesheet"/>

      {/* Header */}
      <div style={{background:C.card,borderBottom:`1px solid ${C.border}`,
        padding:"13px 20px",position:"sticky",top:0,zIndex:90}}>
        <div style={{maxWidth:720,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:15,fontWeight:900,letterSpacing:"0.02em",
              background:`linear-gradient(90deg,${C.teal},${C.green})`,
              WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
              🌊 RECANTO VERDE MAR
            </div>
            <div style={{fontSize:9,color:C.muted,letterSpacing:"0.06em"}}>MONGAGUÁ · (13) 97408-3377</div>
          </div>
          <div style={{background:C.green+"22",border:`1px solid ${C.green}44`,borderRadius:7,
            padding:"4px 10px",fontSize:10,color:C.green,fontFamily:"monospace"}}>
            {new Date().toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"short"}).toUpperCase()}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div style={{maxWidth:720,margin:"0 auto",padding:"18px 14px 90px"}}>
        {aba==="painel"    &&<TelaPainel    reservas={reservas} gastos={gastos}/>}
        {aba==="agenda"    &&<TelaCalendario reservas={reservas} feriados={feriados} setFeriados={setFeriados}/>}
        {aba==="orcamento" &&<TelaOrcamento/>}
        {aba==="pagamentos"&&<TelaPagamentos reservas={reservas} setReservas={setReservas}/>}
        {aba==="custos"    &&<TelaCustos gastos={gastos} setGastos={setGastos} reservas={reservas}/>}
        {aba==="clientes"  &&<TelaClientes  reservas={reservas}/>}
      </div>

      {/* Nav inferior */}
      <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.card,
        borderTop:`1px solid ${C.border}`,zIndex:90,
        display:"flex",justifyContent:"space-around",padding:"8px 4px 10px"}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setAba(t.id)} style={{
            display:"flex",flexDirection:"column",alignItems:"center",gap:2,
            background:"transparent",border:"none",cursor:"pointer",
            padding:"4px 6px",borderRadius:10,flex:1,
            transition:"background 0.15s",
          }}>
            <span style={{fontSize:18,filter:aba===t.id?"none":"grayscale(0.6) opacity(0.5)"}}>{t.emoji}</span>
            <span style={{fontSize:9,fontWeight:700,color:aba===t.id?C.teal:C.muted,
              letterSpacing:"0.04em",textTransform:"uppercase"}}>{t.label}</span>
            {aba===t.id&&<div style={{width:16,height:2,background:C.teal,borderRadius:1}}/>}
          </button>
        ))}
      </div>
    </div>
  );
}
