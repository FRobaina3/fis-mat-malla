
//Imprime una materia
function imprimir(materia,contenedor){
  contenedor.innerHTML += `<div class="${materia.id}Div"><button class="${materia.id} ${contenedor.id}" data-creditos="${materia.creditos}" 
  onclick="cambiarEstado('${materia.id}')">${materia.nombre} (${materia.creditos})</button> 
  <button class="${materia.id}Opciones materiaOpciones " onclick="ventanaOpcionesMateria('${materia.id}')"> ... </button>
  </div>`;  
  let listBtnDiv=document.getElementsByClassName(materia.id+"Div");
  for (const btnDiv of listBtnDiv){
    let listBtn=document.getElementsByClassName(materia.id);
    if(esMateriaNoIncorporada(materia.id)){
      for(const btn of listBtn){
        btn.classList.add("disponible");
        btn.classList.add("noIncorporada");
      }
      btnDiv.innerHTML +=`<button onclick="ventanaAdvertenciasMateria('${materia.id}')"><p>⚠️</p></button>`;
    }else if(esMateriaNoSeDicta(materia.id)){
      for(const btn of listBtn){
        btn.classList.add("noSeDicta");
      }
      btnDiv.innerHTML +=`<button onclick="ventanaAdvertenciasMateria('${materia.id}')" ><p>⚠️</p></button>`;
      btnDiv.innerHTML +=
      `<button onclick="revalidarMateria('${materia.id}')">Revalidar</button>`;
    }else{
      for(const btn of listBtn){
        btn.classList.add("noDisponible");
      } 
      if("fin" in materia || "inicio" in materia || "remplazadaPor" in materia){
        btnDiv.innerHTML +=`<button onclick="ventanaAdvertenciasMateria('${materia.id}')" ><p>⚠️</p></button>`;
      }
    }
  }
}

function ocultarMostrarClass(clase){
  lista=document.getElementsByClassName(clase); 
  lista.forEach(elem=>{elem.classList.toggle("oculto")});
}
function ocultarMostrarIdElemento(idElem){
  elem=document.getElementById(idElem);
  elem.classList.toggle("oculto");
}

//guarda en materiaHabilitaMap que previa habilita materia
function agregarMateriaHabilita(prevId,materiaId){  
    if(materiaHabilitaMap.has(prevId)){
        let setHabilita= materiaHabilitaMap.get(prevId);
        setHabilita.add(materiaId);
    }else{
        materiaHabilitaMap.set(prevId,new Set([materiaId]));
    }    
}

//guarda en contadorHabilitaMap que un contador habilita materia.id
function agregarContadorHabilita(contador,materiaId){
  if(contadorHabilitaMap.has(contador)){
    let setHabilita=contadorHabilitaMap.get(contador);
    setHabilita.add(materiaId);
  }else{
    contadorHabilitaMap.set(contador, new Set([materiaId]));
  }
}

//Asignamos las materias que habilita cada materia
function previasInvertidas(){
  for(const materia of materiasMap.values()){
    materia.previasExamen.forEach(prev=>{agregarMateriaHabilita(prev,materia.id)})
    materia.previasCurso.forEach(prev=>{agregarMateriaHabilita(prev,materia.id)})
    if('condicionesPrevias' in materia ){
      Object.keys(materia.condicionesPrevias).forEach(cond=>{
        materia.condicionesPrevias[cond].previasExamen.forEach(prev=>{agregarMateriaHabilita(prev,materia.id)})
        materia.condicionesPrevias[cond].previasCurso.forEach(prev=>{agregarMateriaHabilita(prev,materia.id)})
      })
    }
    for(const [area,min] of materia.creditosPorArea ){
      agregarContadorHabilita(area,materia.id);
    }
  }    
}

function agregarMateriasNoDebeTenerSet(){
  for(const materia of materiasMap.values()){
    if('noDebeTener' in materia){
      materiasNoDebeTenerSet.add(materia.id);
    }
  }
}

function desplegarAclaraciones(){
  let textList=document.getElementsByClassName("aclaraciones");
  Array.from(textList).forEach(t=>{t.classList.toggle("oculto")})
}

// Función para alternar el estado de los toggle buttons y el símbolo
function toggleButtonMinimizar(btn) {
  btn.classList.toggle('active');
  // Cambia el texto entre ▼ y ▲
  if (btn.classList.contains('active')) {
    btn.innerText = '▼';
  } else {
    btn.innerText = '▲';
  }
}

// Alterna visibilidad de todos los elementos de la clase dada
function ocultarMostrarClass(clase) {
  const elems = document.getElementsByClassName(clase);
  for (let elem of elems) {
    elem.classList.toggle('oculto');
  }
}

function ocultarMostrarIdElemento(idElem){
  elem=document.getElementById(idElem);
  elem.classList.toggle("oculto");
}



/**
 * Determina si una materia debe mostrarse u ocultarse según el filtro
 */
function actualizarVisibilidad(btn) {
  // 1. Buscamos qué filtro está marcado en este preciso momento
  const filtroActivo = document.querySelector('input[name="opcion-materias"]:checked')?.value || 'opcion1';
  
  let visible = false;

  if (filtroActivo === 'opcion1') {
      visible = true; // Mostrar todas
  } else if (filtroActivo === 'opcion2') {
      visible = btn.classList.contains('disponible') || 
                btn.classList.contains('cursoAprobado');
  } else if (filtroActivo === 'opcion3') {
      visible = btn.classList.contains('disponible') || 
                btn.classList.contains('cursoAprobado') || 
                btn.classList.contains('examenAprobado');
  }

  // 2. Aplicamos el cambio visual
  let matId=btn.classList[0];
  let listaBtnOpciones=document.getElementsByClassName(`${matId}Opciones`);
  if(visible){
    btn.style.display='';
    for(const btnO of listaBtnOpciones){
      btnO.style.display='';
    }
  }else{
    btn.style.display='none';
    for(const btnO of listaBtnOpciones){
      btnO.style.display='none';
    }
  }
}
function iniciarSistemaMaterias() {
    const botones = document.querySelectorAll('button.disponible, button.noDisponible, button.cursoAprobado, button.examenAprobado, button.noIncorporada, button.noSeDicta, button.revalida');
    const radios = document.querySelectorAll('input[name="opcion-materias"]');

    // --- CONFIGURACIÓN DEL OBSERVER ---
    const observer = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            // Si cambia la clase, re-evaluamos la visibilidad de ese botón
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                actualizarVisibilidad(mutation.target);
            }
        });
    });

    // --- ACTIVACIÓN ---
    
    // A. Observar cambios de clase en cada botón
    botones.forEach(btn => {
        observer.observe(btn, { attributes: true, attributeFilter: ['class'] });
    });

    // B. Escuchar cuando el usuario cambia el radio button (filtro)
    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            botones.forEach(btn => actualizarVisibilidad(btn));
        });
    });

    // C. Ejecución inicial (para que empiece filtrado al cargar la página)
    botones.forEach(btn => actualizarVisibilidad(btn));
}
// Arrancamos cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', iniciarSistemaMaterias);


function setNombresDeArrayId(array){
  let arrayNombres= [];
  for(const matId of array){
    let mat=materiasMap.get(matId);
    arrayNombres.push(mat.nombre);
  }
  return arrayNombres;
}
function imprimirPrevias(materiaId){
  let materia=materiasMap.get(materiaId);
  let previasHtml= document.getElementById("opcionesMateriaPrevias");
  let nombPrevCurso=setNombresDeArrayId(materia.previasCurso);
  let nombPrevExamen=setNombresDeArrayId(materia.previasExamen);
  previasHtml.innerHTML="<p class='textoOpcionesMateria examenYCurso'>Examenes previos: " +nombPrevExamen.join(", ")+"</p>"
  +"<p class='textoOpcionesMateria examenYCurso'>Cursos previos: " +nombPrevCurso.join("  ,  ")+"</p>";
}
function imprimirCreditosPorArea(materiaId){
  let materia=materiasMap.get(materiaId);
  let credAreaHtml=document.getElementById("opcionesMateriaCreditosArea");
  credAreaHtml.innerHTML="<p class='tituloOpcionesMateria'>Creditos por area:</p>"
  if(materia.creditosPorArea.size>0){
    let nombre;
    for(const [clave,cred] of materia.creditosPorArea){
      nombre=mapNombresAreas.get(clave);
      credAreaHtml.innerHTML+=`<p class='textoOpcionesMateria examenYCurso'>${nombre}: ${cred}</p>`;
    }
  }else{
    credAreaHtml.innerHTML+=`<p class='textoOpcionesMateria'>--</p>`;
  }
}
function imprimirHabilitadas(materiaId){
  let habilitaHtml= document.getElementById("opcionesMateriaHabilita");
  habilitaHtml.innerHTML="<p class='textoOpcionesMateria examenYCurso'> </p>";
  if(materiaHabilitaMap.has(materiaId)){
    let setHabilitadasId=materiaHabilitaMap.get(materiaId);
    let arrayIdHabilitadas=Array.from(setHabilitadasId);
    let nombHabilitadas=setNombresDeArrayId(arrayIdHabilitadas);
    habilitaHtml.innerHTML="<p class='textoOpcionesMateria examenYCurso'>" +nombHabilitadas.join(" , ")+"</p>";
  }
}
function imprimirCondicion(numCond,cond){
  let condicionesHtml=document.getElementById("opcionesMateriaCondiciones")
  condicionesHtml.innerHTML+=`<p class='textoOpcionesMateria'>Condicion ${numCond}:</p>`;
  let nombPrevCurso=setNombresDeArrayId(cond.previasCurso);
  let nombPrevExamen=setNombresDeArrayId(cond.previasExamen);
  condicionesHtml.innerHTML+="<p class='condicionOpcionesMateria examenYCurso' >Examenes previos: "+nombPrevExamen.join(" , ")+ "</p>";
  condicionesHtml.innerHTML+="<p class='condicionOpcionesMateria examenYCurso' >Cursos previos: "+nombPrevCurso.join(" , ")+ "</p>";
}
function imprimirCondiciones(materiaId){
  let materia=materiasMap.get(materiaId);
  if(materia.condicionesPrevias){
    let condicionesHtml=document.getElementById("opcionesMateriaCondiciones");
    condicionesHtml.innerHTML="<p class='tituloOpcionesMateria'>Se debe satisfaser alguno de los siguientes grupos de previas:</p>";
    let i=1;
    for(const valor of Object.values(materia.condicionesPrevias)){
      imprimirCondicion(i,valor);
      i++;
    }
  } else{
    let condicionesHtml=document.getElementById("opcionesMateriaCondiciones");
    condicionesHtml.innerHTML="<p class='tituloOpcionesMateria'>Se debe satisfaser alguno de los siguientes grupos de previas:</p><p class='textoOpcionesMateria'>-- </p>";
  }
}
function imprimirBotonRevalidar(materiaId){
  let realidarHtml=document.getElementById("revalidarMateria");
  realidarHtml.innerHTML =
   `<p class="tituloOpcionesMateria">Revalidar materia
      <label class="switch">
        <input type="checkbox" id="revalidaSwitch" onclick="revalidarMateriaSwitch('${materiaId}')">
        <span class="slider"></span>
      </label>
    </p>`;
  let matList=document.getElementsByClassName(materiaId);
  matList[0].classList.contains("revalida");
  let esRevalida=matList[0].classList.contains("revalida");
  document.getElementById("revalidaSwitch").checked =esRevalida;

  revalidaSwitch.addEventListener("change", (e) => {
    if (revalidaSwitch.checked && (matList[0].classList.contains("examenAprobado") && !matList[0].classList.contains("revalida")) ) {
      e.preventDefault();       // evita el cambio
      revalidaSwitch.checked = false; // fuerza a que quede desactivado
    }
  });
}
function ventanaOpcionesMateria(materiaId){
  imprimirBotonRevalidar(materiaId);
  imprimirPrevias(materiaId);
  imprimirCreditosPorArea(materiaId);
  imprimirCondiciones(materiaId);
  imprimirHabilitadas(materiaId);
  ocultarMostrarIdElemento('opcionesMateria-overlay');
}

function imprimirRemplazoMateria(materiaId){
  let materia=materiasMap.get(materiaId);
  let setRemplazo=materia.remplazadaPor;
  let condicionesHtml=document.getElementById("remplazoMateria");
  condicionesHtml.innerHTML='<p>Esta materia ya no se dicta, fue remplazada por: '+setRemplazo.join(", ")+'</p>';
}
function imprimirInicioFinMateria(materiaId){
  let materia=materiasMap.get(materiaId);
  let condicionesHtml=document.getElementById("fechaFinInicio");
  if("fin" in materia){
    condicionesHtml.innerHTML="<p>Se deja de dictar en "+materia.fin+"</p>";
  }else if("inicio" in materia){
    condicionesHtml.innerHTML="<p> Se comienza a dictar en "+materia.inicio+"</p>";
  }
}
function imprimirAdvertenciasMateriaNoIncorporada (materiaId){
  let condicionesHtml=document.getElementById("advertenciasMateriaPrevias");
  condicionesHtml.innerHTML="<p>Esta materia no está incorporada en la carrera todavía. "+
  "Sus previas pueden no ser iguales a las de otras carreras (puede requerir un minimo de creditos). "+
  "Tampoco se sabe a que grupo aporta creditos </p>";
}
function limpiarAdvertenciasMateria(){
  let condicionesHtml=document.getElementById("advertenciasMateriaPrevias");
  condicionesHtml.innerHTML="";
  let condicionesHtml2=document.getElementById("remplazoMateria");
  condicionesHtml2.innerHTML="";
  let condicionesHtml3=document.getElementById("fechaFinInicio");
  condicionesHtml3.innerHTML="";
}
function ventanaAdvertenciasMateria(materiaId){
  limpiarAdvertenciasMateria();
  ocultarMostrarIdElemento('advertenciasMateria-overlay');
  if("remplazadaPor" in materiasMap.get(materiaId)){
    imprimirRemplazoMateria(materiaId);
  }
  if(esMateriaNoIncorporada(materiaId)){
    imprimirAdvertenciasMateriaNoIncorporada(materiaId);
  }  
  imprimirInicioFinMateria(materiaId);
}
