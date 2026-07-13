from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
# Centralizamos la importación de tus vistas de catálogo en una sola línea limpia:
from catalogo.views import home, api_productos, api_categorias 

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', home, name='home'),
    path('api/productos/', api_productos, name='api_productos'),
    path('api/categorias/', api_categorias, name='api_categorias'),
]

# Servir archivos estáticos (CSS, JS) y archivos de medios (Imágenes subidas por el Admin) en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.BASE_DIR / 'static')
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)