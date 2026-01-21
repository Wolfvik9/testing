from rest_framework import viewsets, status, permissions # Импорт наборов инструментов для создания логики API и статус-кодов (200 OK, 404 и т.д.)
from rest_framework.response import Response  # Импорт функции для отправки ответа от сервера к фронтенду
from rest_framework.decorators import action  # Декоратор для создания нестандартных действий (например, отправка теста на проверку)
from rest_framework.permissions import IsAuthenticated, AllowAny  # Правила доступа: "только для вошедших" или "для всех"
from django.contrib.auth.models import User # Импорт встроенной модели пользователя для связи с авторами и студентами
from .models import Test, Question, Option, Result 
from .serializers import TestSerializer, ResultSerializer, UserSerializer # Импорт упаковщиков данных
from rest_framework.decorators import api_view, permission_classes


@api_view(['POST'])
@permission_classes([permissions.AllowAny]) # Разрешаем доступ всем, даже неавторизованным
def register(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Введите логин и пароль'}, status=status.HTTP_400_BAD_REQUEST)
    
    if User.objects.filter(username=username).exists():
        return Response({'error': 'Такой пользователь уже существует'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Создаем пользователя
    user = User.objects.create_user(username=username, password=password)
    return Response({'message': 'Пользователь успешно создан'}, status=status.HTTP_201_CREATED)

# Класс для управления тестами (просмотр, создание, проверка)
class TestViewSet(viewsets.ModelViewSet):
    queryset = Test.objects.all()
    serializer_class = TestSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'destroy']:
            return [IsAuthenticated()]
        return [AllowAny()]

# Метод для проверки ответов студента после нажатия кнопки "завершить"
    @action(detail=True, methods=['post'], permission_classes=[AllowAny])
    def submit(self, request, pk=None):
        test = self.get_object() # Находим в базе тест, который сейчас проходит студент
        
        print(f"\n{'='*50}")
        print(f"НАЧАЛО ПРОВЕРКИ ТЕСТА: {test.title} (ID: {test.id})")
        print(f"{'='*50}")
        
        # 1. Получаем данные ответов, которые прислал React
        answers_data = request.data.get('answers', [])
        questions = test.questions.all()
        total_questions = questions.count() # Считаем, сколько всего вопросов
        
        # 2. Обработка ответов
        score = 0
        processed_answers = 0
        
        if isinstance(answers_data, list): # Проверка, что данные пришли в виде списка
            for answer in answers_data: # Перебираем каждый ответ
                processed_answers += 1
                try:
                    if not isinstance(answer, dict):
                        continue
                    
                    q_id = answer.get('question_id')
                    opt_id = int(answer.get('option_id')) if answer.get('option_id') is not None else None # ID выбранного ответа
                    
                    if q_id is not None and opt_id is not None:
                        try:
                            # Проверяем, правильный ли ответ выбрал студент и существует ли он
                            option = Option.objects.get(id=opt_id, question_id=q_id, question__test=test)
                            if option.is_correct:
                                score += 1
                        except Option.DoesNotExist:
                            print(f"   ❌ Вариант {opt_id} не найден")
                except Exception as e:
                    print(f"   ❌ Ошибка в цикле: {e}")
                    continue
        
        # 3. Расчет результата
        percentage = (score / total_questions * 100) if total_questions > 0 else 0
        
        # 4. Сохранение результата в базу данных
        # Если пользователь не вошел, берем student1 
        user = request.user if request.user.is_authenticated else User.objects.filter(username='student1').first()
        
        if user:
            try:
                # Создаем запись в таблице Result
                new_result = Result.objects.create(
                    user=user, 
                    test=test, 
                    score=score
                )
                print(f"✅ РЕЗУЛЬТАТ СОХРАНЕН: ID {new_result.id} для {user.username}")
            except Exception as e:
                print(f"❌ ОШИБКА СОХРАНЕНИЯ В БД: {e}")
        else:
            print("⚠️ РЕЗУЛЬТАТ НЕ СОХРАНЕН: Пользователь не найден")

        print(f"{'='*50}\n")
        
        # Отправляем ответ обратно в React, чтобы он показал результат на экране
        return Response({
            'score': score,
            'total_questions': total_questions,
            'percentage': round(percentage, 1),
            'message': f'Правильно {score} из {total_questions}'
        }, status=status.HTTP_200_OK)

# Класс для получения списка пользователей
class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

# Класс для отображения истории результатов
class ResultViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ResultSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # новые результаты будут в начале списка
        return Result.objects.filter(user=self.request.user).order_by('-completed_at')