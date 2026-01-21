from django.db import models
from django.contrib.auth.models import User # Импорт встроенной модели пользователя для связи с авторами и студентами
#
#class Category(models.Model):
#    name = models.CharField(max_length=200, verbose_name="Название категории")
#    class Meta:
#        verbose_name="Категория"
#        verbose_name_pluralm= "Категории"

#    def __str__(self):
 #       return self.name
    #
# Таблица для хранения информации о тестах
class Test(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
#
   # category = models.ForeignKey(
   #     Category,
   #     on_delete=models.SET_NULL,
    #    null=True,
    #    blank=True,
    #    related_name='tests',
    #    verbose_name="Категория"
   # )
    #
    created_at = models.DateTimeField(auto_now_add=True) #Дата создания, проставляется автоматически
    author = models.ForeignKey(User, on_delete=models.CASCADE) # Связь с пользователем: если удалить пользователя, его тесты тоже удалятся
    
    def __str__(self):
        return self.title # Отображение названия теста в админ-панели вместо "Test object"

# Таблица для хранения вопросов
class Question(models.Model):
    # Связь "один тест - много вопросов". related_name позволяет получить вопросы из объекта теста
    test = models.ForeignKey(Test, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField() # Текст самого вопроса
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order'] # Сортировка вопросов по возрастанию значения в поле order
    
    def __str__(self):
        return f"Вопрос {self.order}: {self.text[:50]}..."

# Таблица для хранения вариантов ответов
class Option(models.Model):
    # Связь "один вопрос - много вариантов ответов"
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    text = models.CharField(max_length=200)
    is_correct = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.text} {'✓' if self.is_correct else ''}" #галочка = True

class Result(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE) # Кто проходил тест
    test = models.ForeignKey(Test, on_delete=models.CASCADE) # Какой тест проходили
    score = models.IntegerField(default=0) # Количество набранных баллов
    completed_at = models.DateTimeField(auto_now_add=True) # Дата и время завершения теста
    
    def __str__(self):
        return f"{self.user.username} - {self.test.title}: {self.score}" # имя пользователя - название теста: баллы
    
    #Тест — Вопросы — Ответы (Цепочка контента)
    #Тест- Вопросы: Связь «Один ко многим»(ForeignKey), Вопрос - Варианты ответов: связь «Один ко многим»

    #Пользователь — Результат — Тест (Цепочка итогов)
    #Пользователь - Результат: связь «Один ко многим», Тест - Результат: связь «Один ко многим»
    #makemigrations, migrate

    #curl -X POST http://127.0.0.1:8000/api/token/ \
   #  -H "Content-Type: application/json" \
    # -d '{"username": "student1", "password": "999"}'