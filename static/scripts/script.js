// =========================================================================
// 1. CONTROL DE APERTURA, CIERRE Y PERSISTENCIA DEL CARRITO
// =========================================================================
const botonAbrir = document.querySelector('.btn-carrito-nav');
const botonCerrar = document.querySelector('.btn-cerrar-carrito');
const carritoSidebar = document.querySelector('.carrito-sidebar');

if (botonAbrir) botonAbrir.addEventListener('click', () => carritoSidebar.classList.add('active'));
if (botonCerrar) botonCerrar.addEventListener('click', () => carritoSidebar.classList.remove('active'));

function cerrarCarritoAutomatico() {
    if (carritoSidebar && carritoSidebar.classList.contains('active')) {
        carritoSidebar.classList.remove('active');
    }
}

let carritoData = []; // Persistencia del carrito de compras
let productosBackEnd = []; // Persistencia global para los datos de Django

// Modales y Estados de navegación
let productoSeleccionadoActual = null;
let cantidadSeleccionadaActual = 0;
let modoModalActivo = 'carrito';

const modal = document.getElementById('modalConfirmacion');
const modalMensaje = document.getElementById('modalMensaje');
const btnModalVolver = document.getElementById('btnModalVolver');
const btnModalContinuar = document.getElementById('btnModalContinuar');

// ELEMENTOS DE SECCIONES GENERALES
const panelHero = document.querySelector('.hero-panel');
const seccionProductos = document.getElementById('productos');
const seccionContacto = document.getElementById('contacto'); 
const seccionLogin = document.getElementById('pantalla-login');
const seccionRegistro = document.getElementById('pantalla-registro');
const seccionDetalle = document.getElementById('pantalla-detalle');

function cambiarVista(vista) {
    cerrarCarritoAutomatico();
    
    // Ocultar absolutamente todo de forma limpia
    if (panelHero) panelHero.style.display = 'none';
    if (seccionProductos) seccionProductos.style.display = 'none';
    if (seccionContacto) seccionContacto.style.display = 'none';
    if (seccionLogin) seccionLogin.style.display = 'none';
    if (seccionRegistro) seccionRegistro.style.display = 'none';
    if (seccionDetalle) seccionDetalle.style.display = 'none';

    // Mostrar únicamente la vista activa
    if (vista === 'inicio') {
        if (panelHero) panelHero.style.display = 'flex';
        if (seccionProductos) seccionProductos.style.display = 'block';
    } 
    else if (vista === 'contacto') {
        if (seccionContacto) seccionContacto.style.display = 'flex';
    } 
    else if (vista === 'login') {
        if (seccionLogin) seccionLogin.style.display = 'flex';
    } 
    else if (vista === 'registro') {
        if (seccionRegistro) seccionRegistro.style.display = 'flex';
    }
    else if (vista === 'detalle') {
        if (seccionDetalle) seccionDetalle.style.display = 'flex';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================================
// 2. ENLACES DE LA BARRA DE NAVEGACIÓN SUPERIOR
// =========================================================================
const enlaceInicio = document.getElementById('enlace-inicio');
const enlaceProductosNav = document.getElementById('enlace-productos');
const enlaceContacto = document.getElementById('enlace-contacto');
const enlaceLogin = document.getElementById('enlace-login');
const enlaceRegistro = document.getElementById('enlace-registro');
const linkRegistroHero = document.querySelector('.link-registro-hero');

if (enlaceInicio) {
    enlaceInicio.addEventListener('click', (e) => {
        e.preventDefault();
        const tituloCatalogo = document.getElementById('titulo-catalogo');
        if (tituloCatalogo) tituloCatalogo.textContent = "Catálogo de Productos";
        
        dibujarProductosEnGrilla(productosBackEnd); 
        cambiarVista('inicio');
    });
}

if (enlaceProductosNav) {
    enlaceProductosNav.addEventListener('click', (e) => {
        e.preventDefault();
        const tituloCatalogo = document.getElementById('titulo-catalogo');
        if (tituloCatalogo) tituloCatalogo.textContent = "Catálogo de Productos";
        
        dibujarProductosEnGrilla(productosBackEnd); 
        cambiarVista('inicio');
        
        if (seccionProductos) {
            const posicion = seccionProductos.offsetTop - 80;
            window.scrollTo({ top: posicion, behavior: 'smooth' });
        }
    });
}

if (enlaceContacto) {
    enlaceContacto.addEventListener('click', (e) => {
        e.preventDefault();
        cambiarVista('contacto');
    });
}

if (enlaceLogin) {
    enlaceLogin.addEventListener('click', (e) => {
        e.preventDefault();
        cambiarVista('login');
    });
}

if (enlaceRegistro) {
    enlaceRegistro.addEventListener('click', (e) => {
        e.preventDefault();
        cambiarVista('registro');
    });
}

if (linkRegistroHero) {
    linkRegistroHero.addEventListener('click', (e) => {
        e.preventDefault();
        cambiarVista('registro');
    });
}

// Control centralizado para clics estáticos del menú (si mantuvieras alguno)
document.addEventListener('click', function(e) {
    const enlaceCat = e.target.closest('.enlace-categoria');
    if (!enlaceCat) return;

    e.preventDefault();
    cambiarVista('inicio');
    
    const categoriaSeleccionada = enlaceCat.textContent.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    
    const tituloCatalogo = document.getElementById('titulo-catalogo');
    if (tituloCatalogo) {
        tituloCatalogo.textContent = `Catálogo de ${enlaceCat.textContent}`;
    }
    
    if (categoriaSeleccionada === "todos" || categoriaSeleccionada === "productos") {
        dibujarProductosEnGrilla(productosBackEnd);
    } else {
        const filtrados = productosBackEnd.filter(p => {
            if (!p.categoria_slug) return false;
            return p.categoria_slug === categoriaSeleccionada;
        });
        dibujarProductosEnGrilla(filtrados);
    }
    
    if (seccionProductos) {
        const posicion = seccionProductos.offsetTop - 80;
        window.scrollTo({ top: posicion, behavior: 'smooth' });
    }
});

// =========================================================================
// 4. CONTROLADOR DE INYECCIÓN DEL CATÁLOGO (DJANGO FETCH)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    cargarCategoriasDinamicas();
    
    const breadInicio = document.getElementById('breadcrumb-inicio');
    if (breadInicio) {
        breadInicio.style.cursor = 'pointer';
        breadInicio.addEventListener('click', () => cambiarVista('inicio'));
    }
});

async function cargarProductos() {
    const contenedor = document.getElementById('grilla-productos');
    if (!contenedor) return;
    
    try {
        const response = await fetch('/api/productos/');
        if (!response.ok) throw new Error('Error al obtener los productos');
        
        productosBackEnd = await response.json();
        dibujarProductosEnGrilla(productosBackEnd);
        
    } catch (error) {
        console.error('Hubo un problema con el fetch de productos:', error);
        contenedor.innerHTML = '<p>Error al cargar el catálogo de Django.</p>';
    }
}

function cargarCategoriasDinamicas() {
    const menuDropdown = document.getElementById('menu-categorias-dropdown');
    if (!menuDropdown) return;

    fetch('/api/categorias/')
        .then(response => response.json())
        .then(categorias => {
            menuDropdown.innerHTML = '';

            const opcionTodas = document.createElement('li');
            opcionTodas.innerHTML = `<a href="#" class="item-categoria-filtro" data-slug="todas">Todas las categorías</a>`;
            menuDropdown.appendChild(opcionTodas);

            categorias.forEach(cat => {
                const fila = document.createElement('li');
                fila.innerHTML = `<a href="#" class="item-categoria-filtro" data-slug="${cat.slug}">${cat.nombre}</a>`;
                menuDropdown.appendChild(fila);
            });

            configurarFiltrosCategorias();
        })
        .catch(error => console.error('Error al traer las categorías desde Django:', error));
}

function configurarFiltrosCategorias() {
    const enlacesCategorias = document.querySelectorAll('.item-categoria-filtro');
    enlacesCategorias.forEach(enlace => {
        enlace.addEventListener('click', (e) => {
            e.preventDefault();
            
            // CORRECCIÓN DE SEGURIDAD: Obtenemos el elemento <a> correcto usando closest
            const botonFiltro = e.target.closest('.item-categoria-filtro');
            if (!botonFiltro) return;
            
            const slugSeleccionado = botonFiltro.getAttribute('data-slug');
            console.log(`Filtrar productos por la categoría: ${slugSeleccionado}`);
            
            cambiarVista('inicio');
            
            const tituloCatalogo = document.getElementById('titulo-catalogo');
            if (tituloCatalogo) {
                tituloCatalogo.textContent = slugSeleccionado === 'todas' 
                    ? "Catálogo de Productos" 
                    : `Catálogo de ${botonFiltro.textContent}`;
            }

            if (slugSeleccionado === 'todas') {
                dibujarProductosEnGrilla(productosBackEnd);
            } else {
                // CORRECCIÓN DE FILTRADO: Comparamos directamente con el categoria_slug inyectado por Django
                const filtrados = productosBackEnd.filter(p => p.categoria_slug === slugSeleccionado);
                dibujarProductosEnGrilla(filtrados);
            }

            if (seccionProductos) {
                const posicion = seccionProductos.offsetTop - 80;
                window.scrollTo({ top: posicion, behavior: 'smooth' });
            }
        });
    });
}

function dibujarProductosEnGrilla(productosAProcesar) {
    const contenedor = document.getElementById('grilla-productos');
    if (!contenedor) return;
    
    contenedor.innerHTML = '';
    
    if (productosAProcesar.length === 0) {
        contenedor.innerHTML = '<p>No hay productos disponibles en esta categoría.</p>';
        return;
    }
    
    productosAProcesar.forEach(producto => {
        const tarjeta = document.createElement('div');
        tarjeta.classList.add('tarjeta-producto');
        tarjeta.setAttribute('data-id', producto.id);
        
        const imagenHTML = producto.imagen
            ? `<img src="${producto.imagen}" alt="${producto.nombre}" style="width: 100%; height: 100%; object-fit: contain; object-position: center; transition: transform 0.4s ease-out;">`
            : `<div class="imagen-placeholder">
                <i class="fas fa-laptop-code" style="font-size: 3rem; margin-bottom: 0.5rem; color: #ccc;"></i>
               </div>`;
        
        tarjeta.innerHTML = `
            <div class="producto-foto-click" style="cursor: pointer;">
                <div class="contenedor-imagen">
                    ${imagenHTML}
                </div>
            </div>
            <h3>${producto.nombre}</h3>
            <div class="price" style="margin-bottom: 1rem; font-size: 0.95rem; color: #555;">
                <strong style="color: #111;">Lista:</strong> $${producto.precio_minorista.toLocaleString('es-AR')} <br>
                <strong style="color: #2e7d32;">Mayorista:</strong> $${producto.precio_mayorista.toLocaleString('es-AR')}
            </div>
            
            <div class="controles-cantidad">
                <button class="btn-restar">-</button>
                <input type="text" value="1" class="input-cantidad" readonly>
                <button class="btn-sumar">+</button>
            </div>
            <button class="btn-agregar" style="margin-top: 1rem;">Agregar al carrito</button>
        `;
        
        contenedor.appendChild(tarjeta);
        
        const zonaFoto = tarjeta.querySelector('.producto-foto-click');
        if (zonaFoto) {
            zonaFoto.addEventListener('click', () => {
                mostrarPantallaDetalle(producto);
            });
        }

        const laImagenOPlaceholder = tarjeta.querySelector('.contenedor-imagen img') || tarjeta.querySelector('.imagen-placeholder');
        if (laImagenOPlaceholder) {
            tarjeta.addEventListener('mouseenter', () => {
                laImagenOPlaceholder.style.transform = 'scale(1.08)';
            });
            tarjeta.addEventListener('mouseleave', () => {
                laImagenOPlaceholder.style.transform = 'scale(1)';
            });
        }
        
        inicializarEventosTarjeta(tarjeta, producto);
    });
}

function inicializarEventosTarjeta(tarjeta, producto) {
    const btnRestar = tarjeta.querySelector('.btn-restar');
    const btnSumar = tarjeta.querySelector('.btn-sumar');
    const inputCantidad = tarjeta.querySelector('.input-cantidad');
    const btnAgregar = tarjeta.querySelector('.btn-agregar');

    btnRestar.addEventListener('click', () => {
        let valor = parseInt(inputCantidad.value);
        if (valor > 1) inputCantidad.value = valor - 1;
    });

    btnSumar.addEventListener('click', () => {
        let valor = parseInt(inputCantidad.value);
        inputCantidad.value = valor + 1;
    });

    btnAgregar.addEventListener('click', () => {
        let cantidad = parseInt(inputCantidad.value);
        if (cantidad <= 0 || isNaN(cantidad)) {
            alert('Seleccionar al menos 1 unidad para agregar al carrito');
            return;
        }
       
        modoModalActivo = 'carrito';
        productoSeleccionadoActual = producto;
        cantidadSeleccionadaActual = cantidad;
       
        document.getElementById('modalTitulo').textContent = "¿Confirmar Selección?";
        modalMensaje.textContent = `¿Deseas agregar ${cantidad} unidades de "${producto.nombre}" al carrito?`;
        modal.classList.add('open');
    });
}

// =========================================================================
// 6. LÓGICA DE DETALLES DEL MODAL Y ENLACE DE WHATSAPP
// =========================================================================
if (btnModalVolver) {
    btnModalVolver.addEventListener('click', () => {
        modal.classList.remove('open');
        document.getElementById('modalTitulo').textContent = "¿Confirmar Selección?";
    });
}

if (btnModalContinuar) {
    btnModalContinuar.addEventListener('click', () => {
        modal.classList.remove('open');
        if (modoModalActivo === 'whatsapp') {
            const numeroTelefono = "5491100000000";
            const mensajePredefinido = encodeURIComponent("¡Hola! Me interesa ver más detalles de los productos.");
            window.open(`https://wa.me/${numeroTelefono}?text=${mensajePredefinido}`, '_blank');
        } else {
            agregarAlCarritoData(productoSeleccionadoActual, cantidadSeleccionadaActual);
        }
    });
}

function agregarAlCarritoData(producto, cantidad) {
    const nombre = typeof producto === 'object' ? producto.nombre : producto;
    
    let precioReal = 0;
    if (typeof producto === 'object' && producto.precio_mayorista) {
        precioReal = producto.precio_mayorista;
    } else {
        const encontrado = productosBackEnd.find(p => p.nombre === nombre);
        precioReal = encontrado ? encontrado.precio_mayorista : 0;
    }

    const productoExistente = carritoData.find(item => item.nombre === nombre);
    if (productoExistente) {
        productoExistente.cantidad += cantidad;
    } else {
        carritoData.push({
            nombre: nombre,
            cantidad: cantidad,
            precio: precioReal
        });
    }
    renderizarCarrito();
}

function renderizarCarrito() {
    const contenedorCuerpo = document.querySelector('.carrito-cuerpo');
    if (!contenedorCuerpo) return;
    contenedorCuerpo.innerHTML = '';

    if (carritoData.length === 0) {
        contenedorCuerpo.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío.</p>';
        actualizarTotalYContador();
        return;
    }

    carritoData.forEach((item, index) => {
        const itemHTML = document.createElement('div');
        itemHTML.classList.add('item-carrito');
       
        itemHTML.innerHTML = `
            <div class="mini-imagen"></div>
            <div class="item-info">
                <h4>${item.nombre}</h4>
                <p class="item-precio">$${item.precio.toLocaleString('es-AR')}</p>
                <div class="mini-controles">
                    <button class="btn-mini-restar">-</button>
                    <input type="text" value="${item.cantidad}" class="input-mini-cantidad">
                    <button class="btn-mini-sumar">+</button>
                </div>
            </div>
            <button class="btn-eliminar-item">&times;</button>
        `;
        contenedorCuerpo.appendChild(itemHTML);

        const btnMiniRestar = itemHTML.querySelector('.btn-mini-restar');
        const btnMiniSumar = itemHTML.querySelector('.btn-mini-sumar');
        const inputMiniCantidad = itemHTML.querySelector('.input-mini-cantidad');
        const btnEliminarItem = itemHTML.querySelector('.btn-eliminar-item');

        btnMiniRestar.addEventListener('click', () => {
            if (item.cantidad > 1) {
                item.cantidad--;
                renderizarCarrito();
            } else if (item.cantidad === 1) {
                item.cantidad = 0;
                renderizarCarrito();
                modalMensaje.textContent = `Seleccione la cantidad de productos de "${item.nombre}"`;
                modal.classList.add('open');
            }
        });

        btnMiniSumar.addEventListener('click', () => {
            item.cantidad++;
            renderizarCarrito();
        });

        inputMiniCantidad.addEventListener('input', (e) => {
            let valorLimpio = e.target.value.replace(/[^0-9]/g, '');
            e.target.value = valorLimpio;
            if (valorLimpio !== '') {
                let nuevaCantidad = parseInt(valorLimpio);
                item.cantidad = nuevaCantidad;
                actualizarTotalYContador();
            }
        });

        inputMiniCantidad.addEventListener('blur', () => {
            if (inputMiniCantidad.value === '' || parseInt(inputMiniCantidad.value) === 0) {
                item.cantidad = 1;
                renderizarCarrito();
            }
        });

        btnEliminarItem.addEventListener('click', () => {
            carritoData.splice(index, 1);
            renderizarCarrito();
        });
    });

    actualizarTotalYContador();
}

function actualizarTotalYContador() {
    const contadorNav = document.querySelector('.btn-carrito-nav span');
    const precioTotalTexto = document.querySelector('.precio-total');
    let totalUnidades = 0;
    let costoTotal = 0;

    carritoData.forEach(item => {
        totalUnidades += item.cantidad;
        costoTotal += (item.cantidad * item.precio);
    });

    if (contadorNav) contadorNav.textContent = totalUnidades;
    if (precioTotalTexto) precioTotalTexto.textContent = `$${costoTotal.toLocaleString('es-AR')}`;
}

const btnWhatsapp = document.getElementById('btnWhatsapp');
if(btnWhatsapp) {
    btnWhatsapp.addEventListener('click', () => {
        modoModalActivo = 'whatsapp';
        document.getElementById('modalTitulo').textContent = "Abrir WhatsApp";
        modalMensaje.textContent = "¿Deseas continuar para abrir un chat privado con nuestro asesor?";
        modal.classList.add('open');
    });
}

// =========================================================================
// 7. PANTALLA DETALLE DEL PRODUCTO COMPLETA (DJANGORIZADA)
// =========================================================================
function mostrarPantallaDetalle(producto) {
    const nombreProd = producto.nombre;
    
    document.getElementById('detalle-titulo').textContent = nombreProd;
    document.getElementById('detalle-precio-mayorista').textContent = `Mayorista: $${producto.precio_mayorista.toLocaleString('es-AR')}`;
    document.getElementById('detalle-precio-minorista-abajo').textContent = `$${producto.precio_minorista.toLocaleString('es-AR')}`;
    
    const detalleImagen = document.getElementById('detalle-imagen');
    if (detalleImagen) {
        if (producto.imagen) {
            detalleImagen.src = producto.imagen;
            detalleImagen.style.display = 'block';
        } else {
            detalleImagen.src = '';
            detalleImagen.style.display = 'none';
        }
    }
    
    const breadcat = document.getElementById('breadcrumb-categoria');
    const breadnom = document.getElementById('breadcrumb-nombre');
    if (breadcat) breadcat.textContent = producto.categoria_slug || "General";
    if (breadnom) breadnom.textContent = nombreProd;
    
    const descripcionElemento = document.getElementById('detalle-descripcion');
    if (descripcionElemento) {
        descripcionElemento.textContent = producto.descripcion || `Especificaciones premium para el producto ${nombreProd}. Diseñado bajo estándares de máxima durabilidad y rendimiento continuo.`;
    }

    const inputCantidadDetalle = document.getElementById('cantidad-detalle');
    if (inputCantidadDetalle) inputCantidadDetalle.value = 1;

    productoSeleccionadoActual = producto;
    cambiarVista('detalle');
}

const btnCompraDetalleDirecta = document.getElementById('btn-agregar-detalle-carrito');
if (btnCompraDetalleDirecta) {
    btnCompraDetalleDirecta.addEventListener('click', () => {
        const inputCantidadDetalle = document.getElementById('cantidad-detalle');
        const cantidad = parseInt(inputCantidadDetalle.value) || 1;

        modoModalActivo = 'carrito';
        cantidadSeleccionadaActual = cantidad;
        
        document.getElementById('modalTitulo').textContent = "¿Confirmar Selección?";
        modalMensaje.textContent = `¿Deseas agregar ${cantidad} unidades de "${productoSeleccionadoActual.nombre}" al carrito?`;
        modal.classList.add('open');
    });
}

// INICIALIZACIÓN POR DEFECTO
cambiarVista('inicio');