from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.contrib import messages
from .models import Article, UserProfile, Comment
from .forms import ArticleForm, CommentForm, FeedbackForm

def home(request):
    articles = Article.objects.all().order_by('-created_date')[:5]
    return render(request, 'blog/home.html', {'articles': articles})

def about(request):
    return render(request, 'blog/about.html')

def contact(request):
    return render(request, 'blog/contact.html')

def news_detail(request, id):
    article = get_object_or_404(Article, id=id)
    return render(request, 'blog/news_detail.html', {'article': article})

def feedback(request):
    if request.method == 'POST':
        form = FeedbackForm(request.POST)
        if form.is_valid():
            messages.success(request, 'Спасибо! Ваше сообщение отправлено.')
            return redirect('home')
    else:
        form = FeedbackForm()
    return render(request, 'blog/feedback.html', {'form': form})

def article_list(request, category=None):
    if category:
        articles = Article.objects.filter(category=category)
        if not articles.exists():
            return render(request, 'blog/error.html', {'message': f"Категория '{category}' не найдена."}, status=404)
    else:
        articles = Article.objects.all()
    return render(request, 'blog/articles.html', {'articles': articles, 'category': category})

def article_detail(request, id):
    article = get_object_or_404(Article, id=id)
    comments = article.comments.all()
    if request.method == 'POST':
        form = CommentForm(request.POST)
        if form.is_valid():
            comment = form.save(commit=False)
            comment.article = article
            comment.save()
            return redirect('article_detail', id=id)
    else:
        form = CommentForm()
    return render(request, 'blog/article_detail.html', {
        'article': article,
        'comments': comments,
        'form': form
    })

@login_required
def create_article(request):
    if request.method == 'POST':
        form = ArticleForm(request.POST)
        if form.is_valid():
            article = form.save(commit=False)
            
            # Исправленная логика: ищем профиль по связи с user, а не по email
            profile, created = UserProfile.objects.get_or_create(
                user=request.user,
                defaults={
                    'name': request.user.username,
                    'email': request.user.email
                }
            )
            
            article.author = profile
            article.save()
            return redirect('articles')
    else:
        form = ArticleForm()
    return render(request, 'blog/article_form.html', {'form': form, 'title': 'Создать статью'})

@login_required
def edit_article(request, article_id):
    article = get_object_or_404(Article, id=article_id)
    if article.author.user != request.user:
        raise PermissionDenied("Вы не можете редактировать чужую статью!")
    if request.method == 'POST':
        form = ArticleForm(request.POST, instance=article)
        if form.is_valid():
            form.save()
            return redirect('article_detail', id=article.id)
    else:
        form = ArticleForm(instance=article)
    return render(request, 'blog/article_form.html', {'form': form, 'article': article, 'title': 'Редактировать статью'})

@login_required
def delete_article(request, id):
    article = get_object_or_404(Article, id=id)
    if article.author.user != request.user:
        raise PermissionDenied("Вы не можете удалить чужую статью!")
    article.delete()
    return redirect('articles')