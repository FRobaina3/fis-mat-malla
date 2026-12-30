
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

//Cambia la materia de disponible a no disponible si siono=1, si es =0 la deshabilita. No controla si es valido
function habilitar(materiaId,siono){
  let matList=document.getElementsByClassName(materiaId);
  for(const estado of matList){
    if(!estado.classList.contains("revalida")){
      if(estado.classList.contains("noDisponible") && siono==1){
        estado.classList.remove("noDisponible");
        estado.classList.add("disponible");
      }else if(!estado.classList.contains("noDisponible") && siono==0){
        estado.classList.remove("disponible" , "cursoAprobado", "examenAprobado");
        estado.classList.add("noDisponible");    
      }
    }
  }
}

//validar previas o una previa dentro de un set fue aprobada como examen o curso
function esPreviaAprobada(examenOCurso,previa){
  let ret=false;
  if(typeof previa==="string"){
    let preList=document.getElementsByClassName(previa);
    if(preList.length>0){
      let pre=preList[0];
      if(examenOCurso==="curso"){
        ret= (pre.classList.contains("cursoAprobado") || pre.classList.contains("examenAprobado"));        
      }else if (examenOCurso ==="examen"){
        ret=  pre.classList.contains("examenAprobado");
      }
    }    
  }else if(previa instanceof Set){ 
    let unaPreviaAlcanza=false;
    for(const opcionPrev of previa){
      let opcionPreList=document.getElementsByClassName(opcionPrev);
      let opcionPre=opcionPreList[0];
      if(examenOCurso==="curso"){
        unaPreviaAlcanza = unaPreviaAlcanza || opcionPre.classList.contains("cursoAprobado") || opcionPre.classList.contains("examenAprobado");
      }else if(examenOCurso ==="examen"){
        unaPreviaAlcanza = unaPreviaAlcanza || opcionPre.classList.contains("examenAprobado");
      }
    };
    ret= unaPreviaAlcanza;
  }
  return ret;
}

//validar otras condicionesDePrevias, que consiste en validar previas curso y examen
function conjuntoDePreviasAprobado(materia){
  let cumpleCualquierCondicion=false;
  if(materia.condicionesPrevias){
    for(const cond of Object.values(materia.condicionesPrevias)){
      let i=0;
      let cumpleCondicion=true;
      while(cumpleCondicion==true && i<cond.previasCurso.length){
        let previaC=cond.previasCurso[i];
        cumpleCondicion=cumpleCondicion && esPreviaAprobada("curso",previaC);    
        i++;
      }
      i=0;
      while(cumpleCondicion==true && i<cond.previasExamen.length){
        let previaE=cond.previasExamen[i];
        cumpleCondicion=cumpleCondicion && esPreviaAprobada("examen",previaE);
        i++;
      }
      cumpleCualquierCondicion= cumpleCualquierCondicion || cumpleCondicion;
    }
    return cumpleCualquierCondicion;
  }else{ return true;}
}

function creditosPorAreaAprobados(previa){
  let aprobo=true;
  for(const [area, creditos] of previa.creditosPorArea){
    let credActual=Number(document.getElementById(area).dataset.creditos);
    aprobo=aprobo && (credActual>=creditos);
  }
  return aprobo;
}
function cumpleNoDebeTener(materia){
  let res=true;
  if("noDebeTener" in materia){
    let i=0;
    while (res==true && i<materia.noDebeTener.previasCurso.length){
      let previaC=materia.noDebeTener.previasCurso[i];
      res=res && !esPreviaAprobada("curso", previaC);
      i++;
    }
    while(res==true && i<materia.noDebeTener.previasExamen.length){
      let previaE=materia.noDebeTener.previasExamen[i];
      res=res && !esPreviaAprobada("examen", previaE);
      i++;
    }
    for(const [area, creditos] of materia.noDebeTener.limiteCreditosPorArea){
      let credActual=Number(document.getElementById(area).dataset.creditos);
      res=res && (credActual<creditos);
    } 
  }
  return res;
  
}

function disponible(materiaId){
  let materia=materiasMap.get(materiaId);
  let res=true;
  let i=0;
  while(res==true && i<materia.previasCurso.length){
    let previaC=materia.previasCurso[i];
    res=res && esPreviaAprobada("curso", previaC);
    i++;
  }
  i=0;
  while(res==true && i<materia.previasExamen.length){
    let previaE=materia.previasExamen[i];
    res=res && esPreviaAprobada("examen", previaE);
    i++;  
  }
  if(materia.condicionesPrevias){
    res=res && conjuntoDePreviasAprobado(materia);
  }
  res=res && creditosPorAreaAprobados(materia);

  res=res && cumpleNoDebeTener(materia);

  return res;
}

function actualizarMateriasBloqueadas(){
  materiasNoDebeTenerSet.forEach(matId=>{
    btn=document.getElementsByClassName(matId);
    if(!disponible(matId) && btn[0].classList.contains("disponible")){
      habilitar(matId,0);
    }else if(disponible(matId)){
      habilitar(matId,1);
    }
  })
}

//marca como disponible las materias que no tienen previas
function actualizarDisponiblesInicial(){
  materiasMap.forEach(mat=>{
   if(!esMateriaNoSeDicta(mat.id) && disponible(mat.id)){
    habilitar(mat.id,1);
   }else{
    habilitar(mat.id,0);
   }
  })
}

//evalua las materias aprovadas y marca cuales estan disponibles
function actualizarDisponibles(){
  for (const idAprovada of materiasAprobadasMap.keys()){
    if(materiaHabilitaMap.has(idAprovada)){
      let habilitadasSet= materiaHabilitaMap.get(idAprovada);
      habilitadasSet.forEach(mat=>{ 
        if(!esMateriaNoSeDicta(mat) && disponible(mat)){
          habilitar(mat,1);
        }else{
          habilitar(mat,0);
        }
      })
    } 
  }
  for (const [contador, setMaterias] of contadorHabilitaMap) {
    for (const mat of setMaterias) {
      if(!esMateriaNoSeDicta(mat) && disponible(mat)){
        habilitar(mat,1);
      }else{
        habilitar(mat,0);
      }
    }
  }
}

//revisa previaId es una previa obligatoria de materiaId
function esPreviaObligatoria(materiaId,previaId){
    let mat=materiasMap.get(materiaId);

    let obligatoria=false;
    let i=0;
    while(!obligatoria && i<mat.previasCurso.length){
        if (mat.previasCurso[i]===previaId){ obligatoria=true}
        i++;
    }
    while(!obligatoria && i<mat.previasExamen.length){
        if (mat.previasExamen[i]===previaId){ obligatoria=true}
        i++;
    }
    return obligatoria;
}



//Al marca no disponible, se recorre todas las materias que habilita y recursivamente las marca como noDisponible.
//(Las materias que tienen creditos como previas se marcan como no aprobadas, y las materias que habilita tambien. 
//Se pierde algo de informacion con esto)
//Las Materias que solo tienen creditos como previa todavia no se eliminan
function actualizarNoDisponible(materiaId){
  if(materiaHabilitaMap.has(materiaId)){
    for(const matId of materiaHabilitaMap.get(materiaId)){
      //Si materiaId es obligatoria marcarla como noDisponible
      if(esPreviaObligatoria(matId,materiaId)){
        const buttonList=document.getElementsByClassName(matId);
        for(const btn of buttonList){
          if( !btn.classList.contains("noDisponible") && !btn.classList.contains("revalida") ){   
            let estActual=estados.find(m=>btn.classList.contains(m));
            btn.classList.remove(estActual);
            btn.classList.add("noDisponible");  
            materiasAprobadasMap.delete(matId); 
            actualizarNoDisponible(matId);
          }
        }

      //Si materiaId esta en las opcionales        
      }else{
        //reevaluar (si tiene creditos como previa asumir que no llega)
        let mat=materiasMap.get(matId);
        if(mat.creditosPorArea.size==0){
          if(! disponible(matId)){
            const buttonList=document.getElementsByClassName(matId);
            for(const btn of buttonList){
              if( ! btn.classList.contains("noDisponible") && !btn.classList.contains("revalida")){                
                let estActual=estados.find(m=>btn.classList.contains(m));
                btn.classList.remove(estActual);
                btn.classList.add("noDisponible");  
                materiasAprobadasMap.delete(matId); 
                actualizarNoDisponible(matId);
              }
            }
          }
        }else{
          //marcar como no disponible
          const buttonList=document.getElementsByClassName(matId);
          for(const btn of buttonList){
            if( ! btn.classList.contains("noDisponible") && !btn.classList.contains("revalida")){         
              let estActual=estados.find(m=>btn.classList.contains(m));
              btn.classList.remove(estActual);
              btn.classList.add("noDisponible");  
              materiasAprobadasMap.delete(matId); 
              actualizarNoDisponible(matId);
            }
          }
        }
      }
    }
  }

    
}

//cambia el estado de una materia entre disponible curso aprobado y examen aprobado
function cambiarEstado(materiaId){
  const buttonList=document.getElementsByClassName(materiaId);
  for(const btn of buttonList){
    if(! btn.classList.contains("revalida") && !btn.classList.contains("noSeDicta")){
      if(!btn.classList.contains("noDisponible")){     
        let estActual=estados.find(m=>btn.classList.contains(m));
        btn.classList.remove(estActual);
        let estActualI=estados.indexOf(estActual);
        btn.classList.add(estados[(estActualI+1) % estados.length ]);        
        if(esMateriaNoIncorporada(materiaId)){
          if(btn.classList.contains("cursoAprobado")){
           btn.classList.remove("noIncorporada");
          }
          if(btn.classList.contains("disponible")){
            btn.classList.add("noIncorporada");
          }
        };
      }
      if( btn.classList.contains("noDisponible") || btn.classList.contains("disponible")){
        window.requestAnimationFrame(()=>actualizarNoDisponible(materiaId));
      }else if(btn.classList.contains("cursoAprobado")){
          materiasAprobadasMap.set(materiaId,"cursoAprobado");
      }else if(btn.classList.contains("examenAprobado")){
          materiasAprobadasMap.set(materiaId,"examenAprobado");
      }
    }
  }
  window.requestAnimationFrame(() => {
    actualizarDisponibles();
    actualizarMateriasBloqueadas();
    sumaCreditosSimultaneo();
  });

}

function esMateriaNoIncorporada(materiaId){
  let mat=materiasMap.get(materiaId);
  return mat.incorporada==="noIncorporada";
}
function esMateriaNoSeDicta(materiaId){
  let mat=materiasMap.get(materiaId);
  return mat.seDicta === "noSeDicta";
}


//Suma los creditos de las materias exoneradas, tiene en cuenta que suman en diferentes lugares
//muy Fea la funcion
function sumaCreditosSimultaneo(){ 
  //este metodo suma los creditos q le aparecen a la derecha cuando esta impreso
  let aprobadas=document.getElementsByClassName("examenAprobado");
  let sum=0;
  //resetea contador de creditos visible
  for(const grp of setTodosGruposYSub){
    document.getElementById(grp).dataset.creditos="0";
  }
  //suma en el contador de creditos invisible (data-creditos), de los subgrupos y creditos revalidos  
  for(const idRC of setIdRevalidarCreditos){
    let campo=document.getElementById(idRC);
    let creditos=Number(campo.value);
    sum=sum+creditos;
    let contadorHtml=document.getElementById(mapRevalidosASubGrupo.get(idRC));
    contadorHtml.dataset.creditos=Number(contadorHtml.dataset.creditos)+creditos;
  }
  for(const apr of aprobadas){
    let creditos=Number(apr.dataset.creditos);
    sum=sum+creditos;
    let subgrupo=apr.classList[1];
    let creditosSubgrupoHtml=document.getElementById("creditos"+subgrupo);
    let credActualSub=Number(creditosSubgrupoHtml.dataset.creditos);
    let sumSub=credActualSub+creditos;
    creditosSubgrupoHtml.dataset.creditos=sumSub;
  }
  //esto recorre todos los grupos y subgrupos y actualiza el contador de creditos visible
  for(const grp of setTodosGruposYSub){
    let aux=document.getElementById(grp);
    aux.innerText="Creditos: " +aux.dataset.creditos;
  }
  for(const subgrp of setSub){
    let subHtml=document.getElementById(subgrp);
    let creditosSub=Number(subHtml.dataset.creditos);
    let groupHtml=document.getElementById(mapSubAGrupo.get(subgrp));
    let creditosGroup=Number(groupHtml.dataset.creditos);
    groupHtml.dataset.creditos=creditosGroup+creditosSub;
  }

  let creditosGlobalHtml=document.getElementById("creditosGlobal");
  creditosGlobalHtml.dataset.creditos = sum;
  
  //esto recorre todos los grupos y subgrupos y actualiza el contador de creditos visible
  for(const grp of setTodosGruposYSub){
    let aux=document.getElementById(grp);
    aux.innerText="Creditos: " +aux.dataset.creditos;
  }

  //Reviso si se alcanzan los minimos
  minimosAlcazadosSub();
  

}

function alcanzaMinimo(sub){
  let subhtml=document.getElementById(sub+"grupo");
  let creditosSubgrupoHtml=document.getElementById(sub)
  let minimo=creditosSubgrupoHtml.dataset.mincreditos;
  let creditosActual=Number(creditosSubgrupoHtml.dataset.creditos)
  if(creditosActual>=minimo){
    if(subhtml && subhtml.classList.contains("lista-materias")){
      subhtml.classList.remove("lista-materias");
      subhtml.classList.add("lista-materias-aprobadas")   
    }
  }else{
    if(subhtml && subhtml.classList.contains("lista-materias-aprobadas")){
      subhtml.classList.add("lista-materias");
      subhtml.classList.remove("lista-materias-aprobadas")
    }
  }
}

function minimosAlcazadosSub(){
  setSub.forEach(sub=>{
  let subhtml=document.getElementById(sub+"grupo");
  let creditosSubgrupoHtml=document.getElementById(sub)
  let minimo=creditosSubgrupoHtml.dataset.mincreditos;
  let creditosActual=Number(creditosSubgrupoHtml.dataset.creditos)
  if(creditosActual>=minimo){
    if(subhtml && subhtml.classList.contains("lista-materias")){
      subhtml.classList.remove("lista-materias");
      subhtml.classList.add("lista-materias-aprobadas")   
    }
  }else{
    if(subhtml && subhtml.classList.contains("lista-materias-aprobadas")){
      subhtml.classList.add("lista-materias");
      subhtml.classList.remove("lista-materias-aprobadas")
    }
  }
  })
  minimosAlcanzadosGrupo();
  minimoAlcanzadoGlobal();
}

function todosLosElementosLlegaronAlMinimo(setElementos){
  let resultado=true;
  setElementos.forEach(Elem=>{
    let creditosElemhtml=document.getElementById(Elem);
    let minimo=Number(creditosElemhtml.dataset.mincreditos);
    let creditosActual= Number(creditosElemhtml.dataset.creditos);
    resultado=resultado && (creditosActual>=minimo)
  })
  return resultado;
}

function minimosAlcanzadosGrupo(){
  setGrupos.forEach(grp=>{
    let grupohtml=document.getElementById(grp+"grupo");
    let creditosgrphtml=document.getElementById(grp);
    let minimo=Number(creditosgrphtml.dataset.mincreditos);
    let creditosActual= Number(creditosgrphtml.dataset.creditos);
    if(creditosActual>=minimo && grupohtml.classList.contains("grupo")){
      grupohtml.classList.add("grupo-aprobado");
      grupohtml.classList.remove("grupo");     
    }else if(creditosActual<=minimo && grupohtml.classList.contains("grupo-aprobado")){
      grupohtml.classList.remove("grupo-aprobado");
      grupohtml.classList.add("grupo");     
    }
  })
}

function minimoAlcanzadoGlobal(){
  let globalHtml=document.getElementById("creditosGlobalgrupo");
  let creditosGlobalHtml=document.getElementById("creditosGlobal");
  let creditosActual=Number(creditosGlobalHtml.dataset.creditos);
  if(creditosActual>=450 && globalHtml.classList.contains("marco-superior")){
    if(todosLosElementosLlegaronAlMinimo(setGrupos)){
      globalHtml.classList.remove("marco-superior");
      globalHtml.classList.add("marco-superior-aprobado");
    }
  }else if(creditosActual<=450 && globalHtml.classList.contains("marco-superior-aprobado")){
    globalHtml.classList.add("marco-superior");
    globalHtml.classList.remove("marco-superior-aprobado");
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
        <input type="checkbox" id="revalidaSwitch" onclick="revalidarMateria('${materiaId}')">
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

function revalidarMateria(materiaId){
  const buttonList=document.getElementsByClassName(materiaId);
  const interruptor=document.getElementById("revalidaSwitch");
  if(interruptor.checked){
    for(const btn of buttonList){
      if( ! btn.classList.contains("examenAprobado")){     
        let estActual=estados.find(m=>btn.classList.contains(m));
        btn.classList.remove(estActual);
        btn.classList.add("examenAprobado");  
        btn.classList.add("revalida");
        materiasAprobadasMap.set(materiaId,"cursoAprobado");
        if(esMateriaNoSeDicta(materiaId)){
          btn.classList.remove("noSeDicta");
        }
      }else{
        interruptor.checked=true;
        if(esMateriaNoSeDicta(materiaId)){
          btn.classList.add("noSeDicta");
        }
      }
    }
  }else{
    for(const btn of buttonList){
      if(btn.classList.contains("revalida") && btn.classList.contains("examenAprobado")){
        btn.classList.remove("examenAprobado");  
        btn.classList.remove("revalida");
        btn.classList.add("noDisponible");
        if(esMateriaNoSeDicta(materiaId)){
          btn.classList.add("noSeDicta");
        }
        materiasAprobadasMap.delete(materiaId);
        window.requestAnimationFrame(()=>actualizarNoDisponible(materiaId));
      }      
    }
  }
  window.requestAnimationFrame(() => {
    actualizarDisponibles();
    sumaCreditosSimultaneo();
  });
  


}

