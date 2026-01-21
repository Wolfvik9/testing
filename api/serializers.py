from rest_framework import serializers # импорт инструментов Django Rest Framework для создания сериализаторов
from django.contrib.auth.models import User
from .models import Test, Question, Option, Result

# превращает данные пользователя в JSON
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User # указываем, какую модель переводим
        fields = ['id', 'username'] # какие поля отправляем на фронтенд

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text']

class QuestionSerializer(serializers.ModelSerializer):
    # вкладываем варианты ответов внутрь вопроса
    options = OptionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Question
        fields = ['id', 'text', 'options', 'order']

class TestSerializer(serializers.ModelSerializer):
    # вкладываем все вопросы внутрь теста
    questions = QuestionSerializer(many=True, read_only=True)
    # показываем данные автора (имя вместо ID)
    author = UserSerializer(read_only=True)
    #
 
    #

    questions_count = serializers.SerializerMethodField()
    #
    class Meta:
        model = Test
        fields = ['id', 'title', 'description', 'created_at', 'author', 'questions', 'questions_count']  #'id', 'title', 'description','category', 'category_name', 'questions_count', 'author', 'questions'
#
    def get_questions_count(self, obj):
        return obj.questions.count()
    #
class ResultSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True) # данные студента
    # выводим название теста и количество вопросов отдельными полями для удобства фронтенда
    test_title = serializers.CharField(source='test.title', read_only=True)
    total_questions = serializers.SerializerMethodField() # поле для общего кол-ва вопросов
    percentage = serializers.SerializerMethodField() # поле для процента правильных ответов
    
    class Meta:
        model = Result
        fields = ['id', 'user', 'test', 'test_title', 'score', 'total_questions', 'percentage', 'completed_at']

# логика для подсчета общего количества вопросов
    def get_total_questions(self, obj):
        # обращаемся к тесту и считаем его вопросы
        return obj.test.questions.count()


    def get_percentage(self, obj):
        # рассчитываем процент правильных ответов
        total = obj.test.questions.count()
        if total > 0:
            # расчет процента: (балл / всего) * 100
            return round((obj.score / total) * 100, 1)
        return 0