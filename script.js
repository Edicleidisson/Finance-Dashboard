let dados = JSON.parse(localStorage.getItem("dados")) || [];

const lista = document.getElementById("lista");

let graficoMes;
let graficoCategoria;

function salvar(){
localStorage.setItem("dados",JSON.stringify(dados));
}

function adicionar(){

const descricao = document.getElementById("descricao").value;
const valor = parseFloat(document.getElementById("valor").value);
const tipo = document.getElementById("tipo").value;
const categoria = document.getElementById("categoria").value;
const data = document.getElementById("data").value;

if(!descricao || !valor || !data){
alert("Preencha os campos");
return;
}

dados.push({
descricao,
valor,
tipo,
categoria,
data
});

salvar();
render();
}

function excluir(index){
dados.splice(index,1);
salvar();
render();
}

function calcular(){

let receita = 0;
let despesa = 0;

dados.forEach(d=>{

if(d.tipo==="receita"){
receita += d.valor;
}else{
despesa += d.valor;
}

});

document.getElementById("totalReceita").innerText = receita.toFixed(2);
document.getElementById("totalDespesa").innerText = despesa.toFixed(2);
document.getElementById("saldoTotal").innerText = (receita-despesa).toFixed(2);

}

function render(){

lista.innerHTML="";

dados.forEach((d,index)=>{

lista.innerHTML += `
<tr>
<td>${d.descricao}</td>
<td>R$ ${d.valor}</td>
<td>${d.tipo}</td>
<td>${d.categoria}</td>
<td>${d.data}</td>
<td><button onclick="excluir(${index})">X</button></td>
</tr>
`;

});

calcular();
graficos();

}

function graficos(){

let meses={};
let categorias={};

dados.forEach(d=>{

let data = new Date(d.data);
let mes = data.getMonth()+1;

if(!meses[mes]) meses[mes]=0;
if(!categorias[d.categoria]) categorias[d.categoria]=0;

if(d.tipo==="despesa"){
meses[mes]+=d.valor;
categorias[d.categoria]+=d.valor;
}

});

if(graficoMes) graficoMes.destroy();
if(graficoCategoria) graficoCategoria.destroy();

graficoMes = new Chart(
document.getElementById("graficoMes"),
{
type:"bar",
data:{
labels:Object.keys(meses),
datasets:[{
label:"Despesas por mês",
data:Object.values(meses)
}]
}
}
);

graficoCategoria = new Chart(
document.getElementById("graficoCategoria"),
{
type:"pie",
data:{
labels:Object.keys(categorias),
datasets:[{
data:Object.values(categorias)
}]
}
}
);

}

function toggleDark(){

document.body.classList.toggle("dark");

}

async function salvarPDF() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // Obter dados para o PDF
    let receita = 0;
    let despesa = 0;
    
    dados.forEach(d => {
        if(d.tipo === "receita") {
            receita += d.valor;
        } else {
            despesa += d.valor;
        }
    });
    
    const saldo = receita - despesa;
    
    // Data do relatório
    pdf.setFontSize(10);
    pdf.setFont(undefined, 'normal');
    const dataAtual = new Date().toLocaleDateString('pt-BR');
    pdf.text(`Relatorio gerado em: ${dataAtual}`, 105, 20, { align: 'center' });
    
    // Resumo Financeiro
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('Resumo Financeiro', 20, 35);
    
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'normal');
    pdf.setTextColor(46, 204, 113);
    pdf.text(`Receitas: R$ ${receita.toFixed(2)}`, 20, 45);
    
    pdf.setTextColor(231, 76, 60);
    pdf.text(`Despesas: R$ ${despesa.toFixed(2)}`, 20, 55);
    
    pdf.setTextColor(52, 152, 219);
    pdf.text(`Saldo: R$ ${saldo.toFixed(2)}`, 20, 65);
    
    // Transações
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('Transacoes', 20, 80);
    
    pdf.setFontSize(10);
    let y = 90;
    
    // Cabeçalho da tabela
    pdf.setFontSize(9);
    pdf.setFont(undefined, 'bold');
    pdf.text('Descricao', 20, y);
    pdf.text('Valor', 80, y);
    pdf.text('Tipo', 110, y);
    pdf.text('Categoria', 140, y);
    pdf.text('Data', 180, y);
    
    y += 7;
    pdf.setFont(undefined, 'normal');
    
    // Linhas da tabela
    dados.forEach((d, index) => {
        if (y > 270) {
            pdf.addPage();
            y = 20;
        }
        
        const desc = d.descricao.length > 20 ? d.descricao.substring(0, 20) + '...' : d.descricao;
        pdf.text(desc, 20, y);
        pdf.text(`R$ ${d.valor.toFixed(2)}`, 80, y);
        pdf.text(d.tipo, 110, y);
        pdf.text(d.categoria, 140, y);
        
        const dataFormatada = new Date(d.data + 'T00:00:00').toLocaleDateString('pt-BR');
        pdf.text(dataFormatada, 180, y);
        
        y += 7;
    });
    
    // Salvar o PDF
    pdf.save('relatorio-financeiro.pdf');
}

render();