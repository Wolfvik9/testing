from django.contrib import admin # Импорт админки Django
from import_export.admin import ImportExportModelAdmin
from .models import Test, Question, Option, Result

# Настройка вложенного редактирования ответов внутри вопроса
#для того чтобы при составлении теста было сразу 4 варианта ответа и можно было отметить корректный вариант галочкой
class OptionInline(admin.TabularInline):
    model = Option
    extra = 4 
    fields = ('text', 'is_correct') 

# Настройка вложенного редактирования вопросов внутри теста
# чтобы при создании теста сразу можно было добавлять вопросы
class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1
    show_change_link = True # быстрый переход к редактированию ответов

#

#

#декорароты, прописывается то что будет видно в Django administration что там короче должно быть в каждой модели
@admin.register(Test)
class TestAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'created_at', 'question_count'] 
    list_filter = ['author', 'created_at'] #фильтр по автору и дате создания
    search_fields = ['title', 'description'] # поиск по названию и описанию теста
    inlines = [QuestionInline] # вложенное редактирование вопросов прямо в тесте
    
    def question_count(self, obj): # метод для расчета количества вопросов в тесте
        return obj.questions.count() # обращение к связанным вопросам и подсчет их количества
    question_count.short_description = 'Вопросов'

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['test', 'text', 'order']
    list_filter = ['test'] # фильтрация вопроса по текту
    search_fields = ['text'] 
    inlines = [OptionInline] # ответы можно редактировать прямо в вопросе

# Экспорт данных
@admin.register(Result)
class ResultAdmin(ImportExportModelAdmin):
    list_display = ['user', 'test', 'score', 'completed_at']
    list_filter = ['test', 'user', 'completed_at']
    search_fields = ['user__username', 'test__title']

#  Варианты ответов для отдельного управления
@admin.register(Option)
class OptionAdmin(admin.ModelAdmin):
    list_display = ['text', 'question', 'is_correct']
    list_filter = ['is_correct', 'question__test'] ##  правильные/неправильные и по принадлежности к тесту
    search_fields = ['text']

