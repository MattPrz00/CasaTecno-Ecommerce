from django.contrib import admin
from .models import Categoria, Producto

@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'slug']
    prepopulated_fields = {'slug': ('nombre',)}  # Autocompleta el slug mientras escribes el nombre

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'categoria', 'precio_mayorista', 'precio_minorista_sugerido', 'stock', 'activo']
    list_filter = ['activo', 'categoria', 'creado']
    list_editable = ['precio_mayorista', 'precio_minorista_sugerido', 'stock', 'activo']  # Permite edición rápida desde la grilla
    prepopulated_fields = {'slug': ('nombre',)}
    search_fields = ['nombre', 'descripcion']