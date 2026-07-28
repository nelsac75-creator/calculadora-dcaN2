/**
 * ==========================================================================
 * MANUAL TÉCNICO V2.8 - PROVEEDOR FINANCIERO OFICIAL (TWELVEDATA INTEGRATION)
 * Sincronización masiva de Crypto (Binance) + Acciones/ETFs (Twelvedata) 100% Gratis.
 * Key vinculada para: Nelson Aguilera
 * ==========================================================================
 */

// CONFIGURACIÓN DE SEGURIDAD - TU LLAVE GRATUITA DE TWELVEDATA INTEGRADA
const TWELVEDATA_API_KEY = "17e9d0bbf2254555832178787775680a";

// Estado global de la aplicación
let activosDinamicos = []; 
let activoSeleccionado = null;
let cantidadProyectadaTemporal = 0;
let modoPrecioProyeccion = 'MKT'; // 'MKT' o 'CUSTOM'
let instanciaGrafico = null; 
let temporalidadActual = '7D';

// Elementos de la Interfaz (DOM)
const listaActivosUl = document.getElementById('lista-activos');
const inputBuscar = document.getElementById('buscar-activo');

// Elementos del Ticker Superior
const tickerLogoImg = document.getElementById('activo-logo-img');
const tickerLogoFallback = document.getElementById('activo-logo-fallback');
const tickerSimbolo = document.getElementById('activo-simbolo');
const tickerNombre = document.getElementById('activo-nombre');
const tickerPrecio = document.getElementById('activo-precio');
const tickerCambio = document.getElementById('activo-cambio');
const etiquetasUnidad = document.querySelectorAll('.asset-unit');

// Elementos del Gráfico
const selectoresTemporalidad = document.querySelectorAll('.timeline-selectors span');

// Elementos de los Formularios - Bloque 1 y 2
const inputCantActual = document.getElementById('cant-actual');
const inputPrecioActual = document.getElementById('precio-actual');
const txtCapitalActual = document.getElementById('capital-actual');

const inputCantNueva = document.getElementById('cant-nueva');
const inputPrecioNuevo = document.getElementById('precio-nuevo');
const txtCapitalNuevo = document.getElementById('capital-nuevo');

// Elementos de la Sección 3 (Proyección de Compra)
const btnMkt = document.getElementById('btn-mkt');
const btnCustom = document.getElementById('btn-custom');
const inputProjInvest = document.getElementById('proj-invest');
const inputProjPrice = document.getElementById('proj-price');
const txtProjResultBtc = document.getElementById('proj-result-btc');
const txtProjFormula = document.getElementById('proj-formula');
const btnUseAmount = document.getElementById('btn-use-amount');

// Elementos de Resultados
const txtResultadoPromedio = document.getElementById('resultado-nuevo-promedio');
const txtPorcentajeReduccion = document.getElementById('resultado-porcentaje-reduccion');
const txtCompAntes = document.getElementById('comp-precio-antes');
const txtCompDespues = document.getElementById('comp-precio-despues');
const barraProgreso = document.getElementById('barra-progreso');

// Elementos del Modal
const modalActivo = document.getElementById('modal-activo');
const btnAbrirModal = document.getElementById('btn-abrir-modal');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const btnCancelarModal = document.getElementById('btn-cancelar-modal');
const formNuevoActivo = document.getElementById('form-nuevo-activo');

// Botones generales
const btnPegar = document.getElementById('btn-pegar');
const btnCalcularPromedio = document.getElementById('btn-calcular-promedio');
const btnBorrarTodo = document.getElementById('btn-borrar-todo');


/**
 * Inicializador de la aplicación
 */
async function inicializarApp() {
    activosDinamicos = JSON.parse(JSON.stringify(ASSETS_DATA));
    
    renderizarListaActivos(activosDinamicos);
    seleccionarActivo(activosDinamicos[0]); 
    configurarEventosListeners();

    if (window.lucide) window.lucide.createIcons();

    await actualizarPreciosHibridos();
}

/**
 * Gestor masivo híbrido oficial (Binance + Twelvedata)
 */
async function actualizarPreciosHibridos() {
    // 1. Sincronizar Criptomonedas de tu portafolio vía Binance
    try {
        const respuestaBinance = await fetch(`https://api.binance.com/api/v3/ticker/24hr`);
        if (respuestaBinance.ok) {
            const ticksBinance = await respuestaBinance.json();
            const mapaBinance = {};
            ticksBinance.forEach(t => mapaBinance[t.symbol] = t);

            activosDinamicos.forEach(activo => {
                const bursatilesTradicionales = ['VOO', 'QQQ', 'MSTR', 'USD', 'USDT', 'CRCL'];
                if (bursatilesTradicionales.includes(activo.simbolo)) return;

                const datosBinance = mapaBinance[`${activo.simbolo}USDT`];
                if (datosBinance) {
                    activo.precioActual = parseFloat(datosBinance.lastPrice);
                    activo.cambio24h = parseFloat(datosBinance.priceChangePercent);
                }
            });
        }
    } catch (e) { console.error("Error en Binance Crypto:", e); }

    // 2. Sincronizar Acciones y ETFs de forma masiva vía Twelvedata
    try {
        const tickersStocks = ['VOO', 'QQQ', 'MSTR', 'CRCL'];
        const cadenaTickers = tickersStocks.join(',');
        
        const urlTwelve = `https://api.twelvedata.com/quote?symbol=${cadenaTickers}&apikey=${TWELVEDATA_API_KEY}`;
        
        const respuestaTwelve = await fetch(urlTwelve);
        if (respuestaTwelve.ok) {
            const datosTwelve = await respuestaTwelve.json();

            tickersStocks.forEach(simbolo => {
                const cotizacion = datosTwelve[simbolo];
                if (cotizacion && cotizacion.close) {
                    const activoEncontrado = activosDinamicos.find(a => a.simbolo === simbolo);
                    if (activoEncontrado) {
                        activoEncontrado.precioActual = parseFloat(cotizacion.close);
                        activoEncontrado.cambio24h = parseFloat(cotizacion.percent_change) || 0;
                    }
                }
            });
        }
    } catch (e) { 
        console.error("Error al conectar con Twelvedata API:", e);
    }

    // Repintar interfaz unificada
    renderizarListaActivos(activosDinamicos);
    const seleccionadoFresco = activosDinamicos.find(a => a.id === activoSeleccionado.id);
    if (seleccionadoFresco) seleccionarActivo(seleccionadoFresco);
}

/**
 * Generador inteligente de Logotipos
 */
function obtenerUrlLogo(simbolo, nombre) {
    const sym = simbolo.toUpperCase();
    
    const cryptosSoportadas = ['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'WLD', 'USDT', 'ADA', 'MATIC', 'DOT', 'AVAX', 'LINK'];
    if (cryptosSoportadas.includes(sym)) {
        return `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`;
    }

    if (sym === 'VOO') return `https://logo.clearbit.com/vanguard.com`;
    if (sym === 'QQQ') return `https://logo.clearbit.com/invesco.com`;
    if (sym === 'MSTR') return `https://logo.clearbit.com/microstrategy.com`;
    if (sym === 'CRCL') return `https://logo.clearbit.com/circle.com`;
    if (sym === 'USD') return `https://logo.clearbit.com/federalreserve.gov`;
    if (sym === 'PAXG') return `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/pax.png`;

    return `https://logo.clearbit.com/${nombre.toLowerCase().replace(/\s+/g, '')}.com`;
}

function renderizarListaActivos(activos) {
    listaActivosUl.innerHTML = '';
    
    activos.forEach(activo => {
        const itemLi = document.createElement('li');
        itemLi.className = `asset-item ${activoSeleccionado?.id === activo.id ? 'active' : ''}`;
        
        const claseCambio = activo.cambio24h >= 0 ? 'positive' : 'negative';
        const signoCambio = activo.cambio24h >= 0 ? '+' : '';
        const urlLogo = obtenerUrlLogo(activo.simbolo, activo.nombre);

        const contenedorLogoHtml = urlLogo 
            ? `<img class="asset-logo" src="${urlLogo}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
               <div class="asset-logo" style="background-color: ${activo.colorLogo || '#2563EB'}; display:none;"></div>`
            : `<div class="asset-logo" style="background-color: ${activo.colorLogo || '#2563EB'};"></div>`;

        itemLi.innerHTML = `
            ${contenedorLogoHtml}
            <div class="asset-meta">
                <h4>${activo.simbolo}</h4>
                <p>${activo.nombre}</p>
            </div>
            <div class="asset-market-data">
                <span class="asset-price">${formatearMoneda(activo.precioActual)}</span>
                <span class="change ${claseCambio}">${signoCambio}${activo.cambio24h.toFixed(2)}%</span>
            </div>
            <button type="button" class="btn-delete-asset" title="Quitar activo" data-id="${activo.id}">
                <i data-lucide="trash-2"></i>
            </button>
        `;

        itemLi.addEventListener('click', (e) => {
            if (e.target.closest('.btn-delete-asset')) return;
            seleccionarActivo(activo);
        });

        const btnEliminar = itemLi.querySelector('.btn-delete-asset');
        btnEliminar.addEventListener('click', (e) => {
            e.stopPropagation();
            eliminarActivoDeLista(activo.id);
        });

        listaActivosUl.appendChild(itemLi);
    });

    if (window.lucide) window.lucide.createIcons();
}

function seleccionarActivo(activo) {
    activoSeleccionado = activo;
    
    const items = listaActivosUl.querySelectorAll('.asset-item');
    activosDinamicos.forEach((act, idx) => {
        if(items[idx]) {
            items[idx].classList.toggle('active', act.id === activo.id);
        }
    });

    const urlLogo = obtenerUrlLogo(activo.simbolo, activo.nombre);
    if (urlLogo) {
        tickerLogoImg.src = urlLogo;
        tickerLogoImg.classList.remove('hidden');
        tickerLogoFallback.classList.add('hidden');
        tickerLogoImg.onerror = () => {
            tickerLogoImg.classList.add('hidden');
            tickerLogoFallback.classList.remove('hidden');
            tickerLogoFallback.style.backgroundColor = activo.colorLogo || '#2563EB';
        };
    } else {
        tickerLogoImg.classList.add('hidden');
        tickerLogoFallback.classList.remove('hidden');
        tickerLogoFallback.style.backgroundColor = activo.colorLogo || '#2563EB';
    }

    tickerSimbolo.textContent = activo.simbolo;
    tickerNombre.textContent = activo.nombre;
    tickerPrecio.textContent = formatearMoneda(activo.precioActual);
    
    tickerCambio.textContent = `${activo.cambio24h >= 0 ? '+' : ''}${activo.cambio24h.toFixed(2)}% (24h)`;
    tickerCambio.className = `change ${activo.cambio24h >= 0 ? 'positive' : 'negative'}`;

    etiquetasUnidad.forEach(el => el.textContent = activo.simbolo);
    inputPrecioNuevo.value = activo.precioActual;

    // Actualizar sección 3 según la fuente seleccionada
    if (modoPrecioProyeccion === 'MKT') {
        inputProjPrice.value = activo.precioActual;
    }

    calcularMontosAutomaticos();
    calcularProyeccion();
    renderizarGraficoActivo(activo);
}

function renderizarGraficoActivo(activo) {
    const ctx = document.getElementById('graficoTendencia').getContext('2d');
    if (instanciaGrafico) instanciaGrafico.destroy();

    let multiplicadorVolatilidad = 0.005; 
    let cantidadPuntos = 12;

    if (temporalidadActual === '7D') { multiplicadorVolatilidad = 0.02; cantidadPuntos = 15; } 
    else if (temporalidadActual === '30D') { multiplicadorVolatilidad = 0.06; cantidadPuntos = 20; } 
    else if (temporalidadActual === '1A') { multiplicadorVolatilidad = 0.25; cantidadPuntos = 30; } 
    else if (temporalidadActual === 'Todo') { multiplicadorVolatilidad = 0.60; cantidadPuntos = 40; }

    const datosSimulados = [];
    let precioSemilla = activo.precioActual * (1 - (activo.cambio24h / 100) * (multiplicadorVolatilidad * 10));
    
    for (let i = 0; i < cantidadPuntos - 1; i++) {
        let direccion = (Math.random() - 0.46);
        let variacionAleatoria = direccion * (activo.precioActual * multiplicadorVolatilidad);
        precioSemilla += variacionAleatoria;
        datosSimulados.push(Math.max(0.000001, precioSemilla));
    }
    datosSimulados.push(activo.precioActual); 

    const tendenciaAlza = datosSimulados[0] <= datosSimulados[datosSimulados.length - 1];
    const colorLinea = tendenciaAlza ? '#16C784' : '#EF4444';

    instanciaGrafico = new Chart(ctx, {
        type: 'line',
        data: {
            labels: new Array(datosSimulados.length).fill(''),
            datasets: [{
                data: datosSimulados,
                borderColor: colorLinea,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                fill: true,
                backgroundColor: (context) => {
                    const chart = context.chart;
                    const {ctx, chartArea} = chart;
                    if (!chartArea) return null;
                    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                    gradient.addColorStop(0, colorLinea + '25'); 
                    gradient.addColorStop(1, colorLinea + '00'); 
                    return gradient;
                },
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: true } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });
}

function formatearMoneda(valor) {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 }).format(valor);
}

function formatearCapitalFiat(valor) {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(valor);
}

function calcularMontosAutomaticos() {
    const cantActual = parseFloat(inputCantActual.value) || 0;
    const precioActual = parseFloat(inputPrecioActual.value) || 0;
    const capitalActual = cantActual * precioActual;
    txtCapitalActual.textContent = formatearCapitalFiat(capitalActual);

    const cantNueva = parseFloat(inputCantNueva.value) || 0;
    const precioNuevo = parseFloat(inputPrecioNuevo.value) || 0;
    const capitalNuevo = cantNueva * precioNuevo;
    txtCapitalNuevo.textContent = formatearCapitalFiat(capitalNuevo);
}

// LÓGICA DE LA SECCIÓN 3: PROYECCIÓN DE COMPRA
function calcularProyeccion() {
    const monto = parseFloat(inputProjInvest.value) || 0;
    const precio = parseFloat(inputProjPrice.value) || (activoSeleccionado ? activoSeleccionado.precioActual : 1);

    if (precio > 0 && monto >= 0) {
        cantidadProyectadaTemporal = monto / precio;
    } else {
        cantidadProyectadaTemporal = 0;
    }

    txtProjResultBtc.textContent = cantidadProyectadaTemporal.toFixed(6);
    txtProjFormula.textContent = `${formatearCapitalFiat(monto)} ÷ ${formatearMoneda(precio)} = ${cantidadProyectadaTemporal.toFixed(6)}`;
}

function configurarEventosListeners() {
    // Eventos Modal
    btnAbrirModal.addEventListener('click', () => modalActivo.classList.remove('hidden'));
    
    const cerrarModal = () => {
        modalActivo.classList.add('hidden');
        formNuevoActivo.reset();
    };
    
    btnCerrarModal.addEventListener('click', cerrarModal);
    btnCancelarModal.addEventListener('click', cerrarModal);

    formNuevoActivo.addEventListener('submit', async (e) => {
        e.preventDefault();

        const simbolo = document.getElementById('nuevo-simbolo').value.trim().toUpperCase();
        const nombre = document.getElementById('nuevo-nombre').value.trim();

        const existe = activosDinamicos.some(a => a.simbolo === simbolo);
        if (existe) {
            alert(`El activo ${simbolo} ya se encuentra en tu lista.`);
            return;
        }

        try {
            let precioEncontrado = 0;
            let cambioEncontrado = 0;

            const esCryptoComun = ['ADA','MATIC','DOT','AVAX','LINK','XLM','UNI'].includes(simbolo);
            
            if (!esCryptoComun && (simbolo.length >= 4 || ['AAPL','TSLA','AMZN','MSFT','META','NVDA','VOO','QQQ','MSTR','CRCL'].includes(simbolo))) {
                const urlIndividual = `https://api.twelvedata.com/quote?symbol=${simbolo}&apikey=${TWELVEDATA_API_KEY}`;
                const resStock = await fetch(urlIndividual);
                if (!resStock.ok) throw new Error();
                const dStock = await resStock.json();
                
                if(dStock.code === 400) throw new Error();
                
                precioEncontrado = parseFloat(dStock.close);
                cambioEncontrado = parseFloat(dStock.percent_change) || 0;
            } else {
                const resCrypto = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${simbolo}USDT`);
                if (!resCrypto.ok) throw new Error();
                const dCrypto = await resCrypto.json();
                precioEncontrado = parseFloat(dCrypto.lastPrice);
                cambioEncontrado = parseFloat(dCrypto.priceChangePercent);
            }
            
            const nuevoActivo = {
                id: simbolo.toLowerCase() + "-dinamico",
                simbolo: simbolo,
                nombre: nombre,
                precioActual: precioEncontrado,
                cambio24h: cambioEncontrado,
                colorLogo: '#1E293B'
            };

            activosDinamicos.unshift(nuevoActivo);
            renderizarListaActivos(activosDinamicos);
            seleccionarActivo(nuevoActivo);
            cerrarModal();

        } catch (err) {
            alert(`No se pudo verificar el ticker ${simbolo} en los mercados en vivo. Revisa las siglas.`);
        }
    });

    selectoresTemporalidad.forEach(boton => {
        boton.addEventListener('click', (e) => {
            selectoresTemporalidad.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            temporalidadActual = e.target.textContent;
            if (activoSeleccionado) renderizarGraficoActivo(activoSeleccionado);
        });
    });

    inputBuscar.addEventListener('input', (e) => {
        const texto = e.target.value.toLowerCase();
        const filtrados = activosDinamicos.filter(a => a.nombre.toLowerCase().includes(texto) || a.simbolo.toLowerCase().includes(texto));
        renderizarListaActivos(filtrados);
    });

    [inputCantActual, inputPrecioActual, inputCantNueva, inputPrecioNuevo].forEach(input => {
        input.addEventListener('input', calcularMontosAutomaticos);
    });

    // CONTROLES DE LA SECCIÓN 3 (PROYECCIÓN DE COMPRA)
    btnMkt.addEventListener('click', () => {
        modoPrecioProyeccion = 'MKT';
        btnMkt.classList.add('active');
        btnCustom.classList.remove('active');
        if (activoSeleccionado) {
            inputProjPrice.value = activoSeleccionado.precioActual;
        }
        calcularProyeccion();
    });

    btnCustom.addEventListener('click', () => {
        modoPrecioProyeccion = 'CUSTOM';
        btnCustom.classList.add('active');
        btnMkt.classList.remove('active');
        inputProjPrice.focus();
        calcularProyeccion();
    });

    inputProjInvest.addEventListener('input', calcularProyeccion);
    inputProjPrice.addEventListener('input', () => {
        if (modoPrecioProyeccion === 'MKT') {
            modoPrecioProyeccion = 'CUSTOM';
            btnCustom.classList.add('active');
            btnMkt.classList.remove('active');
        }
        calcularProyeccion();
    });

    btnUseAmount.addEventListener('click', () => {
        if (cantidadProyectadaTemporal > 0) {
            inputCantNueva.value = cantidadProyectadaTemporal.toFixed(6);
            if (inputProjPrice.value) {
                inputPrecioNuevo.value = inputProjPrice.value;
            }
            calcularMontosAutomaticos();
        }
    });

    btnPegar.addEventListener('click', () => {
        if (cantidadProyectadaTemporal > 0) {
            inputCantNueva.value = cantidadProyectadaTemporal.toFixed(6);
            calcularMontosAutomaticos();
        }
    });

    // BOTONES ACCIÓN PRINCIPAL
    btnCalcularPromedio.addEventListener('click', () => {
        const cantActual = parseFloat(inputCantActual.value) || 0;
        const precioActual = parseFloat(inputPrecioActual.value) || 0;
        const cantNueva = parseFloat(inputCantNueva.value) || 0;
        const precioNuevo = parseFloat(inputPrecioNuevo.value) || 0;

        const capitalActual = cantActual * precioActual;
        const capitalNuevo = cantNueva * precioNuevo;
        const capitalTotal = capitalActual + capitalNuevo;
        const cantidadTotal = cantActual + cantNueva;

        if (cantidadTotal === 0) return;

        const nuevoPrecioPromedio = capitalTotal / cantidadTotal;

        txtResultadoPromedio.textContent = formatearMoneda(nuevoPrecioPromedio);
        txtCompAntes.textContent = formatearMoneda(precioActual);
        txtCompDespues.textContent = formatearMoneda(nuevoPrecioPromedio);

        if (precioActual > 0) {
            const variacion = ((nuevoPrecioPromedio - precioActual) / precioActual) * 100;
            if (variacion < 0) {
                txtPorcentajeReduccion.className = "reduction-value positive";
                txtPorcentajeReduccion.innerHTML = `<i data-lucide="arrow-down"></i> ${Math.abs(variacion).toFixed(2)}%`;
            } else {
                txtPorcentajeReduccion.className = "reduction-value negative";
                txtPorcentajeReduccion.innerHTML = `<i data-lucide="arrow-up"></i> ${variacion.toFixed(2)}%`;
            }
        } else {
            txtPorcentajeReduccion.className = "reduction-value positive";
            txtPorcentajeReduccion.innerHTML = `0.00%`;
        }

        const ratio = (precioActual / (precioActual + nuevoPrecioPromedio)) * 100 || 50;
        barraProgreso.style.width = `${ratio}%`;

        if (window.lucide) window.lucide.createIcons();
    });

    btnBorrarTodo.addEventListener('click', () => {
        inputCantActual.value = '';
        inputPrecioActual.value = '';
        inputCantNueva.value = '';
        inputProjInvest.value = '';
        if (activoSeleccionado) {
            inputPrecioNuevo.value = activoSeleccionado.precioActual;
            inputProjPrice.value = activoSeleccionado.precioActual;
        } else {
            inputPrecioNuevo.value = '';
            inputProjPrice.value = '';
        }
        
        txtResultadoPromedio.textContent = '0.00';
        txtCompAntes.textContent = '0.00';
        txtCompDespues.textContent = '0.00';
        txtPorcentajeReduccion.className = "reduction-value positive";
        txtPorcentajeReduccion.innerHTML = `<i data-lucide="arrow-down"></i> 0.00%`;
        barraProgreso.style.width = '50%';
        
        calcularMontosAutomaticos();
        calcularProyeccion();
    });
}

function eliminarActivoDeLista(idActivo) {
    if (activoSeleccionado && activoSeleccionado.id === idActivo) {
        const respaldo = activosDinamicos.find(a => a.id !== idActivo);
        if (respaldo) seleccionarActivo(respaldo);
    }
    activosDinamicos = activosDinamicos.filter(a => a.id !== idActivo);
    renderizarListaActivos(activosDinamicos);
}

window.onload = inicializarApp;