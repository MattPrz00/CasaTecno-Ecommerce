from django.contrib import admin
from .models import Pedido, ItemPedido

class ItemPedidoInline(admin.TabularInline):
    model = ItemPedido
    raw_id_fields = ['producto']
    extra = 0  # Evita líneas vacías innecesarias

@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ['id', 'nombre_contacto', 'telefono', 'estado', 'total_pedido', 'creado']
    list_filter = ['estado', 'creado', 'actualizado']
    search_fields = ['nombre_contacto', 'telefono', 'email']
    list_editable = ['estado']
    inlines = [ItemPedidoInline]  # Muestra los ítems comprados incrustados dentro del mismo pedido