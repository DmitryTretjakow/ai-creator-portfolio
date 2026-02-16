from django.db import models
from django.utils import timezone

class Category(models.Model):
    """Категории работ (Реклама, Экспромт и т.д.)"""
    name = models.CharField('Название категории', max_length=100)
    slug = models.SlugField('URL', max_length=100, unique=True)
    order = models.PositiveIntegerField('Порядок', default=0)
    
    class Meta:
        verbose_name = 'Категория'
        verbose_name_plural = 'Категории'
        ordering = ['order']
    
    def __str__(self):
        return self.name

class Work(models.Model):
    """Работы/проекты"""
    title = models.CharField('Название работы', max_length=200)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, 
                                verbose_name='Категория', related_name='works')
    description = models.TextField('Краткое описание')
    full_description = models.TextField('Полное описание', blank=True)
    created_date = models.DateTimeField('Дата создания', default=timezone.now)
    
    views = models.PositiveIntegerField('Просмотры', default=0)
    likes = models.PositiveIntegerField('Лайки', default=0)
    order = models.PositiveIntegerField('Порядок', default=0)
    
    class Meta:
        verbose_name = 'Работа'
        verbose_name_plural = 'Работы'
        ordering = ['-created_date']
    
    def __str__(self):
        return self.title

class WorkMedia(models.Model):
    """Медиафайлы для работ (фото, видео)"""
    MEDIA_TYPES = (
        ('image', 'Изображение'),
        ('video', 'Видео'),
    )
    
    work = models.ForeignKey(Work, on_delete=models.CASCADE, 
                           verbose_name='Работа', related_name='media')
    media_type = models.CharField('Тип медиа', max_length=10, choices=MEDIA_TYPES)
    file = models.FileField('Файл', upload_to='works/%Y/%m/')
    thumbnail = models.ImageField('Миниатюра', upload_to='works/thumbnails/%Y/%m/', 
                                blank=True, null=True)
    title = models.CharField('Название', max_length=200, blank=True)
    order = models.PositiveIntegerField('Порядок', default=0)
    
    class Meta:
        verbose_name = 'Медиафайл'
        verbose_name_plural = 'Медиафайлы'
        ordering = ['order']
    
    def __str__(self):
        return f"{self.work.title} - {self.media_type}"

class Client(models.Model):
    """Довольные заказчики"""
    name = models.CharField('Имя', max_length=100)
    company = models.CharField('Компания', max_length=200, blank=True)
    photo = models.ImageField('Фото', upload_to='clients/', blank=True, null=True)
    review = models.TextField('Отзыв', blank=True)
    order = models.PositiveIntegerField('Порядок', default=0)
    
    class Meta:
        verbose_name = 'Заказчик'
        verbose_name_plural = 'Заказчики'
        ordering = ['order']
    
    def __str__(self):
        return self.name