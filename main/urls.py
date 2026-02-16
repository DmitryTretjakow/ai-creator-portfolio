from django.urls import path
from . import views

app_name = 'main'

urlpatterns = [
    path('', views.index, name='index'),
    path('works/', views.works, name='works'),
    path('about/', views.about, name='about'),
    path('contacts/', views.contacts, name='contacts'),
    path('stream/<path:file_path>/', views.stream_video, name='stream_video'),
    path('like/<int:work_id>/', views.like_work, name='like_work'),
    path('send-message/', views.send_contact_message, name='send_message'),
]