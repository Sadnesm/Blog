from django import forms
from .models import Article, Comment

class FeedbackForm(forms.Form):
    name = forms.CharField(label="Ваше имя", max_length=100)
    email = forms.EmailField(label="Ваш Email")
    subject = forms.CharField(label="Тема", max_length=200)
    message = forms.CharField(label="Сообщение", widget=forms.Textarea)
    
class ArticleForm(forms.ModelForm):
    class Meta:
        model = Article
        fields = ['title', 'text', 'category']

class CommentForm(forms.ModelForm):
    class Meta:
        model = Comment
        fields = ['author_name', 'text']