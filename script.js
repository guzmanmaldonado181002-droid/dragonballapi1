// script.js
const contenedor = document.getElementById("contenedor");
let favoritos = JSON.parse(localStorage.getItem('favoritosDB')) || [];

function guardarFavoritos() {
    localStorage.setItem('favoritosDB', JSON.stringify(favoritos));
}

function buscar() {
    const valor = document.getElementById("busqueda").value.trim().toLowerCase();
    
    if (!valor) {
        mostrarTodos();
        return;
    }

    // Primero intentar búsqueda por nombre
    fetch(`https://dragonball-api.com/api/characters?name=${valor}`)
        .then(res => res.json())
        .then(data => {
            if (data.items && data.items.length > 0) {
                contenedor.innerHTML = "";
                data.items.forEach(p => crearCard(p));
            } else {
                // Si no encuentra, buscar por ID
                return fetch(`https://dragonball-api.com/api/characters/${valor}`);
            }
        })
        .then(res => {
            if (res) return res.json();
        })
        .then(data => {
            if (data && data.id) {
                contenedor.innerHTML = "";
                crearCard(data);
            }
        })
        .catch(() => {
            contenedor.innerHTML = "<div class='no-results'>❌ PERSONAJE NO ENCONTRADO</div>";
        });
}

function mostrarTodos() {
    fetch("https://dragonball-api.com/api/characters?limit=32")
        .then(res => res.json())
        .then(data => {
            contenedor.innerHTML = "";
            data.items.forEach(p => crearCard(p));
        });
}

function crearCard(data) {
    const card = document.createElement("div");
    card.className = "card";
    
    const esFavorito = favoritos.some(fav => fav.id === data.id);
    
    // Formatear el ID con ceros
    const idFormateado = data.id.toString().padStart(3, '0');
    
    // Limpiar valores de KI
    const ki = data.ki || '???';
    const maxKi = data.maxKi || '???';
    
    // Descripción corta
    const descripcion = data.description ? 
        (data.description.length > 80 ? data.description.substring(0, 80) + '...' : data.description) 
        : 'Sin descripción disponible';
    
    card.innerHTML = `
        <h3>${data.name}</h3>
        <span class="id-badge">ID: ${idFormateado}</span>
        <img src="${data.image}" alt="${data.name}" onerror="this.src='https://via.placeholder.com/140?text=No+Image'">
        <div class="tipos">
            <span class="tipo" data-tipo="${(data.race || 'unknown').toLowerCase()}">${data.race || '???'}</span>
            <span class="tipo" data-tipo="${(data.affiliation || 'unknown').toLowerCase().replace(/ /g, '')}">${data.affiliation || '???'}</span>
        </div>
        <div class="ki-stats">
            <p><strong>⚡ KI:</strong> ${ki}</p>
            <p><strong>📊 MAX:</strong> ${maxKi}</p>
        </div>
        <p class="description">${descripcion}</p>
        <button class="favorite-btn" onclick="event.stopPropagation(); agregarFavorito(${data.id})">
            ${esFavorito ? '⭐ EN FAVORITOS' : '⭐ AGREGAR'}
        </button>
    `;
    
    contenedor.appendChild(card);
}

function agregarFavorito(id) {
    fetch(`https://dragonball-api.com/api/characters/${id}`)
        .then(res => res.json())
        .then(data => {
            if (!favoritos.find(p => p.id === data.id)) {
                favoritos.push(data);
                guardarFavoritos();
                alert(`✅ ${data.name} agregado a favoritos!`);
                // Recargar la vista actual
                if (document.querySelector('button[onclick*="verFavoritos"]')) {
                    const vistaActual = document.querySelector('.grid').children.length;
                    if (vistaActual > 0) {
                        // Actualizar botón en la tarjeta actual
                        const botones = document.querySelectorAll('.favorite-btn');
                        botones.forEach(btn => {
                            if (btn.textContent.includes('AGREGAR')) {
                                btn.textContent = '⭐ EN FAVORITOS';
                            }
                        });
                    }
                }
            } else {
                alert('❌ Este personaje ya está en favoritos');
            }
        });
}

function verFavoritos() {
    contenedor.innerHTML = "";
    
    if (favoritos.length === 0) {
        contenedor.innerHTML = "<div class='no-results'>⭐ NO TIENES FAVORITOS AÚN</div>";
        return;
    }
    
    favoritos.forEach(p => {
        const card = document.createElement("div");
        card.className = "card";
        
        const idFormateado = p.id.toString().padStart(3, '0');
        const descripcion = p.description ? 
            (p.description.length > 80 ? p.description.substring(0, 80) + '...' : p.description) 
            : 'Sin descripción disponible';
        
        card.innerHTML = `
            <h3>${p.name}</h3>
            <span class="id-badge">ID: ${idFormateado}</span>
            <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/140?text=No+Image'">
            <div class="tipos">
                <span class="tipo" data-tipo="${(p.race || 'unknown').toLowerCase()}">${p.race || '???'}</span>
                <span class="tipo" data-tipo="${(p.affiliation || 'unknown').toLowerCase().replace(/ /g, '')}">${p.affiliation || '???'}</span>
            </div>
            <p class="description">${descripcion}</p>
            <button class="favorite-btn" onclick="event.stopPropagation(); eliminarDeFavoritos(${p.id})">
                ❌ ELIMINAR
            </button>
        `;
        
        contenedor.appendChild(card);
    });
}

function eliminarDeFavoritos(id) {
    favoritos = favoritos.filter(p => p.id !== id);
    guardarFavoritos();
    verFavoritos();
    alert('✅ Personaje eliminado de favoritos');
}

// Cargar al iniciar
document.addEventListener('DOMContentLoaded', mostrarTodos);