from django.contrib import admin
from .models import Category, Work, WorkMedia, Client

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'order']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']

class WorkMediaInline(admin.TabularInline):
    model = WorkMedia
    extra = 1
    fields = ['media_type', 'file', 'thumbnail', 'title', 'order']

@admin.register(Work)
class WorkAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'created_date', 'views', 'likes', 'order']
    list_filter = ['category', 'created_date']
    search_fields = ['title', 'description']
    inlines = [WorkMediaInline]
    fieldsets = (
        ('Основная информация', {
            'fields': ('title', 'category', 'description', 'full_description')
        }),
        ('Статистика', {
            'fields': ('views', 'likes'),
            'classes': ('collapse',)
        }),
        ('Сортировка', {
            'fields': ('order',),
            'classes': ('collapse',)
        }),
    )

@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ['name', 'company', 'order']
    search_fields = ['name', 'company']