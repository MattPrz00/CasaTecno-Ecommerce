from django.db import models

class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)

    class Meta:
        verbose_name = "Categoría"
        verbose_name_plural = "Categorías"

    def __str__(self):
        return self.nombre


class Producto(models.Model):
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT, related_name='productos')
    nombre = models.CharField(max_length=200)
    slug = models.SlugField(max_length=250, unique=True)
    descripcion = models.TextField(blank=True, help_text="Especificaciones detalladas del producto")
    
    precio_mayorista = models.DecimalField(max_digits=10, decimal_places=2)
    precio_minorista_sugerido = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    stock = models.PositiveIntegerField(default=0)
    imagen = models.CharField(max_length=300, blank=True, null=True, help_text="Ruta o nombre de la foto de prueba")
    activo = models.BooleanField(default=True)
    
    creado = models.DateTimeField(auto_now_add=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Producto"
        verbose_name_plural = "Productos"
        ordering = ['-creado']

    def __str__(self):
        return self.nombre