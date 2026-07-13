from django.shortcuts import render
from django.http import JsonResponse
from .models import Producto, Categoria

def home(request):
    return render(request, 'index.html')

def api_productos(request):
    # Traemos solo los productos activos para el catálogo
    productos_db = Producto.objects.filter(activo=True)
    lista_productos = []
    
    for p in productos_db:
        lista_productos.append({
            "id": p.id,
            "nombre": p.nombre,
            "precio_mayorista": float(p.precio_mayorista),
            "precio_minorista": float(p.precio_minorista_sugerido),
            # CORRECCIÓN: Dejamos p.imagen directo porque tu modelo guarda la ruta como un String
            "imagen": p.imagen if p.imagen else "",
            # AGREGADO: Enviamos el slug de la categoría para que funcione el filtrado dinámico en JS
            "categoria_slug": p.categoria.slug if p.categoria else ""
        })
        
    return JsonResponse(lista_productos, safe=False)

def api_categorias(request):
    # Traemos todas las categorías de la base de datos
    categorias_db = Categoria.objects.all()
    lista_categorias = []
    
    for c in categorias_db:
        lista_categorias.append({
            "id": c.id,
            "nombre": c.nombre,
            "slug": c.slug
        })
        
    return JsonResponse(lista_categorias, safe=False)