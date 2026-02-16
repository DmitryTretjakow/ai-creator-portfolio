from django.shortcuts import render, get_object_or_404
from django.db.models import Count, Sum,Q
from .models import Category, Work, Client
from django.http import StreamingHttpResponse, FileResponse, Http404, JsonResponse, HttpRequest
import os
from django.conf import settings
import mimetypes
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
import json
import requests
from dotenv import load_dotenv

load_dotenv()

# Create your views here.
def index(request):
    """Функция для отображения главной страницы"""
    return render(request, 'main/index.html')

def about(request):
    """Фукция для отображения страницы 'Об авторе'"""
    return render(request, 'main/about.html')

def contacts(request):
    """Функция для отображения страницы 'Контакты'"""
    return render(request, 'main/contacts.html')

def works(request):
    """Страница с работами и детальным просмотром"""
    categories = Category.objects.all()
    
    # Получаем выбранную категорию из GET параметра
    category_slug = request.GET.get('category')
    selected_category = None
    
    # Фильтруем работы по категории
    if category_slug and category_slug != 'all':
        selected_category = get_object_or_404(Category, slug=category_slug)
        works_list = Work.objects.filter(category=selected_category)
    else:
        works_list = Work.objects.all()
    
    # Получаем ID выбранной работы для детального просмотра
    work_id = request.GET.get('work')
    selected_work = None
    if work_id:
        selected_work = get_object_or_404(Work, id=work_id)
        # Увеличиваем счетчик просмотров
        selected_work.views += 1
        selected_work.save()
    
    # Получаем предыдущую и следующую работу
    prev_work = None
    next_work = None
    if selected_work:
        works_in_category = works_list
        prev_work = works_in_category.filter(
            created_date__lt=selected_work.created_date
        ).order_by('-created_date').first()
        next_work = works_in_category.filter(
            created_date__gt=selected_work.created_date
        ).order_by('created_date').first()
    
    # Получаем количество довольных заказчиков
    happy_clients_count = Client.objects.count()
    
    # Пагинация для карточек работ
    from django.core.paginator import Paginator
    paginator = Paginator(works_list, 9)  # 9 работ на страницу (3x3)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    context = {
        'categories': categories,
        'selected_category': selected_category,
        'works': page_obj,
        'selected_work': selected_work,
        'prev_work': prev_work,
        'next_work': next_work,
        'happy_clients_count': happy_clients_count,
        'category_slug': category_slug or 'all',
    }
    return render(request, 'main/works.html', context)

def stream_video(request, file_path):
    """
    Потоковая передача видео файла с поддержкой range запросов
    """
    # Полный путь к файлу
    full_path = os.path.join(settings.MEDIA_ROOT, file_path)
    
    if not os.path.exists(full_path):
        raise Http404("Видео не найдено")
    
    # Определяем MIME тип
    content_type, _ = mimetypes.guess_type(full_path)
    if not content_type:
        content_type = 'video/mp4'
    
    # Открываем файл
    file_size = os.path.getsize(full_path)
    
    # Проверяем range заголовок (для поддержки перемотки)
    range_header = request.headers.get('Range', '')
    
    if range_header:
        # Парсим range запрос
        range_match = range_header.replace('bytes=', '').split('-')
        start = int(range_match[0])
        end = int(range_match[1]) if range_match[1] else file_size - 1
        
        # Длина части
        length = end - start + 1
        
        # Открываем файл и читаем часть
        with open(full_path, 'rb') as f:
            f.seek(start)
            data = f.read(length)
        
        # Создаем response с частичным контентом
        response = StreamingHttpResponse(
            [data],
            status=206,
            content_type=content_type
        )
        
        # Добавляем заголовки range
        response['Content-Range'] = f'bytes {start}-{end}/{file_size}'
        response['Content-Length'] = str(length)
        response['Accept-Ranges'] = 'bytes'
        
        return response
    else:
        # Обычный запрос всего файла
        response = FileResponse(
            open(full_path, 'rb'),
            content_type=content_type
        )
        response['Content-Length'] = file_size
        response['Accept-Ranges'] = 'bytes'
        
        return response
    
@require_POST
@csrf_exempt  # Временно отключаем CSRF для теста
def like_work(request, work_id):
    """
    Увеличивает счетчик лайков для работы
    """
    if request.method == 'POST':
        try:
            work = Work.objects.get(id=work_id)
            work.likes += 1
            work.save()
            
            return JsonResponse({
                'success': True,
                'likes': work.likes,
                'message': 'Лайк добавлен!'
            })
        except Work.DoesNotExist:
            return JsonResponse({
                'success': False,
                'message': 'Работа не найдена'
            }, status=404)
    else:
        return JsonResponse({
            'success': False, 
            'message': 'Только POST запросы разрешены'
        }, status=405)

# ===== НАСТРОЙКИ TELEGRAM (из .env) =====
TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')

# Проверка, что переменные загружены
if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
    print("⚠️ ВНИМАНИЕ: Не настроены переменные TELEGRAM в .env файле!")
    print("Создайте файл .env в корне проекта с:")
    print("TELEGRAM_BOT_TOKEN=ваш_токен")
    print("TELEGRAM_CHAT_ID=ваш_chat_id")

def send_telegram_message(name, email, phone, message):
    """
    Отправляет сообщение в Telegram (с HTML форматированием)
    """
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        print("❌ Telegram не настроен: нет токена или chat_id")
        return None
    
    # Формируем текст сообщения с HTML
    text = f"<b>📬 Новое сообщение с сайта Ai-Creator</b>\n\n"
    text += f"<b>👤 Имя:</b> {name}\n"
    text += f"<b>📧 Email:</b> {email}\n"
    if phone:
        text += f"<b>📱 Phone:</b> {phone}\n"
    else:
        text += f"<b>📱 Phone:</b> {phone}\n"
    text += f"<b>💬 Сообщение:</b>\n{message}"
    
    # URL для отправки
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    
    # Данные для отправки с HTML
    data = {
        'chat_id': TELEGRAM_CHAT_ID,
        'text': text,
        'parse_mode': 'HTML'
    }
    
    try:
        response = requests.post(url, data=data)
        
        if response.status_code == 200:
            print("✅ Сообщение отправлено в Telegram")
            return response.json()
        else:
            print(f"❌ Ошибка Telegram: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Ошибка при отправке в Telegram: {e}")
        return None

@csrf_exempt
def send_contact_message(request: HttpRequest) -> JsonResponse:
    """
    Обработка формы контактов и отправка в Telegram
    """
    if request.method == 'POST':
        try:
            # Получаем данные из запроса
            data = json.loads(request.body)
            name = data.get('name', '')
            email = data.get('email', '')
            phone = data.get('phone', '')
            message = data.get('message', '')
            
            # Проверяем, что все поля заполнены
            if not name or not email or not message:
                return JsonResponse({
                    'success': False,
                    'message': 'Все поля должны быть заполнены'
                }, status=400)
            
            # Отправляем в Telegram
            telegram_result = send_telegram_message(name, email, phone, message)
            
            if telegram_result and telegram_result.get('ok'):
                return JsonResponse({
                    'success': True,
                    'message': '✅ Сообщение отправлено! Я отвечу в ближайшее время.'
                })
            else:
                return JsonResponse({
                    'success': False,
                    'message': '❌ Ошибка отправки. Попробуйте позже или напишите в Telegram напрямую.'
                }, status=500)
                
        except json.JSONDecodeError:  # Исправлено: json.JSONDecodeError
            return JsonResponse({
                'success': False,
                'message': 'Ошибка формата данных'
            }, status=400)
        except Exception as e:
            return JsonResponse({
                'success': False,
                'message': f'Ошибка: {str(e)}'
            }, status=500)
    
    return JsonResponse({
        'success': False,
        'message': 'Метод не поддерживается'
    }, status=405)