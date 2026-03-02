from rest_framework import serializers
from ..models import Article, Comment

class ArticleSerializer(serializers.ModelSerializer):
    author_name = serializers.ReadOnlyField(source='author.name')

    class Meta:
        model = Article
        fields = ['id', 'title', 'text', 'category', 'created_date', 'author_name']

class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ['id', 'article', 'author_name', 'text', 'date']