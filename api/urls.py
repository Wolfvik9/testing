from django.urls import path, include # Импорт функций для определения путей и подключения других файлов URL
from rest_framework.routers import DefaultRouter # Импорт автоматического построителя маршрутов для API
# Импорт системных функций для работы с JWT-токенами (авторизация по логину/паролю)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import TestViewSet, UserViewSet, ResultViewSet # Импорт обработчиков запросов
from .views import TestViewSet, UserViewSet, ResultViewSet, register

router = DefaultRouter() # объект роутера, который автоматически пропишет стандартные пути (создать, удалить, список)
router.register(r'tests', TestViewSet) # Регистрируем путь для тестов: /api/tests/
router.register(r'users', UserViewSet) 
router.register(r'results', ResultViewSet, basename='result')

# Список всех доступных путей
urlpatterns = [
    path('', include(router.urls)), # Подключаем все маршруты, которые выше создал роутер
    # Путь для получения токена (входа в систему). React отправляет сюда логин и пароль
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    # Путь для обновления токена, чтобы пользователю не приходилось заново входить каждые 5 минут 
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', register, name='register')
]
