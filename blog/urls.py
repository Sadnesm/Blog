from django.urls import path
from . import views, views_auth

urlpatterns = [

    path('', views.home, name='home'),
    path('about/', views.about, name='about'),
    path('contact/', views.contact, name='contact'),
    path('feedback/', views.feedback, name='feedback'),
    path('news/<int:id>/', views.news_detail, name='news_detail'),

    path('articles/', views.article_list, name='articles'),
    path('articles/category/<str:category>/', views.article_list, name='articles_by_category'),
    
    path('create-article/', views.create_article, name='create_article'),
    path('article/<int:article_id>/edit/', views.edit_article, name='edit_article'),
    path('delete-article/<int:id>/', views.delete_article, name='delete_article'),
    
    path('article/<int:id>/', views.article_detail, name='article_detail'),

    path('register/', views_auth.register, name='register'),
    path('login/', views_auth.user_login, name='login'),
    path('logout/', views_auth.user_logout, name='logout'),
]